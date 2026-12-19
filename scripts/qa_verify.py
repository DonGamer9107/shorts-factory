#!/usr/bin/env python3
"""
qa_verify.py — Steps 5-6 Post-Render & Exposure Quantitative QA + REAS 10-Point Scorecard Generator.
Checks exact ffprobe specs, integrated loudness & true peak, optional dead-silence pocket dBFS,
per-frame LumaMean & glare YHIGH metrics via signalstats, extracts a 4x4 MP4 proof strip,
and optionally generates a grounded 10-category critique scorecard template.
"""
import argparse
import json
import pathlib
import re
import statistics
import subprocess
import sys


REAS_CATEGORIES = [
    ('1. Character Design / Silhouette', 'Anatomy, proportions, outline weights, wardrobe/props'),
    ('2. Character Animation Quality', 'Joint articulation, weight, arcs, avoidance of stiff puppet motion'),
    ('3. Facial Expressions & Emotion', 'Gaze, brow/mouth clarity, expression transitions matching beats'),
    ('4. Environment & Atmospheric Depth', 'Foreground/mid/background separation, props, sky/lighting continuity'),
    ('5. Textures, PBR & Shading', 'Surface richness, specular highlights, absence of washout/plastic geometry'),
    ('6. Camera Composition & Framing', 'Rule-of-thirds / symmetry, focal hierarchy, mobile/title safe zones'),
    ('7. Motion Timing & Seam Continuity', 'Velocity-matched transitions, hold length, audio-caption-frame sync'),
    ('8. Visual Effects & Captions', 'Subtle lighting accents, legible high-contrast captions, zero overlap'),
    ('9. Storytelling & Hook Retention', 'Muted Frame-1 intrigue, causal flow, verified facts, payoff resonance'),
    ('10. Overall Stylistic Fidelity', 'Match against STYLE_BIBLE.md metrics and target reference frames'),
]


def write_critique_scorecard(path, summary):
    cp = pathlib.Path(path)
    cp.parent.mkdir(parents=True, exist_ok=True)
    ln = summary.get('loudness') or {}
    exp = summary.get('exposure') or {}
    lines = [
        '# Independent REAS Critique Scorecard',
        '',
        '## Measured Telemetry (Must Cite Alongside Frame Proof)',
        f"- **File:** `{pathlib.Path(summary['file']).name}` (`{summary['resolution']}` @ `{summary['fps']} fps`, `{summary['duration_s']}s`, `{summary['bytes']}` bytes)",
        f"- **Audio:** LUFS `{ln.get('lufs', 'N/A')}`, True Peak `{ln.get('tp_dbtp', 'N/A')} dBTP`, LRA `{ln.get('lra', 'N/A')} LU`",
        f"- **Exposure:** `LumaMean={exp.get('luma_mean')}` (`{exp.get('luma_min')}..{exp.get('luma_max')}`), Glare `YHIGH>=245` frames: `{exp.get('frames_glare_yhigh_ge_245')}/{exp.get('samples')}`",
    ]
    if summary.get('silence_pocket'):
        sp = summary['silence_pocket']
        lines.append(f"- **Climax Silence (`{sp['window']}s`):** `{sp['rms_dbfs']} dBFS`")
    if summary.get('sheet'):
        lines.append(f"- **Visual Proof Strip:** `{summary['sheet']}`")
    lines += [
        '',
        '## 10-Category Evaluation (Fill Side-by-Side Against Reference Strip)',
        '',
        '| Category | Rubric | Score (/10) | Concrete Observation & Pinpoint Timestamp Fix |',
        '| :--- | :--- | :---: | :--- |',
    ]
    for title, rubric in REAS_CATEGORIES:
        lines.append(f'| **{title}** | {rubric} | `__/10` | _Inspect proof sheet before scoring_ |')
    lines += [
        '',
        '> **Critic Rule:** Never assign `10/10` without visual frame evidence. Pin every score below `8/10` to exact seconds (e.g., `t=12.60s-14.60s`) alongside a `DO NOT TOUCH` guardrail list.',
        '',
    ]
    cp.write_text('\n'.join(lines), encoding='utf-8')


def verify_mp4(mp4_path, expect_w=None, expect_h=None, expect_fps=None, silence_win=None, sheet_out=None, report_out=None, critique_out=None):
    mp4 = pathlib.Path(mp4_path)
    if not mp4.exists():
        print(f'Error: MP4 not found: {mp4}', file=sys.stderr)
        sys.exit(1)

    fp = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels',
        '-of', 'json', str(mp4),
    ], text=True))
    dur = float(fp['format']['duration'])
    size_bytes = int(fp['format']['size'])
    vs = next((s for s in fp['streams'] if s['codec_type'] == 'video'), None)
    aus = next((s for s in fp['streams'] if s['codec_type'] == 'audio'), None)
    if not vs:
        print('Error: no video stream in MP4', file=sys.stderr)
        sys.exit(1)

    w, h = int(vs['width']), int(vs['height'])
    num, den = (int(x) for x in vs['r_frame_rate'].split('/'))
    fps = round(num / max(1, den), 3)

    failures = []
    if expect_w and w != expect_w:
        failures.append(f'width {w} != expected {expect_w}')
    if expect_h and h != expect_h:
        failures.append(f'height {h} != expected {expect_h}')
    if expect_fps and abs(fps - expect_fps) > 0.2:
        failures.append(f'fps {fps} != expected {expect_fps}')

    loudness, silence_report = None, None
    if aus:
        ln_p = subprocess.run([
            'ffmpeg', '-i', str(mp4), '-af', 'loudnorm=I=-14.0:TP=-1.0:LRA=7.0:print_format=json', '-f', 'null', '-',
        ], capture_output=True, text=True, check=False)
        m = re.search(r'\{[\s\S]*?"input_i"[\s\S]*?\}', ln_p.stderr)
        if m:
            d = json.loads(m.group(0))
            loudness = {'lufs': d.get('input_i'), 'tp_dbtp': d.get('input_tp'), 'lra': d.get('input_lra')}
            if float(loudness['tp_dbtp']) > -0.95:
                failures.append(f"true peak {loudness['tp_dbtp']} dBTP exceeds -1.0 dBTP")

        if silence_win:
            s0, s1 = [float(x) for x in silence_win.split('-')]
            ap = subprocess.run([
                'ffmpeg', '-ss', str(s0), '-t', str(max(0.05, s1 - s0)), '-i', str(mp4),
                '-af', 'astats=metadata=0:reset=0', '-f', 'null', '-',
            ], capture_output=True, text=True, check=False)
            rms_m = re.findall(r'RMS level dB:\s*([-\d.inf]+)', ap.stderr)
            rms_val = rms_m[-1] if rms_m else 'N/A'
            silence_report = {'window': silence_win, 'rms_dbfs': rms_val}
            try:
                if float(rms_val) > -42.0:
                    failures.append(f'silence window {silence_win}s too loud ({rms_val} dBFS > -42 dBFS)')
            except ValueError:
                pass

    n_samples = 16
    interval = max(0.25, dur / n_samples)
    sig_p = subprocess.run([
        'ffmpeg', '-i', str(mp4),
        '-vf', f"fps=1/{interval:.4f},signalstats,metadata=mode=print",
        '-an', '-f', 'null', '-',
    ], capture_output=True, text=True, check=False)
    yavgs = [float(x) for x in re.findall(r'lavfi\.signalstats\.YAVG=([\d.]+)', sig_p.stderr)]
    yhighs = [float(x) for x in re.findall(r'lavfi\.signalstats\.YHIGH=([\d.]+)', sig_p.stderr)]
    luma_summary = {
        'samples': len(yavgs),
        'luma_mean': round(statistics.mean(yavgs), 2) if yavgs else None,
        'luma_min': round(min(yavgs), 2) if yavgs else None,
        'luma_max': round(max(yavgs), 2) if yavgs else None,
        'frames_glare_yhigh_ge_245': sum(1 for y in yhighs if y >= 245),
    }

    if sheet_out:
        sp = pathlib.Path(sheet_out)
        sp.parent.mkdir(parents=True, exist_ok=True)
        tw = 360 if w >= h else 270
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp4),
            '-vf', f"fps=1/{interval:.4f},scale={tw}:-2,tile=4x4",
            '-frames:v', '1', str(sp),
        ], check=True)

    summary = {
        'file': str(mp4),
        'bytes': size_bytes,
        'duration_s': round(dur, 3),
        'resolution': f'{w}x{h}',
        'fps': fps,
        'audio': bool(aus),
        'loudness': loudness,
        'silence_pocket': silence_report,
        'exposure': luma_summary,
        'sheet': str(sheet_out) if sheet_out else None,
        'failures': failures,
        'passed': len(failures) == 0,
    }
    if report_out:
        rp = pathlib.Path(report_out)
        rp.parent.mkdir(parents=True, exist_ok=True)
        rp.write_text(json.dumps(summary, indent=2), encoding='utf-8')
    if critique_out:
        write_critique_scorecard(critique_out, summary)

    status = 'PASS' if not failures else 'FAIL'
    print(f"[{status}] {mp4.name}: {w}x{h} @ {fps}fps, {round(dur,2)}s, {size_bytes} bytes | "
          f"LUFS={loudness['lufs'] if loudness else 'N/A'} TP={loudness['tp_dbtp'] if loudness else 'N/A'} | "
          f"LumaMean={luma_summary['luma_mean']} (glare YHIGH>=245 frames: {luma_summary['frames_glare_yhigh_ge_245']}/{luma_summary['samples']})")
    if failures:
        for f in failures:
            print(f'  FAIL: {f}', file=sys.stderr)
        sys.exit(1)


def main():
    ap = argparse.ArgumentParser(description='Audit final rendered MP4 (ffprobe, loudness, silence dip, luma/exposure, proof strip, REAS scorecard).')
    ap.add_argument('--mp4', required=True, help='Rendered MP4 path to verify')
    ap.add_argument('--expect-w', type=int, help='Expected pixel width')
    ap.add_argument('--expect-h', type=int, help='Expected pixel height')
    ap.add_argument('--expect-fps', type=float, help='Expected frame rate')
    ap.add_argument('--silence', help='Optional dead-silence time window "START-END" in seconds (checks <= -42 dBFS)')
    ap.add_argument('--sheet', help='Optional output JPG path for a 4x4 proof strip extracted directly from MP4')
    ap.add_argument('--report', help='Optional output JSON report path')
    ap.add_argument('--critique-sheet', help='Optional output Markdown 10-category REAS critique scorecard')
    args = ap.parse_args()
    verify_mp4(args.mp4, args.expect_w, args.expect_h, args.expect_fps, args.silence, args.sheet, args.report, args.critique_sheet)


if __name__ == '__main__':
    main()
