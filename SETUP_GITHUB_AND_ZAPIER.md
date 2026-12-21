# GitHub + Zapier Setup Guide (Zero-Secret YouTube Shorts Automation)

Everything runs hands-free in the cloud with **zero manual GitHub Secrets or laptop uptime required**:
1. **Hourly Dashboard Updater ([.github/workflows/update-dashboard.yml](.github/workflows/update-dashboard.yml))** wakes up every hour (`0 * * * *`), on releases, and on pushes to rebuild [docs/data/status.json](docs/data/status.json) & [docs/data/status.js](docs/data/status.js) for the live **Control Room Dashboard** ([docs/index.html](docs/index.html)).
2. **Daily Cloud Producer ([.github/workflows/auto-produce-episodes.yml](.github/workflows/auto-produce-episodes.yml))** wakes up daily at `09:00 UTC` (`14:30 IST`), syncs released tags in `episodes/schedule.json`, and calls `python scripts/generate_episode.py --maintain-buffer 5` so the next `5` planned **English** episodes from `episodes/next_month_slate.json` are synthesized (`en-US-AndrewNeural`), static/Playwright-verified (`asset-audit.mjs` + `layout-check.mjs`), and pushed with `[skip ci]`.
3. **Daily Cloud Builder & Release Publisher ([.github/workflows/shorts-factory.yml](.github/workflows/shorts-factory.yml))** wakes up daily at `12:00 UTC` (`17:30 IST`), maintains at least `1` ready unreleased episode, renders & QA-verifies (`-14.0 LUFS`, `1080×1920 @ 30fps`, `0` glare frames), and publishes a **GitHub Release** (`short-<id>-<slug>`).
4. **Zapier (`YouTube Shorts Scheduler`)** watches **GitHub → New Release** on `DonGamer9107/shorts-factory` automatically, sleeps via `ctx.wait` until the queued `19:30 IST` slot, and uploads the Short publicly to YouTube (`@divy_kakadiya_official`).

## Live Links & Horizon (`2026-12-20` → `2027-02-28`)

* **GitHub Repository:** `https://github.com/DonGamer9107/shorts-factory`
* **Live Zapier Workflow (`YouTube Shorts Scheduler`):** `https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc`
* **Active Horizon:** `71` daily Shorts (`19:30 IST` daily through `2027-02-28`):
  * `ep00-kabir-hidden-truth` (`2026-12-20 19:30 IST`): **Published live** on YouTube (`https://www.youtube.com/watch?v=RfZdbFLAuSk`).
  * `ep01-tuta-hua-watch` (`2026-12-21 19:30 IST`): Released on GitHub (`short-ep01-ep01-tuta-hua-watch`), queued in Zapier (`en-US-AndrewNeural` + QA passed).
  * `ep02`–`ep19` (`2026-12-22` → `2027-01-08`): **Upgraded with high-CTR Frame-0 poster hooks (`ep02`–`ep10`) and newly generated English Outlier buffer (`ep11`–`ep19` including `ep13` Hourglass Sand, `ep16` Pac-Man Ghost AI, and `ep19` Why Pipes Never Go Straight) — all Playwright-verified `ready`**.
  * `ep20`–`ep70` (`2027-01-09` → `2027-02-28`): Re-planned 51 remaining daily English episodes spanning Month 1 (`ep20`–`ep42`) and Season 2 (`ep43`–`ep70`), featuring UK Halftime `2.8 GW` Surge, `1949` MONIAC Water Computer, Outrun Sunset, Bridge Metal Teeth, N64 `320x240` Blur, Snowball Earth, Aircraft `200 PSI` Nitrogen Tires, and both `$5/day` (`ep38`) + `10 pages/day` (`ep56`) verified CSV proofs.
* **Future Expansion (`Season 3 Mar 2027`, HeyGen Hero Upgrades & Instagram Reels):** See [ROADMAP_OTHER_PLANS.md](ROADMAP_OTHER_PLANS.md).

## Adding Instagram Reels Later

Whenever you link an Instagram **Business** account to a **Facebook Page** and re-connect **Instagram for Business** in Zapier, tell Antigravity `"add Instagram back"` and it will add the Reel publish step into a new Zapier version with zero changes to GitHub Secrets.
