# GitHub + Zapier Setup Guide (Zero-Secret YouTube Shorts Automation)

Everything runs hands-free with **zero manual GitHub Secrets or button clicks**:
1. Pushing episodes or waiting for the daily `17:30 IST` (`12:00 UTC`) GitHub Actions cron builds & QA-verifies the next `ready` Short and publishes it as a GitHub Release.
2. **Zapier (`YouTube Shorts Scheduler`)** watches **GitHub → New Release** on `DonGamer9107/shorts-factory` automatically, sleeps via `ctx.wait` until the queued `19:30 IST` slot, and uploads the Short publicly to YouTube (`@divy_kakadiya_official`).

## Live Links & Queue

* **GitHub Repository:** `https://github.com/DonGamer9107/shorts-factory`
* **Live Zapier Workflow (`YouTube Shorts Scheduler`):** `https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc`
* **Queued Daily Shorts (`19:30 IST`):**
  * `ep00-kabir-hidden-truth` — `2026-12-20 19:30 IST`
  * `ep01-tuta-hua-watch` — `2026-12-21 19:30 IST`
  * `ep02-do-rupaye-ki-chalk` — `2026-12-22 19:30 IST`
  * `ep03-khali-school-bag` — `2026-12-23 19:30 IST`
  * `ep05-airplane-window-hole` — `2026-12-24 19:30 IST`
  * `ep07-mangalyaan-450-crore` — `2026-12-25 19:30 IST`

## Adding Instagram Reels Later

Whenever you link an Instagram **Business** account to a **Facebook Page** and re-connect **Instagram for Business** in Zapier, tell Antigravity `"add Instagram back"` and it will add the Reel publish step into a new Zapier version with zero changes to GitHub Secrets.
