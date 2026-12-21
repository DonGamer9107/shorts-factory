# Shorts Factory — Master Expansion & "Other Plans" Roadmap (Dec 2026 – Mar 2027+)

Everything stays **zero-secret** for distribution: creative audio/visual assembly happens locally or in GitHub Actions, while **GitHub Releases + Zapier (`YouTube Shorts Scheduler`)** handles 100% of publishing and scheduling (`19:30 IST` daily).

---

## 1. Two-Layer Autonomous Production Architecture (Works With Laptop Closed)

1. **Daily Cloud Producer (`.github/workflows/auto-produce-episodes.yml`) — `09:00 UTC` (`14:30 IST`)**:
   - Runs before the daily publisher cron (`12:00 UTC`).
   - Checks released tags on GitHub Releases (`gh release list --limit 500`), keeps `episodes/schedule.json` synced, and calls `python scripts/generate_episode.py --maintain-buffer 5` so **at least 5 upcoming verified episodes** are always materialized and `status="ready"` (`asset-audit.mjs` + Playwright `layout-check.mjs --every 0.1` clean).
   - Commits newly prepared `episodes/<slug>/` + `episodes/schedule.json` cleanly with `[skip ci]`.
2. **Daily Cloud Builder & Release Publisher (`.github/workflows/shorts-factory.yml`) — `12:00 UTC` (`17:30 IST`)**:
   - Zero-gap safety net ensures at least 1 `ready` unreleased Short exists, renders crisp `1080x1920 @ 30fps` HTML5 Canvas video + `-14.0 LUFS` / `-1.0 dBTP` master audio + `qa_verify.py` glare check (`0` frames `YHIGH>=245`), and creates a GitHub Release (`short-<id>-<slug>`).
   - **Zapier (`01a28f36-b6ab-78b6-b827-1723669df6cc`)** catches `GitHub -> New Release`, sleeps (`ctx.wait`) to the `19:30 IST` slot, and publishes publicly to YouTube (`@divy_kakadiya_official`).
3. **Hourly Control Room Updater (`.github/workflows/update-dashboard.yml`) — Every Hour (`0 * * * *`) + on Release / Push**:
   - Rebuilds [docs/data/status.json](docs/data/status.json) & [docs/data/status.js](docs/data/status.js) with live GitHub commits, Actions runs, Releases, Zapier queue state, and schedule metrics for [docs/index.html](docs/index.html).
4. **Weekly Sunday Producer & Audit (`shorts-factory-monthly-maker` Antigravity Scheduled Automation — Sunday `10:00 IST`)**:
   - Once enabled by the user, audits past Zapier runs (`list_workflow_runs`), refills buffer if needed, refreshes facts via web research when planning new batches, and drafts **Season 3 (`2027-03-01+`)** once remaining unbuilt episodes drop below `7`.

---

## 2. High-CTR Frame-0 Hooks & YouTube Niche Outliers Integration (`ep02`–`ep70`)

Guided directly by the channel’s YouTube Studio **Research → Outliers in my niche** feed:
* **Frame-0 Poster Badges (`46px` impact headline on `shot === 0`):** Every unrendered episode (`ep02`–`ep70`) opens Frame 0 with an immediate 2–4 word high-contrast mystery hook (`ONLY RED CHASES YOU!`, `WHY NOT STRAIGHT?`, `NEVER SLOWS?`, `WATER COMPUTER?!`, `WHY BRIDGE TEETH?!`, `320X240 SECRET!`, `PLANT APOCALYPSE!`) layered cleanly with a split Red-X vs Teal-Check diagram and Beat-0 curiosity question.
* **Scheduled Outlier + Science Slate (`ep11`–`ep70`, `2026-12-31` → `2027-02-28` — 60 Re-Planned Daily Episodes):**
  * **Month 1 Upgraded (`ep11`–`ep42`, `2026-12-31`–`2027-01-31`):** Combines verified favorites (`ep11` Swollen Battery, `ep12` Dad’s Old Bike Hero, `ep37` Stars vs Planets, `ep38` `$5/day` 3,650-Row CSV, `ep39` Popcorn 135 PSI) with high-performing niche outliers: Hourglass Sand Janssen Effect (`ep13`), Pac-Man 4-Ghost AI (`ep16`), Factory Pipe U-Loops (`ep19`), UK Halftime `2.8 GW` Kettle Surge (`ep21`), `1949` MONIAC Water Computer (`ep23`), Outrun Sunset at `60°` Latitude (`ep26`), Copper Pipe Lenz’s Law Slow-Mo (`ep29`), and Brain Blink Suppression (`ep32`).
  * **Month 2 Season 2 (`ep43`–`ep70`, `2027-02-01`–`2027-02-28`, 28 Episodes):** Now **fully scripted, fact-checked, and queued in `episodes/next_month_slate.json` + `episodes/schedule.json`**, featuring Bridge Metal Finger Teeth (`ep44`), N64 `320x240` `4 KB` 3-Point Blur (`ep45`), Huronian Snowball Earth Plant Apocalypse (`ep47`), Konark `1250 CE` Sun Wheel (`ep48`), Aircraft `200 PSI` Nitrogen Tires (`ep49`), Cut Apple PPO & Lemon Chemistry (`ep51`), Chili Capsaicin `TRPV1 43°C` (`ep53`), Cathedral Glass Myth (`ep54`), `10 Pages/Day = ~15 Books/Yr` `365-Row` CSV Proof (`ep56`), Underwater Sound `4.3x` Speed (`ep57`), Microwave Faraday Mesh (`ep59`), Coned Train Wheel Self-Steering (`ep64`), and Scotch-Tape Graphene 2010 Nobel (`ep69`).

---

## 3. HeyGen Monthly Hero Strategy (Zero Upload Secrets, Creative Voice Only)

* **Never use HeyGen for uploading or scheduling.** Use HeyGen purely as a voice/creative upgrade inside `episodes/<slug>/audio/vo_raw.wav` (using a natural English voice) when monthly credits refresh:
  * **Quota Reset #1 — `2026-12-31`:** Flagship New Year Premiere `ep12-papa-ki-purani-cycle` (`2027-01-01 19:30 IST`, flagged `heygen_hero: true` in `episodes/schedule.json`). Note: a clean English `en-US-AndrewNeural` version is already prepared as guaranteed zero-downtime fallback; swapping `vo_raw.wav` + `vo_raw.json` before `2027-01-01 12:00 UTC` automatically upgrades the final CI release!
  * **Quota Reset #2 — `2027-01-31`:** Season 2 Opener `ep43-feb-opener-morning-express` (`2027-02-01 19:30 IST`, flagged `heygen_hero: true` in `episodes/schedule.json`).
* All other daily science/mystery/mind-game/CSV episodes run reliably in natural English via `scripts/tts_free.py` (`en-US-AndrewNeural`) with zero credit risk.

---

## 4. Instagram Reels Expansion Plan (Pre-Wired, Ready When You Are)

Every episode (`ep00` through `ep70`) **already builds Instagram-ready captions** inside `episode.json` (`instagram.caption`) and `publish_payload.json`. YouTube-only mode stays active until you flip the switch:

1. Open the Instagram app → Switch your account type to **Business** (note: Meta's API requires Business rather than Personal, and Business linked to a Facebook Page).
2. Link your Instagram Business account to a **Facebook Page** via **Meta Business Suite**.
3. Reconnect **Instagram for Business** at `https://zapier.com/app/connections`.
4. Ask Antigravity `"add Instagram back"` → it deploys a new Zapier version adding `Instagram Publish Reel` right after the YouTube upload using the exact same GitHub Release MP4 URL (`0` GitHub secrets added).

---

## 5. Season 3 Horizon (`2027-03-01+`) & Weekly Retention Audit

1. **YouTube Studio Retention Check (Every Sunday):** Compare `Side-Quest` comment engagement and 3-second swipe-away rates across `story`, `science`, `mind_game`, and `csv_math` pillars in `episodes/schedule.json`, doubling down on the winning outlier styles for March Season 3 (`ep71+`).
2. **Audio & Visual Variety:** Keep crisp `#F1F5F9` / `#E2E8F0` off-whites capped below `YHIGH=245` glare threshold and target total duration tightly between `26s–38s` for maximum loop completion.
