# Shorts Factory — Master Expansion & "Other Plans" Roadmap (Dec 2026 – Jan 2027+)

Everything stays **zero-secret** for distribution: creative audio/visual assembly happens locally or in GitHub Actions, while **GitHub Releases + Zapier (`YouTube Shorts Scheduler`)** handles 100% of publishing and scheduling on a **12-hour global dual-peak cadence (`07:30 IST` / `02:00 UTC` & `19:30 IST` / `14:00 UTC`)**.

---

## 1. Two-Layer Autonomous Production Architecture (Works With Laptop Closed)

1. **12-Hour Cloud Producer (`.github/workflows/auto-produce-episodes.yml`) — `00:00 & 12:00 UTC` (`05:30 & 17:30 IST`)**:
   - Runs 30 minutes before each release cron.
   - Checks released tags on GitHub Releases, keeps `episodes/schedule.json` synced, and calls `python scripts/generate_episode.py --maintain-buffer 8` so **at least 8 upcoming verified episodes (`4` days at 2x/day)** are always materialized and `status="ready"` (`asset-audit.mjs` + Playwright `layout-check.mjs --every 0.1` clean).
   - Commits newly prepared `episodes/<slug>/` + `episodes/schedule.json` cleanly with `[skip ci]`.
2. **12-Hour Cloud Builder & Release Publisher (`.github/workflows/shorts-factory.yml`) — `00:30 & 12:30 UTC` (`06:00 & 18:00 IST`)**:
   - Zero-gap safety net ensures at least 1 `ready` unreleased Short exists, renders crisp `1080x1920 @ 30fps` HTML5 Canvas video + `-14.0 LUFS` / `-2.0 dBTP` headroom master audio + `qa_verify.py` glare check (`0` frames `YHIGH>=245`), and creates a GitHub Release (`short-<id>-<slug>`).
   - **Zapier (`01a28f36-b6ab-78b6-b827-1723669df6cc`)** catches `GitHub -> New Release` and uploads into YouTube Studio Scheduled (`privacy_status: "private"` + `publish_at: payload.publish_at_utc`) for the `07:30` / `19:30 IST` slot (`@divy_kakadiya_official`).
3. **Hourly Control Room Updater (`.github/workflows/update-dashboard.yml`) — Every Hour (`0 * * * *`) + on Release / Push**:
   - Rebuilds [docs/data/status.json](docs/data/status.json) & [docs/data/status.js](docs/data/status.js) with live GitHub commits, Actions runs, Releases, Zapier queue state, and schedule metrics for [docs/index.html](docs/index.html).
4. **Weekly Sunday Producer & Audit (`shorts-factory-monthly-maker` Antigravity Scheduled Automation — Sunday `10:00 IST`)**:
   - Audits past Zapier runs (`list_workflow_runs`), refills buffer if needed, refreshes facts via web research when planning new batches, and drafts **Season 3 (`2027-01-26+`)** once remaining unbuilt episodes drop below `7`.

---

## 2. Optimal 12-Hour Publish Windows & Outlier Integration (`ep02`–`ep70`)

Guided directly by **`Divy Kakadiya` live YouTube Studio Analytics**:
* **Audience Split (`Last 28d`):** India `48.4%`, United States `15.6%`, Philippines `4.5%`, Indonesia `2.2%`, Canada `1.7%` (`72.7%` mobile, `58.8%` age `25–34`).
* **Realtime IST Wave (`Last 48h`):** `18:30–19:30 IST` peak (`499` views) + sustained evening engagement through `22:30 IST`.
* **`07:30 IST` (`02:00 UTC`):** Catches **US prime evening (`21:00 EST` / `18:00 PST`)**, **Philippines `10:00 AM`**, and **India morning commute**.
* **`19:30 IST` (`14:00 UTC`):** Hits the verified **India prime evening wave** + **US East morning (`09:00 EST`)** + **UK/EU afternoon (`14:00 GMT`)**.
* **Frame-0 Poster Badges (`46px` impact headline on `shot === 0`):** Every episode (`ep02`–`ep70`) opens Frame 0 with an immediate 2–4 word high-contrast mystery hook layered cleanly with a split Red-X vs Teal-Check diagram and Beat-0 curiosity question.
* **Scheduled 12h Outlier + Science Slate (`ep11`–`ep70`, `2026-12-27` → `2027-01-25` — 60 Episodes):**
  * **Wave 1 (`ep11`–`ep42`, `2026-12-27`–`2027-01-11`):** Swollen Battery (`ep11`), Dad’s Old Bike (`ep12`), Hourglass Sand Janssen Effect (`ep13`), Pac-Man 4-Ghost AI (`ep16`), Factory Pipe U-Loops (`ep19`), UK Halftime `2.8 GW` Surge (`ep21`), `1949` MONIAC Water Computer (`ep23`), `$5/day` 3,650-Row CSV (`ep38`), Popcorn `135 PSI` (`ep39`).
  * **Wave 2 (`ep43`–`ep70`, `2027-01-12`–`2027-01-25`, 28 Episodes):** Bridge Metal Finger Teeth (`ep44`), N64 `320x240` `4 KB` 3-Point Blur (`ep45`), Huronian Snowball Earth (`ep47`), Konark `1250 CE` Sun Wheel (`ep48`), Aircraft `200 PSI` Nitrogen Tires (`ep49`), `10 Pages/Day` `365-Row` CSV Proof (`ep56`), Underwater Sound `4.3x` Speed (`ep57`), Coned Train Wheel Self-Steering (`ep64`), and Scotch-Tape Graphene 2010 Nobel (`ep69`).

---

## 3. HeyGen Monthly Hero Strategy (Zero Upload Secrets, Creative Voice Only)

* **Never use HeyGen for uploading or scheduling.** Use HeyGen purely as a voice/creative upgrade inside `episodes/<slug>/audio/vo_raw.wav` when monthly credits refresh:
  * **Quota Reset #1 — `2026-12-31`:** Flagship post-reset story `ep25-late-night-cab-driver` (`2027-01-03 07:30 IST`), plus optional `ep31` (`2027-01-06`). Clean `en-US-AndrewNeural` audio is already built as guaranteed zero-downtime fallback.
  * **Quota Reset #2 — `2027-01-31`:** Season 3 (`ep71+`) Hero Story upgrade once drafted.
* All other 12h science/mystery/mind-game/CSV episodes run reliably in natural English via `scripts/tts_free.py` (`en-US-AndrewNeural`) with zero credit risk.

---

## 4. Instagram Reels Expansion Plan (Pre-Wired, Ready When You Are)

Every episode (`ep00` through `ep70`) **already builds Instagram-ready captions** inside `episode.json` (`instagram.caption`) and `publish_payload.json`. YouTube-only mode stays active until you flip the switch:

1. Open the Instagram app → Switch your account type to **Business** (note: Meta's API requires Business rather than Personal, and Business linked to a Facebook Page).
2. Link your Instagram Business account to a **Facebook Page** via **Meta Business Suite**.
3. Reconnect **Instagram for Business** at `https://zapier.com/app/connections`.
4. Ask Antigravity `"add Instagram back"` → it deploys a new Zapier version adding `Instagram Publish Reel` right after the YouTube upload using the exact same GitHub Release MP4 URL (`0` GitHub secrets added).

---

## 5. Season 3 Horizon (`2027-01-26+`) & Weekly Retention Audit

1. **YouTube Studio Retention Check (Every Sunday):** Compare `Side-Quest` comment engagement, `07:30 IST` vs `19:30 IST` regional reach, and 3-second swipe-away rates across `story`, `science`, `mind_game`, and `csv_math` pillars in `episodes/schedule.json`, doubling down on the winning outlier styles for Season 3 (`ep71+` starting `2027-01-26`).
2. **Audio & Visual Variety:** Keep crisp `#F1F5F9` / `#E2E8F0` off-whites capped below `YHIGH=245` glare threshold and target total duration tightly between `26s–38s` for maximum loop completion.
