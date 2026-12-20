# Shorts Factory — Automated YouTube Shorts (+ Optional Reels) Pipeline

Built with **story-shorts-studio** (deterministic 1080×1920 @ 30fps HTML5 Canvas + `-14.0 LUFS` audio master) + **zero-keyframe-director** QA gates, automated cleanly via **GitHub Releases** and **Zapier Workflows**.

> Creative synthesis (HeyGen `Rajan` on `Ep 00–02`, free neural Hinglish `scripts/tts_free.py` on `Ep 03+`) happens at build time; **all uploading and scheduling runs through GitHub Releases + Zapier Workflows with zero manual secrets**.

## How It Runs Automatically

1. **GitHub Actions** ([shorts-factory.yml](.github/workflows/shorts-factory.yml)) runs on `push` to `episodes/` or daily at `12:00 UTC` (`17:30 IST`), renders & QA-verifies the next unreleased Short in [episodes/schedule.json](episodes/schedule.json), and publishes a **GitHub Release** attaching `<slug>.mp4` + JSON metadata in the release body.
2. **Zapier Workflow** ([zapier/workflow_design.ts](zapier/workflow_design.ts)) triggers automatically on **GitHub → New Release**, waits cleanly via `ctx.wait` until the target `19:30 IST` timestamp, and uploads the Short to YouTube.

## Beta Track: Interactive Side Quests

Experimental interactive CTA & mini-game Shorts (`Subscribe`, `Like`, `Comment`) live in [episodes/side_quests.json](episodes/side_quests.json) (`status: "beta"` so they never hijack the daily `Ep 01–07` queue until promoted):
- **`sq01-tap-the-circle-game`**: 3-level Hinglish cyber-arcade reflex game (`Tap The Circle Boss Fight`) guiding viewers through Double-Tap Like + Bottom-Left Subscribe zones + `"GG"` comment prompt.
