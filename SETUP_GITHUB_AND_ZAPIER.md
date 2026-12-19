# GitHub + Zapier Setup Guide (YouTube Shorts & Instagram Reels)

HeyGen is used ONLY for creative voice/media synthesis inside `episodes/*/audio/`. All rendering verification, public `.mp4` release hosting, and timed publishing run through **GitHub Actions + Zapier Workflows**.

## 1. Current Ready Assets & Links

* **GitHub Repository:** `https://github.com/DonGamer9107/shorts-factory`
* **Zapier Durable Workflow Draft (Dry-Run Tested):** `https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc/draft/initial-pipeline/workflow.ts`
* **Ready Episodes in `episodes/schedule.json`:**
  * `ep00-kabir-hidden-truth` — queued for `2026-12-20 19:30 IST`
  * `ep01-tuta-hua-watch` — queued for `2026-12-21 19:30 IST`
  * `ep02-do-rupaye-ki-chalk` — queued for `2026-12-22 19:30 IST`

## 2. Final 2-Minute Step When You Wake Up

1. **Instagram Business Account + Facebook Page:**
   * Switch your story/brand Instagram account to **Professional → Business** (`not Personal or Creator`) and link it to a **Facebook Page** where you are an admin.
   * Re-authorize **Instagram for Business** in Zapier and tick both the Facebook Page and Instagram account permissions.
2. **YouTube Channel Choice:**
   * Either create & connect a fresh dedicated YouTube channel for Hinglish Stories/Facts (recommended so your `@divy_kakadiya_official` English Tech/Gaming channel stays clean), **or** keep `@divy_kakadiya_official`.
3. **Publish Zapier Workflow & Add GitHub Secret:**
   * Tell Antigravity `"ready — publish Zapier"` once Step 1 & 2 are done: it will inject your `instagramPageId`, publish & enable the Zapier Workflow, grab the Catch Hook `webhook_url`, and verify everything.
   * Add that URL under **GitHub Repo → Settings → Secrets and variables → Actions → New repository secret → `ZAPIER_WEBHOOK_URL`**.
   * Test safely first via **Actions → Build & Schedule Short via Zapier → Run workflow (`dry_run: true`)**.
