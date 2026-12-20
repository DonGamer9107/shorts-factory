# GitHub + Zapier Setup Guide (Zero-Secret YouTube Shorts Automation)

Everything runs hands-free in the cloud with **zero manual GitHub Secrets or laptop uptime required**:
1. **Daily Cloud Producer ([.github/workflows/auto-produce-episodes.yml](.github/workflows/auto-produce-episodes.yml))** wakes up daily at `09:00 UTC` (`14:30 IST`), syncs released tags in `episodes/schedule.json`, and calls `python scripts/generate_episode.py --maintain-buffer 5` so the next `5` planned episodes from `episodes/next_month_slate.json` are always synthesized (`tts_free.py`), static/Playwright-verified (`asset-audit.mjs` + `layout-check.mjs`), and pushed with `[skip ci]`.
2. **Daily Cloud Builder & Release Publisher ([.github/workflows/shorts-factory.yml](.github/workflows/shorts-factory.yml))** wakes up daily at `12:00 UTC` (`17:30 IST`), maintains at least `1` ready unreleased episode, renders & QA-verifies (`-14.0 LUFS`, `1080×1920 @ 30fps`, `0` glare frames), and publishes a **GitHub Release** (`short-<id>-<slug>`).
3. **Zapier (`YouTube Shorts Scheduler`)** watches **GitHub → New Release** on `DonGamer9107/shorts-factory` automatically, sleeps via `ctx.wait` until the queued `19:30 IST` slot, and uploads the Short publicly to YouTube (`@divy_kakadiya_official`).

## Live Links & Horizon (`2026-12-20` → `2027-01-31`)

* **GitHub Repository:** `https://github.com/DonGamer9107/shorts-factory`
* **Live Zapier Workflow (`YouTube Shorts Scheduler`):** `https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc`
* **Active Horizon:** `43` daily Shorts scheduled (`19:30 IST` daily):
  * `ep00`–`ep10` (`2026-12-20` → `2026-12-30`): Hand-built launch wave (`ep00` live-queued on Zapier; `ep01`–`ep10` ready).
  * `ep11`–`ep42` (`2026-12-31` → `2027-01-31`): Automated next-month slate covering battery science, New Year story hero (`ep12`), phone corner physics, Republic Day Space Special (`ep37`), 3,650-day CSV compounding proof (`ep38`), and January Finale (`ep42`).
* **Future Expansion (`Feb 2027 Season 2`, HeyGen Hero Upgrades & Instagram Reels):** See [ROADMAP_OTHER_PLANS.md](ROADMAP_OTHER_PLANS.md).

## Adding Instagram Reels Later

Whenever you link an Instagram **Business** account to a **Facebook Page** and re-connect **Instagram for Business** in Zapier, tell Antigravity `"add Instagram back"` and it will add the Reel publish step into a new Zapier version with zero changes to GitHub Secrets.
