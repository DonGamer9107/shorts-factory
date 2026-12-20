# Shorts Factory — Master Expansion & "Other Plans" Roadmap (Dec 2026 – Feb 2027+)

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
3. **Weekly Sunday Producer & Audit (`shorts-factory-monthly-maker` Antigravity Scheduled Automation — Sunday `10:00 IST`)**:
   - Once enabled by the user, audits past Zapier runs (`list_workflow_runs`), refills buffer if needed, refreshes facts via web research when planning new batches, and alerts/drafts **Season 2 (`2027-02-01+`)** once remaining unbuilt episodes drop below `7`.

---

## 2. HeyGen Monthly Hero Strategy (Zero Upload Secrets, Creative Voice Only)

* **Never use HeyGen for uploading or scheduling.** Use HeyGen purely as a voice/creative upgrade inside `episodes/<slug>/audio/vo_raw.wav` when monthly credits refresh:
  * **Quota Reset #1 — `2026-12-31`:** Flagship New Year Premiere `ep12-papa-ki-purani-cycle` (`2027-01-01 19:30 IST`, flagged `heygen_hero: true` in `episodes/schedule.json`). Note: a clean `hi-IN-MadhurNeural` version is already prepared as guaranteed zero-downtime fallback; swapping `vo_raw.wav` + `vo_raw.json` before `2027-01-01 12:00 UTC` automatically upgrades the final CI release!
  * **Quota Reset #2 — `2027-01-31`:** Upgrade `ep42-jan-finale-blank-cheque` (`2027-01-31`) or **Season 2 Day 1 Premiere (`2027-02-01`)** with HeyGen `Rajan` voice.
* All other daily science/mystery/mind-game episodes run reliably on `scripts/tts_free.py` (`hi-IN-MadhurNeural`) with zero credit risk.

---

## 3. Instagram Reels Expansion Plan (Pre-Wired, Ready When You Are)

Every episode (`ep00` through `ep42`) **already builds Instagram-ready captions** inside `episode.json` (`instagram.caption`) and `publish_payload.json`. YouTube-only mode stays active until you flip the switch:

1. Open the Instagram app → Switch your account type to **Business** (note: Meta's API requires Business rather than Personal, and Business linked to a Facebook Page).
2. Link your Instagram Business account to a **Facebook Page** via **Meta Business Suite**.
3. Reconnect **Instagram for Business** at `https://zapier.com/app/connections`.
4. Ask Antigravity `"add Instagram back"` → it deploys a new Zapier version adding `Instagram Publish Reel` right after the YouTube upload using the exact same GitHub Release MP4 URL (`0` GitHub secrets added).

---

## 4. February 2027 Season 2 Slate Blueprint (`2027-02-01` – `2027-02-28`, 28 Episodes)

Season 1 wraps on `2027-01-31` (`ep42-jan-finale-blank-cheque`, closing with `"COMMENT NEXT TOPIC FOR FEB 2027 · SUBSCRIBE NOW!"`). Season 2 locks into a repeatable 4-pillar weekly cycle so viewer habit + retention compound:

| Weekly Day | Pillar | Hook Style & Audience Quest | Example Feb 2027 Concepts |
|---|---|---|---|
| **Mon** | Emotional Story Twist | Middle-class/Indian empathy hook + assumption flip + `"100%"` / heart comment + Tues preview | Tiffin Box Exchange, Auto Driver's Night Shift, Library Book Bookmark |
| **Tue** | Everyday Science (`search_web` verified) | "Everyone thinks X, physics says Y" + visual myth-bust + Like-if-new-fact quest | Why Airplane Tyres Don't Burst on Landing, Why Tea Cools Faster in a Saucer, Why Fridge Magnets Only Stick One Way |
| **Wed** | Mind-Game / Illusion Test | 3-second fast visual challenge (`PAUSE NAHIN KARNA`) + `"TRICKED"` vs `"CAUGHT IT"` poll | Stroop Color Trap, Motion-Induced Blindness Dot, Impossible Triangle Illusion |
| **Thu** | India History & Space Pride | Underdog true date + exact number visual (`ISRO` / Ancient Tech) + `"JAI HIND"` comment + Fri CSV preview | Jaipur Jantar Mantar Samrat Yantra (2-sec sundial accuracy), Aryabhata / Sushruta, Chandrayaan-4 Next Step |
| **Fri** | Real CSV / Habit Math Proof | Real generated `data/*.csv` row counter on screen (`0` fake numbers) + `"SAVE"` / calculator quest | ₹50/Day Chai vs Index SIP (15 yrs), 10 Pages/Day = 18 Books/Year, 1% Daily Sleep Debt Math |
| **Sat** | Viral Myth vs Chemistry | Common household myth debunked with clean molecular canvas diagram + Share/Save quest | Does Cold Water Freeze Faster (Mpemba)?, Why Cut Apple Turns Brown (Polyphenol Oxidase), Why Chilli Burns (Capsaicin TRPV1) |
| **Sun** | Mini-Mystery Cliffhanger | 2-part micro-riddle connecting cleanly into Monday's answer (drives Subscribe for Part 2!) | Locked Suitcase Code Riddle, Train Crossing Paradox, Zero-Gravity Candle Flame |

---

## 5. Growth & Feedback Loop (After Month 1)

1. **YouTube Studio Retention Check (Every Sunday):** Compare `Side-Quest` comment engagement across `story`, `science`, `mind_game`, and `csv_proof` pillars in `episodes/schedule.json`. Double down on top 2 retention winners in Season 2 scripts.
2. **Audio & Visual Variety:** Rotate accent palettes cleanly (keeping crisp off-whites `#F1F5F9` / `#E2E8F0` capped below `YHIGH=245` glare threshold) and keep total duration crisp around `22s–36s` so loop completion rate stays high.
