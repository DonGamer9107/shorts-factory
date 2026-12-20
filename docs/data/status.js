window.__SHORTS_DASHBOARD_DATA__ = {
  "schema_version": 1,
  "repo": "DonGamer9107/shorts-factory",
  "repo_url": "https://github.com/DonGamer9107/shorts-factory",
  "generated_at_utc": "2026-12-20T09:20:44Z",
  "generated_at_ist": "2026-12-20 14:50:44 IST",
  "timezone": "Asia/Kolkata (+05:30)",
  "default_publish_time_ist": "19:30",
  "horizon_end_ist": "2027-01-31T19:30:00+05:30",
  "summary": {
    "total_episodes": 43,
    "queued_to_zapier": 1,
    "ready": 15,
    "planned": 27,
    "released_on_github": 1,
    "heygen_hero_count": 4,
    "ready_runway_end_ist": "2027-01-04T19:30:00+05:30",
    "next_upcoming": {
      "id": "ep00",
      "slug": "ep00-kabir-hidden-truth",
      "title": "Bina Sach Jaane Judge Mat Karo | Kabir Ka Asli Sach",
      "publish_at_ist": "2026-12-20T19:30:00+05:30",
      "status": "queued_to_zapier"
    },
    "next_heygen_reset": {
      "reset_date": "2026-12-31",
      "target_ep": "ep12-papa-ki-purani-cycle",
      "publish_date": "2027-01-01",
      "note": "New Year Special (Rajan voice swap)"
    }
  },
  "automations": [
    {
      "id": "hourly-dashboard",
      "name": "Hourly Dashboard Sync",
      "cadence": "Every hour (:00) + on push/release",
      "layer": "GitHub Actions (Cloud)",
      "workflow_file": ".github/workflows/update-dashboard.yml",
      "last_run": null
    },
    {
      "id": "daily-producer",
      "name": "Daily Auto-Producer (5-Day Buffer)",
      "cadence": "09:00 UTC (14:30 IST) daily",
      "layer": "GitHub Actions (Cloud)",
      "workflow_file": ".github/workflows/auto-produce-episodes.yml",
      "last_run": null
    },
    {
      "id": "daily-release",
      "name": "Daily Build, QA & Release Publisher",
      "cadence": "12:00 UTC (17:30 IST) daily",
      "layer": "GitHub Actions (Cloud)",
      "workflow_file": ".github/workflows/shorts-factory.yml",
      "last_run": {
        "id": 50581232945,
        "name": "Build & Release Short for Zapier",
        "file": "shorts-factory.yml",
        "status": "completed",
        "conclusion": "success",
        "event": "push",
        "created_at": "2026-12-20T04:32:07Z",
        "created_at_ist": "2026-12-20 10:02:07 IST",
        "updated_at_ist": "2026-12-20 10:08:30 IST",
        "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50581232945"
      }
    },
    {
      "id": "zapier-scheduler",
      "name": "YouTube Shorts Scheduler",
      "cadence": "On GitHub Release -> waits to 19:30 IST",
      "layer": "Zapier (@divy_kakadiya_official)",
      "url": "https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc",
      "mode": "youtube_only",
      "last_synced_utc": "2026-12-20T09:10:00Z"
    },
    {
      "id": "antigravity-weekly",
      "name": "Weekly Shorts Producer & Month-Ahead Planner",
      "cadence": "Sundays 10:00 IST (enable on card in chat)",
      "layer": "Antigravity Scheduled Automation",
      "sidecar_id": "shorts-factory-monthly-maker"
    }
  ],
  "zapier": {
    "workflow_id": "01a28f36-b6ab-78b6-b827-1723669df6cc",
    "workflow_version_id": "01a291b7-7458-7013-899e-cb685ea04d70",
    "workflow_url": "https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc",
    "workflow_name": "YouTube Shorts Scheduler",
    "channel": "@divy_kakadiya_official",
    "mode": "youtube_only",
    "instagram_status": "prewired_pending_business_page_link",
    "last_synced_utc": "2026-12-20T09:10:00Z",
    "runs": [
      {
        "run_id": "01a291be-a710-7d8e-a321-6f9b18ec0414",
        "episode_id": "ep00",
        "slug": "ep00-kabir-hidden-truth",
        "release_tag": "short-ep00-ep00-kabir-hidden-truth",
        "status": "started",
        "execution_status": "waiting",
        "step_waiting": "wait-until-ist-slot",
        "resume_at_utc": "2026-12-20T13:59:59.528Z",
        "resume_at_ist": "2026-12-20T19:29:59+05:30",
        "created_at_utc": "2026-12-20T04:38:40.776Z",
        "error": null
      }
    ]
  },
  "workflows": [
    {
      "id": 50581232945,
      "name": "Build & Release Short for Zapier",
      "file": "shorts-factory.yml",
      "status": "completed",
      "conclusion": "success",
      "event": "push",
      "created_at": "2026-12-20T04:32:07Z",
      "created_at_ist": "2026-12-20 10:02:07 IST",
      "updated_at_ist": "2026-12-20 10:08:30 IST",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50581232945"
    }
  ],
  "releases": [
    {
      "tag": "short-ep00-ep00-kabir-hidden-truth",
      "name": "Kabir's Hidden Truth (Asli Sach)",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/releases/tag/short-ep00-ep00-kabir-hidden-truth",
      "published_at": "2026-12-20T04:38:21Z",
      "published_at_ist": "2026-12-20 10:08:21 IST",
      "episode_id": "ep00",
      "slug": "ep00-kabir-hidden-truth",
      "publish_at_ist": "2026-12-20T19:30:00+05:30",
      "qa": {
        "file": "/home/runner/work/shorts-factory/shorts-factory/dist/ep00-kabir-hidden-truth.mp4",
        "bytes": 8962187,
        "duration_s": 32.0,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.23",
          "tp_dbtp": "-1.31",
          "lra": "2.00"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 131.9,
          "luma_min": 53.99,
          "luma_max": 171.14,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "/home/runner/work/shorts-factory/shorts-factory/dist/ep00-kabir-hidden-truth_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "mp4_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep00-ep00-kabir-hidden-truth/ep00-kabir-hidden-truth.mp4",
      "mp4_bytes": 8962187,
      "sheet_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep00-ep00-kabir-hidden-truth/ep00-kabir-hidden-truth_contact_sheet.jpg"
    }
  ],
  "commits": [
    {
      "sha": "c9f227d45443af219dc7d16152b396f84ce581b1",
      "short_sha": "c9f227d",
      "date_iso": "2026-12-20T14:35:37+05:30",
      "date_ist": "2026-12-20 14:35:37 IST",
      "author": "DonGamer9107",
      "subject": "feat(month1): plan Dec 31-Jan 31 slate (ep11-ep42), verify ep11-ep15 buffer & auto-producer CI [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/c9f227d45443af219dc7d16152b396f84ce581b1"
    },
    {
      "sha": "3784921f74d00a824d2ddf3290e5dd8bcc7859c2",
      "short_sha": "3784921",
      "date_iso": "2026-12-20T11:53:40+05:30",
      "date_ist": "2026-12-20 11:53:40 IST",
      "author": "DonGamer9107",
      "subject": "feat(slate): build and verify Ep04, Ep06, Ep08, Ep09, Ep10 + update Ep02 with Ask and Mind-Game quests [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/3784921f74d00a824d2ddf3290e5dd8bcc7859c2"
    },
    {
      "sha": "cb8aa108393e0a193ccca818d284b0c29339da79",
      "short_sha": "cb8aa10",
      "date_iso": "2026-12-20T11:02:32+05:30",
      "date_ist": "2026-12-20 11:02:32 IST",
      "author": "DonGamer9107",
      "subject": "feat(quests): weave connected Like/Comment/Sub quests into Ep01, Ep03, Ep05, Ep07 and remove standalone SQ01 [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/cb8aa108393e0a193ccca818d284b0c29339da79"
    },
    {
      "sha": "c24a7834aa1c9ef35cdbe19f71d35e76094b59a2",
      "short_sha": "c24a783",
      "date_iso": "2026-12-20T10:24:41+05:30",
      "date_ist": "2026-12-20 10:24:41 IST",
      "author": "DonGamer9107",
      "subject": "feat(beta): add Side Quests registry and SQ01 Tap-the-Circle Boss game Short [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/c24a7834aa1c9ef35cdbe19f71d35e76094b59a2"
    },
    {
      "sha": "6b38b87592c50926fc27883fb70b3402e9db34c1",
      "short_sha": "6b38b87",
      "date_iso": "2026-12-20T04:38:22Z",
      "date_ist": "2026-12-20 10:08:22 IST",
      "author": "shorts-factory-bot",
      "subject": "chore(schedule): mark ep00-kabir-hidden-truth queued_to_zapier [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/6b38b87592c50926fc27883fb70b3402e9db34c1"
    },
    {
      "sha": "b812bd331f573fa208f40661cb9f28366c1b33f9",
      "short_sha": "b812bd3",
      "date_iso": "2026-12-20T10:02:00+05:30",
      "date_ist": "2026-12-20 10:02:00 IST",
      "author": "DonGamer9107",
      "subject": "feat(ci): trigger YouTube scheduler automatically via GitHub New Release (zero secrets)",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/b812bd331f573fa208f40661cb9f28366c1b33f9"
    },
    {
      "sha": "f3bb6548bfb8e5b29d458f8f9c0e86419e96f435",
      "short_sha": "f3bb654",
      "date_iso": "2026-12-20T09:50:12+05:30",
      "date_ist": "2026-12-20 09:50:12 IST",
      "author": "DonGamer9107",
      "subject": "chore(zapier): finalize YouTube-only live workflow spec and GitHub setup docs",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/f3bb6548bfb8e5b29d458f8f9c0e86419e96f435"
    },
    {
      "sha": "ccc44e2f032c258c7a9c380eb41b3069b7ae5920",
      "short_sha": "ccc44e2",
      "date_iso": "2026-12-20T09:46:49+05:30",
      "date_ist": "2026-12-20 09:46:49 IST",
      "author": "DonGamer9107",
      "subject": "feat(slate): add free neural TTS pipeline + Ep03, Ep05, Ep07 verified Shorts",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/ccc44e2f032c258c7a9c380eb41b3069b7ae5920"
    },
    {
      "sha": "a21634e4de3af41c7ce08f0d8a09144049fa8fdf",
      "short_sha": "a21634e",
      "date_iso": "2026-12-19T22:23:44+05:30",
      "date_ist": "2026-12-19 22:23:44 IST",
      "author": "DonGamer9107",
      "subject": "feat(ep02): add Do Rupaye Ki Chalk + CI release guard + tested Zapier workflow",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/a21634e4de3af41c7ce08f0d8a09144049fa8fdf"
    },
    {
      "sha": "1e74e178582f5040cc81e74a77cfbc74bf970cca",
      "short_sha": "1e74e17",
      "date_iso": "2026-12-19T22:04:55+05:30",
      "date_ist": "2026-12-19 22:04:55 IST",
      "author": "DonGamer9107",
      "subject": "chore: scaffold shorts-factory with ep00 Kabir and ep01 Tuta Hua Watch",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/1e74e178582f5040cc81e74a77cfbc74bf970cca"
    }
  ],
  "updates_feed": [
    {
      "kind": "commit",
      "timestamp": "2026-12-20T14:35:37+05:30",
      "timestamp_ist": "2026-12-20 14:35:37 IST",
      "title": "feat(month1): plan Dec 31-Jan 31 slate (ep11-ep42), verify ep11-ep15 buffer & auto-producer CI [skip ci]",
      "detail": "c9f227d · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/c9f227d45443af219dc7d16152b396f84ce581b1"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T11:53:40+05:30",
      "timestamp_ist": "2026-12-20 11:53:40 IST",
      "title": "feat(slate): build and verify Ep04, Ep06, Ep08, Ep09, Ep10 + update Ep02 with Ask and Mind-Game quests [skip ci]",
      "detail": "3784921 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/3784921f74d00a824d2ddf3290e5dd8bcc7859c2"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T11:02:32+05:30",
      "timestamp_ist": "2026-12-20 11:02:32 IST",
      "title": "feat(quests): weave connected Like/Comment/Sub quests into Ep01, Ep03, Ep05, Ep07 and remove standalone SQ01 [skip ci]",
      "detail": "cb8aa10 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/cb8aa108393e0a193ccca818d284b0c29339da79"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T10:24:41+05:30",
      "timestamp_ist": "2026-12-20 10:24:41 IST",
      "title": "feat(beta): add Side Quests registry and SQ01 Tap-the-Circle Boss game Short [skip ci]",
      "detail": "c24a783 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/c24a7834aa1c9ef35cdbe19f71d35e76094b59a2"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T10:02:00+05:30",
      "timestamp_ist": "2026-12-20 10:02:00 IST",
      "title": "feat(ci): trigger YouTube scheduler automatically via GitHub New Release (zero secrets)",
      "detail": "b812bd3 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/b812bd331f573fa208f40661cb9f28366c1b33f9"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T09:50:12+05:30",
      "timestamp_ist": "2026-12-20 09:50:12 IST",
      "title": "chore(zapier): finalize YouTube-only live workflow spec and GitHub setup docs",
      "detail": "f3bb654 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/f3bb6548bfb8e5b29d458f8f9c0e86419e96f435"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T09:46:49+05:30",
      "timestamp_ist": "2026-12-20 09:46:49 IST",
      "title": "feat(slate): add free neural TTS pipeline + Ep03, Ep05, Ep07 verified Shorts",
      "detail": "ccc44e2 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/ccc44e2f032c258c7a9c380eb41b3069b7ae5920"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T04:38:22Z",
      "timestamp_ist": "2026-12-20 10:08:22 IST",
      "title": "chore(schedule): mark ep00-kabir-hidden-truth queued_to_zapier [skip ci]",
      "detail": "6b38b87 · shorts-factory-bot",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/6b38b87592c50926fc27883fb70b3402e9db34c1"
    },
    {
      "kind": "release",
      "timestamp": "2026-12-20T04:38:21Z",
      "timestamp_ist": "2026-12-20 10:08:21 IST",
      "title": "Release short-ep00-ep00-kabir-hidden-truth published",
      "detail": "32.0s · LUFS -14.23 · Glare 0",
      "url": "https://github.com/DonGamer9107/shorts-factory/releases/tag/short-ep00-ep00-kabir-hidden-truth"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-19T22:23:44+05:30",
      "timestamp_ist": "2026-12-19 22:23:44 IST",
      "title": "feat(ep02): add Do Rupaye Ki Chalk + CI release guard + tested Zapier workflow",
      "detail": "a21634e · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/a21634e4de3af41c7ce08f0d8a09144049fa8fdf"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-19T22:04:55+05:30",
      "timestamp_ist": "2026-12-19 22:04:55 IST",
      "title": "chore: scaffold shorts-factory with ep00 Kabir and ep01 Tuta Hua Watch",
      "detail": "1e74e17 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/1e74e178582f5040cc81e74a77cfbc74bf970cca"
    }
  ],
  "roadmap": {
    "heygen_windows": [
      {
        "reset_date": "2026-12-31",
        "target_ep": "ep12-papa-ki-purani-cycle",
        "publish_date": "2027-01-01",
        "note": "New Year Special (Rajan voice swap)"
      },
      {
        "reset_date": "2027-01-31",
        "target_ep": "ep42-jan-finale-blank-cheque / Season 2 Day 1",
        "publish_date": "2027-01-31 / 2027-02-01",
        "note": "Month-end reset hero upgrade"
      }
    ],
    "instagram_status": "prewired_pending_business_page_link",
    "season2_start": "2027-02-01",
    "season2_pillars": [
      "Mon: Emotional Story Twist",
      "Tue: Verified Everyday Science",
      "Wed: Mind-Game & Optical Test",
      "Thu: India History & ISRO Pride",
      "Fri: Real CSV Habit Math Proof",
      "Sat: Household Chemistry Myth",
      "Sun: 2-Part Cliffhanger -> Mon Reveal"
    ]
  },
  "episodes": [
    {
      "id": "ep00",
      "slug": "ep00-kabir-hidden-truth",
      "title": "Bina Sach Jaane Judge Mat Karo | Kabir Ka Asli Sach",
      "yt_title": "Bina Sach Jaane Judge Mat Karo | Kabir Ka Asli Sach #shorts #hinglish",
      "status": "queued_to_zapier",
      "publish_at_ist": "2026-12-20T19:30:00+05:30",
      "publish_at_utc": "2026-12-20T14:00:00Z",
      "pillar": "story",
      "heygen_hero": true,
      "voice_provider": "heygen-rajan",
      "duration_s": 32.0,
      "side_quest": {},
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "School mein roz paanch tiffin cheente dekh, har koi Kabir se nafrat karta tha.\nHar shaam woh park ke pipe par chillaakar besure gaane gaata, taaki chhote bachche darkar bhaag jaayein.\nPar ek baarish wali shaam, hum chupchaap uske peeche ghar tak gaye.\nKabir ne kuch nahi cheena tha. Woh school ke dustbin se bache tiffin uthaakar, apni andhi daadi aur chhoti behan ka pet bharta tha.\nWoh park mein zor se gaata tha, taaki koi uske bhookhe pet ki awaaz na sun le.\nAgli subah gate khaali nahi tha. Paanch dost uske liye garam tiffin lekar khade the.",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep00-ep00-kabir-hidden-truth",
        "published": true,
        "html_url": "https://github.com/DonGamer9107/shorts-factory/releases/tag/short-ep00-ep00-kabir-hidden-truth",
        "mp4_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep00-ep00-kabir-hidden-truth/ep00-kabir-hidden-truth.mp4",
        "sheet_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep00-ep00-kabir-hidden-truth/ep00-kabir-hidden-truth_contact_sheet.jpg",
        "published_at_ist": "2026-12-20 10:08:21 IST"
      },
      "qa": {
        "file": "/home/runner/work/shorts-factory/shorts-factory/dist/ep00-kabir-hidden-truth.mp4",
        "bytes": 8962187,
        "duration_s": 32.0,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.23",
          "tp_dbtp": "-1.31",
          "lra": "2.00"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 131.9,
          "luma_min": 53.99,
          "luma_max": 171.14,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "/home/runner/work/shorts-factory/shorts-factory/dist/ep00-kabir-hidden-truth_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": {
        "run_id": "01a291be-a710-7d8e-a321-6f9b18ec0414",
        "episode_id": "ep00",
        "slug": "ep00-kabir-hidden-truth",
        "release_tag": "short-ep00-ep00-kabir-hidden-truth",
        "status": "started",
        "execution_status": "waiting",
        "step_waiting": "wait-until-ist-slot",
        "resume_at_utc": "2026-12-20T13:59:59.528Z",
        "resume_at_ist": "2026-12-20T19:29:59+05:30",
        "created_at_utc": "2026-12-20T04:38:40.776Z",
        "error": null
      }
    },
    {
      "id": "ep01",
      "slug": "ep01-tuta-hua-watch",
      "title": "Watchman Ki Ghadi 10:10 Par Kyun Ruki Thi?",
      "yt_title": "Watchman Ki Ghadi 10:10 Par Kyun Ruki Thi? | Emotional Hinglish Story #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-21T19:30:00+05:30",
      "publish_at_utc": "2026-12-21T14:00:00Z",
      "pillar": "story",
      "heygen_hero": true,
      "voice_provider": "heygen-rajan",
      "duration_s": 30.0,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "Pre-twist 10:10 guess HUD + end-card Like/Sub bridge to Ep02 Chalk Box"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "कोचिंग के गेट पर रोज़ सुबह, [pause] हम उस वॉचमैन अंकल की रुकी हुई घड़ी देख कर हँसते थे।\nसब कहते थे, [pause] इतनी मेहनत करते हो, फिर भी घड़ी दस बजकर दस पर अटकी है!\nपर एक शाम बारिश में, [pause] अंकल के बैग से एक पुरानी फोटो और छोटी अलार्म घड़ी नीचे गिरी।\nवो कलाई घड़ी उसी मिनट रुकी थी जब उनकी पत्नी चली गईं, [pause] और उन्होंने बेटी को डॉक्टर बनाने की क़सम खाई।\nजेब की अलार्म घड़ी आज भी हर बैच जगाती थी। [pause] उनकी घड़ी रुकी थी, पर किसी का कल चला रही थी।",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep01-ep01-tuta-hua-watch",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep01-tuta-hua-watch.mp4",
        "bytes": 4092382,
        "duration_s": 30.0,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.09",
          "tp_dbtp": "-1.33",
          "lra": "5.80"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 117.17,
          "luma_min": 49.45,
          "luma_max": 187.0,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep01-tuta-hua-watch_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep02",
      "slug": "ep02-do-rupaye-ki-chalk",
      "title": "Do Rupaye Ki Chalk Box",
      "yt_title": "Verma Sir Tooti Chalk Jeb Mein Kyun Chhupate The? | Hinglish Story #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-22T19:30:00+05:30",
      "publish_at_utc": "2026-12-22T14:00:00Z",
      "pillar": "story",
      "heygen_hero": true,
      "voice_provider": "heygen-rajan",
      "duration_s": 30.2,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "50% chalk mystery mind-test + reverse-psychology Part 3 Subscribe dare"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "हमारी क्लास के वर्मा सर इतने कंजूस थे, [pause] कि दो इंच की टूटी चॉक भी पुराने डिब्बे में छुपा लेते थे।\nबच्चे पीठ पीछे हँसते थे, [pause] सर एक पैकेट नई चॉक में से आधी जेब में बचा कर ले जाते हैं।\nपर एक शाम स्टेशन के फ्लाईओवर के नीचे, [pause] हमने स्ट्रीटलाइट में उन्हीं टूटी चॉक से पचास बच्चों को पढ़ते देखा।\nउनकी आधी सैलरी पिता के इलाज में जाती थी, [pause] पर वो हर रात इन बच्चों का कल लिखते थे।\nअगले दिन पूरी क्लास चुप थी, [pause] और मेज़ पर बीस नए चॉक के डिब्बे रखे थे।",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep02-ep02-do-rupaye-ki-chalk",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep02-do-rupaye-ki-chalk.mp4",
        "bytes": 2889861,
        "duration_s": 30.2,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.14",
          "tp_dbtp": "-1.33",
          "lra": "11.20"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 104.94,
          "luma_min": 50.8,
          "luma_max": 181.13,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep02-do-rupaye-ki-chalk_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep03",
      "slug": "ep03-khali-school-bag",
      "title": "Attitude Girl Ka Khali School Bag",
      "yt_title": "Attitude Girl Ka Khali School Bag | Heart-Touching Hinglish Story #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-23T19:30:00+05:30",
      "publish_at_utc": "2026-12-23T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 36.8,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "hook": "Double-tap strength HUD during bag reveal + kindness comment & next-story Subscribe card"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "पूरी क्लास मीरा को एटीट्यूड गर्ल बोलती थी, क्योंकि वो काले चश्मे पहनती थी और लंच ब्रेक में बाहर नहीं जाती थी।\n[pause]\nसब कहते थे इतना नखरा किस बात का है, जब बैग में दो किताबें भी नहीं होतीं।\n[pause]\nपर एक शाम हमने उसे लोकल बस की धीमी लाइट में फटे कपड़ों पर ज़री की सिलाई करते देखा।\n[pause]\nवो काला चश्मा स्टाइल नहीं था, वो रात भर सिलाई करके थकी सूजी आँखें छुपाती थी, ताकि छोटे भाई की स्कूल फीस रुक न जाए।\n[pause]\nउस दिन के बाद क्लास ने मज़ाक़ उड़ाना छोड़ दिया, और हर ब्रेक में उसकी मेज़ पर चार गर्म टिफ़िन रखे मिलते।",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep03-ep03-khali-school-bag",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep03-khali-school-bag.mp4",
        "bytes": 2526164,
        "duration_s": 36.8,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.04",
          "tp_dbtp": "-1.35",
          "lra": "3.20"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 118.35,
          "luma_min": 53.31,
          "luma_max": 211.21,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep03-khali-school-bag_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep05",
      "slug": "ep05-airplane-window-hole",
      "title": "Airplane Window Ka Tiny Hole Mystery",
      "yt_title": "Airplane Ki Khidki Mein Chhota Ched Kyun Hota Hai? | Real Science Facts #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-24T19:30:00+05:30",
      "publish_at_utc": "2026-12-24T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 36.6,
      "side_quest": {
        "goal": [
          "like",
          "subscribe"
        ],
        "hook": "Mid-cutaway Outer vs Middle layer quiz + closing Double-Tap/Sub bridge to Ep07 ISRO"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "पैंतीस हज़ार फीट ऊपर हवा का दबाव जानलेवा होता है, फिर प्लेन की खिड़की में ये छोटा सा छेद क्यों होता है?\n[pause]\nअसल में हवाई जहाज़ की खिड़की कांच की नहीं, बल्कि स्ट्रेच्ड एक्रिलिक की तीन परतों से बनी होती है।\n[pause]\nबाहरी परत कड़क ठंड और आठ पीएसआई प्रेशर झेलती है, जबकि ये ब्लीड होल बीच वाली परत में बना होता है।\n[pause]\nइस छेद की वजह से हवा का पूरा दबाव बाहरी शीशे पर रहता है, और बीच वाली परत इमरजेंसी बैकअप बनी रहती है।\n[pause]\nसाथ ही ये अंदर की नमी बाहर निकालता है, ताकि खिड़की पर कभी भाप या बर्फ़ न जमे।",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep05-ep05-airplane-window-hole",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep05-airplane-window-hole.mp4",
        "bytes": 2624099,
        "duration_s": 36.6,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.04",
          "tp_dbtp": "-1.34",
          "lra": "2.90"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 49.15,
          "luma_min": 30.33,
          "luma_max": 66.72,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep05-airplane-window-hole_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep07",
      "slug": "ep07-mangalyaan-450-crore",
      "title": "450 Crore Mein Mars: Gravity Movie Se Sasta Mission",
      "yt_title": "ISRO Ka Mars Mission Gravity Movie Se Sasta Kaise Tha? | ₹450 Cr Mangalyaan #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-25T19:30:00+05:30",
      "publish_at_utc": "2026-12-25T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 37.8,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "hook": "Double-tap slingshot thruster boost + 'JAI HIND' comment & Sub bridge to 1963 ISRO story"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "असली मंगल ग्रह पर यान भेजना, हॉलीवुड की एक नक़ली स्पेस मूवी बनाने से सस्ता कैसे पड़ा?\n[pause]\nनवंबर दो हज़ार तेरह में इसरो ने पीएसएलवी से मंगलयान लॉन्च किया, जिसका पूरा बजट सिर्फ़ साढ़े चार सौ करोड़ रुपये था।\n[pause]\nजहाँ हॉलीवुड फिल्म ग्रेविटी सौ मिलियन डॉलर में बनी, वहीं भारत का पूरा मार्स मिशन चौहत्तर मिलियन डॉलर में तैयार हो गया।\n[pause]\nखर्चा बचाने के लिए इसरो ने भारी रॉकेट नहीं बनाया, बल्कि धरती के चक्कर लगाकर गुलेल जैसी ग्रैविटी स्पीड पकड़ी।\n[pause]\nऔर चौबीस सितंबर दो हज़ार चौदह को भारत पहली ही कोशिश में मंगल तक पहुँचने वाला पहला देश बन गया।",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep07-ep07-mangalyaan-450-crore",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep07-mangalyaan-450-crore.mp4",
        "bytes": 3133813,
        "duration_s": 37.8,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.05",
          "tp_dbtp": "-1.35",
          "lra": "3.10"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 47.19,
          "luma_min": 31.13,
          "luma_max": 79.88,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep07-mangalyaan-450-crore_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep04",
      "slug": "ep04-chaiwale-ki-laal-diary",
      "title": "Chaiwale Ki 1 Rupee Laal Diary",
      "yt_title": "Chaiwale Ki Laal Diary Mein 1 Rupee Ka Kya Raaz Tha? | Hinglish Story #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-26T19:30:00+05:30",
      "publish_at_utc": "2026-12-26T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 38.4,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "Udhaar ya chori assumption flip + 'CHAI' comment & Sub bridge to 1963 ISRO"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "स्टेशन के बाहर राजू चायवाले की एक पुरानी लाल डायरी थी, हर रात वो उसमें किसी का नाम और बस एक रुपया लिखता था।\n[pause]\nमोहल्ले वालों को लगा वो लोगों का उधार चुपके से जोड़ता है, क्योंकि हर पन्ने पर बस एक रुपये का हिसाब होता।\n[pause]\nपर एक शाम जब उसकी लाल डायरी खुली, तो उसमें किसी का कर्ज़ नहीं लिखा था।\n[pause]\nवो हर उस ग्राहक का शुक्रिया लिखता था जिसने एक रुपया ज़्यादा दिया, और महीने के आखिर में सारे सिक्कों से बच्चों की कॉपियां खरीदता।\n[pause]\nसच बताओ, तुमने भी पहले शक किया ना? अगर कहानी ने दिमाग घुमा दिया, तो कमेंट में एक चाय और सब्सक्राइब करके जाना!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep04-ep04-chaiwale-ki-laal-diary",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep04-chaiwale-ki-laal-diary.mp4",
        "bytes": 3119993,
        "duration_s": 38.4,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.06",
          "tp_dbtp": "-1.35",
          "lra": "2.30"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 98.32,
          "luma_min": 45.19,
          "luma_max": 216.84,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep04-chaiwale-ki-laal-diary_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep06",
      "slug": "ep06-thumba-cycle-rocket",
      "title": "1963: Cycle Par India Ka Pehla Rocket (ISRO)",
      "yt_title": "1963 Mein Cycle Par India Ka Pehla Rocket! | ISRO Thumba Real Story #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-27T19:30:00+05:30",
      "publish_at_utc": "2026-12-27T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 42.2,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "hook": "Disbelief hook + double-tap ISRO launch salute + 'JAI HIND' comment & Sub bridge to Ep08"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "साल उन्नीस सौ तिरसठ में भारत का पहला रॉकेट एक साइकिल पर रखकर चर्च ले जाया गया, सुनने में मज़ाक लगता है ना?\n[pause]\nपर केरल के थुंबा गाँव में न लैब थी, न बड़ी क्रेन, इसलिए डॉ. विक्रम साराभाई और यंग अब्दुल कलाम ने एक चर्च को ही लैब बनाया।\n[pause]\nपृथ्वी के मैग्नेटिक इक्वेटर के पास होने से ये जगह खास थी, और साइकिल पर नाइक अपाचे रॉकेट के हिस्से ढोए गए।\n[pause]\nइक्कीस नवंबर को शाम छह बजकर पच्चीस मिनट पर वही रॉकेट आसमान चीरता हुआ अंतरिक्ष तक जा पहुंचा!\n[pause]\nदिमाग मानता ही नहीं ना? पर सच यही है! अगर गर्व हुआ तो कमेंट में जय हिंद लिखो, और कल का नीला रबर सीक्रेट मिस मत करना!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep06-ep06-thumba-cycle-rocket",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep06-thumba-cycle-rocket.mp4",
        "bytes": 3215318,
        "duration_s": 42.2,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.04",
          "tp_dbtp": "-1.33",
          "lra": "2.90"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 57.33,
          "luma_min": 29.95,
          "luma_max": 122.53,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep06-thumba-cycle-rocket_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep08",
      "slug": "ep08-blue-eraser-myth",
      "title": "Blue Eraser Ka Jhooth: Copy Kyun Phatti Hai?",
      "yt_title": "Blue Eraser Pen Ke Liye Nahi Tha! Bachpan Ka Sabse Bada Jhooth | Science Fact #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-28T19:30:00+05:30",
      "publish_at_utc": "2026-12-28T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 41.4,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "hook": "Childhood torn-copy confession + myth-busted Like ask & pages-torn comment prompt"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "नब्बे परसेंट लोग आज भी ये झूठ सच मानते हैं कि रबर का नीला हिस्सा पेन की इंक मिटाने के लिए होता है, तुमने भी कॉपी फाड़ी है ना?\n[pause]\nध्यान से दिमाग लगाओ, पिंक रबर तो कागज़ से पेंसिल आराम से साफ करती है, फिर नीला हिस्सा पेपर क्यों चीर देता है?\n[pause]\nअसली साइंस ये है कि नीले हिस्से में सैंडपेपर जैसा बारीक प्यूमिस पाउडर मिला होता है, कोई इंक मैजिक नहीं!\n[pause]\nइसे सिर्फ मोटे आर्ट पेपर या टाइपराइटर की भारी इंक घिसकर हटाने के लिए बनाया गया था, पतली स्कूल कॉपी के लिए नहीं।\n[pause]\nआज बचपन का सबसे बड़ा भ्रम टूट गया ना? अगर मज़ा आया तो अभी लाइक ठोको और कमेंट में लिखो, कितनी कॉपियाँ फाड़ी थीं!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep08-ep08-blue-eraser-myth",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep08-blue-eraser-myth.mp4",
        "bytes": 3527432,
        "duration_s": 41.4,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.02",
          "tp_dbtp": "-1.34",
          "lra": "3.70"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 55.79,
          "luma_min": 45.24,
          "luma_max": 66.21,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep08-blue-eraser-myth_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep09",
      "slug": "ep09-mona-lisa-theft-1911",
      "title": "1911 Mein Chor Ne Mona Lisa Ko Famous Kaise Banaya?",
      "yt_title": "1911 Ki Chori Ne Mona Lisa Ko Famous Kaise Banaya? | True History Twist #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-29T19:30:00+05:30",
      "publish_at_utc": "2026-12-29T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 43.2,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "Heist-as-marketing paradox + YES/NO twist comment & Sub bridge to Ep10 CSV Proof"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "इक्कीस अगस्त उन्नीस सौ ग्यारह तक मोना लीज़ा दुनिया की सबसे फेमस पेंटिंग नहीं थी, फिर उस एक चोरी ने इतिहास कैसे बदला?\n[pause]\nपेरिस के लूवर म्यूज़ियम का एक पुराना हैंडीमैन विंसेंजो पेरुगिया रात को वहीं छुप गया, और पेंटिंग कोट में डालकर बाहर निकल आया।\n[pause]\nजब चोरी की खबर दुनिया भर के अख़बारों में छपी, तो हज़ारों लोग सिर्फ वो खाली दीवार देखने म्यूज़ियम की लाइन में लग गए!\n[pause]\nदो साल बाद दिसंबर उन्नीस सौ तेरह में वो इटली के फ्लोरेंस में पकड़ा गया, पर तब तक मोना लीज़ा ग्लोबल स्टार बन चुकी थी।\n[pause]\nक्राइम ने दुनिया की सबसे बड़ी मार्केटिंग कर दी! सच बताओ, ये ट्विस्ट पता था क्या? कमेंट करो और कल का रियल डेटा प्रूफ ज़रूर देखना!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep09-ep09-mona-lisa-theft-1911",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep09-mona-lisa-theft-1911.mp4",
        "bytes": 2384238,
        "duration_s": 43.2,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.05",
          "tp_dbtp": "-1.35",
          "lra": "3.30"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 45.13,
          "luma_min": 37.94,
          "luma_max": 57.79,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep09-mona-lisa-theft-1911_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep10",
      "slug": "ep10-real-csv-15min-leak",
      "title": "15 Minute Roz = Saal Ke 91 Ghante Gayab (Real CSV Proof)",
      "yt_title": "15 Min Roz Scroll = Saal Ke 91+ Ghante Gayab! | Real CSV Math Proof #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-30T19:30:00+05:30",
      "publish_at_utc": "2026-12-30T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 40.8,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "3-sec math mind-trap (10 vs 90 hrs) backed by real 365-row CSV + screen-time comment & Sub"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "तीन सेकंड दिमाग लगाओ, रोज़ सिर्फ पंद्रह मिनट रील्स देखने से एक साल में कितने घंटे गायब होते हैं, दस घंटे या नब्बे घंटे?\n[pause]\nहमने तीन सौ पैंसठ दिन का एक असली सीएसवी डेटा लॉग चेक किया, जिसमें हर दिन पंद्रह मिनट का स्क्रॉल दर्ज था।\n[pause]\nकैलकुलेशन देख कर आंखें खुल जाएंगी, पंद्रह गुना तीन सौ पैंसठ बराबर पाँच हज़ार चार सौ पिचहत्तर मिनट!\n[pause]\nयानी पूरे इक्यानवे घंटे से भी ज़्यादा, मतलब लगभग चार पूरे दिन और रात बिना रुके सिर्फ स्क्रीन देखते हुए!\n[pause]\nअब सच बताओ, अपना डेली स्क्रीन टाइम कितना है? कमेंट में नंबर लिखो, और ऐसे स्मार्ट फैक्ट्स के लिए अभी सब्सक्राइब करो!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": true
      },
      "release": {
        "tag": "short-ep10-ep10-real-csv-15min-leak",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep10-real-csv-15min-leak.mp4",
        "bytes": 2327082,
        "duration_s": 40.8,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.09",
          "tp_dbtp": "-1.35",
          "lra": "3.60"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 43.76,
          "luma_min": 38.07,
          "luma_max": 46.89,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep10-real-csv-15min-leak_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep11",
      "slug": "ep11-phone-battery-swell",
      "title": "Phone Ki Battery Fool Kar Gussa Kyun Ho Jaati Hai?",
      "yt_title": "Phone Ki Battery Fool Kar Moti Kyun Ho Jaati Hai? | Lithium Science #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-31T19:30:00+05:30",
      "publish_at_utc": "2026-12-31T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 32.48,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "MIND CHECK",
        "mid": "SUI SE PUNCH KARNA SAFE HAI YA BLAST?",
        "end_tag": "SAFETY + LIKE",
        "end": "LIKE IF USEFUL · COMMENT KYA TUMHARE PHONE MEIN HUA?"
      },
      "facts": "Verified: Overcharge/heat degrades the SEI protective layer, causing electrolyte decomposition and outgassing (CO2, CO, methane) trapped inside the sealed pouch cell.",
      "visual_mode": "battery_swell",
      "script_preview": "साल के आखिरी दिन ये सच जान लो, फोन की बैटरी फूले तो उसे दबाना सबसे बड़ी गलती है।\n[pause]\nओवरचार्ज और तेज़ गर्मी से बैटरी के अंदर की प्रोटेक्टिव एसईआई लेयर टूटने लगती है।\n[pause]\nतब अंदर का लिक्विड इलेक्ट्रोलाइट टूटकर मीथेन और कार्बन डाइऑक्साइड जैसी गैस बना देता है।\n[pause]\nबैटरी का पाउच पूरी तरह सील होता है, इसलिए सारी गैस अंदर फंसकर उसे गुब्बारे जैसा फुला देती है।\n[pause]\nदिमाग से काम लो, ऐसी बैटरी कभी चार्ज मत करो, कमेंट में बताओ पुराना फोन देखा है क्या?",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep11-ep11-phone-battery-swell",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep11-phone-battery-swell.mp4",
        "bytes": 2230635,
        "duration_s": 32.467,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.09",
          "tp_dbtp": "-1.36",
          "lra": "3.30"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 42.75,
          "luma_min": 38.84,
          "luma_max": 44.8,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep11-phone-battery-swell_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep12",
      "slug": "ep12-papa-ki-purani-cycle",
      "title": "New Year Special: Papa Ki Purani Cycle",
      "yt_title": "1 January Ko Papa Ne Purani Cycle Kyun Saaf Ki? | Emotional New Year #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-01T19:30:00+05:30",
      "publish_at_utc": "2027-01-01T14:00:00Z",
      "pillar": "story",
      "heygen_hero": true,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 34.97,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "mid_tag": "MIND TEST",
        "mid": "NEW BIKE LENE KE BAAD BHI CYCLE KYUN RAKHI?",
        "end_tag": "NEW YEAR",
        "end": "COMMENT LOVE YOU PAPA · SUB FOR JAN 2 STORY!"
      },
      "facts": "Original Hinglish moral story with New Year Day assumption-flip CTA.",
      "visual_mode": "moral_cycle",
      "script_preview": "एक जनवरी की सुबह सब नई कार साफ कर रहे थे, पर पापा आंगन में अपनी पुरानी साइकिल चमका रहे थे।\n[pause]\nबेटे ने हंसकर कहा, अब तो मेरी नौकरी लग गई है, इस कबाड़ साइकिल को बेच क्यों नहीं देते?\n[pause]\nपापा मुस्कुराए और बोले, इसी की टूटी गद्दी पर बैठकर मैंने तेरी कॉलेज की पहली फीस जमा की थी।\n[pause]\nजिस दिन बारिश में इस साइकिल की चेन उतरी, उसी दिन मैंने कसम खाई थी कि तुझे कभी पैदल नहीं चलने दूंगा।\n[pause]\nतुम्हारे पापा ने तुम्हारे लिए क्या सैक्रिफाइस किया? आज एक जनवरी को उनके लिए एक हार्ट कमेंट करो!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep12-ep12-papa-ki-purani-cycle",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": {
        "file": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep12-papa-ki-purani-cycle.mp4",
        "bytes": 3549525,
        "duration_s": 34.967,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-13.97",
          "tp_dbtp": "-1.34",
          "lra": "2.50"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 47.94,
          "luma_min": 44.51,
          "luma_max": 51.43,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\shorts-factory\\dist\\ep12-papa-ki-purani-cycle_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep13",
      "slug": "ep13-phone-corner-crack-physics",
      "title": "Flat Girne Par Bachta Hai, Corner Pe Phone Screen Kyun Tootati Hai?",
      "yt_title": "Phone Corner Se Girte Hi Kyun Tootta Hai? | Gorilla Glass Physics #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-02T19:30:00+05:30",
      "publish_at_utc": "2027-01-02T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 34.43,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "THINK FAST",
        "mid": "SAME FLOOR PAR CORNER HIT 10X KHATARNAK KYUN?",
        "end_tag": "ASK + LIKE",
        "end": "COMMENT KITNI SCREEN TODI HAIN · DOUBLE-TAP!"
      },
      "facts": "Verified: Ion-exchanged Gorilla Glass has compressive outer armor and high internal tensile stress; corner impacts concentrate kinetic energy into micro-flaws, breaching compression and unleashing spiderweb cracks.",
      "visual_mode": "phone_corner_stress",
      "script_preview": "सोच कर बताओ, फोन फ्लैट गिरे तो बच जाता है, पर कोने से गिरते ही मकड़ी जैसा जाला क्यों बनता है?\n[pause]\nफ्लैट गिरने पर सारा झटका पूरे कांच के बड़े एरिया में बंट जाता है, इसलिए दबाव कम रहता है।\n[pause]\nपर कोने पर सारी एनर्जी एक सुई जितने माइक्रो पॉइंट पर इकट्ठी होकर स्ट्रेस बढ़ा देती है।\n[pause]\nगोरिल्ला ग्लास के बाहर तो सख्त कवच होता है, पर कोना टूटते ही अंदर की खिंची एनर्जी बाहर फट जाती है।\n[pause]\nसमझ आ गया ना? अब बिना केस वाले दोस्त को टैग करो या कमेंट में लिखो, कितनी बार ग्लास टूटा है!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep13-ep13-phone-corner-crack-physics",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep14",
      "slug": "ep14-contagious-yawn-brain",
      "title": "Doosre Ko Dekh Kar Hamein Bhi Yawn (Ubaasi) Kyun Aati Hai?",
      "yt_title": "Doosre Ko Dekh Kar Hamein Ubaasi Kyun Aati Hai? | Mind Science #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-03T19:30:00+05:30",
      "publish_at_utc": "2027-01-03T14:00:00Z",
      "pillar": "body",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 32.43,
      "side_quest": {
        "goal": [
          "comment",
          "like"
        ],
        "mid_tag": "MIND GAME",
        "mid": "CHALLENGE: YE VIDEO DEKHTE WAQT YAWN MAT KARNA!",
        "end_tag": "CAUGHT YOU!",
        "end": "SACH BATAO YAWN AAYA NA? COMMENT YES/NO!"
      },
      "facts": "Verified: Oxygen myth disproven; yawning helps cool an overheated brain (thermoregulation) while contagious yawning triggers via mirror neurons and social empathy.",
      "visual_mode": "yawn_brain",
      "script_preview": "ये वीडियो खत्म होने तक तुम पचास परसेंट चांस है कि खुद उबासी लोगे, टेस्ट करें क्या?\n[pause]\nपहले लोग सोचते थे उबासी ऑक्सीजन कम होने से आती है, पर असली साइंस कुछ और है।\n[pause]\nजब दिमाग हल्का गर्म या सुस्त होता है, तो गहरी सांस ठंडी हवा से ब्रेन को कूल करती है।\n[pause]\nऔर तुम्हारे मिरर न्यूरॉन्स दोस्त के चेहरे की नकल करके पूरे ग्रुप को एक साथ अलर्ट कर देते हैं।\n[pause]\nईमानदारी से सच बताना, उबासी आई या रोक ली? कमेंट में यस या नो लिखो और लाइक करो!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep14-ep14-contagious-yawn-brain",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep15",
      "slug": "ep15-airplane-food-bland-science",
      "title": "Flight Ka Khana Fika Kyun Lagta Hai? (Chef Ki Galti Nahi!)",
      "yt_title": "Airplane Mein Khana Fika Kyun Lagta Hai? | 30% Taste Drop Science #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-04T19:30:00+05:30",
      "publish_at_utc": "2027-01-04T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": 31.99,
      "side_quest": {
        "goal": [
          "like",
          "subscribe"
        ],
        "mid_tag": "QUIZ",
        "mid": "SWEET/SALTY TASTE KITNA DROP HOTA HAI? 5% YA 30%?",
        "end_tag": "LIKE + SUB",
        "end": "DOUBLE-TAP FOR FLIGHT HACK · SUB FOR CHANDRAYAAN-3!"
      },
      "facts": "Verified: Lufthansa / Fraunhofer IBP study showed cabin pressure (~6,000-8,000 ft equivalent) and <20% humidity reduce sweet/salty sensitivity by ~30-40%, while umami stays stable.",
      "visual_mode": "plane_taste",
      "script_preview": "प्लेन में वही फेवरेट खाना ज़मीन जैसा टेस्टी क्यों नहीं लगता, क्या शेफ कम मसाला डालता है?\n[pause]\nजर्मनी के फ्रॉनहोफर इंस्टीट्यूट और लुफ्थांसा की स्टडी ने असली राज़ दुनिया को दिखाया।\n[pause]\nआठ हज़ार फीट बराबर कम प्रेशर और बीस परसेंट से कम सूखी हवा से नाक की खुशबू दब जाती है।\n[pause]\nनतीजा ये होता है कि मीठे और नमकीन स्वाद का असर तीस से चालीस परसेंट तक गिर जाता है!\n[pause]\nपर उमामी यानी टमाटर का स्वाद नहीं घटता, कल के चंद्रयान वीडियो के लिए सब्सक्राइब करके जाना!",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep15-ep15-airplane-food-bland-science",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep16",
      "slug": "ep16-chandrayaan-3-budget",
      "title": "615 Crore Mein Chand: Interstellar Movie Se Adha Budget!",
      "yt_title": "Chandrayaan-3 Interstellar Movie Se Adhe Budget Mein Chand Par Kaise Gaya? #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-05T19:30:00+05:30",
      "publish_at_utc": "2027-01-05T14:00:00Z",
      "pillar": "history",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "mid_tag": "SALUTE",
        "mid": "DOUBLE-TAP TO CHEER AUG 23 SOUTH POLE LANDING!",
        "end_tag": "PROUD INDIA",
        "end": "TYPE 'ISRO' IN COMMENTS · SUB FOR WI-FI SECRETS!"
      },
      "facts": "Verified: Chandrayaan-3 (~Rs 615 crore / ~$75M) vs Interstellar ($165M); historic Moon South Pole soft landing on August 23, 2023 (1st country on South Pole, 4th on Moon).",
      "visual_mode": "chandrayaan_vs_movie",
      "script_preview": "Ek taraf Hollywood movie INTERSTELLAR ka budget tha ~$165 MILLION USD! | Doosri taraf India ka CHANDRAYAAN-3 sirf ₹615 CRORE (~$75M) mein taiyaar hua! | Yani asli Moon landing ek SCI-FI MOVIE ke HALF BUDGET se bhi saste mein hui! | AUG 23, 2023 ko Bharat Moon ke SOUTH POLE par land karne wala 1ST DESH bana! | ISRO ka power dekha na? DOUBLE-TAP karo aur comment mein ISRO zaroor likho!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep16-ep16-chandrayaan-3-budget",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep17",
      "slug": "ep17-wifi-24-vs-5ghz-walls",
      "title": "Wi-Fi 5GHz Fast Hai, Par Deewar Ke Paar Kyun Mar Jaata Hai?",
      "yt_title": "2.4 GHz vs 5 GHz Wi-Fi: Deewar Ke Paar Signal Kyun Gira? | Tech Science #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-06T19:30:00+05:30",
      "publish_at_utc": "2027-01-06T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "QUIZ",
        "mid": "DOOR ROOM MEIN 2.4 GHZ YA 5 GHZ USE KARNA CHAHIYE?",
        "end_tag": "TECH TIP",
        "end": "LIKE TO SAVE · COMMENT KAUNSA BAND USE KARTE HO!"
      },
      "facts": "Verified: 2.4 GHz (~12.5 cm wavelength) penetrates walls better for longer range; 5 GHz (~6 cm wavelength) supports wider channels & higher speed with poorer wall penetration.",
      "visual_mode": "wifi_waves",
      "script_preview": "Router ke paas 5 GHz ROCKET chalta hai, par doosre room mein 1 BAR kyun?! | Physics simple hai: 2.4 GHz ki WAVELENGTH lambi (~12.5 CM) hoti hai! | Lambi wave walls aur concrete ko easily PENETRATE karke DOOR tak jaati hai. | Jabki 5 GHz ki chhoti (~6 CM) wave HIGH SPEED deti hai, par walls par BLOCK hoti hai! | Pass mein 5 GHz, door room mein 2.4 GHz! LIKE karo aur comment mein batana!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep17-ep17-wifi-24-vs-5ghz-walls",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep18",
      "slug": "ep18-tiffin-aadha-roti",
      "title": "Dadi Ka Purana Tiffin Aur Do Aadhi Rotiyan",
      "yt_title": "Tiffin Mein Do Aadhi Rotiyan Kyun Hoti Thin? | Emotional Hinglish Story #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-07T19:30:00+05:30",
      "publish_at_utc": "2027-01-07T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "mid_tag": "THINK",
        "mid": "POORI ROTI KYUN NAHI BANATI THIN?",
        "end_tag": "COMMENT",
        "end": "DROP A HEART FOR MOM/DADI · SUB FOR NEXT!"
      },
      "facts": "Original Hinglish emotional story illustrating silent sacrifice.",
      "visual_mode": "moral_tiffin",
      "script_preview": "Rahul roz office tiffin khol kar gussa hota: hamesha 2 AADHI ROTIYAN kyun hotin? | Use lagta Dadi jaldbazi mein bachi hui roti tod kar TIFFIN mein rakh deti hain. | Ek din CHHUTTI par usne kitchen mein dekha—toh aankhein khuli reh gayin! | Dadi sookha kinara khud khaatin, aur beech ka GARAM NARAM hissa tiffin mein rakhtin! | Kisko bina judge kiye shukriya kehna hai? Comment mein naam likho & SUBSCRIBE!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep18-ep18-tiffin-aadha-roti",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep19",
      "slug": "ep19-twins-different-fingerprints",
      "title": "DNA 100% Same, Phir Judwa Bhaiyon Ke Fingerprints Alag Kyun?",
      "yt_title": "Identical Twins Ka DNA Same Hota Hai, Par Fingerprints Alag Kyun?! #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-08T19:30:00+05:30",
      "publish_at_utc": "2027-01-08T14:00:00Z",
      "pillar": "body",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "like"
        ],
        "mid_tag": "DNA TRAP",
        "mid": "PHONE UNLOCK HO SAKTA HAI KYA? YES YA NO?",
        "end_tag": "ASK + LIKE",
        "end": "TAG YOUR TWIN FRIEND OR LIKE FOR SCIENCE!"
      },
      "facts": "Verified: Identical twins share DNA (broad ridge archetypes), but fine ridge endings/bifurcations form in gestation weeks 10-24 via microenvironment forces (amniotic fluid, cord contact, uterine pressure).",
      "visual_mode": "twin_fingerprint",
      "script_preview": "Identical TWINS ka DNA 100% SAME hai—toh kya ek ka FINGERPRINT phone kholega? | Jawaab hai BILKUL NAHI! Even IDENTICAL TWINS ke fingerprints kabhi match nahi hote! | DNA sirf basic blueprint deta hai (loop, whorl, arch pattern)—fine lines NAHI! | Asli ridges womb mein 10–24 WEEKS mein FLUID PRESSURE aur movement se banti hain! | Nature ne aapko truly ONE OF A KIND banaya hai! LIKE thoko & comment your thought!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep19-ep19-twins-different-fingerprints",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep20",
      "slug": "ep20-aryabhata-zero-499ce",
      "title": "499 AD: Aryabhata & Brahmagupta — Zero Ne Duniya Kaise Badli?",
      "yt_title": "499 AD Mein India Ne Zero Se Duniya Ki Maths Kaise Badli? | Aryabhata #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-09T19:30:00+05:30",
      "publish_at_utc": "2027-01-09T14:00:00Z",
      "pillar": "history",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "mid_tag": "THINK!",
        "mid": "AGAR ZERO NA HOTA TOH PHONE KA BINARY CHALTA?",
        "end_tag": "JAI HIND",
        "end": "LIKE + COMMENT ZERO INVENTORS · SUB FOR SKY QUIZ!"
      },
      "facts": "Verified: Aryabhata completed Aryabhatiya in 499 CE at age 23 in Kusumapura (near Patna) using the decimal place-value system; Brahmagupta wrote Brahmasphutasiddhanta in 628 CE defining zero arithmetic rules.",
      "visual_mode": "zero_scroll",
      "script_preview": "Zara socho: agar ZERO na hota, toh aaj COMPUTER ka 0 aur 1 BINARY chalta kya?! | Year 499 CE mein 23 saal ke ARYABHATA ne Kusumapura mein ARYABHATIYA likhi! | Unhone DECIMAL PLACE-VALUE system deploy kiya jisme khaali sthan ('kha') base tha! | Baad mein 628 CE mein BRAHMAGUPTA ne 0 ko proper NUMBER bana kar MATH RULES diye! | Computing se rocket tak sab ki neev INDIA mein rakhi gayi! LIKE & COMMENT proud!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep20-ep20-aryabhata-zero-499ce",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep21",
      "slug": "ep21-sky-blue-not-violet",
      "title": "Aasman Neela Kyun Hai — Violet Kyun Nahi Jabki Violet Zyada Scatter Hota Hai?!",
      "yt_title": "Physics Paradox: Aasman Neela Kyun Dikhta Hai, Violet Kyun Nahi? #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-10T19:30:00+05:30",
      "publish_at_utc": "2027-01-10T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "mid_tag": "PARADOX!",
        "mid": "MATHS KEHTI HAI SKY VIOLET HONA CHAHIYE! KYUN NAHI?",
        "end_tag": "BRAIN BLOWN",
        "end": "DOUBLE-TAP IF NEW · COMMENT YOUR GUESS!"
      },
      "facts": "Verified: Rayleigh scattering scatters shorter wavelengths (blue & violet) more strongly (~1/lambda^4); violet scatters even more than blue, yet the sky looks blue because the Sun emits less violet light and human cone cells are far more sensitive to blue than violet.",
      "visual_mode": "sky_scatter",
      "script_preview": "Ek tagda MIND GAME suno: Physics ki math kehti hai SKY VIOLET hona chahiye—BLUE nahi! | Sunlight jab air se takrati hai toh RAYLEIGH SCATTERING short waves ko failati hai! | Par VIOLET ki wavelength BLUE se bhi chhoti hai—phir sky VIOLET kyun nahi dikhta?! | 2 reasons: Sun kam Violet emit karta hai, aur HAMARI AANKHEIN BLUE ke liye sensitive hain! | Ye sun kar dimaag hila na? LIKE thoko aur deep science ke liye SUBSCRIBE karo!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep21-ep21-sky-blue-not-violet",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep22",
      "slug": "ep22-auto-bhaiya-qr-sticker",
      "title": "Auto Wale Bhaiya Ka Phatta QR Sticker",
      "yt_title": "Auto Mein Purane QR Sticker Ke Neeche Kya Chhupa Tha? | Hinglish Story #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-11T19:30:00+05:30",
      "publish_at_utc": "2027-01-11T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "SCAN TRAP",
        "mid": "QR SCAN NAHI HONE PAR BHAIYA MUSKURAYE KYUN?",
        "end_tag": "KINDNESS",
        "end": "LIKE IF YOU HELPED SOMEONE · COMMENT STORY RATING!"
      },
      "facts": "Original Hinglish story about empathy before impatience.",
      "visual_mode": "moral_auto",
      "script_preview": "Arjun ne auto mein QR SCAN kiya—toh har baar error dikha, sticker PURANA aur phatta tha! | Gussey mein bola: Bhaiya naya QR kyun nahi lagate, subah-subah CHHUTTE kahaan se laayein? | Tabhi dekha phatte QR ke peeche ek BACHE ki PENCIL DRAWING chipki thi: 'PAPA SUPERHERO'! | Bhaiya bole, meri BETI ne banaya tha—koi faade na isliye naya sticker upar nahi lagaya. | Kabhi-kabhi dikkat ke peeche KAHANI hoti hai. Comment ❤️ aur LIKE karke jaana!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep22-ep22-auto-bhaiya-qr-sticker",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep23",
      "slug": "ep23-mosquito-bite-histamine",
      "title": "Machhar Kaatne Par Khujli Kyun Hoti Hai? (Dant Nahi, Saliva Trap!)",
      "yt_title": "Machhar Kaatne Par Khujli Kyun Machati Hai? | Histamine Chain #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-12T19:30:00+05:30",
      "publish_at_utc": "2027-01-12T14:00:00Z",
      "pillar": "body",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "MIND FACT",
        "mid": "SOCHTE HO NEEDLE SE DARD HOTA HAI? FALSE!",
        "end_tag": "TIP + ASK",
        "end": "LIKE TO STOP SCRATCHING · COMMENT ALL-TIME ENEMY!"
      },
      "facts": "Verified: Mosquito saliva injects anticoagulants; mast cells respond to foreign proteins by releasing histamine, causing wheal swelling and nerve itch signals; scratching triggers further inflammation/histamine.",
      "visual_mode": "mosquito_skin",
      "script_preview": "Log sochte hain mosquito NEEDLE se khujli hoti hai—par asli science bilkul alag hai! | Khoon jamne se rokne ke liye machhar skin mein SALIVA (ANTICOAGULANTS) chhodta hai. | Tumhara IMMUNE SYSTEM alarm baja kar turant HISTAMINE chemical release karta hai! | Yahi HISTAMINE swelling aur ITCH signal bhejta hai—aur SCRATCH karne se aur badhta hai! | Ab mat khujana! LIKE thoko aur comment mein apna DESI MOSQUITO HACK batao!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep23-ep23-mosquito-bite-histamine",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep24",
      "slug": "ep24-why-steel-ship-floats",
      "title": "Ek Kilo Loha Doob Jaata Hai, Lakhon Ton Ka Jahaz Kyun Tairta Hai?",
      "yt_title": "Loha Pani Mein Doob Jaata Hai, Par Lakkho Ton Ka Ship Kyun Tairta Hai? #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-13T19:30:00+05:30",
      "publish_at_utc": "2027-01-13T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "mid_tag": "PUZZLE",
        "mid": "SAME STEEL COIN SINKS · SAME STEEL SHIP FLOATS?",
        "end_tag": "ARCHIMEDES",
        "end": "COMMENT SINK/FLOAT · SUB FOR STATION STORY!"
      },
      "facts": "Verified: Steel density (~7,800 kg/m3) vs water (~1,000 kg/m3); hollow ship hull traps air so average density < water; Archimedes principle says upward buoyant force equals weight of displaced water.",
      "visual_mode": "ship_buoyancy",
      "script_preview": "2 sec socho: chhota LOHA coin doob jaata hai, phir HAZAARON TON ka SHIP kaise tairta hai?! | Solid steel water se ~7.8X zyada DENSE hai, isliye straight block SINK ho jaata hai. | Par ship ka HOLLOW HULL andar dher saari AIR trap karta hai -> AVERAGE DENSITY < WATER! | ARCHIMEDES PRINCIPLE: jab DISPLACED WATER weight = ship weight, upward BUOYANCY rok leti hai! | Physics kamaal hai na? LIKE karo aur kal ki story ke liye SUBSCRIBE zaroor karo!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep24-ep24-why-steel-ship-floats",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep25",
      "slug": "ep25-station-bench-coat",
      "title": "Thand Ki Raat: Station Bench Par Chhoota Purana Coat",
      "yt_title": "Thand Mein Station Ki Bench Par Purana Coat Chhoda Kyun? | Hinglish Story #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-14T19:30:00+05:30",
      "publish_at_utc": "2027-01-14T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "OBSERVE",
        "mid": "APNA GARAM COAT BENCH PAR KYUN CHHODA?",
        "end_tag": "HUMANITY",
        "end": "DOUBLE-TAP IF HEART TOUCHED · COMMENT YOUR THOUGHT!"
      },
      "facts": "Original Hinglish story about quiet dignity in helping.",
      "visual_mode": "moral_coat",
      "script_preview": "Kadak THAND ki raat thi—ek musafir ne apna GARAM COAT bench par hi chhod diya! | Chaiwale ne awaaz di: Sahab aapka COAT chhoot gaya—train chhoot jayegi jaldi lo! | Musafir ne khidki se muskura kar bench ke paas KAAMPTE boodhe COOLIE ki taraf ishara kiya. | Jeb mein chitthi thi: 'Jab koi IZZAAT se mana kare, toh madad CHUPCHAAP chhod kar jaao.' | Agar ye soch dil chhoo gayi, toh DOUBLE-TAP karo aur comment mein INSANIYAT likho!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep25-ep25-station-bench-coat",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep26",
      "slug": "ep26-why-bananas-are-curved",
      "title": "Kela Seedha Kyun Nahi Ugta? Banana Curve Ke Peeche Gravity Twist!",
      "yt_title": "Kela Tedha Kyun Hota Hai? | Negative Geotropism & Sunlight Science #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-15T19:30:00+05:30",
      "publish_at_utc": "2027-01-15T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "mid_tag": "QUIZ",
        "mid": "CHHOTE BANANAS SHURU MEIN SEEDHE HOTE HAIN YA ULTE?",
        "end_tag": "SUBSCRIBE",
        "end": "LIKE IF MIND BLOWN · SUB FOR KONARK MYSTERY!"
      },
      "facts": "Verified: Bananas start growing downward due to gravity, then undergo negative geotropism driven by auxin hormones stretching bottom cells to curve upward toward sunlight without toppling heavy rainforest plants.",
      "visual_mode": "banana_sun",
      "script_preview": "Tumne saikdon KELE khaaye honge—par kabhi socha BANANA CURVED kyun ugta hai?! | Shuru mein chhote bananas GRAVITY ki wajah se seedhe NEECHE ki taraf ugtay hain. | Par rainforest mein SUNLIGHT paane ke liye wo NEGATIVE GEOTROPISM se UPAR mudta hai! | AUXIN hormone niche ki cells lamba karta hai—toh kela plant giraye bina SURYA ki taraf curve! | Nature ki engineering kamaal hai na? LIKE karo & kal KONARK TEMPLE ke liye SUBSCRIBE!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep26-ep26-why-bananas-are-curved",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep27",
      "slug": "ep27-konark-stone-sundial",
      "title": "13th Century Konark Stone Wheel: Bina Bijli Ke 3-Minute Accurate Ghadi!",
      "yt_title": "Konark Sun Temple Ke Patthar Ke Pahiye Time Kaise Batate Hain? | Indian Tech #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-16T19:30:00+05:30",
      "publish_at_utc": "2027-01-16T14:00:00Z",
      "pillar": "history",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "mid_tag": "TIME QUIZ",
        "mid": "2 MAJOR SPOKES KE BEECH KITNE GHANTE? 1 YA 3 HRS?",
        "end_tag": "PROUD INDIA",
        "end": "COMMENT 'KONARK' IF AMAZED · LIKE FOR HERITAGE!"
      },
      "facts": "Verified: Konark Sun Temple (Odisha, 13th century, King Narasimhadeva I) has 24 stone chariot wheels functioning as sundials: 8 major spokes (3 hours / 1 prahar apart), 8 minor spokes halfway (90 minutes), and 30 outer rim beads per gap representing ~3 minutes each.",
      "visual_mode": "konark_wheel",
      "script_preview": "800 SAAL pehle bina battery is STONE WHEEL par 3 MINUTE tak exact TIME chalta tha! | Odisha ke KONARK SUN TEMPLE mein 24 giant stone chariot WHEELS bane hain! | Iske 8 MAJOR SPOKES = 3 HOURS each, aur 8 MINOR spokes = 90 MIN divisions! | Rim par bane 30 BEADS mein HAR EK BEAD dhoop ki shadow se 3 MINUTES ginta hai! | Hamare purvajon ke science ko SALUTE! LIKE karo aur comment mein KONARK zaroor likho!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep27-ep27-konark-stone-sundial",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep28",
      "slug": "ep28-onion-tears-enzyme",
      "title": "Pyaaz Kaatne Par Aankh Kyun Roti Hai? Chemical Acid Reaction + Hack!",
      "yt_title": "Pyaaz Kaatne Par Aansu Kyun Aate Hain? + 3 Real Science Hacks #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-17T19:30:00+05:30",
      "publish_at_utc": "2027-01-17T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "KITCHEN QUIZ",
        "mid": "CHHURI TEZ HONE SE TEARS KAM HOTE HAIN YA ZYADA?",
        "end_tag": "SHARE + COMMENT",
        "end": "LIKE FOR HACK · COMMENT APNA DESI PYAJ HACK!"
      },
      "facts": "Verified: Slicing onion cells releases alliinase & lachrymatory factor synthase (LFS) producing airborne syn-propanethial-S-oxide, which hydrolyzes in eye tears to mild sulfuric acid; sharp knife and chilling slow enzyme spray.",
      "visual_mode": "onion_molecule",
      "script_preview": "Pyaaz ka koi gussa nahi, phir chaku lagte hi wo AANSU kyun nikaal deta hai?! | ONION cells todte hi alliinase aur LFS ENZYME aapas mein react karne lagte hain. | Ye reaction hawa mein udne wali TEAR GAS (SYN-PROPANETHIAL-S-OXIDE) banata hai! | Aankh ki moisture se milkar MILD ACID banta hai -> BRAIN tezi se TEARS flush karta hai! | UPAAY: Pyaaz FRIDGE mein chill karo aur SHARP KNIFE use karo! COMMENT your desi hack!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep28-ep28-onion-tears-enzyme",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep29",
      "slug": "ep29-watchman-result-letter",
      "title": "Purani Postcard Mein Chhupa 10 Saal Purana Wada",
      "yt_title": "Watchman Uncle Ne 10 Saal Purana Envelope Jeb Mein Kyun Sambhala Tha? #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-18T19:30:00+05:30",
      "publish_at_utc": "2027-01-18T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "mid_tag": "CALLBACK",
        "mid": "KYA YE EPISODE 01 UNCLE KI BETI KA LETTER HAI?!",
        "end_tag": "SERIES QUEST",
        "end": "COMMENT 'EP01' IF REMEMBERED · SUB FOR THUNDER SCIENCE!"
      },
      "facts": "Connected universe callback to Ep01 Dr. Ananya & Watchman Uncle.",
      "visual_mode": "moral_letter",
      "script_preview": "Coaching gate par ek din BLUE CAR ruki—aur usme se ek LADY DOCTOR bahar nikli! | WATCHMAN UNCLE ki aankhein bhar aayin, aur unhone jeb se ek PEELA LIFAFA nikaala. | 10 SAAL pehle likha tha: 'Pehli DOCTOR salary par gate par milne zaroor aana!' | Beti ne poore batch ke saamne uncle ke gale mein apna STETHOSCOPE daal kar SALUTE kiya! | Kya aapko EPISODE 01 WATCHMAN UNCLE yaad aaye? COMMENT 'EP01' aur SUBSCRIBE karo!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep29-ep29-watchman-result-letter",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep30",
      "slug": "ep30-lightning-before-thunder",
      "title": "Bijli Pehle Dikhti Hai, Aawaz Baad Mein Kyun? 3-Second Distance Trick!",
      "yt_title": "Bijli Chamakne Ke Kitni Der Baad Girne Ki Doori Pata Lagti Hai? | 3s Rule #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-19T19:30:00+05:30",
      "publish_at_utc": "2027-01-19T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "like"
        ],
        "mid_tag": "MATH QUIZ",
        "mid": "6 SECOND BAAD THUNDER AAYI = BIJLI KITNE KM DOOR?",
        "end_tag": "COMMENT QUIZ",
        "end": "COMMENT 6s ANSWER BELOW · LIKE FOR PHYSICS!"
      },
      "facts": "Verified: Lightning and thunder form simultaneously; light (~300,000,000 m/s) reaches eye almost instantly while sound (~343 m/s) takes ~2.91s (~3s) per 1 kilometer.",
      "visual_mode": "lightning_thunder",
      "script_preview": "Bijli aur Thunder EK HI TIME paida hote hain—phir FLASH pehle aur SOUND baad mein kyun?! | LIGHT ki speed ~300,000,000 M/S hai—isliye flash INSTANTLY aankh tak pahunchta hai! | Jabki SOUND hawa mein sirf 343 M/S chalta hai—light ke saamne bahut SLOW! | Isliye 1 KILOMETER distance tay karne mein sound ko kareeb 3 SECONDS lagte hain! | MIND TEST: Agar 6 SECOND baad thunder aayi toh distance KITNE KM hua? COMMENT ANSWER!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep30-ep30-lightning-before-thunder",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep31",
      "slug": "ep31-why-honey-never-spoils",
      "title": "3,000 Saal Purana Shahad Bhi Kharab Kyun Nahi Hota? (Bee Science!)",
      "yt_title": "3000 Saal Purane Misr Ke Shahad Bhi Khaane Layak Kyun The? | Chemistry #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-20T19:30:00+05:30",
      "publish_at_utc": "2027-01-20T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "SURPRISE!",
        "mid": "SHAHAD MEIN BACTERIA ZINDA KYUN NAHI REH PAATE?",
        "end_tag": "COMMENT + LIKE",
        "end": "LIKE IF SHOCKED · COMMENT PURE HONEY CHECK HACK!"
      },
      "facts": "Verified: Edible 3,000-year-old honey found in airtight Egyptian tomb jars; preserves indefinitely due to low moisture (~17-18%), acidic pH (3.2-4.5), osmotic sugar pull, and glucose oxidase enzyme generating hydrogen peroxide.",
      "visual_mode": "honey_jar",
      "script_preview": "Egypt ke 3,000 SAAL purane TOMBS se aisa SHAHAD mila jo aaj bhi BILKUL FRESH tha! | Har food expire ho jaata hai—phir SHUDDH HONEY kabhi kharab kyun nahi hota?! | Bees pani evaporate karke MOISTURE ko sirf ~17% rakhti hain—bacteria PYAAS se mar jaate! | Saath hi ACIDIC pH (3.2–4.5) aur NATURAL HYDROGEN PEROXIDE germs ko khatam karta hai! | Shart bas AIRTIGHT JAR band rakhne ki hai! LIKE thoko aur comment mein YES likho!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep31-ep31-why-honey-never-spoils",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep32",
      "slug": "ep32-library-phatti-kitab",
      "title": "Library Ki Sabse Phatti Hui Kitab Ka Secret",
      "yt_title": "Library Mein Wahi Phatti Kitab Sab Kyun Maangte The? | Hinglish Story #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-21T19:30:00+05:30",
      "publish_at_utc": "2027-01-21T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "MYSTERY",
        "mid": "NEW BOOKS CHHOD KAR OLD TORN BOOK KYUN?",
        "end_tag": "TEACHERS + TOPPERS",
        "end": "COMMENT TUMHARE BEST DOST KA NAAM · LIKE!"
      },
      "facts": "Original Hinglish campus story celebrating knowledge-sharing.",
      "visual_mode": "moral_book",
      "script_preview": "College library mein NEW books bhari thin, phir bhi sabko wahi PHATTI KITAB chahiye thi! | Sameer ne socha shayad kisi topper ne isme EXAM CHEAT NOTES likhe honge! | Jab page palta toh wahan ASAN SHORTCUT FORMULAS aur ek line likhi thi: 'HAAR MAT MAANNA!' | 10 SAAL se har passing senior agle junior ke liye apna BEST NOTE usme chhod jaata tha! | Gyaan baantne se badhta hai! Apne HELPFUL FRIEND ka naam COMMENT & LIKE karo!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep32-ep32-library-phatti-kitab",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep33",
      "slug": "ep33-why-manholes-are-round",
      "title": "Gutter Ka Dhakkan Gol Kyun Hota Hai? Google Interview Question!",
      "yt_title": "Manhole Cover Hamesha Gol Kyun Hota Hai? | Engineering Interview #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-22T19:30:00+05:30",
      "publish_at_utc": "2027-01-22T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "like"
        ],
        "mid_tag": "INTERVIEW!",
        "mid": "3 SEC SOCHO: SQUARE DHAKKAN ANDAR KAISE GIR SAKTA HAI?",
        "end_tag": "GENIUS QUIZ",
        "end": "COMMENT IF PASS · LIKE FOR CONSTANT WIDTH MATH!"
      },
      "facts": "Verified: Square diagonal is sqrt(2) (~1.41x) side length so it can fall through; circle has constant width (diameter), rolls easily for heavy 100kg+ cast iron, avoids corner stress cracks; Reuleaux triangle also has constant width.",
      "visual_mode": "manhole_circle",
      "script_preview": "Top INTERVIEW QUESTION: Sadak ke MANHOLE COVER hamesha GOL (ROUND) hi kyun hote hain?! | SQUARE cover ka diagonal 41% lamba hota hai—thoda tilt hote hi wo ANDAR GIR sakta hai! | Jabki CIRCLE ki CONSTANT WIDTH har angle se same hai—kabhi andar FALL NAHI sakta! | Saath hi 100 kg ka bhaari cover ROLL kar ke le jaana asaan hai, aur corners na hone se CRACK nahi! | BONUS MIND-TWIST: Reuleaux Triangle bhi same hai! Naya laga? LIKE & COMMENT 'ROUND'!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep33-ep33-why-manholes-are-round",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep34",
      "slug": "ep34-cat-land-on-feet",
      "title": "Billi Ulta Girne Par Bhi Hamesha Pairo Par Kaise Utarti Hai?",
      "yt_title": "Billi Hawa Mein Apni Body Kaise Ghumati Hai? | Cat Righting Physics #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-23T19:30:00+05:30",
      "publish_at_utc": "2027-01-23T14:00:00Z",
      "pillar": "body",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "subscribe"
        ],
        "mid_tag": "PHYSICS?!",
        "mid": "HAWA MEIN BINA PUSH KIYE BODY ROTATE KAISE HUI?!",
        "end_tag": "CAT + SUB",
        "end": "DOUBLE-TAP FOR NINJA CAT · SUB FOR MIRROR TRICK!"
      },
      "facts": "Verified: Cat righting reflex starts with the inner ear vestibular system sensing down; extra-flexible ~30-vertebrae spine lacking rigid clavicle lets front and rear halves counter-rotate by tucking/extending legs to conserve zero net angular momentum.",
      "visual_mode": "cat_spin",
      "script_preview": "Billi ko ulta girao tab bhi wo bina sahare hawa mein PAIRON PAR kaise land karti hai?! | Ise RIGHTING REFLEX kehte hain—shuruat uske INNER EAR balance sensor se hoti hai! | Cat ki flexible spine mein ~30 VERTEBRAE hain—front aur back half ALAG ghoomte hain! | Front legs TUCK karke ghumati hai aur rear stretch—bilkul ICE SKATER physics trick! | Nature ne billi ko asli NINJA banaya! LIKE karo & kal MIRROR ILLUSION ke liye SUBSCRIBE!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep34-ep34-cat-land-on-feet",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep35",
      "slug": "ep35-mirror-front-back-illusion",
      "title": "Mirror Left-Right Flip Karta Hai Ya Dimaag Ki Chaal Hai? (Try Now!)",
      "yt_title": "Mirror Left aur Right Flip NAHI Karta! Mind-Bending Optical Physics #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-24T19:30:00+05:30",
      "publish_at_utc": "2027-01-24T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "like"
        ],
        "mid_tag": "MIND TRICK",
        "mid": "ABHI APNA RIGHT HAND UTHAO — MIRROR NE KYA KIYA?!",
        "end_tag": "BLOWN UP!",
        "end": "LIKE IF NEVER KNEW THIS · COMMENT 'Z-AXIS'!"
      },
      "facts": "Verified: Mirrors invert only the perpendicular z-axis (front-to-back); up/down stay anchored by gravity, while perceived left-right reversal is a mental 180-degree yaw rotation performed by the human brain.",
      "visual_mode": "mirror_zaxis",
      "script_preview": "Chalo dimaag ka EK BHRAM todte hain: kya MIRROR sach mein LEFT aur RIGHT flip karta hai?! | Jawaab sun kar shock hoge: MIRROR na LEFT-RIGHT flip karta hai, na UP-DOWN! | Mirror sirf FRONT-TO-BACK (Z-AXIS) palatta hai—yaani reflection tumhari taraf face karta! | Left-Right toh HAMARA DIMAAG khud ghumata hai jab hum mental 180° turn sochte hain! | Likhawat par aaj hi TEST karna! Naya seekha toh LIKE aur comment mein Z-AXIS likho!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep35-ep35-mirror-front-back-illusion",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep36",
      "slug": "ep36-hundred-rupee-note-number",
      "title": "100 Ke Note Par Likha Phone Number",
      "yt_title": "100 Ke Note Par Likhe Number Ne Kisi Ki Jaan Kaise Bachayi? | Hinglish Story #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-25T19:30:00+05:30",
      "publish_at_utc": "2027-01-25T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "subscribe"
        ],
        "mid_tag": "WHY NUMBER?",
        "mid": "NOTE PAR APNA NUMBER KYUN LIKH DIYA THA?",
        "end_tag": "REPUBLIC EVE",
        "end": "LIKE TO SHARE WARMTH · SUB FOR JAN 26 SPECIAL!"
      },
      "facts": "Original Hinglish story with Jan 26 Republic Day bridge.",
      "visual_mode": "moral_note",
      "script_preview": "Chaiwale ne 100 ke NOTE par likha NUMBER dekha—aur note wapas lautaane laga! | Tabhi ek student bola: 'Ruko, ye note maine 3 MAHINE pehle apni fees ke liye diya tha!' | Jab usne NUMBER milaya, doosri taraf ek BOODHI DADI royi—kyunki unka phone ghum gaya tha. | Us chhote NOTE par likhe number ne 10 KM door bhatakti DADI ko ghar wapas pahuncha diya! | Kal 26 JAN REPUBLIC DAY SPECIAL miss mat karna! LIKE thoko & SUBSCRIBE zaroor karo!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep36-ep36-hundred-rupee-note-number",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep37",
      "slug": "ep37-republic-day-stars-vs-planets",
      "title": "Republic Day Space Special: Taare Timtimate Hain, Planets Kyun Nahi?",
      "yt_title": "Jan 26 Night Sky: Taare Timtimate Hain, Par Planets Steady Kyun Dikhte Hain? #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-26T19:30:00+05:30",
      "publish_at_utc": "2027-01-26T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "mid_tag": "NIGHT QUIZ",
        "mid": "AASMAN MEIN KAUNSA CHHOTA POINT SHUKRA PLANET HAI?",
        "end_tag": "REPUBLIC DAY",
        "end": "COMMENT 'JAI HIND' · DOUBLE-TAP FOR NIGHT SKY HACK!"
      },
      "facts": "Verified: Stars are trillions of km away appearing as point sources whose light refracts rapidly through turbulent atmosphere (scintillation/twinkling); planets are closer with measurable angular size (disc), averaging out refraction fluctuations for steady glow.",
      "visual_mode": "star_twinkle",
      "script_preview": "Aaj 26 JAN ki raat chhat par dekhna: EK chiz TWINKLE karegi aur DOOSRI bilkul STEADY! | STARS trillions of KM door hain—isliye wo aankh ko ek POINT SOURCE dikhte hain! | Earth ki TURBULENT ATMOSPHERE us beam ko bend karti hai -> STELLAR TWINKLE! | Jabki PLANETS pass hain (BIGGER DISC): sab light AVERAGE hokar STEADY glow karti hai! | Aaj raat PLANET pehchan loge na? LIKE karo aur 26 Jan par comment 'JAI HIND' likho!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep37-ep37-republic-day-stars-vs-planets",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep38",
      "slug": "ep38-chai-100-csv-10yr-proof",
      "title": "₹100 Roz Chhoti Kharch vs 10 Saal SIP: 3,650 Din Ka Real CSV Proof!",
      "yt_title": "₹100 Roz Kharch vs Invest: 3,650 Din Ka Real CSV Compounding Math! #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-27T19:30:00+05:30",
      "publish_at_utc": "2027-01-27T14:00:00Z",
      "pillar": "csv_math",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "mid_tag": "QUIZ",
        "mid": "₹100 ROZ × 10 SAAL BINA INTEREST = KITNA? ₹3.65 LAKH YA ₹7 LAKH?",
        "end_tag": "MATH TRAP",
        "end": "COMMENT YOUR DAILY SAVING HABIT · SUB FOR POPCORN LAB!"
      },
      "facts": "Verified via generated 3,650-day CSV file (`ten_year_habit_log.csv`): 3,650 * Rs 100 = Rs 365,000 principal; 12% p.a. compounding grows it past Rs 6,85,000.",
      "visual_mode": "csv_wealth",
      "script_preview": "5 sec DIMAAG LAGAO: roz sirf ₹100 bachane se 10 SAAL mein ₹3.65L banenge ya ~₹6.9L?! | Humne poore 3,650 DAYS ka ek REAL CSV LOG audit karke numbers compare kiye! | Agar sirf dabbe mein rakha: ₹100 × 3,650 days = EXACT ₹3,65,000 (SIMPLE SAVE)! | Par 12% ANNUAL COMPOUNDING par yahi paisa ~₹6,85,000+ (LAGBHAG DOUBLE) ban gaya! | Yahi COMPOUNDING ka 8th wonder hai! Comment karo kitna bachaoge & SUBSCRIBE!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep38-ep38-chai-100-csv-10yr-proof",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep39",
      "slug": "ep39-why-popcorn-pops-180c",
      "title": "Popcorn Phoot-ta Kyun Hai? Makki Ke Daane Mein 135 PSI Pressure Cooker!",
      "yt_title": "Popcorn Garam Hote Hi Phoot Kyun Jaata Hai? | 135 PSI Micro-Explosion #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-28T19:30:00+05:30",
      "publish_at_utc": "2027-01-28T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "FOOD LAB",
        "mid": "SWEET CORN POP KYUN NAHI HOTA?",
        "end_tag": "LIKE + COMMENT",
        "end": "LIKE IF HUNGRY NOW · COMMENT CHEESE YA SALTED!"
      },
      "facts": "Verified: Popcorn has dense waterproof pericarp hull trapping ~13.5-14% moisture; heated past 135C toward 180C steam reaches ~135 PSI while starch gelatinizes, rupturing hull and solidifying into crisp foam.",
      "visual_mode": "popcorn_burst",
      "script_preview": "Meetha bhutta jal jaata hai—phir POPCORN ka dana BOMB jaisa phoot kar kaise phoolta hai?! | Popcorn ke upar ek ultra-hard WATERPROOF SHELL hota hai jise PERICARP kehte hain! | Andar ki ~14% WATER DROPLET 180°C par 135 PSI STEAM PRESSURE (~10 atm) bana deti hai! | Molten STARCH GEL phatte hi instantly AIRY FOAM mein thanda hokar freeze ho jaata hai! | Har popcorn ek MICRO PRESSURE BOMB hai! LIKE karo aur comment mein SALTED ya CHEESE likho!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep39-ep39-why-popcorn-pops-180c",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep40",
      "slug": "ep40-exam-hall-chhata",
      "title": "Exam Hall Ke Bahar Bheega Hua Chhata",
      "yt_title": "Bina Chhate Ke Riksha Wale Ne Bacche Ko Exam Tak Kaise Pahunchaya? #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-29T19:30:00+05:30",
      "publish_at_utc": "2027-01-29T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "mid_tag": "EXAM PANIC",
        "mid": "CHHATA BACCHE KO DEKAR KHUD KYUN BHEEGE?",
        "end_tag": "REAL HERO",
        "end": "COMMENT 'HERO' FOR PARENTS · SUB FOR EIFFEL FACT!"
      },
      "facts": "Original Hinglish story connecting everyday kindness during exams.",
      "visual_mode": "moral_umbrella",
      "script_preview": "Board EXAM ke din tezz BAARISH mein Aditya ki admit-card file bheegne wali thi! | Auto ke paas khade CHACHA ne apna ekmaatra CHHATA nikaal kar bacche ke upar rakh diya! | Wo bole tu PAPER DE AAO—aur khud 3 GHANTE bahar bheegte hue uska wait karte rahe! | Baad mein pata chala unki CHAI SHOP baarish mein band thi—unka beta bhi shahar mein padhta tha. | Sabhi HEROES ke liye ek LIKE thoko aur kal EIFFEL TOWER trick ke liye SUBSCRIBE karo!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep40-ep40-exam-hall-chhata",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep41",
      "slug": "ep41-eiffel-tower-summer-growth",
      "title": "Garmi Mein Eiffel Tower 15 CM Lamba Kaise Ho Jaata Hai? (Magic Nahi Physics!)",
      "yt_title": "Garmiyon Mein Eiffel Tower 15 CM Badh Kyun Jaata Hai? | Thermal Expansion #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-30T19:30:00+05:30",
      "publish_at_utc": "2027-01-30T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "TRUE/FALSE?",
        "mid": "KYA HAR WINTER AUR SUMMER MEIN HEIGHT BADALTI HAI?",
        "end_tag": "REMEMBER?",
        "end": "LIKE IF NEVER GUESSED · COMMENT PATRI GAP SECRET!"
      },
      "facts": "Verified: Eiffel Tower (puddled wrought iron, >300m tall) expands up to ~15 cm (~6 inches) in summer due to thermal expansion of iron atoms vibrating further apart (plus slight tilt away from direct sun).",
      "visual_mode": "eiffel_summer",
      "script_preview": "Socho koi BUILDING winter ke mukable SUMMER mein 15 CM LAMBI ho jaaye—yakeen karoge?! | Paris ka EIFFEL TOWER har summer mein kareeb ~15 CM (6 INCH) ooncha ho jaata hai! | Ye jaadu nahi—WROUGHT IRON ke atoms heat paakar THERMAL EXPANSION karte hain! | Dhoop mein IRON ATOMS tezzi se vibrate kar ke door hat'te hain -> poora tower lamba hota! | Isliye TRAIN TRACKS mein bhi GAP hota hai! Samjhe toh LIKE aur comment YES karo!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep41-ep41-eiffel-tower-summer-growth",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep42",
      "slug": "ep42-jan-finale-blank-cheque",
      "title": "January Finale: Dadi Ka Blank Cheque Aur 31 Din Ka Safar",
      "yt_title": "Dadi Ne Aakhri Din Blank Cheque Par 'ZERO' Kyun Likha? | Season 1 Finale #shorts",
      "status": "planned",
      "publish_at_ist": "2027-01-31T19:30:00+05:30",
      "publish_at_utc": "2027-01-31T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-madhur",
      "duration_s": null,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "mid_tag": "FINALE TWIST",
        "mid": "BLANK CHEQUE PAR ZERO LIKHNE KA ASLI MATLAB?",
        "end_tag": "SEASON 2 VOTE!",
        "end": "COMMENT NEXT TOPIC FOR FEB 2027 · SUBSCRIBE NOW!"
      },
      "facts": "Season 1 finale tying back to Aryabhata's zero & launching Season 2 community topic vote.",
      "visual_mode": "moral_finale",
      "script_preview": "January ke aakhri din Dadi ne poore parivaar ke saamne ek BLANK CHEQUEBOOK rakh di. | Sabko laga PROPERTY bantegi—par Dadi ne first cheque par sirf 'ZERO' likh kar diya! | Dadi muskura kar bolin: 'Paisa kharch ho jaata hai—lekin ZERO ke aage 1 tumhari MEHNAT lagayegi!' | Zero ke baad jitne ache KARAM aur SKILLS jodoge, life ki value utni BADHEGI! | JANUARY SEASON 1 complete! FEB SEASON 2 mein kya dekheinge? COMMENT TOPIC & SUBSCRIBE!",
      "artifacts": {
        "html": false,
        "voice": false,
        "srt": false,
        "csv": false
      },
      "release": {
        "tag": "short-ep42-ep42-jan-finale-blank-cheque",
        "published": false,
        "html_url": null,
        "mp4_url": null,
        "sheet_url": null,
        "published_at_ist": null
      },
      "qa": null,
      "zapier": null
    }
  ],
  "github_fetch_warnings": []
};
