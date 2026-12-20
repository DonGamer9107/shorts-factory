# Shorts Factory — Automated English YouTube Shorts (+ Hourly Control Room & Season 2)

Built with **story-shorts-studio** (deterministic `1080×1920 @ 30fps` HTML5 Canvas + `-14.0 LUFS` audio master + `YHIGH < 245` glare guard) and **zero-keyframe-director** Playwright collision audits, automated end-to-end via **GitHub Actions**, **GitHub Releases**, and **Zapier Workflows**.

> **Zero-Secret Rule:** Creative voice synthesis (natural English `en-US-AndrewNeural` via `scripts/tts_free.py`, plus optional monthly HeyGen English Hero swaps) happens at build/generation time. **All uploading and scheduling runs purely through GitHub Releases + Zapier Workflows with zero upload secrets.**

## Live Hourly Control Room Dashboard

* **Dashboard UI ([docs/index.html](docs/index.html)):** Open directly locally (`file://`) or via GitHub Pages (`main` `/docs` folder). Pulls the hourly snapshot + live GitHub API updates (all `43` episodes, releases, workflow runs, git commits, Zapier wait slots, HeyGen resets, and Season 2 roadmap).
* **Hourly Cloud Updater ([update-dashboard.yml](.github/workflows/update-dashboard.yml)) — Every Hour (`0 * * * *`) + on Release / Push:** Runs [scripts/build_dashboard.py](scripts/build_dashboard.py) (`--fetch-github`) and commits updated `docs/data/status.json` & `docs/data/status.js` cleanly with `[skip ci]`.

## Autonomous Cloud Loops (Works With Laptop Closed)

1. **Daily Cloud Producer ([auto-produce-episodes.yml](.github/workflows/auto-produce-episodes.yml)) — `09:00 UTC` (`14:30 IST`)**:
   - Reads [episodes/next_month_slate.json](episodes/next_month_slate.json) and keeps at least `5` upcoming episodes materialized, asset-audited (`scripts/asset-audit.mjs`), Playwright layout-checked (`scripts/layout-check.mjs --every 0.1`), and marked `"ready"` in [episodes/schedule.json](episodes/schedule.json), committing `[skip ci]`.
2. **Daily Cloud Builder & Release Publisher ([shorts-factory.yml](.github/workflows/shorts-factory.yml)) — `12:00 UTC` (`17:30 IST`)**:
   - Ensures an unreleased `"ready"` Short exists, renders `1080×1920 @ 30fps` MP4 + `-14.0 LUFS` master audio + `qa_verify.py` verification (`dist/publish_payload.json`), and publishes a GitHub Release (`short-<id>-<slug>`).
3. **Zapier Workflow ([zapier/workflow_design.ts](zapier/workflow_design.ts))**:
   - Triggers automatically on **GitHub → New Release**, waits cleanly (`ctx.wait`) until the queued `19:30 IST` slot, and uploads the Short publicly to YouTube (`@divy_kakadiya_official`).

## Next Month & Expansion Plans

* **Dec 20 – Dec 30, 2026 (`ep00`–`ep10`):** Season 1 Launch Wave (`ep00` published live on YouTube; `ep01`–`ep10` converted to crisp English & ready).
* **Dec 31, 2026 – Jan 31, 2027 (`ep11`–`ep42`):** 32 consecutive daily episodes planned in [episodes/next_month_slate.json](episodes/next_month_slate.json) with autonomous generation via [scripts/generate_episode.py](scripts/generate_episode.py).
* **Future Roadmap & "Other Plans":** See [ROADMAP_OTHER_PLANS.md](ROADMAP_OTHER_PLANS.md) for HeyGen monthly hero quota upgrades (`2026-12-31` & `2027-01-31`), Instagram Reels reactivation steps, and February 2027 Season 2.
