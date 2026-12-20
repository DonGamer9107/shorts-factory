# GitHub + Zapier Setup Guide (YouTube Shorts + Optional Instagram Reels)

HeyGen is used for studio voice creation on initial episodes (`Ep 00–02`), with unlimited free neural Indian Hinglish/English narration (`scripts/tts_free.py` via `edge-tts`) powering `Ep 03+` and automated CI builds. **All rendering verification, public `.mp4` release hosting, and timed publishing run exclusively through GitHub Actions + Zapier Workflows.**

## 1. Current Live Architecture

* **GitHub Repository:** `https://github.com/DonGamer9107/shorts-factory`
* **Live Zapier Workflow (`YouTube Shorts Scheduler`):** `https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc`
  * Active Mode: **YouTube Only (`@divy_kakadiya_official`)** — receives webhook payloads from GitHub Actions, waits until the queued `publish_at_utc` IST slot (`ctx.wait`), and uploads the Short (`privacy_status: public`).
  * **Ready Episodes in `episodes/schedule.json` (`19:30 IST` daily):**
    * `ep00-kabir-hidden-truth` — `2026-12-20 19:30 IST`
    * `ep01-tuta-hua-watch` — `2026-12-21 19:30 IST`
    * `ep02-do-rupaye-ki-chalk` — `2026-12-22 19:30 IST`
    * `ep03-khali-school-bag` — `2026-12-23 19:30 IST`
    * `ep05-airplane-window-hole` — `2026-12-24 19:30 IST`
    * `ep07-mangalyaan-450-crore` — `2026-12-25 19:30 IST`

## 2. Connect GitHub Actions to Zapier (`1`-Step Secret)

> Never commit your Catch Hook URL into public git files. Store it only in GitHub Repository Secrets.

1. Open **`https://github.com/DonGamer9107/shorts-factory/settings/secrets/actions`**.
2. Click **New repository secret**:
   * Name: `ZAPIER_WEBHOOK_URL`
   * Value: your active Catch Hook URL from Zapier.
3. Trigger a safe cloud check in **Actions → Build & Schedule Short via Zapier → Run workflow → `dry_run: true`** (or run `ep00-kabir-hidden-truth` with `dry_run: false` to arm tonight's `19:30 IST` upload).

## 3. Adding Instagram Reels Later (Zero Re-Render Needed)

Whenever your Instagram account is switched to **Professional → Business** and linked to a **Facebook Page**, re-connect **Instagram for Business** in Zapier and ask Antigravity to add the `publish-instagram-reel` step back into a new workflow draft.
