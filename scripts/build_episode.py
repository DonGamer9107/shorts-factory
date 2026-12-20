#!/usr/bin/env python3
"""
build_episode.py — Cross-platform deterministic Short builder, QA gate, and publish payload emitter.
Runs layout-check, asset-audit, Playwright Canvas frame render, two-pass -14 LUFS audio master,
and qa_verify.py, producing dist/<slug>.mp4 + dist/publish_payload.json.
"""
import argparse
import datetime as dt
import json
import pathlib
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def run(cmd, cwd=ROOT):
    print(f"+ {' '.join(str(c) for c in cmd)}", flush=True)
    subprocess.run([str(c) for c in cmd], cwd=str(cwd), check=True)


def resolve_episode_dir(episode_arg, next_ready=False, skip_tags=None):
    schedule_path = ROOT / 'episodes' / 'schedule.json'
    skip_tags = skip_tags or set()
    if next_ready:
        if not schedule_path.exists():
            raise SystemExit(f'Missing schedule file: {schedule_path}')
        sched = json.loads(schedule_path.read_text(encoding='utf-8'))
        for item in sched.get('queue', []):
            tag = f"short-{item['id']}-{item['slug']}"
            if item.get('status') == 'ready' and tag not in skip_tags:
                return ROOT / 'episodes' / item['slug'], item
        raise SystemExit('No unreleased episode with status == "ready" found in episodes/schedule.json')

    ep_path = pathlib.Path(episode_arg)
    if not ep_path.is_absolute():
        candidate = ROOT / 'episodes' / episode_arg
        ep_path = candidate if candidate.exists() else (ROOT / episode_arg)
    if not ep_path.exists():
        raise SystemExit(f'Episode directory not found: {ep_path}')

    sched_item = None
    if schedule_path.exists():
        sched = json.loads(schedule_path.read_text(encoding='utf-8'))
        for item in sched.get('queue', []):
            if item.get('slug') == ep_path.name or item.get('id') == episode_arg:
                sched_item = item
                break
    return ep_path, sched_item


def build_sfx_manifest(ep_dir, ep_cfg, work_dir):
    sfx_items = ep_cfg.get('audio', {}).get('sfx', [])
    if not sfx_items:
        return None
    resolved = []
    for item in sfx_items:
        entry = dict(item)
        src = pathlib.Path(entry['file'])
        if not src.is_absolute():
            src = ep_dir / src
        if not src.exists():
            raise SystemExit(f'Missing SFX asset: {src}')
        entry['file'] = str(src.resolve())
        resolved.append(entry)
    sfx_path = work_dir / 'sfx_resolved.json'
    sfx_path.write_text(json.dumps(resolved, indent=2), encoding='utf-8')
    return sfx_path


def main():
    ap = argparse.ArgumentParser(description='Build and QA-verify a Shorts Factory episode.')
    grp = ap.add_mutually_exclusive_group(required=True)
    grp.add_argument('--episode', help='Episode slug under episodes/ or path to episode directory')
    grp.add_argument('--next-ready', action='store_true', help='Pick next "ready" episode from episodes/schedule.json')
    ap.add_argument('--out-dir', default='dist', help='Output directory relative to repo root (default: dist)')
    ap.add_argument('--dry-run', action='store_true', help='Mark payload dry_run=true for safe Zapier test triggers')
    ap.add_argument('--publish-now', action='store_true', help='Set scheduled UTC timestamp to immediate (ignore future queue time)')
    ap.add_argument('--skip-tags', default='', help='Comma-separated release tags already published in GitHub')
    args = ap.parse_args()

    skip_tags = {t.strip() for t in args.skip_tags.split(',') if t.strip()}
    ep_dir, sched_item = resolve_episode_dir(args.episode, next_ready=args.next_ready, skip_tags=skip_tags)
    ep_cfg_path = ep_dir / 'episode.json'
    if not ep_cfg_path.exists():
        raise SystemExit(f'Missing {ep_cfg_path}')
    ep_cfg = json.loads(ep_cfg_path.read_text(encoding='utf-8'))

    slug = ep_cfg['slug']
    html_file = ep_dir / ep_cfg.get('html', 'story.html')
    audio_cfg = ep_cfg.get('audio', {})
    voice_path = ep_dir / audio_cfg.get('voice', 'audio/vo_raw.wav')
    if not html_file.exists():
        raise SystemExit(f'Missing HTML composition: {html_file}')
    if not voice_path.exists():
        script_path = ep_dir / 'script.txt'
        if not script_path.exists():
            raise SystemExit(f'Missing voiceover audio ({voice_path}) and script.txt fallback')
        tts_cfg = ep_cfg.get('tts', {})
        vo_json_path = ep_dir / audio_cfg.get('timestamps', 'audio/vo_raw.json')
        run([
            sys.executable, ROOT / 'scripts' / 'tts_free.py',
            '--script', script_path,
            '--out-wav', voice_path,
            '--out-json', vo_json_path,
            '--voice', tts_cfg.get('voice', 'en-US-AndrewNeural'),
            '--rate', tts_cfg.get('rate', '+10%'),
            '--pitch', tts_cfg.get('pitch', '+0Hz'),
            '--pause-ms', str(tts_cfg.get('pause_ms', 340)),
        ])

    out_dir = ROOT / args.out_dir
    work_dir = ROOT / 'work' / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    work_dir.mkdir(parents=True, exist_ok=True)

    # 1. Static asset & dynamic layout safety gates
    run(['node', ROOT / 'scripts' / 'asset-audit.mjs', html_file])
    run(['node', ROOT / 'scripts' / 'layout-check.mjs', html_file, '--every', '0.1'])

    # 2. Deterministic Playwright Canvas render -> silent H.264 video
    silent_mp4 = work_dir / f'{slug}_silent.mp4'
    final_mp4 = out_dir / f'{slug}.mp4'
    sheet_jpg = out_dir / f'{slug}_contact_sheet.jpg'
    qa_json = out_dir / f'{slug}_qa.json'

    run(['node', ROOT / 'scripts' / 'render.mjs', html_file, silent_mp4])

    # 3. Studio Audio Mastering (-14.0 LUFS / <= -1.0 dBTP)
    master_wav = work_dir / f'{slug}_master.wav'
    master_cmd = [
        sys.executable, ROOT / 'scripts' / 'master_audio.py',
        '--voice', voice_path,
        '--out', master_wav,
        '--mux-video', silent_mp4,
        '--mux-out', final_mp4,
    ]
    if ep_cfg.get('duration_s'):
        master_cmd += ['--dur', str(ep_cfg['duration_s'])]
    if audio_cfg.get('switch_s') is not None:
        master_cmd += ['--switch', str(audio_cfg['switch_s'])]

    bgm1 = ep_dir / audio_cfg['bgm1'] if audio_cfg.get('bgm1') else None
    bgm2 = ep_dir / audio_cfg['bgm2'] if audio_cfg.get('bgm2') else None
    if bgm1 and bgm1.exists():
        master_cmd += ['--bgm1', bgm1, '--bgm1-vol', str(audio_cfg.get('bgm1_vol', 0.45))]
        if audio_cfg.get('bgm1_start') is not None:
            master_cmd += ['--bgm1-start', str(audio_cfg['bgm1_start'])]
        if bgm2 and bgm2.exists():
            master_cmd += ['--bgm2', bgm2, '--bgm2-vol', str(audio_cfg.get('bgm2_vol', 0.40))]
            if audio_cfg.get('bgm2_start') is not None:
                master_cmd += ['--bgm2-start', str(audio_cfg['bgm2_start'])]
    else:
        master_cmd += ['--builtin-bgm', '--bgm1-vol', str(audio_cfg.get('bgm1_vol', 0.50)), '--bgm2-vol', str(audio_cfg.get('bgm2_vol', 0.42))]

    if audio_cfg.get('rain'):
        master_cmd += ['--rain', str(audio_cfg['rain']), '--rain-vol', str(audio_cfg.get('rain_vol', 0.25))]

    sfx_manifest = build_sfx_manifest(ep_dir, ep_cfg, work_dir)
    if sfx_manifest:
        master_cmd += ['--sfx', sfx_manifest]

    run(master_cmd)

    # 4. Post-mux Quantitative QA + MP4 proof contact sheet
    qa_cmd = [
        sys.executable, ROOT / 'scripts' / 'qa_verify.py',
        '--mp4', final_mp4,
        '--expect-w', str(ep_cfg.get('width', 1080)),
        '--expect-h', str(ep_cfg.get('height', 1920)),
        '--expect-fps', str(ep_cfg.get('fps', 30)),
        '--sheet', sheet_jpg,
        '--report', qa_json,
    ]
    if audio_cfg.get('silence_window'):
        qa_cmd += ['--silence', str(audio_cfg['silence_window'])]
    run(qa_cmd)

    # 5. Emit Zapier publish payload (no upload secrets stored here; CI fills video_url from GitHub Release)
    now_utc = dt.datetime.now(dt.timezone.utc)
    target_utc_str = None if args.publish_now else (sched_item.get('publish_at_utc') if sched_item else ep_cfg.get('publish_at_utc'))
    target_ist_str = sched_item.get('publish_at_ist') if sched_item else ep_cfg.get('publish_at_ist')
    delay_seconds = 0
    if target_utc_str:
        parsed_utc = dt.datetime.fromisoformat(target_utc_str.replace('Z', '+00:00'))
        diff = int((parsed_utc - now_utc).total_seconds())
        delay_seconds = max(0, diff)
    else:
        target_utc_str = now_utc.strftime('%Y-%m-%dT%H:%M:%SZ')

    payload = {
        'episode_id': ep_cfg['id'],
        'slug': slug,
        'title': ep_cfg['title'],
        'youtube': ep_cfg['youtube'],
        'instagram': ep_cfg['instagram'],
        'publish_at_ist': target_ist_str or 'IMMEDIATE',
        'publish_at_utc': target_utc_str,
        'delay_seconds': delay_seconds,
        'dry_run': bool(args.dry_run),
        'video_filename': f'{slug}.mp4',
        'video_url': '',
        'release_tag': f'short-{ep_cfg["id"]}-{slug}',
        'qa': json.loads(qa_json.read_text(encoding='utf-8')),
    }
    payload_path = out_dir / 'publish_payload.json'
    payload_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'[OK] Built {final_mp4} ({final_mp4.stat().st_size} bytes) + payload -> {payload_path}')


if __name__ == '__main__':
    main()
