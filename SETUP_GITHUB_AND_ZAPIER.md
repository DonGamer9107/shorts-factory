# GitHub + Zapier Setup Guide (Zero-Secret 12-Hour YouTube Shorts Automation)

Everything runs hands-free in the cloud with **zero manual GitHub Secrets or laptop uptime required**:
1. **Hourly Dashboard Updater ([.github/workflows/update-dashboard.yml](.github/workflows/update-dashboard.yml))** wakes up every hour (`0 * * * *`), on releases, and on pushes to rebuild [docs/data/status.json](docs/data/status.json) & [docs/data/status.js](docs/data/status.js) for the live **Control Room Dashboard** ([docs/index.html](docs/index.html)).
2. **12-Hour Cloud Producer ([.github/workflows/auto-produce-episodes.yml](.github/workflows/auto-produce-episodes.yml))** wakes up every 12h at `00:00 & 12:00 UTC` (`05:30 & 17:30 IST`), syncs released tags in `episodes/schedule.json`, and calls `python scripts/generate_episode.py --maintain-buffer 8` so the next `8` planned **English** episodes from `episodes/next_month_slate.json` are synthesized (`en-US-AndrewNeural`), static/Playwright-verified (`asset-audit.mjs` + `layout-check.mjs`), and pushed with `[skip ci]`.
3. **12-Hour Cloud Builder & Release Publisher ([.github/workflows/shorts-factory.yml](.github/workflows/shorts-factory.yml))** wakes up every 12h at `00:30 & 12:30 UTC` (`06:00 & 18:00 IST`), maintains at least `1` ready unreleased episode, renders & QA-verifies (`-14.0 LUFS` / `-2.0 dBTP`, `1080×1920 @ 30fps`, `0` glare frames), and publishes a **GitHub Release** (`short-<id>-<slug>`).
4. **Zapier (`YouTube Shorts Scheduler`)** watches **GitHub → New Release** on `DonGamer9107/shorts-factory` automatically and schedules directly in YouTube Studio (`privacy_status: "private"` + `publish_at: payload.publish_at_utc` for `07:30 IST` & `19:30 IST`) on `@divy_kakadiya_official`.

## Live Links & 12-Hour Horizon (`2026-12-20` → `2027-01-25`)

* **GitHub Repository:** `https://github.com/DonGamer9107/shorts-factory`
* **Live Zapier Workflow (`YouTube Shorts Scheduler`):** `https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc`
* **Active Horizon:** `71` Shorts on an unbroken 12-hour global dual-peak cadence (`07:30 IST` US Evening/PH/IN Morning + `19:30 IST` IN Prime Evening/US Morning, ending `2027-01-25 07:30 IST`):
  * `ep00`, `ep01`, `ep02`, `ep04` (`2026-12-20` – `2026-12-22 19:30 IST`): **Published live** on YouTube (`RfZdbFLAuSk`, `kWof0qEGaRU`, `t-dU6ruKsEc`, `uGtT6VHQSU0`).
  * `ep06`, `ep03`, `ep08`, `ep05`, `ep09`, `ep07` (`2026-12-23 07:30 IST` → `2026-12-25 19:30 IST`): Interleaved across YouTube Studio Scheduled (`ep06`, `ep08` mornings), Zapier (`ep03`, `ep05`, `ep07` evenings), and GitHub Release MP4 (`ep09` `Dec 25 07:30 IST`).
  * `ep10`–`ep25` (`2026-12-26 07:30 IST` → `2027-01-02 19:30 IST`): **Materialized, TTS-synthesized (`en-US-AndrewNeural`), and Playwright-verified (`ep10`–`ep12` MP4s already released on GitHub)**.
  * `ep26`–`ep70` (`2027-01-03 07:30 IST` → `2027-01-25 07:30 IST`): Planned remaining 45 English episodes across Wave 1 & Wave 2.
* **Future Expansion (`Season 3 Jan 26+`, HeyGen Hero Upgrades & Instagram Reels):** See [ROADMAP_OTHER_PLANS.md](ROADMAP_OTHER_PLANS.md).

## Adding Instagram Reels Later

Whenever you link an Instagram **Business** account to a **Facebook Page** and re-connect **Instagram for Business** in Zapier, tell Antigravity `"add Instagram back"` and it will add the Reel publish step into a new Zapier version with zero changes to GitHub Secrets.
