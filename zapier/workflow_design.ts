import { defineDurable } from "@zapier/zapier-durable";
import { createZapierSdk } from "@zapier/zapier-sdk";
import { z } from "zod";

const sdk = createZapierSdk();

const YOUTUBE_CONNECTION = "youtube_channel";

const GitHubReleaseInputSchema = z
  .object({
    id: z.unknown().nullable().optional(),
    tag_name: z.string().nullable().optional(),
    name: z.string().nullable().optional(),
    body: z.string().nullable().optional(),
    draft: z.boolean().nullable().optional(),
    prerelease: z.boolean().nullable().optional(),
    assets: z.unknown().nullable().optional(),
  })
  .loose();

const ShortsPayloadSchema = z
  .object({
    episode_id: z.string(),
    slug: z.string(),
    title: z.string(),
    video_url: z.string().url(),
    publish_at_ist: z.string().nullable().optional(),
    publish_at_utc: z.string().nullable().optional(),
    delay_seconds: z.number().int().min(0).max(2592000).nullable().optional(),
    dry_run: z.boolean().nullable().optional(),
    youtube: z.object({
      title: z.string(),
      description: z.string(),
      tags: z.array(z.string()).nullable().optional(),
      category_id: z.string().nullable().optional(),
      privacy_status: z.enum(["private", "public", "unlisted"]).nullable().optional(),
      made_for_kids: z.boolean().nullable().optional(),
      default_language: z.string().nullable().optional(),
      default_audio_language: z.string().nullable().optional(),
    }),
  })
  .loose();

function extractPayload(rawBody: string | null | undefined) {
  if (!rawBody) return null;
  const marker = rawBody.match(/<!--\s*SHORTS_PAYLOAD_START\s*-->([\s\S]*?)<!--\s*SHORTS_PAYLOAD_END\s*-->/);
  const jsonText = (marker ? marker[1] : rawBody).trim();
  const parsed = JSON.parse(jsonText);
  return ShortsPayloadSchema.parse(parsed);
}

export default defineDurable({
  name: "shorts-factory-scheduler",
  inputSchema: GitHubReleaseInputSchema,
  run: async (ctx, rawInput) => {
    const release = GitHubReleaseInputSchema.parse(rawInput);

    if (release.draft || release.prerelease) {
      return { skipped: true, reason: "draft-or-prerelease", tag_name: release.tag_name ?? null };
    }

    let payload: z.infer<typeof ShortsPayloadSchema> | null = null;
    try {
      payload = extractPayload(release.body);
    } catch {
      return { skipped: true, reason: "invalid-or-non-shorts-release-body", tag_name: release.tag_name ?? null };
    }

    if (!payload) {
      return { skipped: true, reason: "empty-release-body", tag_name: release.tag_name ?? null };
    }

    if (payload.dry_run) {
      return {
        status: "dry_run_ok",
        mode: "youtube_only",
        trigger: "github_new_release",
        tag_name: release.tag_name ?? null,
        episode_id: payload.episode_id,
        slug: payload.slug,
        video_url: payload.video_url,
        scheduled_ist: payload.publish_at_ist ?? "IMMEDIATE",
      };
    }

    const waitSeconds = await ctx.step("compute-wait-seconds", async () => {
      if (payload.publish_at_utc) {
        const targetMs = Date.parse(payload.publish_at_utc);
        if (!Number.isNaN(targetMs)) {
          return Math.max(15, Math.min(2592000, Math.floor((targetMs - Date.now()) / 1000)));
        }
      }
      return Math.max(15, payload.delay_seconds ?? 15);
    });

    await ctx.wait("wait-until-ist-slot", waitSeconds);

    const youtubeResult = await ctx.step("upload-youtube-short", async () =>
      sdk.runAction({
        appKey: "YouTubeV4CLIAPI",
        actionType: "write",
        actionKey: "upload_video",
        connection: YOUTUBE_CONNECTION,
        inputs: {
          title: payload.youtube.title,
          description: payload.youtube.description,
          tags: payload.youtube.tags ?? [],
          video: payload.video_url,
          category_id: payload.youtube.category_id ?? "24",
          privacy_status: payload.youtube.privacy_status ?? "public",
          made_for_kids: payload.youtube.made_for_kids ?? false,
          default_language: payload.youtube.default_language ?? "hi",
          default_audio_language: payload.youtube.default_audio_language ?? "hi",
          notify_subscribers: true,
        },
      }),
    );

    return {
      status: "published",
      mode: "youtube_only",
      episode_id: payload.episode_id,
      youtube: youtubeResult,
    };
  },
});
