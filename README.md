# Shorts Factory — Automated English YouTube Shorts (+ Hourly Control Room & Season 2)

Built with **story-shorts-studio** (deterministic `1080×1920 @ 30fps` HTML5 Canvas + `-14.0 LUFS` audio master + `YHIGH < 245` glare guard) and **zero-keyframe-director** Playwright collision audits, automated end-to-end via **GitHub Actions**, **GitHub Releases**, and **Zapier Workflows**.

> **Zero-Secret Rule:** Creative voice synthesis (natural English `en-US-AndrewNeural` via `scripts/tts_free.py`, plus optional monthly HeyGen English Hero swaps) happens at build/generation time. **All uploading and scheduling runs purely through GitHub Releases + Zapier Workflows with zero upload secrets.**

## Live Hourly Control Room Dashboard

* **Dashboard UI ([docs/index.html](docs/index.html)):** Open directly locally (`file://` or `http://127.0.0.1:8765/`) or via GitHub Pages (`main` `/docs` folder). Pulls the hourly snapshot + live GitHub API updates across all **`71` episodes (`ep00`–`ep70`)**, releases, workflow runs, git commits, Zapier wait slots, HeyGen resets, and expansion roadmap.
* **Hourly Cloud Updater ([update-dashboard.yml](.github/workflows/update-dashboard.yml)) — Every Hour (`0 * * * *`) + on Release / Push:** Runs [scripts/build_dashboard.py](scripts/build_dashboard.py) (`--fetch-github`) and commits updated `docs/data/status.json` & `docs/data/status.js` cleanly with `[skip ci]`.

## Autonomous Cloud Loops (Works With Laptop Closed — 12-Hour Dual-Peak Cadence)

Backed by live channel analytics on `@divy_kakadiya_official` (**India `48.4%`**, **US `15.6%`**, **Philippines `4.5%`**, **Indonesia `2.2%`**, **Canada `1.7%`**; **Realtime IST evening spikes `18:30–22:30 IST`**):

* **`07:30 IST` (`02:00 UTC`):** Catches **US evening (`9:00 PM EST` / `6:00 PM PST`)**, **Philippines `10:00 AM`**, and **India morning commute**.
* **`19:30 IST` (`14:00 UTC`):** Matches verified **`18:30–22:30 IST` India prime evening peak** plus **US morning (`9:00 AM EST`)** and **UK/EU afternoon (`14:00 GMT`)**.

1. **12-Hour Cloud Producer ([auto-produce-episodes.yml](.github/workflows/auto-produce-episodes.yml)) — `00:00 & 12:00 UTC` (`05:30 & 17:30 IST`)**:
   - Reads [episodes/next_month_slate.json](episodes/next_month_slate.json) and keeps at least `8` upcoming episodes materialized, asset-audited (`scripts/asset-audit.mjs`), Playwright layout-checked (`scripts/layout-check.mjs --every 0.1`), and marked `"ready"` in [episodes/schedule.json](episodes/schedule.json), committing `[skip ci]`.
2. **12-Hour Cloud Builder & Release Publisher ([shorts-factory.yml](.github/workflows/shorts-factory.yml)) — `00:30 & 12:30 UTC` (`06:00 & 18:00 IST`)**:
   - Ensures an unreleased `"ready"` Short exists, renders `1080×1920 @ 30fps` MP4 + `-14.0 LUFS` / `-2.0 dBTP` master audio + `qa_verify.py` verification (`dist/publish_payload.json`), and publishes a GitHub Release (`short-<id>-<slug>`).
3. **Zapier Workflow ([zapier/workflow_design.ts](zapier/workflow_design.ts))**:
   - Triggers automatically on **GitHub → New Release** and uploads directly into **YouTube Studio Scheduled** (`privacy_status: "private"` + `publish_at: payload.publish_at_utc` for `07:30` / `19:30 IST`) on `@divy_kakadiya_official`, with immediate fallback if a slot is already due.

## Active 71-Episode Horizon (`2026-12-20` – `2027-01-25`)

* **Launch & Early Wave (`2026-12-20` – `2026-12-25`, `ep00`–`ep09`):** `ep00`, `ep01`, `ep02`, `ep04` live on YouTube; `ep06` (`Dec 23 07:30`), `ep03` (`Dec 23 19:30`), `ep08` (`Dec 24 07:30`), `ep05` (`Dec 24 19:30`), `ep09` (`Dec 25 07:30`), `ep07` (`Dec 25 19:30`).
* **Next Ready Buffer (`2026-12-26` – `2027-01-02`, `ep10`–`ep25`):** Materialized, TTS-synthesized (`en-US-AndrewNeural`), and Playwright collision-verified (`16` ready episodes with `ep09`–`ep12` MP4s already released on GitHub, covering Mona Lisa 1911 Theft, 15-Min CSV Proof, Swollen Battery Safety, Dad's Bicycle Hero, Hourglass Sand Physics, Pac-Man 4-Ghost AI, Factory Pipe U-Loops, Twin Fingerprints, UK Halftime `2.8 GW` Surge, `1949` MONIAC Water Computer).
* **Planned Runway (`2027-01-03` – `2027-01-25`, `ep26`–`ep70`):** `45` remaining 12-hour English episodes in [episodes/next_month_slate.json](episodes/next_month_slate.json) covering Bridge Finger Teeth, N64 `320x240` Blur, Snowball Earth, `$5/day` & `10 pages/day` CSV proofs, Aircraft Nitrogen Tires, and Wave 2 stories.
* **Future Roadmap & "Other Plans":** See [ROADMAP_OTHER_PLANS.md](ROADMAP_OTHER_PLANS.md) for HeyGen monthly hero quota upgrades (`2026-12-31` & `2027-01-31`), Instagram Reels reactivation steps, and Season 3 (`ep71+` starting `2027-01-25 19:30 IST`).
