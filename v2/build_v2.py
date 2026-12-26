#!/usr/bin/env python3
r"""
v2/build_v2.py — Assemble standalone Three.js 3D Short HTML + Audio Master + QA Verify.

Usage:
  & "C:\Program Files\Python312\python.exe" v2/build_v2.py --episode v2-01-fastest-ramp-race
"""
import argparse
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]


def resolve_ep_dir(name: str) -> pathlib.Path:
    for root_name in ("v4", "v3", "v2"):
        cand = ROOT / root_name / name
        if cand.exists():
            return cand
    return ROOT / "v2" / name


def build_html(ep_dir: pathlib.Path) -> pathlib.Path:
    beats_cfg = json.loads((ep_dir / "beats.json").read_text(encoding="utf-8"))
    audio_assets = json.loads((ep_dir / "audio" / "audio_assets.json").read_text(encoding="utf-8"))
    words_data = json.loads((ep_dir / "audio" / "words_aligned.json").read_text(encoding="utf-8"))
    beats_manifest = json.loads((ep_dir / "audio" / "beats_manifest.json").read_text(encoding="utf-8"))

    use_v4 = beats_cfg.get("engine") == "v4" or ep_dir.parent.name == "v4"
    use_v3 = use_v4 or beats_cfg.get("engine") == "v3" or ep_dir.parent.name == "v3"
    three_name = "three_v3.iife.min.js" if use_v3 else "three_v2.iife.min.js"
    hud_name = "v3_hud.js" if use_v3 else "v2_hud.js"

    three_js = (ROOT / "vendor" / "three" / three_name).read_text(encoding="utf-8")
    hud_js = (ROOT / "v2" / "lib" / hud_name).read_text(encoding="utf-8")
    kit_js = (ROOT / "v2" / "lib" / "v4_roblox.js").read_text(encoding="utf-8") if use_v4 else ""
    scene_js = (ep_dir / "scene.js").read_text(encoding="utf-8")

    dur_s = float(beats_cfg.get("duration_s") or audio_assets["recommended_dur"])
    data_payload = {
        "slug": beats_cfg["slug"],
        "duration_s": dur_s,
        "beats": beats_manifest["beats"],
        "words": words_data["words"],
    }

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=1080, height=1920, initial-scale=1.0" />
<title>{beats_cfg["title"]}</title>
<style>
  html, body {{
    margin: 0;
    padding: 0;
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: #0d1526;
  }}
  canvas {{
    display: block;
    width: 1080px;
    height: 1920px;
  }}
</style>
</head>
<body>
<canvas id="c" width="1080" height="1920"></canvas>
<script>
{three_js}
</script>
<script>
{hud_js}
</script>
<script>
{kit_js}
</script>
<script>
{scene_js}
</script>
<script>
window.V2_DATA = {json.dumps(data_payload)};
window.V2Scene(window.V2_DATA);
window.draw(0);
</script>
</body>
</html>
"""
    out_html = ep_dir / "story.html"
    out_html.write_text(html, encoding="utf-8")
    return out_html


def run(cmd):
    print(">>>", " ".join(str(x) for x in cmd), flush=True)
    subprocess.run([str(x) for x in cmd], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True, help="Folder under v2/ e.g. v2-01-fastest-ramp-race")
    ap.add_argument("--skip-render", action="store_true")
    ap.add_argument("--stills-only", action="store_true")
    args = ap.parse_args()

    ep_dir = resolve_ep_dir(args.episode)
    sub_out = ep_dir.parent.name if ep_dir.parent.name in ("v4", "v3") else "v2"
    out_dir = ROOT / "dist" / sub_out
    work_dir = ROOT / "work" / args.episode
    out_dir.mkdir(parents=True, exist_ok=True)
    work_dir.mkdir(parents=True, exist_ok=True)

    html_path = build_html(ep_dir)
    audio_assets = json.loads((ep_dir / "audio" / "audio_assets.json").read_text(encoding="utf-8"))
    beats_cfg = json.loads((ep_dir / "beats.json").read_text(encoding="utf-8"))
    dur_s = float(beats_cfg.get("duration_s") or audio_assets["recommended_dur"])
    switch_s = float(beats_cfg.get("switch_s") or audio_assets["recommended_switch"])

    # 1. Static asset safety + Dynamic safe-zone layout check
    run(["node", ROOT / "scripts" / "asset-audit.mjs", html_path])
    run(["node", ROOT / "scripts" / "layout-check.mjs", html_path, "--every", "0.1"])

    if args.stills_only:
        run(["node", ROOT / "scripts" / "render.mjs", html_path, out_dir / f"{args.episode}_still", "--stills", "0,15,160,320,480,630", "--sheet", out_dir / f"{args.episode}_preview_sheet.jpg"])
        return

    if args.skip_render:
        return

    silent_mp4 = work_dir / f"{args.episode}_silent.mp4"
    final_mp4 = out_dir / f"{args.episode}.mp4"
    sheet_jpg = out_dir / f"{args.episode}_contact_sheet.jpg"
    qa_json = out_dir / f"{args.episode}_qa.json"
    critique_md = out_dir / f"{args.episode}_critique.md"

    run(["node", ROOT / "scripts" / "render.mjs", html_path, silent_mp4])

    sfx_manifest_path = ep_dir / "sfx_events.json"
    master_wav = work_dir / f"{args.episode}_master.wav"
    cmd = [
        sys.executable, ROOT / "scripts" / "master_audio.py",
        "--voice", ROOT / audio_assets["vo_wav"],
        "--out", master_wav,
        "--mux-video", silent_mp4,
        "--mux-out", final_mp4,
        "--dur", str(dur_s),
        "--switch", str(switch_s),
        "--bgm1", ROOT / audio_assets["bgm1"],
        "--bgm1-vol", "0.46",
        "--bgm2", ROOT / audio_assets["bgm2"],
        "--bgm2-vol", "0.42",
    ]
    if sfx_manifest_path.exists():
        # Resolve relative sfx tokens against audio_assets["sfx"]
        raw_events = json.loads(sfx_manifest_path.read_text(encoding="utf-8"))
        resolved = []
        for ev in raw_events:
            e = dict(ev)
            if e.get("key") and e["key"] in audio_assets["sfx"]:
                e["file"] = str(ROOT / audio_assets["sfx"][e["key"]])
            resolved.append(e)
        sfx_tmp = work_dir / "sfx_resolved.json"
        sfx_tmp.write_text(json.dumps(resolved, indent=2), encoding="utf-8")
        cmd += ["--sfx", sfx_tmp]

    run(cmd)
    run([
        sys.executable, ROOT / "scripts" / "qa_verify.py",
        "--mp4", final_mp4,
        "--expect-w", "1080",
        "--expect-h", "1920",
        "--expect-fps", "30",
        "--sheet", sheet_jpg,
        "--report", qa_json,
        "--critique-sheet", critique_md,
    ])


if __name__ == "__main__":
    main()
