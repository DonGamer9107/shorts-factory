# GitHub + Zapier Setup Guide (YouTube Shorts & Instagram Reels)

HeyGen is used ONLY for creative voice/media synthesis inside `episodes/*/audio/`. All rendering verification, public `.mp4` release hosting, and timed publishing run through **GitHub Actions + Zapier Workflows**.

## 1. Prerequisites in Zapier

1. **YouTube** — Connected (`@divy_kakadiya_official`).
2. **Instagram for Business** — Must be an **Instagram Business** account linked to a **Facebook Page** where you are an admin (Personal and Creator Instagram accounts are not supported for automated Reel publishing).
3. **GitHub** — Connect your GitHub account in Zapier so we can manage repositories/releases cleanly.

## 2. How the Pipeline Works

1. You add or queue an episode in `episodes/<slug>/` and mark `"status": "ready"` in `episodes/schedule.json`.
2. **GitHub Actions** (`.github/workflows/shorts-factory.yml`, runs manually via `workflow_dispatch` or daily at `12:00 UTC` / `17:30 IST`):
   - Installs Chromium + FFmpeg, checks `asset-audit.mjs` & `layout-check.mjs` (`0` collisions), renders `1080×1920 @ 30fps` MP4, masters audio to `-14.0 LUFS` (`<= -1.0 dBTP`), and validates with `qa_verify.py`.
   - Creates/updates a **GitHub Release** (`short-<id>-<slug>`) attaching `<slug>.mp4` so both YouTube and Instagram get a direct public `https://github.com/<owner>/<repo>/releases/download/.../<slug>.mp4` URL.
   - `POST`s the JSON payload (titles, descriptions, tags, Instagram caption, `video_url`, and target `publish_at_utc` IST slot) to `${{ secrets.ZAPIER_WEBHOOK_URL }}`.
3. **Zapier Durable Workflow (`Webhooks by Zapier -> Wait -> YouTube + Instagram`)**:
   - Receives the GitHub Actions webhook immediately after build completion.
   - Sleeps cleanly at zero polling cost via `ctx.wait("wait-until-ist-slot", waitSeconds)` until the exact scheduled IST timestamp (avoiding YouTube Partner `publish_at` restrictions on growing channels!).
   - Uploads the Short to **YouTube** (`privacy_status: public`) and publishes the Reel to **Instagram for Business**.

## 3. Repository Secret Required After Deployment

Once Zapier publishes the workflow, add one repository secret in GitHub:
- **Repository → Settings → Secrets and variables → Actions → New repository secret**
  - Name: `ZAPIER_WEBHOOK_URL`
  - Value: the Catch Hook URL returned by Zapier after workflow publish.

Run a safe test first using **Actions → Build & Schedule Short via Zapier → Run workflow → `dry_run: true`**.
