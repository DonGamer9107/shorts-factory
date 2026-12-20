# GitHub + Zapier Setup Guide (YouTube Shorts & Instagram Reels)

HeyGen is used for studio voice creation on initial episodes (`Ep 00–02`), with unlimited free neural Indian Hinglish/English narration (`scripts/tts_free.py` via `edge-tts`) powering `Ep 03+` and automated CI builds. **All rendering verification, public `.mp4` release hosting, and timed publishing run exclusively through GitHub Actions + Zapier Workflows.**

## 1. Current Ready Assets & Links

* **GitHub Repository:** `https://github.com/DonGamer9107/shorts-factory`
* **Zapier Durable Workflow Draft (Dry-Run Tested):** `https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc/draft/initial-pipeline/workflow.ts`
* **Ready Episodes in `episodes/schedule.json` (`19:30 IST` daily):**
  * `ep00-kabir-hidden-truth` — `2026-12-20 19:30 IST` (HeyGen `Rajan`)
  * `ep01-tuta-hua-watch` — `2026-12-21 19:30 IST` (HeyGen `Rajan`)
  * `ep02-do-rupaye-ki-chalk` — `2026-12-22 19:30 IST` (HeyGen `Rajan`)
  * `ep03-khali-school-bag` — `2026-12-23 19:30 IST` (Free neural Hinglish `MadhurNeural`)
  * `ep05-airplane-window-hole` — `2026-12-24 19:30 IST` (Science Explainer · `MadhurNeural`)
  * `ep07-mangalyaan-450-crore` — `2026-12-25 19:30 IST` (ISRO Fact Explainer · `MadhurNeural`)

## 2. Final 2-Minute Step Before Going Live

1. **Instagram Business Account + Facebook Page:**
   * Switch your target Instagram account to **Professional → Business** (`not Personal or Creator`) and link it to a **Facebook Page** where you are admin.
   * Re-authorize **Instagram for Business** in Zapier and tick both the Facebook Page and Instagram account checkboxes.
2. **YouTube Channel Choice:**
   * Either create & connect a fresh dedicated YouTube channel for Hinglish Stories & Science Shorts (recommended so `@divy_kakadiya_official` stays clean for English Tech/Gaming), **or** keep `@divy_kakadiya_official`.
3. **Publish Zapier Workflow & Add GitHub Secret:**
   * Tell Antigravity `"ready — publish Zapier"` once Step 1 & 2 are done: it will inject your `instagramPageId`, publish & enable the Zapier Workflow, grab the Catch Hook `webhook_url`, and verify the live trigger.
   * Add that URL under **GitHub Repo → Settings → Secrets and variables → Actions → New repository secret → `ZAPIER_WEBHOOK_URL`**.
   * Test safely first via **Actions → Build & Schedule Short via Zapier → Run workflow (`dry_run: true`)**.
