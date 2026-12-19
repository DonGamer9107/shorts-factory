/**
 * Reference Next Gen Zapier Durable Workflow (TypeScript)
 * Trigger: Webhooks by Zapier -> Catch Hook (no auth needed; called by GitHub Actions)
 * Steps:
 *   1. Validate incoming payload with zod (.nullable().optional() on optional trigger fields)
 *   2. Compute remaining delay inside deterministic step
 *   3. Wait until scheduled IST publish window via ctx.wait('wait-until-ist-slot', waitSeconds)
 *   4. Upload YouTube Short (YouTubeV4CLIAPI: upload_video) -> privacy_status: public
 *   5. Publish Instagram Business Reel (InstagramBusinessCLIAPI: publish_video)
 *
 * Deployed via Zapier MCP workflow tools once Instagram for Business + GitHub are OAuth-connected.
 */
import { defineDurable } from "@zapier/zapier-durable";
import { createZapierSdk } from "@zapier/zapier-sdk";
import { z } from "zod";

const sdk = createZapierSdk();

const INSTAGRAM_PAGE_ID = "REPLACE_WITH_CONNECTED_IG_PAGE_ID";

const ShortWebhookInputSchema = z.object({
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
  instagram: z.object({
    caption: z.string(),
    location: z.string().nullable().optional(),
  }),
}).loose();

export default defineDurable({
  name: "shorts-factory-scheduler",
  inputSchema: ShortWebhookInputSchema,
  run: async (ctx, rawInput) => {
    const input = ShortWebhookInputSchema.parse(rawInput);

    if (input.dry_run) {
      return {
        status: "dry_run_ok",
        episode_id: input.episode_id,
        scheduled_ist: input.publish_at_ist ?? "IMMEDIATE",
      };
    }

    const waitSeconds = await ctx.step("compute-wait-seconds", async () => {
      if (input.publish_at_utc) {
        const targetMs = Date.parse(input.publish_at_utc);
        if (!Number.isNaN(targetMs)) {
          return Math.max(0, Math.min(2592000, Math.floor((targetMs - Date.now()) / 1000)));
        }
      }
      return input.delay_seconds ?? 0;
    });

    if (waitSeconds > 0) {
      await ctx.wait("wait-until-ist-slot", waitSeconds);
    }

    const ytResult = await ctx.step("upload-youtube-short", async () =>
      sdk.runAction({
        appKey: "YouTubeV4CLIAPI",
        actionType: "write",
        actionKey: "upload_video",
        connection: "YouTubeV4CLIAPI",
        inputs: {
          title: input.youtube.title,
          description: input.youtube.description,
          tags: input.youtube.tags ?? [],
          video: input.video_url,
          category_id: input.youtube.category_id ?? "24",
          privacy_status: input.youtube.privacy_status ?? "public",
          made_for_kids: input.youtube.made_for_kids ?? false,
          default_language: input.youtube.default_language ?? "hi",
          default_audio_language: input.youtube.default_audio_language ?? "hi",
          notify_subscribers: true,
        },
      }),
    );

    const igResult = await ctx.step("publish-instagram-reel", async () =>
      sdk.runAction({
        appKey: "InstagramBusinessCLIAPI",
        actionType: "write",
        actionKey: "publish_video",
        connection: "InstagramBusinessCLIAPI",
        inputs: {
          instagramPageId: INSTAGRAM_PAGE_ID,
          video: input.video_url,
          caption: input.instagram.caption,
          ...(input.instagram.location ? { location: input.instagram.location } : {}),
        },
      }),
    );

    return {
      status: "published",
      episode_id: input.episode_id,
      youtube: ytResult,
      instagram: igResult,
    };
  },
});
