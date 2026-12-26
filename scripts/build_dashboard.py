#!/usr/bin/env python3
"""
build_dashboard.py — Aggregates Shorts Factory episode queue, slate facts, QA telemetry,
GitHub Releases, GitHub Actions workflow runs, git updates, Zapier run state, and roadmap
milestones into docs/data/status.json and docs/data/status.js (zero-CORS local + Cloud Pages).
"""
import argparse
import datetime as dt
import json
import os
import pathlib
import re
import subprocess
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
EPISODES_DIR = ROOT / 'episodes'
DOCS_DATA_DIR = ROOT / 'docs' / 'data'
DIST_DIR = ROOT / 'dist'
IST_TZ = dt.timezone(dt.timedelta(hours=5, minutes=30))
REPO = os.environ.get('GITHUB_REPOSITORY', 'DonGamer9107/shorts-factory')


def to_ist_str(utc_iso):
    if not utc_iso:
        return None
    try:
        t = dt.datetime.fromisoformat(utc_iso.replace('Z', '+00:00'))
        return t.astimezone(IST_TZ).strftime('%Y-%m-%d %H:%M:%S IST')
    except ValueError:
        return utc_iso


def github_get(path, token=None):
    url = f'https://api.github.com/repos/{REPO}/{path.lstrip("/")}'
    headers = {
        'Accept': 'application/vnd.github+json',
        'User-Agent': 'shorts-factory-dashboard-builder/1.0',
    }
    if token:
        headers['Authorization'] = f'Bearer {token}'
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode('utf-8'))


def parse_release_payload(body):
    if not body:
        return None
    m = re.search(r'<!-- SHORTS_PAYLOAD_START -->\s*(\{.*?\})\s*<!-- SHORTS_PAYLOAD_END -->', body, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(1))
    except json.JSONDecodeError:
        return None


def read_git_commits(limit=25):
    try:
        out = subprocess.check_output(
            ['git', 'log', f'-n{limit}', '--date=iso-strict', '--pretty=format:%H%x1f%h%x1f%aI%x1f%an%x1f%s'],
            cwd=str(ROOT),
            text=True,
            encoding='utf-8',
            stderr=subprocess.DEVNULL,
        )
    except Exception:
        return []
    commits = []
    for line in out.splitlines():
        parts = line.split('\x1f')
        if len(parts) != 5:
            continue
        sha, short_sha, date_iso, author, subject = parts
        date_ist = to_ist_str(date_iso) or date_iso
        commits.append({
            'sha': sha,
            'short_sha': short_sha,
            'date_iso': date_iso,
            'date_ist': date_ist,
            'author': author,
            'subject': subject,
            'url': f'https://github.com/{REPO}/commit/{sha}',
        })
    return commits


def read_json(path, default=None):
    if not path.exists():
        return {} if default is None else default
    return json.loads(path.read_text(encoding='utf-8'))


def build_snapshot(fetch_github=True):
    now_utc = dt.datetime.now(dt.timezone.utc)
    now_ist = now_utc.astimezone(IST_TZ)
    token = os.environ.get('GITHUB_TOKEN') or os.environ.get('GH_TOKEN') or None

    sched = read_json(EPISODES_DIR / 'schedule.json', {'queue': []})
    slate = read_json(EPISODES_DIR / 'next_month_slate.json', {'episodes': []})
    zapier = read_json(EPISODES_DIR / 'zapier_status.json', {'runs': []})
    prev_snap = read_json(DOCS_DATA_DIR / 'status.json', {})
    slate_by_slug = {ep['slug']: ep for ep in slate.get('episodes', [])}
    zap_by_slug = {r['slug']: r for r in zapier.get('runs', []) if r.get('slug')}

    gh_errors = []
    releases_raw = []
    runs_raw = []
    if fetch_github:
        try:
            releases_raw = github_get('releases?per_page=100', token=token)
        except Exception as exc:
            gh_errors.append(f'releases: {exc}')
        try:
            runs_resp = github_get('actions/runs?per_page=30', token=token)
            runs_raw = runs_resp.get('workflow_runs', [])
        except Exception as exc:
            gh_errors.append(f'actions/runs: {exc}')

    releases_by_tag = {}
    releases_list = []
    if releases_raw:
        for rel in releases_raw:
            tag = rel.get('tag_name', '')
            payload = parse_release_payload(rel.get('body', ''))
            assets = {}
            for a in rel.get('assets', []):
                name = a.get('name', '')
                if name.endswith('.mp4'):
                    assets['mp4_url'] = a.get('browser_download_url')
                    assets['mp4_bytes'] = a.get('size')
                elif name.endswith('_contact_sheet.jpg'):
                    assets['sheet_url'] = a.get('browser_download_url')
            qa_obj = payload.get('qa') if isinstance(payload, dict) else None
            rel_entry = {
                'tag': tag,
                'name': rel.get('name'),
                'html_url': rel.get('html_url'),
                'published_at': rel.get('published_at'),
                'published_at_ist': to_ist_str(rel.get('published_at')),
                'episode_id': payload.get('episode_id') if isinstance(payload, dict) else None,
                'slug': payload.get('slug') if isinstance(payload, dict) else None,
                'publish_at_ist': payload.get('publish_at_ist') if isinstance(payload, dict) else None,
                'qa': qa_obj,
                **assets,
            }
            releases_by_tag[tag] = rel_entry
            if payload and payload.get('slug'):
                releases_by_tag[payload['slug']] = rel_entry
            releases_list.append(rel_entry)
    elif prev_snap.get('releases'):
        releases_list = list(prev_snap.get('releases', []))
        for rel_entry in releases_list:
            if rel_entry.get('tag'):
                releases_by_tag[rel_entry['tag']] = rel_entry
            if rel_entry.get('slug'):
                releases_by_tag[rel_entry['slug']] = rel_entry

    # Local episodes + merged queue records
    episodes_out = []
    counts = {'published': 0, 'queued_to_zapier': 0, 'scheduled_youtube': 0, 'ready': 0, 'planned': 0, 'other': 0}
    released_count = 0
    ready_dates = []
    next_upcoming = None

    for item in sched.get('queue', []):
        ep_id = item.get('id', '')
        slug = item.get('slug', '')
        status = item.get('status', 'planned')
        if status in counts:
            counts[status] += 1
        else:
            counts['other'] += 1

        ep_dir = EPISODES_DIR / slug
        ep_cfg = read_json(ep_dir / 'episode.json', {})
        slate_ep = slate_by_slug.get(slug, {})
        rel_tag = f'short-{ep_id}-{slug}'
        rel_info = releases_by_tag.get(rel_tag) or releases_by_tag.get(slug)
        zap_run = zap_by_slug.get(slug)
        local_qa = read_json(DIST_DIR / f'{slug}_qa.json', None)

        has_html = (ep_dir / 'story.html').exists()
        has_vo = (ep_dir / 'audio' / 'vo_raw.wav').exists()
        has_srt = (ep_dir / 'story.srt').exists()
        has_csv = any((ep_dir / 'data').glob('*.csv')) if (ep_dir / 'data').exists() else False

        qa_summary = None
        if rel_info and isinstance(rel_info.get('qa'), dict):
            qa_summary = rel_info['qa']
        elif isinstance(local_qa, dict) and 'passed' in local_qa:
            qa_summary = local_qa

        if rel_info:
            released_count += 1
        if status == 'ready' and item.get('publish_at_ist'):
            ready_dates.append(item['publish_at_ist'])

        pub_utc_str = item.get('publish_at_utc')
        if next_upcoming is None and pub_utc_str:
            try:
                pub_dt = dt.datetime.fromisoformat(pub_utc_str.replace('Z', '+00:00'))
                if pub_dt >= now_utc - dt.timedelta(minutes=5):
                    next_upcoming = {
                        'id': ep_id,
                        'slug': slug,
                        'title': item.get('title'),
                        'publish_at_ist': item.get('publish_at_ist'),
                        'status': status,
                    }
            except ValueError:
                pass

        script_preview = ''
        if (ep_dir / 'script.txt').exists():
            script_preview = (ep_dir / 'script.txt').read_text(encoding='utf-8').strip()
        elif slate_ep.get('beats'):
            script_preview = ' | '.join(b.get('rom', '') for b in slate_ep['beats'])

        episodes_out.append({
            'id': ep_id,
            'slug': slug,
            'title': item.get('title') or ep_cfg.get('title') or slate_ep.get('title'),
            'yt_title': (ep_cfg.get('youtube') or {}).get('title') or slate_ep.get('yt_title') or item.get('title'),
            'status': status,
            'publish_at_ist': item.get('publish_at_ist'),
            'publish_at_utc': item.get('publish_at_utc'),
            'pillar': item.get('pillar') or slate_ep.get('pillar') or ('science' if (ep_cfg.get('youtube') or {}).get('category_id') == '27' else 'story'),
            'heygen_hero': bool(item.get('heygen_hero', False) or ep_cfg.get('voice_provider', '').startswith('heygen')),
            'voice_provider': ep_cfg.get('voice_provider') or ('heygen-swap-target' if item.get('heygen_hero') else 'edge-tts-andrew'),
            'duration_s': ep_cfg.get('duration_s'),
            'side_quest': item.get('side_quest') or slate_ep.get('quest') or {},
            'facts': slate_ep.get('facts') or '',
            'visual_mode': slate_ep.get('visual') or ('custom-scene' if has_html else 'planned'),
            'script_preview': script_preview,
            'artifacts': {
                'html': has_html,
                'voice': has_vo,
                'srt': has_srt,
                'csv': has_csv,
            },
            'release': {
                'tag': rel_tag,
                'published': bool(rel_info),
                'html_url': rel_info.get('html_url') if rel_info else None,
                'mp4_url': rel_info.get('mp4_url') if rel_info else None,
                'sheet_url': rel_info.get('sheet_url') if rel_info else None,
                'published_at_ist': rel_info.get('published_at_ist') if rel_info else None,
            },
            'qa': qa_summary,
            'zapier': zap_run,
        })

    # Group recent workflow runs
    wf_map = {}
    recent_runs = []
    if runs_raw:
        for run in runs_raw:
            wf_name = run.get('name') or 'Workflow'
            wf_path = pathlib.Path(run.get('path') or '').name
            rec = {
                'id': run.get('id'),
                'name': wf_name,
                'file': wf_path,
                'status': run.get('status'),
                'conclusion': run.get('conclusion'),
                'event': run.get('event'),
                'created_at': run.get('created_at'),
                'created_at_ist': to_ist_str(run.get('created_at')),
                'updated_at_ist': to_ist_str(run.get('updated_at')),
                'html_url': run.get('html_url'),
            }
            recent_runs.append(rec)
            if wf_path and wf_path not in wf_map:
                wf_map[wf_path] = rec
    elif prev_snap.get('workflows'):
        recent_runs = list(prev_snap.get('workflows', []))
        for rec in recent_runs:
            wf_path = rec.get('file')
            if wf_path and wf_path not in wf_map:
                wf_map[wf_path] = rec

    commits = read_git_commits(25)

    # HeyGen credit reset targets
    today_ist_date = now_ist.date()
    heygen_windows = [
        {'reset_date': '2026-12-31', 'target_ep': 'ep25-late-night-cab-driver', 'publish_date': '2027-01-03', 'note': 'Post-Reset Hero Story upgrade (HeyGen English voice swap)'},
        {'reset_date': '2027-01-31', 'target_ep': 'ep71-season3-opener', 'publish_date': '2027-01-26', 'note': 'Season 3 Kickoff Hero upgrade (monthly credit refresh)'},
    ]
    next_reset = next((w for w in heygen_windows if dt.date.fromisoformat(w['reset_date']) >= today_ist_date), heygen_windows[-1])

    # Activity timeline merging recent commits & GitHub Releases
    updates_feed = []
    for r in releases_list[:10]:
        qa = r.get('qa') or {}
        updates_feed.append({
            'kind': 'release',
            'timestamp': r.get('published_at') or '',
            'timestamp_ist': r.get('published_at_ist') or '',
            'title': f"Release {r.get('tag')} published",
            'detail': f"{qa.get('duration_s', '?')}s · LUFS {((qa.get('loudness') or {}).get('lufs')) or '?'} · Glare {((qa.get('exposure') or {}).get('frames_glare_yhigh_ge_245')) if qa else '?'}",
            'url': r.get('html_url'),
        })
    for c in commits[:15]:
        updates_feed.append({
            'kind': 'commit',
            'timestamp': c['date_iso'],
            'timestamp_ist': c['date_ist'],
            'title': c['subject'],
            'detail': f"{c['short_sha']} · {c['author']}",
            'url': c['url'],
        })
    updates_feed.sort(key=lambda x: x.get('timestamp', ''), reverse=True)

    # Index V2/V3 Three.js + UnrealBloom Cinema 3D pilots (preserving CI-missing QA from previous snapshot)
    yt_pilots_doc = read_json(ROOT / 'v3' / 'youtube_status.json', {})
    yt_pilots_map = yt_pilots_doc.get('episodes', {}) if isinstance(yt_pilots_doc, dict) else {}
    prev_pilots_by_slug = {
        p['slug']: p for p in prev_snap.get('cinema_3d_pilots', [])
        if isinstance(p, dict) and p.get('slug')
    }
    cinema_pilots = []
    for gen in ('v4', 'v3', 'v2'):
        gdir = ROOT / gen
        if not gdir.exists():
            continue
        for ep_d in sorted(gdir.iterdir()):
            bfile = ep_d / 'beats.json'
            if not ep_d.is_dir() or not bfile.exists():
                continue
            bcfg = read_json(bfile, {})
            qa_local = read_json(DIST_DIR / gen / f'{ep_d.name}_qa.json', None)
            prev_p = prev_pilots_by_slug.get(ep_d.name, {})
            raw_qa = qa_local if (isinstance(qa_local, dict) and 'passed' in qa_local) else prev_p.get('qa')
            compact_qa = None
            if isinstance(raw_qa, dict) and 'passed' in raw_qa:
                compact_qa = {
                    'bytes': raw_qa.get('bytes'),
                    'duration_s': raw_qa.get('duration_s'),
                    'resolution': raw_qa.get('resolution'),
                    'fps': raw_qa.get('fps'),
                    'loudness': raw_qa.get('loudness'),
                    'exposure': raw_qa.get('exposure'),
                    'passed': raw_qa.get('passed'),
                }
            yt_info = yt_pilots_map.get(ep_d.name, {})
            yt_id = yt_info.get('youtube_id') or prev_p.get('youtube_id')
            p_status = yt_info.get('status') or prev_p.get('status') or ('qa_ready' if compact_qa else 'built')
            cinema_pilots.append({
                'generation': gen.upper(),
                'slug': ep_d.name,
                'title': bcfg.get('title'),
                'thumb': bcfg.get('thumb'),
                'voice': bcfg.get('voice'),
                'bpm': bcfg.get('bpm'),
                'status': p_status,
                'confirmed_at_ist': yt_info.get('confirmed_at_ist') or prev_p.get('confirmed_at_ist'),
                'youtube_id': yt_id,
                'youtube_url': f'https://www.youtube.com/shorts/{yt_id}' if yt_id else None,
                'qa': compact_qa,
            })

    cinema_published = sum(1 for p in cinema_pilots if p.get('status') == 'published')
    cinema_scheduled = sum(1 for p in cinema_pilots if p.get('status') == 'scheduled_youtube')

    snapshot = {
        'schema_version': 1,
        'repo': REPO,
        'repo_url': f'https://github.com/{REPO}',
        'generated_at_utc': now_utc.strftime('%Y-%m-%dT%H:%M:%SZ'),
        'generated_at_ist': now_ist.strftime('%Y-%m-%d %H:%M:%S IST'),
        'timezone': sched.get('timezone', 'Asia/Kolkata (+05:30)'),
        'default_publish_time_ist': sched.get('default_publish_time_ist', '07:30 & 19:30 (Every 12h)'),
        'horizon_end_ist': sched.get('horizon_end_ist'),
        'cinema_3d_pilots': cinema_pilots,
        'summary': {
            'total_episodes': len(episodes_out),
            'published': counts['published'],
            'queued_to_zapier': counts['queued_to_zapier'],
            'scheduled_youtube': counts['scheduled_youtube'],
            'ready': counts['ready'],
            'planned': counts['planned'],
            'cinema_3d_total': len(cinema_pilots),
            'cinema_3d_published': cinema_published,
            'cinema_3d_scheduled': cinema_scheduled,
            'released_on_github': released_count,
            'heygen_hero_count': sum(1 for e in episodes_out if e['heygen_hero']),
            'ready_runway_end_ist': max(ready_dates) if ready_dates else None,
            'next_upcoming': next_upcoming,
            'next_heygen_reset': next_reset,
        },
        'automations': [
            {
                'id': 'hourly-dashboard',
                'name': 'Hourly Dashboard Sync',
                'cadence': 'Every hour (:00) + on push/release',
                'layer': 'GitHub Actions (Cloud)',
                'workflow_file': '.github/workflows/update-dashboard.yml',
                'last_run': wf_map.get('update-dashboard.yml'),
            },
            {
                'id': 'daily-producer',
                'name': '12-Hour Auto-Producer (8-Slot Buffer)',
                'cadence': 'PAUSED — V1 flat-2D cron disabled ahead of V2 3D pivot',
                'layer': 'GitHub Actions (Cloud)',
                'workflow_file': '.github/workflows/auto-produce-episodes.yml',
                'last_run': wf_map.get('auto-produce-episodes.yml'),
            },
            {
                'id': 'daily-release',
                'name': '12-Hour Build, QA & Release Publisher',
                'cadence': 'PAUSED — V1 flat-2D cron disabled ahead of V2 3D pivot',
                'layer': 'GitHub Actions (Cloud)',
                'workflow_file': '.github/workflows/shorts-factory.yml',
                'last_run': wf_map.get('shorts-factory.yml'),
            },
            {
                'id': 'zapier-scheduler',
                'name': zapier.get('workflow_name', 'YouTube Shorts Scheduler'),
                'cadence': 'On GitHub Release -> schedules 07:30 / 19:30 IST (12h)',
                'layer': f"Zapier ({zapier.get('channel', '@divy_kakadiya_official')})",
                'url': zapier.get('workflow_url'),
                'mode': zapier.get('mode', 'youtube_only'),
                'last_synced_utc': zapier.get('last_synced_utc'),
            },
            {
                'id': 'antigravity-weekly',
                'name': 'Weekly Shorts Producer & Month-Ahead Planner',
                'cadence': 'Sundays 10:00 IST (enable on card in chat)',
                'layer': 'Antigravity Scheduled Automation',
                'sidecar_id': 'shorts-factory-monthly-maker',
            },
        ],
        'zapier': zapier,
        'workflows': recent_runs[:15],
        'releases': releases_list,
        'commits': commits,
        'updates_feed': updates_feed[:25],
        'roadmap': {
            'heygen_windows': heygen_windows,
            'instagram_status': zapier.get('instagram_status', 'prewired_pending_business_page_link'),
            'season2_start': '2027-01-12',
            'cadence_hours': 12,
            'best_slots_ist': ['07:30 IST (02:00 UTC — US Evening Peak + PH/IN Morning)', '19:30 IST (14:00 UTC — IN Prime Evening Wave + US/EU Morning)'],
            'season2_pillars': [
                'Mon: Emotional Story Twist',
                'Tue: Verified Everyday Science',
                'Wed: Mind-Game & Optical Test',
                'Thu: Ancient Engineering & Space',
                'Fri: Real CSV Habit Math Proof',
                'Sat: Household Chemistry Myth',
                'Sun: 2-Part Cliffhanger -> Mon Reveal',
            ],
        },
        'episodes': episodes_out,
        'github_fetch_warnings': gh_errors,
    }
    return snapshot


def main():
    ap = argparse.ArgumentParser(description='Generate Shorts Factory hourly status JSON/JS bundle for docs/index.html.')
    ap.add_argument('--fetch-github', action='store_true', help='Fetch live GitHub Releases & Actions runs via GitHub REST API')
    args = ap.parse_args()

    DOCS_DATA_DIR.mkdir(parents=True, exist_ok=True)
    snap = build_snapshot(fetch_github=args.fetch_github)
    json_text = json.dumps(snap, ensure_ascii=False, indent=2)
    (DOCS_DATA_DIR / 'status.json').write_text(json_text + '\n', encoding='utf-8')
    (DOCS_DATA_DIR / 'status.js').write_text(f'window.__SHORTS_DASHBOARD_DATA__ = {json_text};\n', encoding='utf-8')
    print(
        f"[DASHBOARD] {snap['summary']['total_episodes']} episodes "
        f"(queued={snap['summary']['queued_to_zapier']}, ready={snap['summary']['ready']}, planned={snap['summary']['planned']}) | "
        f"releases={len(snap['releases'])} | runs={len(snap['workflows'])} | commits={len(snap['commits'])} "
        f"-> docs/data/status.json + status.js"
    )


if __name__ == '__main__':
    main()
