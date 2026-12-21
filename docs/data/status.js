window.__SHORTS_DASHBOARD_DATA__ = {
  "schema_version": 1,
  "repo": "DonGamer9107/shorts-factory",
  "repo_url": "https://github.com/DonGamer9107/shorts-factory",
  "generated_at_utc": "2026-12-21T07:58:58Z",
  "generated_at_ist": "2026-12-21 13:28:58 IST",
  "timezone": "Asia/Kolkata (+05:30)",
  "default_publish_time_ist": "19:30",
  "horizon_end_ist": "2027-01-31T19:30:00+05:30",
  "summary": {
    "total_episodes": 43,
    "published": 1,
    "queued_to_zapier": 1,
    "ready": 14,
    "planned": 27,
    "released_on_github": 2,
    "heygen_hero_count": 2,
    "ready_runway_end_ist": "2027-01-04T19:30:00+05:30",
    "next_upcoming": {
      "id": "ep01",
      "slug": "ep01-tuta-hua-watch",
      "title": "Broken Watch, Full Heart",
      "publish_at_ist": "2026-12-21T19:30:00+05:30",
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
      "last_run": {
        "id": 50755804645,
        "name": "Hourly Dashboard Updater",
        "file": "update-dashboard.yml",
        "status": "in_progress",
        "conclusion": null,
        "event": "schedule",
        "created_at": "2026-12-21T07:58:46Z",
        "created_at_ist": "2026-12-21 13:28:46 IST",
        "updated_at_ist": "2026-12-21 13:28:54 IST",
        "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50755804645"
      }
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
        "id": 50651346845,
        "name": "Build & Release Short for Zapier",
        "file": "shorts-factory.yml",
        "status": "completed",
        "conclusion": "success",
        "event": "schedule",
        "created_at": "2026-12-20T16:37:17Z",
        "created_at_ist": "2026-12-20 22:07:17 IST",
        "updated_at_ist": "2026-12-20 22:10:04 IST",
        "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50651346845"
      }
    },
    {
      "id": "zapier-scheduler",
      "name": "YouTube Shorts Scheduler",
      "cadence": "On GitHub Release -> waits to 19:30 IST",
      "layer": "Zapier (@divy_kakadiya_official)",
      "url": "https://zapier.com/workflow/01a28f36-b6ab-78b6-b827-1723669df6cc",
      "mode": "youtube_only",
      "last_synced_utc": "2026-12-20T14:30:00Z"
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
    "last_synced_utc": "2026-12-20T14:30:00Z",
    "runs": [
      {
        "run_id": "01a291be-a710-7d8e-a321-6f9b18ec0414",
        "episode_id": "ep00",
        "slug": "ep00-kabir-hidden-truth",
        "release_tag": "short-ep00-ep00-kabir-hidden-truth",
        "status": "finished",
        "execution_status": "uploaded",
        "step_waiting": "completed",
        "resume_at_utc": "2026-12-20T13:59:59.528Z",
        "resume_at_ist": "2026-12-20T19:29:59+05:30",
        "created_at_utc": "2026-12-20T04:38:40.776Z",
        "error": null,
        "published_at_utc": "2026-12-20T14:00:07Z",
        "published_at_ist": "2026-12-20T19:30:07+05:30",
        "youtube_url": "https://www.youtube.com/watch?v=RfZdbFLAuSk"
      }
    ]
  },
  "workflows": [
    {
      "id": 50755804645,
      "name": "Hourly Dashboard Updater",
      "file": "update-dashboard.yml",
      "status": "in_progress",
      "conclusion": null,
      "event": "schedule",
      "created_at": "2026-12-21T07:58:46Z",
      "created_at_ist": "2026-12-21 13:28:46 IST",
      "updated_at_ist": "2026-12-21 13:28:54 IST",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50755804645"
    },
    {
      "id": 50708987211,
      "name": "Hourly Dashboard Updater",
      "file": "update-dashboard.yml",
      "status": "completed",
      "conclusion": "success",
      "event": "schedule",
      "created_at": "2026-12-21T01:40:08Z",
      "created_at_ist": "2026-12-21 07:10:08 IST",
      "updated_at_ist": "2026-12-21 07:10:22 IST",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50708987211"
    },
    {
      "id": 50691413747,
      "name": "Hourly Dashboard Updater",
      "file": "update-dashboard.yml",
      "status": "completed",
      "conclusion": "success",
      "event": "schedule",
      "created_at": "2026-12-20T22:55:25Z",
      "created_at_ist": "2026-12-21 04:25:25 IST",
      "updated_at_ist": "2026-12-21 04:25:40 IST",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50691413747"
    },
    {
      "id": 50670927869,
      "name": "Hourly Dashboard Updater",
      "file": "update-dashboard.yml",
      "status": "completed",
      "conclusion": "success",
      "event": "schedule",
      "created_at": "2026-12-20T19:40:07Z",
      "created_at_ist": "2026-12-21 01:10:07 IST",
      "updated_at_ist": "2026-12-21 01:10:26 IST",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50670927869"
    },
    {
      "id": 50651346845,
      "name": "Build & Release Short for Zapier",
      "file": "shorts-factory.yml",
      "status": "completed",
      "conclusion": "success",
      "event": "schedule",
      "created_at": "2026-12-20T16:37:17Z",
      "created_at_ist": "2026-12-20 22:07:17 IST",
      "updated_at_ist": "2026-12-20 22:10:04 IST",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50651346845"
    },
    {
      "id": 50643893287,
      "name": "Hourly Dashboard Updater",
      "file": "update-dashboard.yml",
      "status": "completed",
      "conclusion": "success",
      "event": "schedule",
      "created_at": "2026-12-20T15:28:03Z",
      "created_at_ist": "2026-12-20 20:58:03 IST",
      "updated_at_ist": "2026-12-20 20:58:21 IST",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/actions/runs/50643893287"
    },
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
      "tag": "short-ep01-ep01-tuta-hua-watch",
      "name": "Broken Watch, Full Heart",
      "html_url": "https://github.com/DonGamer9107/shorts-factory/releases/tag/short-ep01-ep01-tuta-hua-watch",
      "published_at": "2026-12-20T16:39:59Z",
      "published_at_ist": "2026-12-20 22:09:59 IST",
      "episode_id": "ep01",
      "slug": "ep01-tuta-hua-watch",
      "publish_at_ist": "2026-12-21T19:30:00+05:30",
      "qa": {
        "file": "/home/runner/work/shorts-factory/shorts-factory/dist/ep01-tuta-hua-watch.mp4",
        "bytes": 3894393,
        "duration_s": 29.82,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.03",
          "tp_dbtp": "-1.33",
          "lra": "2.10"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 116.95,
          "luma_min": 45.36,
          "luma_max": 187.49,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "/home/runner/work/shorts-factory/shorts-factory/dist/ep01-tuta-hua-watch_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "mp4_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep01-ep01-tuta-hua-watch/ep01-tuta-hua-watch.mp4",
      "mp4_bytes": 3894393,
      "sheet_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep01-ep01-tuta-hua-watch/ep01-tuta-hua-watch_contact_sheet.jpg"
    },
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
      "sha": "65ced90ae523dc5f2a0b37a286ea2ec629c5a544",
      "short_sha": "65ced90",
      "date_iso": "2026-12-21T01:40:18Z",
      "date_ist": "2026-12-21 07:10:18 IST",
      "author": "shorts-factory-bot",
      "subject": "chore(dashboard): hourly status snapshot [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/65ced90ae523dc5f2a0b37a286ea2ec629c5a544"
    },
    {
      "sha": "ca551653369e83de6f7305dc58d4bc7261080ae8",
      "short_sha": "ca55165",
      "date_iso": "2026-12-20T22:55:36Z",
      "date_ist": "2026-12-21 04:25:36 IST",
      "author": "shorts-factory-bot",
      "subject": "chore(dashboard): hourly status snapshot [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/ca551653369e83de6f7305dc58d4bc7261080ae8"
    },
    {
      "sha": "cf4e62f4457d69df1e6f2a55b8cd01ec2d68007c",
      "short_sha": "cf4e62f",
      "date_iso": "2026-12-20T19:40:21Z",
      "date_ist": "2026-12-21 01:10:21 IST",
      "author": "shorts-factory-bot",
      "subject": "chore(dashboard): hourly status snapshot [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/cf4e62f4457d69df1e6f2a55b8cd01ec2d68007c"
    },
    {
      "sha": "1e1321dd7b5884c8ad25a85108b74c64539a0cda",
      "short_sha": "1e1321d",
      "date_iso": "2026-12-20T16:40:00Z",
      "date_ist": "2026-12-20 22:10:00 IST",
      "author": "shorts-factory-bot",
      "subject": "chore(schedule): mark ep01-tuta-hua-watch queued_to_zapier [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/1e1321dd7b5884c8ad25a85108b74c64539a0cda"
    },
    {
      "sha": "cb1b560a5daa048d4ffefae9b42de0057bbc23cc",
      "short_sha": "cb1b560",
      "date_iso": "2026-12-20T15:28:16Z",
      "date_ist": "2026-12-20 20:58:16 IST",
      "author": "shorts-factory-bot",
      "subject": "chore(dashboard): hourly status snapshot [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/cb1b560a5daa048d4ffefae9b42de0057bbc23cc"
    },
    {
      "sha": "37a6264f7a4b8530ce4a242997a74a697abfacdb",
      "short_sha": "37a6264",
      "date_iso": "2026-12-20T20:20:17+05:30",
      "date_ist": "2026-12-20 20:20:17 IST",
      "author": "DonGamer9107",
      "subject": "feat(english): convert ep01-ep42 & pipeline defaults to natural English + update dashboard [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/37a6264f7a4b8530ce4a242997a74a697abfacdb"
    },
    {
      "sha": "4b16c54048ae84cf241e55637135bc7431c167e2",
      "short_sha": "4b16c54",
      "date_iso": "2026-12-20T14:50:45+05:30",
      "date_ist": "2026-12-20 14:50:45 IST",
      "author": "DonGamer9107",
      "subject": "feat(dashboard): add hourly-updated Broadcast Control Room & GitHub sync [skip ci]",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/4b16c54048ae84cf241e55637135bc7431c167e2"
    },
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
      "timestamp": "2026-12-21T01:40:18Z",
      "timestamp_ist": "2026-12-21 07:10:18 IST",
      "title": "chore(dashboard): hourly status snapshot [skip ci]",
      "detail": "65ced90 · shorts-factory-bot",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/65ced90ae523dc5f2a0b37a286ea2ec629c5a544"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T22:55:36Z",
      "timestamp_ist": "2026-12-21 04:25:36 IST",
      "title": "chore(dashboard): hourly status snapshot [skip ci]",
      "detail": "ca55165 · shorts-factory-bot",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/ca551653369e83de6f7305dc58d4bc7261080ae8"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T20:20:17+05:30",
      "timestamp_ist": "2026-12-20 20:20:17 IST",
      "title": "feat(english): convert ep01-ep42 & pipeline defaults to natural English + update dashboard [skip ci]",
      "detail": "37a6264 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/37a6264f7a4b8530ce4a242997a74a697abfacdb"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T19:40:21Z",
      "timestamp_ist": "2026-12-21 01:10:21 IST",
      "title": "chore(dashboard): hourly status snapshot [skip ci]",
      "detail": "cf4e62f · shorts-factory-bot",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/cf4e62f4457d69df1e6f2a55b8cd01ec2d68007c"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T16:40:00Z",
      "timestamp_ist": "2026-12-20 22:10:00 IST",
      "title": "chore(schedule): mark ep01-tuta-hua-watch queued_to_zapier [skip ci]",
      "detail": "1e1321d · shorts-factory-bot",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/1e1321dd7b5884c8ad25a85108b74c64539a0cda"
    },
    {
      "kind": "release",
      "timestamp": "2026-12-20T16:39:59Z",
      "timestamp_ist": "2026-12-20 22:09:59 IST",
      "title": "Release short-ep01-ep01-tuta-hua-watch published",
      "detail": "29.82s · LUFS -14.03 · Glare 0",
      "url": "https://github.com/DonGamer9107/shorts-factory/releases/tag/short-ep01-ep01-tuta-hua-watch"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T15:28:16Z",
      "timestamp_ist": "2026-12-20 20:58:16 IST",
      "title": "chore(dashboard): hourly status snapshot [skip ci]",
      "detail": "cb1b560 · shorts-factory-bot",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/cb1b560a5daa048d4ffefae9b42de0057bbc23cc"
    },
    {
      "kind": "commit",
      "timestamp": "2026-12-20T14:50:45+05:30",
      "timestamp_ist": "2026-12-20 14:50:45 IST",
      "title": "feat(dashboard): add hourly-updated Broadcast Control Room & GitHub sync [skip ci]",
      "detail": "4b16c54 · DonGamer9107",
      "url": "https://github.com/DonGamer9107/shorts-factory/commit/4b16c54048ae84cf241e55637135bc7431c167e2"
    },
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
      "Thu: Ancient Engineering & Space",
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
      "status": "published",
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
        "status": "finished",
        "execution_status": "uploaded",
        "step_waiting": "completed",
        "resume_at_utc": "2026-12-20T13:59:59.528Z",
        "resume_at_ist": "2026-12-20T19:29:59+05:30",
        "created_at_utc": "2026-12-20T04:38:40.776Z",
        "error": null,
        "published_at_utc": "2026-12-20T14:00:07Z",
        "published_at_ist": "2026-12-20T19:30:07+05:30",
        "youtube_url": "https://www.youtube.com/watch?v=RfZdbFLAuSk"
      }
    },
    {
      "id": "ep01",
      "slug": "ep01-tuta-hua-watch",
      "title": "Broken Watch, Full Heart",
      "yt_title": "Why the Guard's Watch Stayed Stuck at 10:10 Every Day | Story #shorts",
      "status": "queued_to_zapier",
      "publish_at_ist": "2026-12-21T19:30:00+05:30",
      "publish_at_utc": "2026-12-21T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 29.82,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "Pre-twist 10:10 guess prompt + end-card Like/Sub bridge to Ep02 Chalk Box"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Every morning outside the prep center, we all laughed at the security uncle's frozen wristwatch.\n[pause]\nEveryone teased him, saying he worked this hard every day, yet his watch stayed stuck at ten past ten!\n[pause]\nThen one rainy evening, an old photograph and a tiny pocket alarm clock tumbled out of his bag.\n[pause]\nHis wristwatch had stopped the exact minute his wife passed away, when he swore to make his daughter a doctor.\n[pause]\nThat pocket alarm still woke every single morning class on time.\n[pause]\nHis watch stood still, only to keep someone else's future moving.",
      "artifacts": {
        "html": true,
        "voice": true,
        "srt": true,
        "csv": false
      },
      "release": {
        "tag": "short-ep01-ep01-tuta-hua-watch",
        "published": true,
        "html_url": "https://github.com/DonGamer9107/shorts-factory/releases/tag/short-ep01-ep01-tuta-hua-watch",
        "mp4_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep01-ep01-tuta-hua-watch/ep01-tuta-hua-watch.mp4",
        "sheet_url": "https://github.com/DonGamer9107/shorts-factory/releases/download/short-ep01-ep01-tuta-hua-watch/ep01-tuta-hua-watch_contact_sheet.jpg",
        "published_at_ist": "2026-12-20 22:09:59 IST"
      },
      "qa": {
        "file": "/home/runner/work/shorts-factory/shorts-factory/dist/ep01-tuta-hua-watch.mp4",
        "bytes": 3894393,
        "duration_s": 29.82,
        "resolution": "1080x1920",
        "fps": 30.0,
        "audio": true,
        "loudness": {
          "lufs": "-14.03",
          "tp_dbtp": "-1.33",
          "lra": "2.10"
        },
        "silence_pocket": null,
        "exposure": {
          "samples": 16,
          "luma_mean": 116.95,
          "luma_min": 45.36,
          "luma_max": 187.49,
          "frames_glare_yhigh_ge_245": 0
        },
        "sheet": "/home/runner/work/shorts-factory/shorts-factory/dist/ep01-tuta-hua-watch_contact_sheet.jpg",
        "failures": [],
        "passed": true
      },
      "zapier": null
    },
    {
      "id": "ep02",
      "slug": "ep02-do-rupaye-ki-chalk",
      "title": "The Two-Inch Chalk Box",
      "yt_title": "Why Our Teacher Hid Broken Two-Inch Chalk Pieces in His Pocket #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-22T19:30:00+05:30",
      "publish_at_utc": "2026-12-22T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 30.21,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "Pre-reveal guess challenge + Comment if caught & Subscribe for Ep03 Empty Backpack"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Our high school teacher seemed so stingy that he saved tiny two inch chalk stubs inside an old tin box.\n[pause]\nStudents laughed behind his back, joking he pocketed half of every brand new chalk box for himself.\n[pause]\nThen one evening under the station bridge, we spotted him teaching fifty street kids under a dim streetlight with those stubs.\n[pause]\nHalf his salary went toward his father's medical care, yet every single night he wrote a brighter future for those children.\n[pause]\nNext morning the entire classroom stayed quiet, and twenty brand new chalk boxes rested gently on his desk.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep03",
      "slug": "ep03-khali-school-bag",
      "title": "The Empty School Backpack",
      "yt_title": "Everyone Called Her \"Attitude Girl\" Until Seeing Her Empty Backpack #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-23T19:30:00+05:30",
      "publish_at_utc": "2026-12-23T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 27.66,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "hook": "Pre-reveal double-tap strength quest + kind-word comment & Subscribe bridge"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Everyone in class called Mira stuck up because she wore dark glasses indoors and skipped lunch outside.\n[pause]\nPeople mocked her pride, joking about how empty her school bag looked with barely two books inside.\n[pause]\nThen one evening on the dimly lit late bus, we caught her stitching torn embroidery by hand.\n[pause]\nThose dark shades were not fashion—she hid swollen eyes from working all night to pay her little brother's tuition.\n[pause]\nThe mocking stopped forever, and every lunch break four warm lunchboxes waited quietly on her desk.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep05",
      "slug": "ep05-airplane-window-hole",
      "title": "The Tiny Bleed Hole Mystery in Every Airplane Window",
      "yt_title": "Why Every Airplane Window Has That Tiny Pin-Sized Hole! #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-24T19:30:00+05:30",
      "publish_at_utc": "2026-12-24T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 30.68,
      "side_quest": {
        "goal": [
          "like",
          "subscribe"
        ],
        "hook": "Middle/Outer layer quiz + Double-tap if new fact & Subscribe for Mars mission"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Thirty five thousand feet above ground, air pressure outside is deadly—so why does your plane window have a tiny hole?\n[pause]\nActually, airplane windows are not glass; they are built from three tough layers of stretched acrylic.\n[pause]\nThe outer pane handles freezing temperatures and eight PSI pressure, while that bleed hole sits inside the middle pane.\n[pause]\nThis pinhole equalizes pressure onto the outer wall, keeping the middle pane untouched as a pressurized backup.\n[pause]\nIt also vents trapped moisture smoothly, preventing fog or frost from ever blocking your window view.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep07",
      "slug": "ep07-mangalyaan-450-crore",
      "title": "Mars Mission Cheaper Than a Hollywood Space Movie ($74M vs $100M)",
      "yt_title": "How Reaching Real Mars Cost Less Than Filming Gravity ($74M vs $100M)! #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-25T19:30:00+05:30",
      "publish_at_utc": "2026-12-25T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 30.9,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "hook": "Tap thruster boost quest + comment favorite space mission & Subscribe"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "How did sending a real spacecraft to Mars cost less than filming one Hollywood space movie?\n[pause]\nIn November twenty thirteen, engineers launched the Mars Orbiter Mission on a lean seventy four million dollar total budget.\n[pause]\nWhile the sci-fi film Gravity cost around one hundred million dollars, an actual interplanetary mission beat it by twenty six percent.\n[pause]\nInstead of building a massive rocket, the craft orbited Earth repeatedly to build slingshot gravity speed.\n[pause]\nAnd on September twenty fourth twenty fourteen, it became the first Asian mission to reach Mars orbit on try one.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep04",
      "slug": "ep04-chaiwale-ki-laal-diary",
      "title": "The Tea Seller's Red Pocket Notebook",
      "yt_title": "What Did the Street Vendor Hide Inside His Little Red Notebook? #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-26T19:30:00+05:30",
      "publish_at_utc": "2026-12-26T14:00:00Z",
      "pillar": "story",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 28.27,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "Guess trap before flip + Coffee emoji comment & Subscribe bridge to 1963 rocket"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Outside the train station, Sam kept a worn red diary, writing one customer's name and one dollar every night.\n[pause]\nNeighbors whispered he was tracking secret IOUs, since every single line logged just a dollar tab.\n[pause]\nThen one evening his red notebook opened on the counter, and not a single debt sat inside.\n[pause]\nHe wrote thank you beside every person who left an extra tip, buying school notebooks with every saved coin.\n[pause]\nBe honest—did you suspect him too at first? Leave a coffee cup in the comments and hit subscribe.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep06",
      "slug": "ep06-thumba-cycle-rocket",
      "title": "1963: The First Rocket Carried on a Bicycle",
      "yt_title": "In 1963, Rocket Parts Were Carried on Bicycles & Built Inside a Church! #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-27T19:30:00+05:30",
      "publish_at_utc": "2026-12-27T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 34.61,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "hook": "True/False disbelief hook + launch cheer tap & Subscribe bridge to Blue Eraser"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Back in nineteen sixty three, rocket parts for a national space launch traveled by bicycle to a church—sounds fake, right?\n[pause]\nYet that tiny coastal fishing village had zero cranes or labs, so Vikram Sarabhai and Abdul Kalam turned a church into workspace.\n[pause]\nSitting right near Earth's magnetic equator made the site precious, so engineers wheeled Nike-Apache rocket sections on bicycles.\n[pause]\nOn November twenty first at six twenty five PM, that exact rocket roared skyward into upper space!\n[pause]\nYou do not need giant facilities to start something historic! Hit like and subscribe for tomorrow's blue eraser truth.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep08",
      "slug": "ep08-blue-eraser-myth",
      "title": "The Blue Eraser Lie: Why It Tore Every School Notebook",
      "yt_title": "The Blue Part of Your Eraser Was NEVER Meant for Pen Ink! #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-28T19:30:00+05:30",
      "publish_at_utc": "2026-12-28T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 29.84,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "hook": "Childhood torn-page confession + myth-busted Like ask & pages-torn comment"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Ninety percent of kids believed the blue half of an eraser removed pen ink—did you tear your notebook too?\n[pause]\nThink about it: pink rubber gently lifts graphite marks, so why did the blue half rip straight through paper?\n[pause]\nReal science shows zero ink magic—manufacturers packed fine abrasive pumice grit right inside the blue rubber.\n[pause]\nIt was engineered strictly to sand ink off heavy art board or thick typewriter sheets, never thin school notebooks.\n[pause]\nChildhood myth officially shattered! Hit like if that surprised you and comment how many pages you tore.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep09",
      "slug": "ep09-mona-lisa-theft-1911",
      "title": "How One 1911 Thief Made the Mona Lisa World Famous",
      "yt_title": "Before This 1911 Heist, Hardly Anyone Knew the Mona Lisa! #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-29T19:30:00+05:30",
      "publish_at_utc": "2026-12-29T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 32.62,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "Heist-as-marketing paradox + YES/NO twist comment & Sub bridge to Ep10 CSV Proof"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Until August twenty first nineteen eleven, the Mona Lisa was far from famous—so how did one theft change history?\n[pause]\nA former Louvre handyman named Vincenzo Peruggia hid overnight, lifted the painting off the wall, and walked out under his coat.\n[pause]\nOnce newspapers blasted headlines worldwide, thousands lined up at the museum purely to stare at that empty wall!\n[pause]\nTwo years later in December nineteen thirteen, police caught him in Florence—yet by then the Mona Lisa was an icon.\n[pause]\nCrime accidentally pulled off history's biggest marketing stunt! Comment yes or no if you knew this and subscribe.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep10",
      "slug": "ep10-real-csv-15min-leak",
      "title": "15 Minutes a Day = 91+ Hours Gone Every Year (Real CSV Proof)",
      "yt_title": "15 Minutes of Scrolling a Day = 91+ Lost Hours a Year! (Real CSV Math) #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-30T19:30:00+05:30",
      "publish_at_utc": "2026-12-30T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 35.26,
      "side_quest": {
        "goal": [
          "comment",
          "subscribe"
        ],
        "hook": "3-sec math mind-trap (10 vs 90 hrs) backed by real 365-row CSV + screen-time comment & Sub"
      },
      "facts": "",
      "visual_mode": "custom-scene",
      "script_preview": "Quick three second brain quiz: if you lose fifteen minutes scrolling daily, how many hours vanish per year—ten or ninety?\n[pause]\nWe generated and audited a three hundred sixty five day CSV file tracking just fifteen minutes of daily scrolling.\n[pause]\nLook closely at the exact math inside that sheet: fifteen times three hundred sixty five equals five thousand four hundred seventy five minutes!\n[pause]\nThat totals over ninety one full hours every year—nearly four nonstop days and nights glued purely to a phone screen!\n[pause]\nNow check honestly: what is your daily screen time? Comment your hours below and subscribe for more real data breakdowns.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep11",
      "slug": "ep11-phone-battery-swell",
      "title": "Why Do Phone Batteries Swell Up Like Pillows? (Safety Science)",
      "yt_title": "Why Your Phone Battery Swells Like a Balloon! | Lithium-Ion Safety #shorts",
      "status": "ready",
      "publish_at_ist": "2026-12-31T19:30:00+05:30",
      "publish_at_utc": "2026-12-31T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 28.47,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "MIND CHECK",
        "mid": "IS POKING IT SAFE OR AN INSTANT FIRE RISK?",
        "end_tag": "SAFETY + LIKE",
        "end": "LIKE TO SHARE SAFETY · COMMENT IF YOU SAW THIS!"
      },
      "facts": "Verified: Overcharge and heat degrade the SEI protective layer, causing electrolyte decomposition and outgassing (CO2, CO, methane) trapped inside the sealed pouch cell.",
      "visual_mode": "battery_swell",
      "script_preview": "Before the year ends, know this rule: pressing down on a swollen phone battery is a dangerous mistake.\n[pause]\nOvercharging and extreme heat slowly break down the protective SEI layer inside the lithium cell.\n[pause]\nOnce that barrier fails, liquid electrolyte decomposes into trapped gases like carbon dioxide and methane.\n[pause]\nBecause the battery pouch stays sealed tight, trapped gas inflates your phone like a pressurized pillow.\n[pause]\nNever poke or charge a swollen cell. Hit like to spread safety and comment if you ever saw one.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep12",
      "slug": "ep12-papa-ki-purani-cycle",
      "title": "New Year Special: Dad's Rusty Old Bicycle",
      "yt_title": "Why Dad Washes His Rusty Bicycle on New Year's Morning | Story #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-01T19:30:00+05:30",
      "publish_at_utc": "2027-01-01T14:00:00Z",
      "pillar": "story",
      "heygen_hero": true,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 27.04,
      "side_quest": {
        "goal": [
          "like",
          "comment",
          "subscribe"
        ],
        "mid_tag": "MIND TEST",
        "mid": "WHY KEEP AN OLD BIKE AFTER BUYING A NEW CAR?",
        "end_tag": "NEW YEAR",
        "end": "COMMENT THANK YOU DAD · SUB FOR JAN 2 STORY!"
      },
      "facts": "Original English New Year moral story with assumption-flip engagement hook.",
      "visual_mode": "moral_cycle",
      "script_preview": "On January first morning, neighbors polished shiny cars, while Dad carefully washed his rusty old bicycle.\n[pause]\nHis son smiled and asked, I have a great job now, why not sell this scrap bike today?\n[pause]\nDad smiled gently and said, riding this exact broken seat paid your very first college tuition.\n[pause]\nThe day its chain snapped in pouring rain, I swore you would never have to walk in life.\n[pause]\nWhat quiet sacrifice did your parents make? Leave a heart for them in the comments and subscribe.",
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
      "qa": null,
      "zapier": null
    },
    {
      "id": "ep13",
      "slug": "ep13-phone-corner-crack-physics",
      "title": "Why Phones Survive Flat Drops But Shatter on the Corner",
      "yt_title": "Why Phones Crack Instantly on a Corner Drop! | Glass Physics #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-02T19:30:00+05:30",
      "publish_at_utc": "2027-01-02T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 27.31,
      "side_quest": {
        "goal": [
          "like",
          "comment"
        ],
        "mid_tag": "THINK FAST",
        "mid": "WHY IS A CORNER HIT 10X WORSE ON THE SAME FLOOR?",
        "end_tag": "ASK + LIKE",
        "end": "COMMENT HOW MANY SCREENS YOU BROKE · DOUBLE-TAP!"
      },
      "facts": "Verified: Ion-exchanged Gorilla Glass has compressive outer armor and high internal tensile stress; corner impacts concentrate kinetic energy into micro-flaws, breaching compression and unleashing spiderweb cracks.",
      "visual_mode": "phone_corner_stress",
      "script_preview": "Ever noticed your phone survives landing face flat, yet shatters instantly when it taps a corner?\n[pause]\nIn a flat drop, impact shock spreads evenly across the entire Gorilla Glass surface area.\n[pause]\nOn a corner hit, all that kinetic energy crushes into one tiny point, multiplying stress exponentially.\n[pause]\nOnce that outer compressed armor breaks, stored internal tension explodes into a spiderweb crack.\n[pause]\nThink of a friend who refuses a phone case! Comment your cracked-screen score and double-tap.",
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
      "title": "Why Watching Someone Yawn Forces Your Brain to Copy Them",
      "yt_title": "Try Not to Yawn While Watching This! | Contagious Yawning Science #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-03T19:30:00+05:30",
      "publish_at_utc": "2027-01-03T14:00:00Z",
      "pillar": "body",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 26.87,
      "side_quest": {
        "goal": [
          "comment",
          "like"
        ],
        "mid_tag": "MIND GAME",
        "mid": "CHALLENGE: DO NOT YAWN BEFORE THIS VIDEO ENDS!",
        "end_tag": "CAUGHT YOU!",
        "end": "BE HONEST: DID YOU YAWN? COMMENT YES OR NO!"
      },
      "facts": "Verified: Oxygen myth disproven; yawning helps cool an overheated brain (thermoregulation) while contagious yawning triggers via mirror neurons and social empathy.",
      "visual_mode": "yawn_brain",
      "script_preview": "There is a fifty percent chance you will yawn before this thirty second video ends. Want to test it?\n[pause]\nScientists used to think yawning meant low oxygen, but lab tests proved that was completely false.\n[pause]\nWhen your brain warms up, a deep yawn pulls in cooler air like a biological radiator.\n[pause]\nBetter yet, mirror neurons linked to social empathy make you copy friends to keep the whole group alert.\n[pause]\nBe totally honest: did you yawn or hold it back? Comment yes or no and hit like.",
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
      "title": "Why Airplane Food Tastes Bland (Not the Chef’s Fault!)",
      "yt_title": "Why Airplane Food Tastes So Bland at 35,000 Feet | Real Study #shorts",
      "status": "ready",
      "publish_at_ist": "2027-01-04T19:30:00+05:30",
      "publish_at_utc": "2027-01-04T14:00:00Z",
      "pillar": "science",
      "heygen_hero": false,
      "voice_provider": "edge-tts-andrew",
      "duration_s": 26.36,
      "side_quest": {
        "goal": [
          "like",
          "subscribe"
        ],
        "mid_tag": "QUIZ",
        "mid": "HOW MUCH SWEET/SALTY TASTE DROPS: 5% OR 30%?",
        "end_tag": "LIKE + SUB",
        "end": "DOUBLE-TAP FOR FLIGHT HACK · SUB FOR SPACE SPECIAL!"
      },
      "facts": "Verified: Lufthansa / Fraunhofer IBP study showed cabin pressure (~6,000-8,000 ft equivalent) and <20% humidity reduce sweet/salty sensitivity by ~30-40%, while umami stays stable.",
      "visual_mode": "plane_taste",
      "script_preview": "Why does the exact same meal taste amazing on land, yet bland inside an airplane?\n[pause]\nA famous Lufthansa and Fraunhofer Institute study tested taste buds inside a real pressure chamber.\n[pause]\nPressurized cabins around eight thousand feet and dry twenty percent air dry out your nose and tongue.\n[pause]\nYour perception of sweet and salty drops by roughly thirty to forty percent in midair.\n[pause]\nMeanwhile umami and tomato stay crisp! Hit like and subscribe for tomorrow’s moon landing story.",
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
      "title": "Moon Landing For Half the Budget of Interstellar Movie!",
      "yt_title": "How India Landed on the Moon for Less Than Interstellar ($75M vs $165M) #shorts",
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
        "end_tag": "SPACE PRIDE",
        "end": "TYPE 'MOON' IN COMMENTS · SUB FOR WI-FI SECRETS!"
      },
      "facts": "Verified: Chandrayaan-3 (~Rs 615 crore / ~$75M) vs Interstellar ($165M); historic Moon South Pole soft landing on August 23, 2023 (1st country on South Pole, 4th on Moon).",
      "visual_mode": "chandrayaan_vs_movie",
      "script_preview": "Hollywood spent ~$165 MILLION USD filming the movie INTERSTELLAR! | India built CHANDRAYAAN-3 for ONLY ~$75 MILLION USD total! | An actual MOON MISSION cost LESS THAN HALF of a sci-fi film! | On AUG 23, 2023, it landed 1ST near the LUNAR SOUTH POLE! | SMART ENGINEERING wins! DOUBLE-TAP & SUBSCRIBE for Wi-Fi next!",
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
      "title": "Why 5GHz Wi-Fi Is Blazing Fast Until You Walk Behind One Wall",
      "yt_title": "Why 5GHz Wi-Fi Dies Behind Walls While 2.4GHz Keeps Working! #shorts",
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
        "mid": "BEDROOM FAR FROM ROUTER: PICK 2.4 GHZ OR 5 GHZ?",
        "end_tag": "TECH TIP",
        "end": "LIKE TO SAVE · COMMENT WHICH WIFI BAND YOU USE!"
      },
      "facts": "Verified: 2.4 GHz (~12.5 cm wavelength) penetrates walls better for longer range; 5 GHz (~6 cm wavelength) supports wider channels & higher speed with poorer wall penetration.",
      "visual_mode": "wifi_waves",
      "script_preview": "Fast 5 GHz flies next to the ROUTER, then DIES behind 1 WALL?! | Physics: 2.4 GHz uses a WIDER ~12.5 CM electromagnetic wave! | Longer waves PENETRATE walls and concrete much further with ease. | Short ~6 CM 5 GHz waves carry HIGH SPEED, but walls BLOCK them! | Near router: 5 GHz! Far bedroom: 2.4 GHz! LIKE & COMMENT below!",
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
      "title": "Grandma's Old Lunchbox & The Secret of Two Half Sandwiches",
      "yt_title": "Why Grandma Always Packed Two Broken Half Sandwiches | Story #shorts",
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
        "mid": "WHY DID SHE NEVER PACK A WHOLE UNBROKEN SLICE?",
        "end_tag": "COMMENT",
        "end": "DROP A HEART FOR YOUR FAMILY · SUB FOR NEXT!"
      },
      "facts": "Original English emotional story illustrating quiet family sacrifice.",
      "visual_mode": "moral_tiffin",
      "script_preview": "Noah frowned every LUNCH seeing only CENTER pieces in his box. | He assumed GRANDMA rushed and packed random LEFTOVER halves. | One day off work, he peeked in the KITCHEN and FROZE! | She ate the DRY CRUSTS herself, saving the WARM CENTER for him! | Who loves you quietly like that? COMMENT ❤️ and SUBSCRIBE!",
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
      "title": "Identical Twins Share 100% DNA, So Why Are Fingerprints Different?",
      "yt_title": "Can Identical Twins Unlock Each Other’s Phones? | Biology #shorts",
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
        "mid": "CAN ONE TWIN UNLOCK THE OTHER PHONE? YES OR NO?",
        "end_tag": "ASK + LIKE",
        "end": "TAG YOUR TWIN FRIEND OR LIKE FOR SCIENCE!"
      },
      "facts": "Verified: Identical twins share DNA (broad ridge archetypes), but fine ridge endings/bifurcations form in gestation weeks 10-24 via microenvironment forces (amniotic fluid, cord contact, uterine pressure).",
      "visual_mode": "twin_fingerprint",
      "script_preview": "Identical TWINS share 100% DNA—can ONE unlock the OTHER phone? | Answer is NO! Even IDENTICAL TWINS have 0% MATCHING prints! | DNA draws the ROUGH outline—NOT the tiny loops and FORKS! | In weeks 10–24, WOMB FLUID and pressure sculpt UNIQUE lines! | 8 BILLION people, ZERO duplicates! LIKE and COMMENT below!",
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
      "title": "499 AD: How Zero Built Every Modern Computer & Phone",
      "yt_title": "Without This Ancient Invention of Zero, Phones Would Not Exist #shorts",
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
        "mid": "COULD 0 & 1 COMPUTER BINARY WORK WITHOUT ZERO?",
        "end_tag": "HISTORY",
        "end": "LIKE + COMMENT YOUR FAVORITE ANCIENT DISCOVERY!"
      },
      "facts": "Verified: Aryabhata completed Aryabhatiya in 499 CE at age 23 in Kusumapura (near Patna) using the decimal place-value system; Brahmagupta wrote Brahmasphutasiddhanta in 628 CE defining zero arithmetic rules.",
      "visual_mode": "zero_scroll",
      "script_preview": "Think: without ZERO, could COMPUTER BINARY 0 and 1 even work?! | In 499 CE, 23-year-old ARYABHATA wrote his system in INDIA! | He deployed DECIMAL PLACE-VALUE using empty placeholder ZERO! | Then in 628 CE, BRAHMAGUPTA wrote full MATH RULES for 0! | Modern TECH stands on ANCIENT MATH! LIKE & SUBSCRIBE next!",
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
      "title": "Physics Says the Sky Scatters More Violet, So Why Is It Blue?!",
      "yt_title": "Why Is the Sky Blue Instead of Purple? Physics Paradox Solved! #shorts",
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
        "mid": "PHYSICS SCATTERS MORE VIOLET—SO WHY BLUE SKY?",
        "end_tag": "BRAIN BLOWN",
        "end": "DOUBLE-TAP IF NEW · COMMENT YOUR GUESS!"
      },
      "facts": "Verified: Rayleigh scattering scatters shorter wavelengths (blue & violet) more strongly (~1/lambda^4); violet scatters even more than blue, yet the sky looks blue because the Sun emits less violet light and human cone cells are far more sensitive to blue than violet.",
      "visual_mode": "sky_scatter",
      "script_preview": "Wait: sunlight scatters MORE VIOLET than blue—why a BLUE SKY?! | RAYLEIGH SCATTERING bounces SHORT WAVES across the sky! | Since VIOLET is shorter than blue, it scatters EVEN STRONGER! | 2 catches: SUN emits less violet, and EYE CONES favor BLUE! | PHYSICS + EYE BIOLOGY made our blue sky! LIKE & SUBSCRIBE!",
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
      "title": "The Cab Driver's Scratched QR Sticker Secret",
      "yt_title": "Why This Driver Refused to Replace His Broken QR Sticker | Story #shorts",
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
        "mid": "WHY DID THE DRIVER SMILE EVEN THOUGH SCAN FAILED?",
        "end_tag": "KINDNESS",
        "end": "LIKE IF YOU HELPED SOMEONE · COMMENT YOUR THOUGHT!"
      },
      "facts": "Original English story about empathy before impatience.",
      "visual_mode": "moral_auto",
      "script_preview": "Ryan scanned the QR CODE twice, snapping at the TORN STICKER! | Late for work, he yelled: WHY NOT paste a clean NEW sticker?! | Behind the peeled QR sat a CRAYON CARD: \"DAD IS MY HERO\"! | He smiled: MY DAUGHTER taped it there, I never wanted it covered. | Look deeper before judging! DROP a ❤️ and LIKE this!",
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
      "title": "Why Mosquito Bites Itch (It Is Not the Needle!)",
      "yt_title": "The Real Reason Mosquito Bites Itch So Badly! | Immune Trap #shorts",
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
        "mid": "IS THE NEEDLE CAUSING THAT ITCH? FALSE!",
        "end_tag": "TIP + ASK",
        "end": "LIKE TO STOP SCRATCHING · COMMENT YOUR BEST TIP!"
      },
      "facts": "Verified: Mosquito saliva injects anticoagulants; mast cells respond to foreign proteins by releasing histamine, causing wheal swelling and nerve itch signals; scratching triggers further inflammation/histamine.",
      "visual_mode": "mosquito_skin",
      "script_preview": "Think the NEEDLE makes bites itch? Biology says FALSE! | To stop clotting, the mosquito injects SALIVA proteins first. | Your IMMUNE SYSTEM panics and floods the bite with HISTAMINE! | HISTAMINE makes it swell, and SCRATCHING releases MORE histamine! | STOP scratching, use ICE! LIKE and COMMENT your bug hack!",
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
      "title": "Why a Steel Bolt Sinks Immediately Yet a 100,000-Ton Ship Floats",
      "yt_title": "How Does a Giant Steel Ship Float When a Tiny Bolt Sinks? #shorts",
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
        "mid": "SAME METAL, DIFFERENT FATE: WHAT CHANGED?",
        "end_tag": "ARCHIMEDES",
        "end": "COMMENT IF CLEAR · SUB FOR TOMORROW NIGHT STORY!"
      },
      "facts": "Verified: Steel density (~7,800 kg/m3) vs water (~1,000 kg/m3); hollow ship hull traps air so average density < water; Archimedes principle says upward buoyant force equals weight of displaced water.",
      "visual_mode": "ship_buoyancy",
      "script_preview": "Drop a STEEL COIN and it sinks, yet a 100,000-TON SHIP floats?! | Solid steel is 7.8X DENSER than water, pulling blocks down! | A HOLLOW HULL traps huge AIR, keeping overall DENSITY low! | ARCHIMEDES PRINCIPLE: displaced WATER pushes back UP equal weight! | SHAPE beats pure weight! LIKE and SUBSCRIBE for tomorrow!",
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
      "title": "Freezing Night: The Warm Coat Left Behind on a Train Bench",
      "yt_title": "Why a Traveler Intentionally Left His Winter Coat on a Train Bench #shorts",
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
        "mid": "WHY DID HE LEAVE HIS WARM COAT ON THE BENCH?",
        "end_tag": "HUMANITY",
        "end": "DOUBLE-TAP IF TOUCHED · COMMENT KINDNESS!"
      },
      "facts": "Original English story about quiet dignity when helping others.",
      "visual_mode": "moral_coat",
      "script_preview": "On a FREEZING night, a traveler left his WARM COAT on a bench! | A vendor yelled: SIR YOU FORGOT YOUR COAT—catch your train! | At the window, he smiled and pointed to the SHIVERING PORTER! | A pocket NOTE read: when PRIDE refuses help, leave it QUIETLY. | Real KINDNESS needs zero stage! DOUBLE-TAP & COMMENT below!",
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
      "title": "Why Bananas Grow Curved Instead of Straight (Sun & Gravity Twist!)",
      "yt_title": "Why Do Bananas Curve Upward? Negative Geotropism Explained! #shorts",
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
        "mid": "DO BABY BANANAS START STRAIGHT OR ALREADY CURVED?",
        "end_tag": "SUBSCRIBE",
        "end": "LIKE IF MIND BLOWN · SUB FOR ANCIENT CLOCK!"
      },
      "facts": "Verified: Bananas start growing downward due to gravity, then undergo negative geotropism driven by auxin hormones stretching bottom cells to curve upward toward sunlight without toppling heavy rainforest plants.",
      "visual_mode": "banana_sun",
      "script_preview": "You peeled hundreds—yet WHY do BANANAS grow in a CURVE?! | First, baby bananas grow straight DOWN pulled by GRAVITY. | In shady rainforests, fruit chases SUNLIGHT upward via GEOTROPISM! | AUXIN hormones stretch bottom cells, curving bananas UP safely! | Nature is SMART! LIKE & SUBSCRIBE for Ancient Clock tomorrow!",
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
      "title": "13th-Century Stone Chariot Wheel That Tells Time to 3 Minutes!",
      "yt_title": "800-Year-Old Carved Stone Wheel Still Tells Exact Time Without Batteries! #shorts",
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
        "mid": "HOW MANY HOURS BETWEEN MAJOR SPOKES: 1 OR 3 HRS?",
        "end_tag": "HISTORY",
        "end": "COMMENT 'SUNDIAL' IF AMAZED · LIKE FOR HERITAGE!"
      },
      "facts": "Verified: Konark Sun Temple (Odisha, 13th century, King Narasimhadeva I) has 24 stone chariot wheels functioning as sundials: 8 major spokes (3 hours / 1 prahar apart), 8 minor spokes halfway (90 minutes), and 30 outer rim beads per gap representing ~3 minutes each.",
      "visual_mode": "konark_wheel",
      "script_preview": "800 YEARS ago, this STONE WHEEL told time within 3 MINUTES! | Built ~1250 CE at KONARK TEMPLE, 24 giant STONE WHEELS shine! | 8 MAJOR SPOKES mark 3 HOURS each; 8 MINOR spokes mark 90 MIN! | Rim has 30 BEADS per gap—each bead tracks EXACT 3 MINUTES! | Zero GEARS, pure SOLAR MATH! LIKE and COMMENT sundial below!",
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
      "title": "The Chemical Defense Weapon Hiding Inside Every Onion (+ Kitchen Hack)",
      "yt_title": "Why Cutting Onions Makes You Cry (Chemical Reaction + Fix!) #shorts",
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
        "mid": "DOES A SHARPER KNIFE MAKE FEWER OR MORE TEARS?",
        "end_tag": "SHARE + COMMENT",
        "end": "LIKE FOR THE HACK · COMMENT YOUR ONION TRICK!"
      },
      "facts": "Verified: Slicing onion cells releases alliinase & lachrymatory factor synthase (LFS) producing airborne syn-propanethial-S-oxide, which hydrolyzes in eye tears to mild sulfuric acid; sharp knife and chilling slow enzyme spray.",
      "visual_mode": "onion_molecule",
      "script_preview": "ONIONS feel nothing—so why does ONE slice trigger instant TEARS?! | Crushing cells triggers an ENZYME self-defense CHAIN REACTION! | It blasts airborne SULFUR GAS (syn-propanethial-S-oxide) up! | Touching eye water forms MILD ACID, triggering instant TEARS! | FIX: CHILL onions and use a SHARP KNIFE! LIKE & COMMENT yours!",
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
      "title": "The Ten-Year-Old Envelope Kept Inside the Guard’s Uniform",
      "yt_title": "A Decade Later, She Returned to Fulfill One Promise (Ep 01 Sequel) #shorts",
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
        "mid": "REMEMBER THE BROKEN WATCH FROM EPISODE 01?!",
        "end_tag": "SERIES QUEST",
        "end": "COMMENT 'EP01' IF REMEMBERED · SUB FOR THUNDER SCIENCE!"
      },
      "facts": "Connected story universe callback to Ep01 Dr. Ananya & Watchman Uncle.",
      "visual_mode": "moral_letter",
      "script_preview": "Ten years later, a BLUE CAR stopped—and a YOUNG DOCTOR stepped out! | The WATCHMAN smiled with tears and held up a FADED ENVELOPE. | Written 10 YEARS ago: \"Bring your FIRST DOCTOR PAYCHECK here!\" | In front of EVERYONE, she placed her STETHOSCOPE around his neck! | Catch the EPISODE 01 callback? COMMENT EP01 & SUBSCRIBE next!",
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
      "title": "Why You See Lightning First & Hear Thunder Seconds Later (Distance Math!)",
      "yt_title": "The 3-Second Rule to Measure How Close Lightning Struck! #shorts",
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
        "mid": "6 SECONDS BETWEEN FLASH AND BOOM = HOW FAR?",
        "end_tag": "COMMENT QUIZ",
        "end": "COMMENT THE 6-SECOND DISTANCE · LIKE FOR PHYSICS!"
      },
      "facts": "Verified: Lightning and thunder form simultaneously; light (~300,000,000 m/s) reaches eye almost instantly while sound (~343 m/s) takes ~2.91s (~3s) per 1 kilometer (~5s per mile).",
      "visual_mode": "lightning_thunder",
      "script_preview": "LIGHTNING and THUNDER start together—why does sound arrive LATE?! | LIGHT flies at ~300,000,000 M/S—hitting your eyes INSTANTLY! | Meanwhile SOUND creeps through air at only 343 M/S! | So every 3 SECONDS counted equals about 1 KILOMETER (~0.6 mi) away! | QUIZ: Count 6 SECONDS after flash = HOW FAR? COMMENT answer!",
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
      "title": "Why 3,000-Year-Old Egyptian Tomb Honey Still Never Spoils!",
      "yt_title": "Why Pure Honey Can Last 3,000 Years Without Ever Going Bad! #shorts",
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
        "mid": "WHY CAN NO BACTERIA SURVIVE INSIDE HONEY?",
        "end_tag": "COMMENT + LIKE",
        "end": "LIKE IF SHOCKED · COMMENT YOUR FAVORITE FOOD FACT!"
      },
      "facts": "Verified: Edible 3,000-year-old honey found in airtight Egyptian tomb jars; preserves indefinitely due to low moisture (~17-18%), acidic pH (3.2-4.5), osmotic sugar pull, and glucose oxidase enzyme generating hydrogen peroxide.",
      "visual_mode": "honey_jar",
      "script_preview": "3,000-year-old EGYPTIAN TOMBS held sealed HONEY still EDIBLE! | Every food expires—what makes PURE HONEY basically IMMORTAL?! | Bees evaporate water down to ~17%, drawing MOISTURE out of germs! | Plus ACIDIC pH (3.2–4.5) and natural HYDROGEN PEROXIDE kill bugs! | Keep the LID SEALED and it lasts CENTURIES! LIKE & COMMENT yes!",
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
      "title": "Why Every Student Fought Over the Most Tattered Book in the Library",
      "yt_title": "Why Nobody Wanted the Brand New Books in This College Library | Story #shorts",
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
        "mid": "WHY IGNORE SHINY NEW BOOKS FOR ONE TORN COPY?",
        "end_tag": "PAY IT FORWARD",
        "end": "TAG OR COMMENT A FRIEND WHO HELPED YOU PASS!"
      },
      "facts": "Original English campus story celebrating peer mentorship.",
      "visual_mode": "moral_book",
      "script_preview": "Shelves held NEW books—yet students fought for ONE TORN COPY! | Daniel checked it thinking maybe EXAM CHEATS hid inside?! | Instead he found CLEAN SHORTCUTS and: \"NEVER GIVE UP ON YOURSELF!\" | For 10 YEARS, graduating seniors left their BEST TIPS inside! | Knowledge grows when SHARED! Comment your FRIEND & hit LIKE!",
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
      "title": "Why Manhole Covers Are Round (Classic Tech Interview Question!)",
      "yt_title": "The Genius Geometry Reason Manhole Covers Are Always Round! #shorts",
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
        "mid": "HOW COULD A SQUARE COVER DROP DOWN ITS OWN HOLE?",
        "end_tag": "GENIUS QUIZ",
        "end": "COMMENT IF YOU KNEW · LIKE FOR GEOMETRY!"
      },
      "facts": "Verified: Square diagonal is sqrt(2) (~1.41x) side length so it can fall through; circle has constant width (diameter), rolls easily for heavy 100kg+ cast iron, avoids corner stress cracks; Reuleaux triangle also has constant width.",
      "visual_mode": "manhole_circle",
      "script_preview": "Famous INTERVIEW PUZZLE: why are MANHOLE COVERS always ROUND?! | A SQUARE diagonal is 41% WIDER—tilt it once and it FALLS IN! | A CIRCLE has CONSTANT WIDTH—it can NEVER fall through its hole! | Workers can ROLL 100 KG discs easily, with NO corners to crack! | BONUS: Reuleaux Triangles match too! LIKE & COMMENT round!",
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
      "title": "How Cats Spin Midair & Land on Their Feet Without Pushing Off Anything",
      "yt_title": "How Cats Break (Then Obey!) Physics to Land on Their Feet! #shorts",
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
        "mid": "HOW CAN IT SPIN IN MIDAIR WITH ZERO PUSH?!",
        "end_tag": "CAT + SUB",
        "end": "DOUBLE-TAP FOR NINJA CAT · SUB FOR MIRROR TRICK!"
      },
      "facts": "Verified: Cat righting reflex starts with the inner ear vestibular system sensing down; extra-flexible ~30-vertebrae spine lacking rigid clavicle lets front and rear halves counter-rotate by tucking/extending legs to conserve zero net angular momentum.",
      "visual_mode": "cat_spin",
      "script_preview": "Drop a CAT upside down and she flips MIDAIR onto her FEET?! | Her INNER EAR balance gyro locks onto GRAVITY within milliseconds! | Her ~30-BONE spine twists FRONT and BACK halves independently! | Front paws TUCK tight while rear stretches—pure ANGULAR MOMENTUM! | Ninja CAT = pure PHYSICS! LIKE & SUBSCRIBE for Mirror Trick next!",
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
      "title": "Mirrors Do Not Flip Left & Right—Your Brain Plays This Trick!",
      "yt_title": "Mind-Blowing Truth: Mirrors Actually Flip Front-to-Back (Try Now!) #shorts",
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
        "mid": "RAISE YOUR RIGHT HAND NOW—DID THE MIRROR SWAP IT?",
        "end_tag": "BLOWN UP!",
        "end": "LIKE IF MIND BLOWN · COMMENT 'Z-AXIS'!"
      },
      "facts": "Verified: Mirrors invert only the perpendicular z-axis (front-to-back); up/down stay anchored by gravity, while perceived left-right reversal is a mental 180-degree yaw rotation performed by the human brain.",
      "visual_mode": "mirror_zaxis",
      "script_preview": "Wait: does a MIRROR actually flip LEFT and RIGHT?! | Shocking TRUTH: mirrors NEVER flip LEFT-RIGHT or UP-DOWN! | It only flips FRONT-TO-BACK (the Z-AXIS), facing right back! | Your BRAIN imagines walking inside and doing a 180° YAW TURN! | Write on CLEAR PLASTIC to prove it! LIKE & COMMENT Z-AXIS!",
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
      "title": "The Phone Number Handwritten on a Returned Twenty Dollar Bill",
      "yt_title": "Why a Cashier Refused to Spend This Handwritten Banknote | Story #shorts",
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
        "mid": "WHY WAS A PHONE NUMBER WRITTEN ON THAT BILL?",
        "end_tag": "REUNITING",
        "end": "LIKE TO SHARE WARMTH · SUB FOR JAN 26 SPACE SPECIAL!"
      },
      "facts": "Original English heartwarming story with bridge to Jan 26 space special.",
      "visual_mode": "moral_note",
      "script_preview": "A cafe owner spotted a PHONE NUMBER scribbled across a $20 BILL! | Instead of spending it, he dialed the NUMBER right away! | A panicked SON gasped: his ELDERLY MOM had lost her phone! | He wrote his NUMBER on emergency cash inside her COAT pocket! | Safe two blocks away! LIKE and SUBSCRIBE for Star Hack next!",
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
      "title": "Night Sky Special: Why Stars Twinkle While Planets Shine Steady!",
      "yt_title": "How to Spot Real Planets in the Night Sky in 3 Seconds! #shorts",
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
        "mid": "LOOK UP TONIGHT: STEADY GLOW = STAR OR PLANET?",
        "end_tag": "STARGAZER",
        "end": "COMMENT 'PLANET' IF SPOTTED · DOUBLE-TAP FOR SKY HACK!"
      },
      "facts": "Verified: Stars are trillions of km away appearing as point sources whose light refracts rapidly through turbulent atmosphere (scintillation/twinkling); planets are closer with measurable angular size (disc), averaging out refraction fluctuations for steady glow.",
      "visual_mode": "star_twinkle",
      "script_preview": "Look UP tonight: one dot TWINKLES fast, its neighbor stays STEADY! | Distant STARS sit so far away they appear as ONE TINY POINT! | Earth’s TURBULENT AIR bends that thin beam, creating TWINKLE! | Closer PLANETS form a wider DISC, averaging air wobble into STEADY! | Steady = PLANET, Twinkle = STAR! LIKE & SUB for CSV Math next!",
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
      "title": "$5 a Day vs 10-Year Compounding (3,650-Day Real CSV Proof!)",
      "yt_title": "$5 a Day for 10 Years: Cash Jar vs 12% Compound (3,650-Row CSV Proof) #shorts",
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
        "mid": "$5/DAY × 10 YEARS: $18,250 OR ~$35,287 AT 12%?",
        "end_tag": "MATH TRAP",
        "end": "COMMENT YOUR DAILY SAVING HABIT · SUB FOR POPCORN LAB!"
      },
      "facts": "Verified via generated 3,650-day CSV file (`ten_year_habit_log.csv`): 3,650 * $5 = $18,250 principal; 12% p.a. compounding grows it to $35,287.",
      "visual_mode": "csv_wealth",
      "script_preview": "5 sec MATH CHECK: save $5/DAY for 10 YEARS—$18K or $35K+?! | We audited a real 3,650-DAY CSV LOG tracking every single DAY! | Sitting in a CASH JAR: $5 × 3,650 days = $18,250 PRINCIPAL only! | At 12% ANNUAL COMPOUND, our CSV hits $35,287—nearly DOUBLE! | TIME turns coffee money into WEALTH! COMMENT below & SUBSCRIBE!",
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
      "title": "Inside Every Popcorn Kernel Is a 135 PSI Steam Bomb!",
      "yt_title": "Why Popcorn Explodes Like a Tiny Pressure Cooker at 180°C! #shorts",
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
        "mid": "WHY DOES REGULAR SWEET CORN NEVER POP LIKE THIS?",
        "end_tag": "LIKE + COMMENT",
        "end": "LIKE IF HUNGRY NOW · COMMENT BUTTER OR CARAMEL!"
      },
      "facts": "Verified: Popcorn has dense waterproof pericarp hull trapping ~13.5-14% moisture; heated past 135C toward 180C steam reaches ~135 PSI while starch gelatinizes, rupturing hull and solidifying into crisp foam.",
      "visual_mode": "popcorn_burst",
      "script_preview": "Sweet corn just BURNS—so why does POPCORN explode into CLOUDS?! | Popcorn wears a waterproof PERICARP SHELL locking steam inside! | At 180°C, ~14% trapped WATER creates 135 PSI STEAM PRESSURE! | Shell SNAPS, molten STARCH bursts, and freezes into CRISP FOAM! | Each kernel = a 10-ATMOSPHERE cooker! LIKE & COMMENT flavor!",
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
      "title": "The Soaked Umbrella Outside the Final Exam Hall",
      "yt_title": "A Stranger Stood in Pouring Rain for 3 Hours Outside an Exam Hall | Story #shorts",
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
        "mid": "WHY STAND SOAKED IN RAIN FOR A STRANGER?",
        "end_tag": "REAL HERO",
        "end": "COMMENT 'HERO' FOR SELFLESS HELP · SUB FOR EIFFEL FACT!"
      },
      "facts": "Original English story connecting everyday kindness during exams.",
      "visual_mode": "moral_umbrella",
      "script_preview": "A sudden STORM nearly soaked Ethan’s EXAM PAPERS at the gate! | A street vendor stepped over and gave Ethan his ONLY UMBRELLA! | He smiled: go ace it—then waited SOAKED for 3 FULL HOURS! | His OWN daughter was writing FINALS far away that same morning! | Goodness travels FAR! LIKE for everyday HEROES & SUBSCRIBE next!",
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
      "title": "Why the Eiffel Tower Grows 15 CM Taller Every Summer (Not Magic!)",
      "yt_title": "How the Eiffel Tower Literally Grows 6 Inches Taller in Summer! #shorts",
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
        "mid": "DOES ITS HEIGHT ACTUALLY CHANGE BETWEEN SEASONS?",
        "end_tag": "REMEMBER?",
        "end": "LIKE IF NEVER GUESSED · COMMENT TRAIN TRACK SECRET!"
      },
      "facts": "Verified: Eiffel Tower (puddled wrought iron, >300m tall) expands up to ~15 cm (~6 inches) in summer due to thermal expansion of iron atoms vibrating further apart (plus slight tilt away from direct sun).",
      "visual_mode": "eiffel_summer",
      "script_preview": "What if a 300M tower grew +15 CM TALLER every SUMMER?! | Paris’s EIFFEL TOWER rises up to +15 CM (6 INCHES) in summer! | No illusion—its WROUGHT IRON uses pure THERMAL EXPANSION! | Heat vibrates IRON ATOMS wider, pushing the lattice UPWARD! | Same reason TRAIN TRACKS leave gaps! LIKE and COMMENT yes!",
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
      "title": "January Finale: Grandma’s Blank Checkbook & The First Digit Lesson",
      "yt_title": "Why Grandma Wrote Only a Single ZERO on a Blank Check (Finale) #shorts",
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
        "mid": "WHY WRITE JUST ONE ZERO ON A BLANK CHECK?",
        "end_tag": "SEASON 2 VOTE!",
        "end": "COMMENT NEXT TOPIC FOR FEB 2027 · SUBSCRIBE NOW!"
      },
      "facts": "Season 1 finale tying back to Ep20 zero math & launching English Season 2 topic vote.",
      "visual_mode": "moral_finale",
      "script_preview": "On JAN 31, Grandma set a BLANK CHECKBOOK before the whole family. | Everyone expected cash—then she wrote ONLY ONE ZERO inside! | She smiled: your EFFORT is the ONE standing BEFORE every ZERO! | Like ANCIENT ZERO math, stack SKILLS behind effort to MULTIPLY! | SEASON 1 COMPLETE! Comment FEB TOPIC below and SUBSCRIBE!",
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
