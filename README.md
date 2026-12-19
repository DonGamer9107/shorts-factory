# Shorts Factory — Automated YouTube Shorts + Instagram Reels Pipeline

Built with **story-shorts-studio** (deterministic 1080×1920 @ 30fps HTML5 Canvas + `-14.0 LUFS` audio master) + **zero-keyframe-director** QA gates, automated via **GitHub Actions** and **Zapier Workflows**.

> Creative synthesis (optional HeyGen Hinglish voices & music/SFX) happens cleanly during episode authoring; **all uploading and scheduling happens through GitHub Releases + Zapier Workflows**.

## Repository Structure

- `episodes/schedule.json` — IST (`+05:30`) upload queue & publish slots
- `episodes/<slug>/` — Self-contained episode bundle (`episode.json`, `story.html`, `script.txt`, `storyboard.md`, `audio/`)
- `scripts/build_episode.py` — Runs `asset-audit`, `layout-check`, Playwright Canvas `render`, `-14 LUFS` `master_audio`, `qa_verify`, and emits `dist/publish_payload.json`
- `.github/workflows/shorts-factory.yml` — Runs on manual dispatch or daily cron (`17:30 IST`), attaches verified MP4s to a GitHub Release, and sends metadata + direct release MP4 URL to Zapier (`ZAPIER_WEBHOOK_URL`)
- `zapier/workflow_design.ts` — Reference Next Gen Zapier Durable Workflow (`Webhooks by Zapier Catch Hook` -> `ctx.wait` until IST slot -> `YouTube Upload Video` + `Instagram for Business Publish Video`)
