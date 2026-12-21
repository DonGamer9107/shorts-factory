#!/usr/bin/env python3
"""
generate_episode.py — Autonomous Shorts Factory episode generator & QA validator.
Turns structured blueprints in episodes/next_month_slate.json into complete, self-contained,
collision-free 1080x1920 @ 30fps episode packages (HTML5 Canvas, neural Hinglish TTS,
beat-locked Roman captions, SFX, optional real CSV data, storyboard, and episode.json),
runs static asset + dynamic layout safety checks, and marks episodes "ready" in schedule.json.
"""
import argparse
import csv
import datetime as dt
import json
import math
import pathlib
import re
import struct
import subprocess
import sys
import wave

ROOT = pathlib.Path(__file__).resolve().parent.parent
SLATE_PATH = ROOT / 'episodes' / 'next_month_slate.json'
SCHEDULE_PATH = ROOT / 'episodes' / 'schedule.json'
SR = 48000


def run(cmd, cwd=ROOT):
    print(f"+ {' '.join(str(c) for c in cmd)}", flush=True)
    subprocess.run([str(c) for c in cmd], cwd=str(cwd), check=True)


def write_mono_wav(path, samples):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            buf += struct.pack('<h', int(max(-0.96, min(0.96, s)) * 32767))
        wf.writeframes(bytes(buf))


def ensure_sfx_assets(audio_dir):
    """Synthesize clean whoosh and reveal chime WAVs so every generated episode is 100% self-contained."""
    whoosh_p = audio_dir / 'sfx_whoosh.wav'
    if not whoosh_p.exists():
        n = int(SR * 0.42)
        seed = 1234567
        samples = []
        lp = 0.0
        for i in range(n):
            t = i / SR
            seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
            noise = (seed / 0x3FFFFFFF) - 1.0
            lp = lp + 0.16 * (noise - lp)
            env = math.sin(math.pi * (t / 0.42)) ** 1.4
            samples.append(0.45 * env * lp)
        write_mono_wav(whoosh_p, samples)

    chime_p = audio_dir / 'sfx_chime.wav'
    if not chime_p.exists():
        n = int(SR * 1.30)
        samples = [0.0] * n
        for st, fq in [(0.0, 523.25), (0.14, 659.25), (0.28, 783.99), (0.42, 1046.50)]:
            i0 = int(st * SR)
            for k in range(int(0.85 * SR)):
                if i0 + k >= n:
                    break
                dt_s = k / SR
                env = min(1.0, dt_s / 0.008) * math.exp(-dt_s * 3.8)
                samples[i0 + k] += 0.30 * env * (0.78 * math.sin(2 * math.pi * fq * dt_s) + 0.22 * math.sin(4 * math.pi * fq * dt_s))
        write_mono_wav(chime_p, samples)


def generate_csv_dataset(ep_dir, ep):
    spec = ep.get('csv_spec')
    if not spec:
        return None
    data_dir = ep_dir / 'data'
    data_dir.mkdir(parents=True, exist_ok=True)
    csv_p = data_dir / spec['filename']
    daily_rs = float(spec['daily_rs'])
    days = int(spec['days'])
    annual_rate = float(spec['annual_rate'])
    daily_rate = annual_rate / 365.0

    start = dt.date(2026, 1, 1)
    simple_total = 0.0
    compound_total = 0.0
    is_pages = spec.get('unit') == 'pages'
    with open(csv_p, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        if is_pages:
            w.writerow(['day', 'date', 'daily_pages', 'cumulative_pages', 'est_books_250p'])
        else:
            w.writerow(['day', 'date', 'daily_saved_usd', 'cumulative_principal_usd', 'compound_12pct_usd'])
        for i in range(1, days + 1):
            d = start + dt.timedelta(days=i - 1)
            simple_total += daily_rs
            compound_total = (compound_total + daily_rs) * (1.0 + daily_rate)
            col5 = round(simple_total / 250.0, 2) if is_pages else round(compound_total, 2)
            w.writerow([i, d.isoformat(), int(daily_rs), round(simple_total, 2), col5])

    return {
        'file': str(csv_p.relative_to(ep_dir)),
        'days': days,
        'daily_rs': int(daily_rs),
        'simple_total': int(round(simple_total)),
        'compound_total': int(round(compound_total)),
        'label': spec.get('label', 'HABIT'),
        'unit': spec.get('unit', '$'),
    }


def build_beat_locked_captions(vo_json, beats, max_chars=22):
    """Map Roman beat scripts strictly inside exact [pause] audio windows from tts_free.py."""
    raw = vo_json.get('original_words', [])
    segments = []
    cur = []
    cues = []
    for item in raw:
        txt = str(item.get('text', '')).strip()
        if txt.lower() == 'pause':
            if cur:
                segments.append(cur)
                cur = []
            cues.append(round(float(item['start_time']), 2))
        elif txt:
            cur.append({
                'text': txt,
                'start': float(item['start_time']),
                'end': float(item['end_time']),
            })
    if cur:
        segments.append(cur)

    # Ensure 4 scene cuts match 5 beats
    total_dur = float(vo_json.get('duration', 38.0))
    while len(cues) < 4:
        cues.append(round((len(cues) + 1) * (total_dur / 5.0), 2))
    cues = cues[:4]

    if len(segments) != len(beats):
        raise ValueError(f"Expected {len(beats)} pause-separated beats in TTS output, got {len(segments)}")

    pages = []
    for b_idx, (seg, beat) in enumerate(zip(segments, beats)):
        t0 = seg[0]['start']
        t1 = seg[-1]['end']
        rom_tokens = [tok for tok in beat['rom'].replace('—', ' ').split() if tok.strip()]
        if not rom_tokens:
            continue

        # Weight each Roman token cleanly within exact spoken beat interval [t0, t1]
        weights = [max(1.4, len(re.sub(r'[^\w₹%]', '', tok)) * 0.7) + (1.2 if tok.endswith(('.', '!', '?', ',')) else 0.0) for tok in rom_tokens]
        w_sum = sum(weights)
        span = max(0.8, t1 - t0)
        cursor = t0
        timed = []
        for tok, wt in zip(rom_tokens, weights):
            dur = (wt / w_sum) * span
            clean_chk = re.sub(r'[^\w%]', '', tok)
            if any(c in tok for c in ('%', '₹', '°')) or re.search(r'\d', tok):
                hi = 'CRIMSON'
            elif clean_chk.isupper() and len(clean_chk) >= 2:
                hi = 'GOLD'
            else:
                hi = None
            timed.append({
                'text': tok,
                'start': round(cursor, 3),
                'end': round(min(t1, cursor + dur * 0.90), 3),
                'hi': hi,
            })
            cursor += dur

        # Chunk timed Roman words into <=max_chars strips without crossing beat boundary
        strip, slen = [], 0
        beat_end_cap = (cues[b_idx] - 0.04) if b_idx < len(cues) else (t1 + 0.16)
        beat_pages = []
        for tw in timed:
            wlen = len(tw['text'])
            if strip and (slen + 1 + wlen > max_chars or len(strip) >= 4):
                beat_pages.append({'start': strip[0]['start'], 'end': strip[-1]['end'], 'words': strip})
                strip, slen = [], 0
            strip.append(tw)
            slen = wlen if not strip[:-1] else (slen + 1 + wlen)
            if tw['text'].endswith(('.', '!', '?')):
                beat_pages.append({'start': strip[0]['start'], 'end': strip[-1]['end'], 'words': strip})
                strip, slen = [], 0
        if strip:
            beat_pages.append({'start': strip[0]['start'], 'end': strip[-1]['end'], 'words': strip})

        for idx, p in enumerate(beat_pages):
            if idx + 1 < len(beat_pages):
                gap = beat_pages[idx + 1]['start'] - p['end']
                p['end'] = beat_pages[idx + 1]['start'] if gap <= 0.35 else round(p['end'] + 0.14, 3)
            else:
                p['end'] = round(min(beat_end_cap, p['end'] + 0.16), 3)
            pages.append(p)

    return cues, pages, total_dur


def pages_to_srt(pages):
    def ts(sec):
        ms = int(round(sec * 1000))
        h, ms = divmod(ms, 3600000)
        m, ms = divmod(ms, 60000)
        s, ms = divmod(ms, 1000)
        return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'

    out = []
    for i, p in enumerate(pages, 1):
        out.append(f"{i}\n{ts(p['start'])} --> {ts(p['end'])}\n{' '.join(w['text'] for w in p['words'])}\n")
    return '\n'.join(out)


def render_story_html(ep, cues, pages, dur_s, csv_stats=None):
    """Build bespoke, collision-checked 1080x1920 @ 30fps HTML5 Canvas composition for any episode."""
    last_cap_end = round(pages[-1]['end'], 3) if pages else round(dur_s - 1.8, 3)
    show_closing_t = round(last_cap_end + 0.14, 3)
    total_dur = round(max(dur_s + 1.35, last_cap_end + 1.45), 2)

    ep_cfg_js = json.dumps({
        'id': ep['id'],
        'title': ep['title'],
        'pillar': ep['pillar'],
        'visual': ep['visual'],
        'palette': ep['palette'],
        'quest': ep['quest'],
        'beats': [{'badge': b['badge'], 'color': b['color']} for b in ep['beats']],
        'csv': csv_stats,
    }, ensure_ascii=False)
    cap_js = json.dumps(pages, ensure_ascii=False, separators=(',', ':'))
    cues_js = json.dumps(cues)

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{ep['title']} — Shorts Factory</title>
<style>
  html, body {{ margin: 0; background: #070B19; display: grid; place-items: center; height: 100vh; overflow: hidden; }}
  canvas {{ height: min(100vh, 177.78vw); width: auto; max-width: 100vw; box-shadow: 0 24px 80px rgba(0,0,0,0.65); }}
</style>
</head>
<body>
<canvas id="c" width="1080" height="1920"></canvas>
<script>
const W = 1080, H = 1920, FPS = 30, DUR = {total_dur}, FRAMES = Math.round(FPS * DUR);
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');

const EP = {ep_cfg_js};
const CUES = {cues_js};
const SHOW_CLOSING = {show_closing_t};
const CAPTION_PAGES = {cap_js};

const INK = '#0F172A', PAPER = '#F1F5F9', CARD = '#E2E8F0', CRIMSON = '#E11D48', GOLD = '#F59E0B', GOLD_BRIGHT = '#FACC15', TEAL = '#10B981', SKY = '#38BDF8', SAFFRON = '#EA580C';
const FONT_UI = '900 {{s}}px "Arial Black", "Segoe UI", Arial, sans-serif';
const BADGE_MAP = {{ GOLD: [GOLD_BRIGHT, INK], CRIMSON: [CRIMSON, PAPER], TEAL: ['#0D9488', PAPER], SAFFRON: [SAFFRON, PAPER] }};

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const back = t => {{ t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }};
const prog = (t, a, b) => clamp((t - a) / (b - a));
function hash2(a, b) {{
  let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}}

let LAYOUT = [];
function claim(id, kind, x, y, w, h) {{
  const m = ctx.getTransform();
  const P = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]);
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  LAYOUT.push({{ id, kind, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }});
}}

function pillPath(c, x, y, w, h, r) {{
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}}

function drawFactBadge(id, text, colorKey, x, y, rot = -0.015, isHeroPoster = false) {{
  const [bg, fg] = BADGE_MAP[colorKey] || [GOLD_BRIGHT, INK];
  ctx.save();
  let fs = isHeroPoster ? 46 : 31; ctx.font = FONT_UI.replace('{{s}}', fs);
  while (fs > 20 && ctx.measureText(text).width > (isHeroPoster ? 860 : 820)) {{ fs--; ctx.font = FONT_UI.replace('{{s}}', fs); }}
  const w = clamp(ctx.measureText(text).width + 68, 300, 920), h = isHeroPoster ? 86 : 68;
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 8, w, h);
  ctx.fillStyle = bg; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = isHeroPoster ? 5.5 : 4.5; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2);
  ctx.restore();
  claim(id, 'text', x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16);
}}

function drawQuestPill(id, tag, promptText, bg, accent, x, y, w, h, p = 1) {{
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(0.88 + 0.12 * p, 0.88 + 0.12 * p); ctx.translate(-(x + w / 2), -(y + h / 2));
  pillPath(ctx, x + 4, y + 6, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill();
  pillPath(ctx, x, y, w, h, 18); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  pillPath(ctx, x + 10, y + 10, 152, h - 20, 12); ctx.fillStyle = accent; ctx.fill();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let tfs = 20; ctx.font = FONT_UI.replace('{{s}}', tfs);
  while (tfs > 14 && ctx.measureText(tag).width > 136) {{ tfs--; ctx.font = FONT_UI.replace('{{s}}', tfs); }}
  ctx.fillText(tag, x + 86, y + h / 2 + 1);
  let fs = 24; ctx.font = FONT_UI.replace('{{s}}', fs);
  while (fs > 14 && ctx.measureText(promptText).width > w - 190) {{ fs--; ctx.font = FONT_UI.replace('{{s}}', fs); }}
  ctx.fillStyle = PAPER; ctx.textAlign = 'left'; ctx.fillText(promptText, x + 174, y + h / 2 + 1);
  ctx.restore();
  claim(id, 'text', x - 6, y - 6, w + 12, h + 12);
}}

function drawStatMeter(id, label, valueText, ratio, accent, x, y, w, h, p) {{
  ctx.save();
  pillPath(ctx, x + 5, y + 7, w, h, 20); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  pillPath(ctx, x, y, w, h, 20); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
  pillPath(ctx, x + 24, y + 66, w - 48, 32, 14); ctx.fillStyle = '#CBD5E1'; ctx.fill();
  pillPath(ctx, x + 24, y + 66, Math.max(26, (w - 48) * clamp(ratio * p)), 32, 14); ctx.fillStyle = accent; ctx.fill();
  let fs = 25; ctx.font = FONT_UI.replace('{{s}}', fs);
  while (fs > 16 && ctx.measureText(label + '    ' + valueText).width > w - 54) {{ fs--; ctx.font = FONT_UI.replace('{{s}}', fs); }}
  ctx.fillStyle = INK; ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.fillText(label, x + 26, y + 36);
  ctx.textAlign = 'right'; ctx.fillStyle = accent === CRIMSON ? CRIMSON : '#047857'; ctx.fillText(valueText, x + w - 26, y + 36);
  ctx.restore();
  claim(id, 'text', x - 8, y - 8, w + 16, h + 16);
}}

function drawCartoonPerson(cx, cy, s, coatCol, mood = 'calm', t = 0, prop = null) {{
  const bob = Math.sin(t * 4) * 5;
  ctx.save(); ctx.translate(cx, cy + bob); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 140 - bob, 74, 16, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fill();
  pillPath(ctx, -36, 58, 28, 76, 12); ctx.fillStyle = '#334155'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
  pillPath(ctx, 8, 58, 28, 76, 12); ctx.fill(); ctx.stroke();
  pillPath(ctx, -56, -54, 112, 124, 28); ctx.fillStyle = coatCol; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -106, 58, 0, Math.PI * 2); ctx.fillStyle = '#E5AC7E'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -122, 60, Math.PI * 0.94, Math.PI * 2.06); ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.stroke();
  [-18, 18].forEach(ex => {{
    ctx.beginPath(); ctx.arc(ex, -108, 8, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.arc(ex - 2, -111, 2.8, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill();
  }});
  ctx.beginPath(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK;
  if (mood === 'smile') {{ ctx.arc(0, -82, 14, 0.1, Math.PI - 0.1); }}
  else if (mood === 'sad') {{ ctx.moveTo(-14, -76); ctx.quadraticCurveTo(0, -88, 14, -76); }}
  else {{ ctx.moveTo(-12, -80); ctx.lineTo(12, -80); }}
  ctx.stroke();
  if (prop) {{
    ctx.save(); ctx.translate(64, 6);
    pillPath(ctx, -34, -34, 68, 68, 12); ctx.fillStyle = GOLD_BRIGHT; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 22); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(prop, 0, 2);
    ctx.restore();
  }}
  ctx.restore();
}}

function drawHeroVisual(shot, lt, t) {{
  // Strictly framed inside y=420..975 so it never overlaps badges (y<=365) or meters (y>=1020)
  const cx = W / 2, cy = 700, vis = EP.visual;
  ctx.save();

  if (vis === 'battery_swell') {{
    const swell = shot === 0 ? 18 : (shot === 1 ? 30 : (shot >= 2 ? 48 + Math.sin(t * 6) * 5 : 22));
    pillPath(ctx, cx - 120 - swell, cy - 170, 240 + swell * 2, 340, 28 + swell * 0.4);
    ctx.fillStyle = shot >= 2 ? '#9F1239' : '#334155'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    pillPath(ctx, cx - 40, cy - 196, 80, 30, 8); ctx.fillStyle = '#94A3B8'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 36); ctx.textAlign = 'center';
    ctx.fillText(shot >= 2 ? 'GAS TRAPPED!' : 'LI-ION CELL', cx, cy);
    for (let k = 0; k < 5; k++) {{
      const by = cy + 90 - ((t * 70 + k * 45) % 180);
      ctx.beginPath(); ctx.arc(cx - 80 + k * 40, by, 12, 0, Math.PI * 2);
      ctx.fillStyle = shot >= 2 ? GOLD_BRIGHT : SKY; ctx.fill();
    }}
  }} else if (vis === 'phone_corner_stress') {{
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(shot === 0 || shot === 2 ? -0.32 : 0);
    pillPath(ctx, -135, -210, 270, 420, 34); ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    pillPath(ctx, -118, -188, 236, 376, 22); ctx.fillStyle = '#0F172A'; ctx.fill();
    if (shot !== 1) {{
      ctx.strokeStyle = PAPER; ctx.lineWidth = 4;
      for (let a = 0; a < 6; a++) {{
        const ang = -2.3 + a * 0.35;
        ctx.beginPath(); ctx.moveTo(-110, 175); ctx.lineTo(-110 + Math.cos(ang) * 260, 175 + Math.sin(ang) * 260); ctx.stroke();
      }}
      ctx.beginPath(); ctx.arc(-110, 175, 20 + Math.sin(t * 10) * 6, 0, Math.PI * 2); ctx.fillStyle = CRIMSON; ctx.fill();
    }}
    ctx.restore();
  }} else if (vis === 'yawn_brain') {{
    // Stylized Brain glowing warm -> cool wave + Mirror reflection ring
    ctx.beginPath(); ctx.ellipse(cx - 35, cy, 105, 130, -0.1, 0, Math.PI * 2);
    ctx.ellipse(cx + 35, cy, 105, 130, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = shot === 2 ? TEAL : (shot === 3 ? GOLD_BRIGHT : '#F472B6'); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + 40, 180 + Math.sin(t * 5) * 14, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = SKY; ctx.stroke();
  }} else if (vis === 'plane_taste') {{
    pillPath(ctx, cx - 230, cy - 160, 460, 320, 40); ctx.fillStyle = CARD; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.font = FONT_UI.replace('{{s}}', 34); ctx.textAlign = 'center';
    ctx.fillText(shot >= 3 ? '-30% TO -40%' : (shot === 2 ? 'HUMIDITY ~20%' : '8,000 FT CABIN'), cx, cy - 30);
    ctx.fillStyle = shot === 4 ? TEAL : CRIMSON; ctx.font = FONT_UI.replace('{{s}}', 42);
    ctx.fillText(shot === 4 ? 'UMAMI = 100%!' : 'SWEET & SALTY DOWN', cx, cy + 45);
  }} else if (vis === 'chandrayaan_vs_movie') {{
    drawCartoonPerson(cx - 210, cy + 50, 1.0, SAFFRON, 'smile', t, 'ISRO');
    ctx.beginPath(); ctx.arc(cx + 180, cy - 40, 135, 0, Math.PI * 2); ctx.fillStyle = '#CBD5E1'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 180, cy + 95, 22, 0, Math.PI * 2); ctx.fillStyle = SAFFRON; ctx.fill();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 22); ctx.textAlign = 'center'; ctx.fillText('SOUTH POLE', cx + 180, cy - 40);
  }} else if (vis === 'wifi_waves') {{
    // Brick wall dividing Router & Receiver
    ctx.fillStyle = '#78350F'; ctx.fillRect(cx - 25, cy - 220, 50, 440); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(cx - 25, cy - 220, 50, 440);
    for (let k = 0; k < 4; k++) {{
      const p = ((t * 0.8 + k * 0.25) % 1);
      const rx = lerp(cx - 320, shot === 3 ? cx - 36 : cx + 320, p);
      ctx.beginPath(); ctx.arc(rx, cy - 60 + k * 45, 22, -0.7, 0.7);
      ctx.lineWidth = 7; ctx.strokeStyle = shot === 3 ? CRIMSON : TEAL; ctx.stroke();
    }}
  }} else if (vis === 'twin_fingerprint') {{
    [-190, 190].forEach((dx, idx) => {{
      ctx.save(); ctx.translate(cx + dx, cy);
      for (let r = 24; r <= 120; r += 22) {{
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r * 1.1, idx === 0 ? -0.1 : 0.12, 0, Math.PI * 1.85);
        ctx.lineWidth = 6; ctx.strokeStyle = idx === 0 ? SKY : GOLD_BRIGHT; ctx.stroke();
      }}
      ctx.restore();
    }});
  }} else if (vis === 'zero_scroll') {{
    pillPath(ctx, cx - 260, cy - 190, 520, 380, 28); ctx.fillStyle = '#FEF3C7'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#B45309'; ctx.stroke();
    ctx.fillStyle = CRIMSON; ctx.font = FONT_UI.replace('{{s}}', 170); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0', cx, cy - 20);
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.fillText('499 CE ARYABHATA -> BINARY 0/1', cx, cy + 125);
  }} else if (vis === 'sky_scatter') {{
    ctx.beginPath(); ctx.arc(cx, cy, 215, 0, Math.PI * 2); ctx.fillStyle = '#0284C7'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#8B5CF6'; ctx.beginPath(); ctx.arc(cx - 80, cy - 50, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SKY; ctx.beginPath(); ctx.arc(cx + 80, cy + 30, 68, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 30); ctx.textAlign = 'center'; ctx.fillText('EYE CONES PICK BLUE!', cx, cy + 120);
  }} else if (vis === 'ship_buoyancy') {{
    ctx.fillStyle = '#0369A1'; ctx.fillRect(90, cy + 60, 900, 140);
    ctx.beginPath(); ctx.moveTo(cx - 240, cy - 20); ctx.lineTo(cx + 240, cy - 20); ctx.lineTo(cx + 170, cy + 85); ctx.lineTo(cx - 170, cy + 85); ctx.closePath();
    ctx.fillStyle = CARD; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 30); ctx.textAlign = 'center'; ctx.fillText('TRAPPED AIR -> FLOATS!', cx, cy + 28);
  }} else if (vis === 'banana_sun') {{
    ctx.beginPath(); ctx.arc(cx + 220, cy - 150, 68, 0, Math.PI * 2); ctx.fillStyle = GOLD_BRIGHT; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.translate(cx - 30, cy + 20);
    ctx.beginPath(); ctx.arc(0, -140, 220, 0.35, Math.PI * 0.85); ctx.lineWidth = 78; ctx.lineCap = 'round'; ctx.strokeStyle = GOLD_BRIGHT; ctx.stroke();
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }} else if (vis === 'konark_wheel') {{
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.25);
    ctx.beginPath(); ctx.arc(0, 0, 225, 0, Math.PI * 2); ctx.fillStyle = '#78350F'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = GOLD_BRIGHT; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = GOLD_BRIGHT; ctx.stroke();
    for (let k = 0; k < 16; k++) {{
      const a = (k * Math.PI) / 8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 215, Math.sin(a) * 215);
      ctx.lineWidth = k % 2 === 0 ? 12 : 5; ctx.strokeStyle = k % 2 === 0 ? GOLD_BRIGHT : CARD; ctx.stroke();
    }}
    ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fillStyle = GOLD_BRIGHT; ctx.fill();
    ctx.restore();
  }} else if (vis === 'onion_molecule') {{
    ctx.beginPath(); ctx.arc(cx, cy + 40, 145, 0, Math.PI * 2); ctx.fillStyle = '#BE185D'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + 40, 100, 0, Math.PI * 2); ctx.fillStyle = '#FBCFE8'; ctx.fill();
    for (let k = 0; k < 5; k++) {{
      const gy = cy - 90 - ((t * 90 + k * 45) % 140);
      ctx.beginPath(); ctx.arc(cx - 80 + k * 40, gy, 16, 0, Math.PI * 2); ctx.fillStyle = TEAL; ctx.fill();
    }}
  }} else if (vis === 'lightning_thunder') {{
    // Bolt at left, expanding soundwave rings right
    ctx.fillStyle = GOLD_BRIGHT; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx - 120, cy - 200); ctx.lineTo(cx - 210, cy + 10); ctx.lineTo(cx - 135, cy + 10); ctx.lineTo(cx - 180, cy + 190); ctx.lineTo(cx - 40, cy - 30); ctx.lineTo(cx - 120, cy - 30); ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (let r = 1; r <= 3; r++) {{
      ctx.beginPath(); ctx.arc(cx + 120, cy, ((t * 80 + r * 55) % 190) + 20, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = SKY; ctx.stroke();
    }}
  }} else if (vis === 'honey_jar') {{
    pillPath(ctx, cx - 135, cy - 150, 270, 320, 42); ctx.fillStyle = '#F59E0B'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    pillPath(ctx, cx - 105, cy - 200, 210, 56, 16); ctx.fillStyle = '#78350F'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 34); ctx.textAlign = 'center'; ctx.fillText('17% WATER', cx, cy - 10);
    ctx.fillText('3,000 YRS OK!', cx, cy + 45);
  }} else if (vis === 'manhole_circle') {{
    [-190, 190].forEach((dx, idx) => {{
      ctx.save(); ctx.translate(cx + dx, cy);
      if (idx === 0) {{
        ctx.rotate(shot === 1 ? 0.42 : 0.1);
        ctx.fillStyle = CRIMSON; ctx.fillRect(-105, -105, 210, 210); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-105, -105, 210, 210);
        ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 24); ctx.textAlign = 'center'; ctx.fillText('FALLS IN!', 0, 8);
      }} else {{
        ctx.beginPath(); ctx.arc(0, 0, 115, 0, Math.PI * 2); ctx.fillStyle = TEAL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 24); ctx.textAlign = 'center'; ctx.fillText('NEVER FALLS', 0, 8);
      }}
      ctx.restore();
    }});
  }} else if (vis === 'cat_spin') {{
    const spin = shot === 0 ? Math.PI : lerp(Math.PI, 0, easeOut(prog(t, CUES[1], CUES[3])));
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
    pillPath(ctx, -120, -45, 240, 90, 40); ctx.fillStyle = '#EA580C'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(120, -20, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 26); ctx.textAlign = 'center'; ctx.fillText('RIGHTING', 0, 8);
    ctx.restore();
  }} else if (vis === 'mirror_zaxis') {{
    ctx.fillStyle = '#475569'; ctx.fillRect(cx - 12, cy - 220, 24, 440); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(cx - 12, cy - 220, 24, 440);
    drawCartoonPerson(cx - 210, cy + 50, 1.0, SKY, 'smile', t, 'YOU');
    drawCartoonPerson(cx + 210, cy + 50, 1.0, GOLD_BRIGHT, 'smile', t, 'Z-FLIP');
  }} else if (vis === 'star_twinkle') {{
    // Shimmering Star left + Steady Planet right
    [-210, 210].forEach((dx, idx) => {{
      const pulse = idx === 0 ? (0.7 + 0.45 * Math.sin(t * 24)) : 1.0;
      ctx.beginPath(); ctx.arc(cx + dx, cy, (idx === 0 ? 52 : 95) * pulse, 0, Math.PI * 2);
      ctx.fillStyle = idx === 0 ? GOLD_BRIGHT : SAFFRON; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 24); ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'STAR: TWINKLES' : 'PLANET: STEADY!', cx + dx, cy + 145);
    }});
  }} else if (vis === 'csv_wealth') {{
    pillPath(ctx, 120, 445, 840, 495, 24); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = TEAL; ctx.stroke();
    ctx.font = '700 25px monospace'; ctx.textAlign = 'left';
    const dRs = EP.csv ? EP.csv.daily_rs : 5;
    const days = EP.csv ? EP.csv.days : 3650;
    const simp = EP.csv ? EP.csv.simple_total : 18250;
    const comp = EP.csv ? EP.csv.compound_total : 35287;
    const unit = EP.csv && EP.csv.unit ? EP.csv.unit : '$';
    const isPages = unit === 'pages';
    const lines = isPages ? [
      {{ s: `FILE: ${{EP.csv.file}}`, c: GOLD_BRIGHT }},
      {{ s: `ROWS VERIFIED : ${{days.toLocaleString('en-US')}} DAYS`, c: SKY }},
      {{ s: `DAILY HABIT   : ${{dRs}} PAGES / DAY`, c: PAPER }},
      {{ s: `TOTAL READ    : ${{simp.toLocaleString('en-US')}} PAGES`, c: TEAL }},
      {{ s: `AVERAGE RATE  : ~${{Math.round((simp / 250) / Math.max(1, days / 365))}} BOOKS / YR!`, c: GOLD_BRIGHT }},
    ] : [
      {{ s: `FILE: ${{EP.csv ? EP.csv.file : 'ten_year_habit_log.csv'}}`, c: GOLD_BRIGHT }},
      {{ s: `ROWS VERIFIED : ${{days.toLocaleString('en-US')}} DAYS`, c: SKY }},
      {{ s: `DAILY HABIT   : ${{unit}}${{dRs}} / DAY`, c: PAPER }},
      {{ s: `CASH JAR      : ${{unit}}${{simp.toLocaleString('en-US')}}`, c: CRIMSON }},
      {{ s: `12% COMPOUND  : ${{unit}}${{comp.toLocaleString('en-US')}}!`, c: TEAL }},
    ];
    lines.forEach((ln, i) => {{ ctx.fillStyle = ln.c; ctx.fillText(ln.s, 175, 535 + i * 74); }});
  }} else if (vis === 'pac_man_ai') {{
    pillPath(ctx, 130, 445, 820, 490, 26); ctx.fillStyle = '#070B19'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#2563EB'; ctx.stroke();
    ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 8; ctx.strokeRect(200, 515, 680, 350);
    // Pac-Man + target reticle
    const px = 310 + Math.sin(t * 2) * 35, py = 740;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, 56, 0.45, Math.PI * 2 - 0.45); ctx.closePath(); ctx.fillStyle = GOLD_BRIGHT; ctx.fill();
    // Red Blinky direct line -> Pac-Man + Pinky target ahead + Clyde scatter
    ctx.setLineDash([10, 8]); ctx.lineWidth = 4;
    ctx.strokeStyle = CRIMSON; ctx.beginPath(); ctx.moveTo(740, 590); ctx.lineTo(px + 20, py - 10); ctx.stroke();
    ctx.strokeStyle = '#F472B6'; ctx.beginPath(); ctx.moveTo(640, 620); ctx.lineTo(px + 170, py); ctx.stroke();
    ctx.setLineDash([]);
    [[740, 590, CRIMSON, 'BLINKY'], [640, 620, '#F472B6', 'PINKY +4'], [780, 790, SKY, 'INKY'], [260, 570, '#FB923C', 'CLYDE']].forEach(([gx, gy, gc, gl]) => {{
      ctx.beginPath(); ctx.arc(gx, gy, 34, Math.PI, 0); ctx.lineTo(gx + 34, gy + 36); ctx.lineTo(gx - 34, gy + 36); ctx.closePath();
      ctx.fillStyle = gc; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 19); ctx.textAlign = 'center'; ctx.fillText(gl, gx, gy + 62);
    }});
  }} else if (vis === 'uk_halftime_grid') {{
    pillPath(ctx, 130, 445, 820, 490, 24); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = SKY; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - 210, cy + 10, 105, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center'; ctx.fillText('HALFTIME', cx - 210, cy + 18);
    const spikeH = shot >= 1 ? lerp(40, 240, easeOut(prog(lt, 0.2, 2.2))) : 60;
    ctx.fillStyle = '#334155'; ctx.fillRect(cx + 120, cy + 120 - 250, 140, 250);
    ctx.fillStyle = shot >= 2 ? TEAL : CRIMSON; ctx.fillRect(cx + 120, cy + 120 - spikeH, 140, spikeH);
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 34);
    ctx.fillText(shot >= 2 ? '+2.8 GW HYDRO!' : 'POWER SURGE!', cx + 140, cy - 165);
  }} else if (vis === 'hourglass_sand') {{
    // Left Water (slows, Red X) vs Right Hourglass Sand (constant, Green Check)
    [-210, 210].forEach((dx, idx) => {{
      const x0 = cx + dx;
      ctx.save(); ctx.translate(x0, cy);
      ctx.beginPath(); ctx.moveTo(-110, -190); ctx.lineTo(110, -190); ctx.lineTo(22, 0); ctx.lineTo(110, 190); ctx.lineTo(-110, 190); ctx.lineTo(-22, 0); ctx.closePath();
      ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = idx === 0 ? CRIMSON : TEAL; ctx.stroke();
      ctx.fillStyle = idx === 0 ? SKY : GOLD_BRIGHT;
      ctx.beginPath(); ctx.moveTo(-78, -145); ctx.lineTo(78, -145); ctx.lineTo(16, -6); ctx.lineTo(-16, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-88, 184); ctx.lineTo(88, 184); ctx.lineTo(26, 90); ctx.lineTo(-26, 90); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 24); ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'WATER SLOWS!' : 'SAND: STEADY!', 0, -215);
      ctx.restore();
    }});
  }} else if (vis === 'pipe_expansion_u') {{
    // Top Straight Pipe Buckles (Red X) vs Bottom U-Loop Flexes Safely (Green Check)
    ctx.lineWidth = 28; ctx.lineCap = 'round';
    ctx.strokeStyle = CRIMSON; ctx.beginPath(); ctx.moveTo(180, cy - 110); ctx.quadraticCurveTo(cx, cy - (shot >= 1 ? 185 : 110), 900, cy - 110); ctx.stroke();
    ctx.fillStyle = CRIMSON; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center'; ctx.fillText('STRAIGHT = BUCKLES!', cx, cy - 195);
    ctx.strokeStyle = TEAL; ctx.beginPath(); ctx.moveTo(180, cy + 120); ctx.lineTo(410, cy + 120); ctx.lineTo(410, cy + 10); ctx.lineTo(670, cy + 10); ctx.lineTo(670, cy + 120); ctx.lineTo(900, cy + 120); ctx.stroke();
    ctx.fillStyle = TEAL; ctx.fillText('U-LOOP = FLEXES SAFE!', cx, cy + 185);
  }} else if (vis === 'water_computer') {{
    pillPath(ctx, 180, 445, 720, 490, 22); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = SKY; ctx.stroke();
    [[340, 560, 140, 100, 'GDP FLOW'], [610, 560, 140, 100, 'TAXES'], [475, 760, 170, 110, 'MONIAC 1949']].forEach(([tx, ty, tw, th, lbl]) => {{
      pillPath(ctx, tx - tw / 2, ty - th / 2, tw, th, 14); ctx.fillStyle = '#0284C7'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = PAPER; ctx.stroke();
      ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 21); ctx.textAlign = 'center'; ctx.fillText(lbl, tx, ty + 6);
    }});
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(410, 560); ctx.lineTo(540, 560); ctx.lineTo(475, 705); ctx.stroke();
  }} else if (vis === 'outrun_sunset') {{
    ctx.beginPath(); ctx.arc(cx, cy + 20, 195, 0, Math.PI * 2); ctx.fillStyle = '#0369A1'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = GOLD_BRIGHT; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + 20, 195, -Math.PI / 2, Math.PI / 2); ctx.fillStyle = '#0F172A'; ctx.fill();
    ctx.strokeStyle = CRIMSON; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 190, cy + 20); ctx.lineTo(cx + 190, cy + 20); ctx.stroke();
    ctx.strokeStyle = TEAL; ctx.beginPath(); ctx.moveTo(cx - 105, cy - 125); ctx.lineTo(cx + 105, cy - 125); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 23); ctx.textAlign = 'center';
    ctx.fillText('60° LAT: 500 MPH', cx, cy - 145); ctx.fillText('JET: 550+ MPH!', cx, cy - 90); ctx.fillText('EQUATOR: 1,040 MPH', cx, cy + 52);
  }} else if (vis === 'magnet_copper') {{
    pillPath(ctx, cx - 95, 455, 190, 470, 22); ctx.fillStyle = '#B45309'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    const my = 520 + ((t * 55) % 280);
    ctx.fillStyle = '#64748B'; ctx.fillRect(cx - 56, my, 112, 66); ctx.lineWidth = 5; ctx.strokeStyle = PAPER; ctx.strokeRect(cx - 56, my, 112, 66);
    ctx.fillStyle = CRIMSON; ctx.fillRect(cx - 56, my, 56, 66); ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 24); ctx.textAlign = 'center'; ctx.fillText('N', cx - 28, my + 40); ctx.fillText('S', cx + 28, my + 40);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(cx, my - 26, 130, 24, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, my + 92, 130, 24, 0, 0, Math.PI * 2); ctx.stroke();
  }} else if (vis === 'blink_reset') {{
    const lid = Math.abs(Math.sin(t * 2.2));
    ctx.beginPath(); ctx.ellipse(cx, cy, 220, Math.max(14, 135 * lid), 0, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    if (lid > 0.25) {{
      ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fillStyle = '#0284C7'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
    }}
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center'; ctx.fillText('CORTEX BRIDGES THE GAP!', cx, cy + 195);
  }} else if (vis === 'n64_pixels') {{
    [-200, 200].forEach((dx, idx) => {{
      pillPath(ctx, cx + dx - 165, cy - 170, 330, 340, 20); ctx.fillStyle = idx === 0 ? '#1E293B' : '#312E81'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = idx === 0 ? SKY : GOLD_BRIGHT; ctx.stroke();
      ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'RAW 320x240' : '3-POINT BLUR!', cx + dx, cy - 30);
      ctx.fillStyle = idx === 0 ? SKY : CRIMSON; ctx.font = FONT_UI.replace('{{s}}', 24);
      ctx.fillText(idx === 0 ? 'SHARP SQUARES' : 'ONLY 4 KB TMEM!', cx + dx, cy + 35);
    }});
  }} else if (vis === 'bridge_teeth') {{
    ctx.fillStyle = '#334155'; ctx.fillRect(140, cy - 90, 800, 180); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(140, cy - 90, 800, 180);
    const gap = 34 + Math.sin(t * 2.5) * 26;
    for (let k = 0; k < 5; k++) {{
      const fy = cy - 70 + k * 34;
      ctx.fillStyle = GOLD_BRIGHT; ctx.fillRect(cx - 140, fy, 140 - gap * 0.4, 18);
      ctx.fillStyle = SKY; ctx.fillRect(cx + gap * 0.4, fy + 10, 140, 18);
    }}
    ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 26); ctx.textAlign = 'center'; ctx.fillText('FINGER EXPANSION JOINTS', cx, cy + 145);
  }} else if (vis === 'plant_apocalypse') {{
    ctx.beginPath(); ctx.arc(cx, cy, 195, 0, Math.PI * 2);
    ctx.fillStyle = shot >= 2 ? '#E0F2FE' : (shot === 1 ? TEAL : '#EA580C'); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 30); ctx.textAlign = 'center';
    ctx.fillText(shot >= 2 ? 'SNOWBALL EARTH!' : (shot === 1 ? 'O2 SPIKE -> NO CH4' : 'WARM METHANE SKY'), cx, cy + 8);
  }} else if (vis === 'aircraft_tire') {{
    ctx.beginPath(); ctx.arc(cx, cy, 195, 0, Math.PI * 2); ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 98, 0, Math.PI * 2); ctx.fillStyle = '#475569'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = PAPER; ctx.stroke();
    ctx.fillStyle = SKY; ctx.font = FONT_UI.replace('{{s}}', 34); ctx.textAlign = 'center'; ctx.fillText('200 PSI N2', cx, cy - 8);
    ctx.fillStyle = TEAL; ctx.font = FONT_UI.replace('{{s}}', 22); ctx.fillText('0% O2 / 0% MOISTURE', cx, cy + 32);
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 24); ctx.fillText('FUSIBLE PLUG: 175°C SAFE', cx, cy + 148);
  }} else if (vis === 'apple_brown') {{
    [-195, 195].forEach((dx, idx) => {{
      pillPath(ctx, cx + dx - 160, cy - 180, 320, 360, 24);
      ctx.fillStyle = idx === 0 ? '#78350F' : '#FEF3C7'; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = idx === 0 ? CRIMSON : TEAL; ctx.stroke();
      ctx.fillStyle = idx === 0 ? PAPER : INK; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'PPO + O2' : 'LEMON ACID', cx + dx, cy - 20);
      ctx.fillStyle = idx === 0 ? GOLD_BRIGHT : '#0F766E'; ctx.font = FONT_UI.replace('{{s}}', 23);
      ctx.fillText(idx === 0 ? 'MELANIN RUST' : 'PH DROPS = FRESH', cx + dx, cy + 36);
    }});
  }} else if (vis === 'chili_trpv1') {{
    pillPath(ctx, 130, 445, 820, 490, 26); ctx.fillStyle = '#1E1B4B'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = CRIMSON; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 170, cy + 10, 145, 58, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = CRIMSON; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = GOLD_BRIGHT; ctx.stroke();
    ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center'; ctx.fillText('CAPSAICIN', cx - 170, cy + 18);
    pillPath(ctx, cx + 25, cy - 110, 290, 230, 18); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = TEAL; ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 26); ctx.fillText('TRPV1 SENSOR', cx + 170, cy - 24);
    ctx.fillStyle = SKY; ctx.font = FONT_UI.replace('{{s}}', 23); ctx.fillText('43°C FIRE ALARM!', cx + 170, cy + 28);
  }} else if (vis === 'popcorn_burst') {{
    const sc = shot >= 2 ? 1.25 + Math.sin(t * 7) * 0.08 : 0.9;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
    [[0, -60, 82], [-70, 20, 74], [70, 20, 74], [0, 65, 68]].forEach(([px, py, pr]) => {{
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fillStyle = '#FEF3C7'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    }});
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 32); ctx.textAlign = 'center'; ctx.fillText('135 PSI BOOM!', 0, 12);
    ctx.restore();
  }} else if (vis === 'eiffel_summer') {{
    const ext = shot >= 1 ? lerp(0, 48, easeOut(prog(t, CUES[0], CUES[2]))) : 0;
    ctx.fillStyle = '#B45309'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx - 160, cy + 210); ctx.lineTo(cx - 24, cy - 190 - ext); ctx.lineTo(cx + 24, cy - 190 - ext); ctx.lineTo(cx + 160, cy + 210); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 34); ctx.textAlign = 'center';
    ctx.fillText(shot >= 1 ? '+15 CM SUMMER HEIGHT!' : 'WROUGHT IRON TOWER', cx, cy + 165);
  }} else if (vis === 'mosquito_skin') {{
    ctx.fillStyle = '#FDBA74'; ctx.fillRect(160, cy + 20, 760, 190); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(160, cy + 20, 760, 190);
    ctx.beginPath(); ctx.arc(cx, cy + 20, 64, Math.PI, Math.PI * 2); ctx.fillStyle = CRIMSON; ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 30); ctx.textAlign = 'center';
    ctx.fillText('SALIVA -> HISTAMINE SWELLING!', cx, cy + 115);
  }} else if (vis === 'glass_liquid_myth') {{
    [-195, 195].forEach((dx, idx) => {{
      pillPath(ctx, cx + dx - 160, cy - 175, 320, 350, 22); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = idx === 0 ? CRIMSON : TEAL; ctx.stroke();
      ctx.fillStyle = idx === 0 ? CRIMSON : TEAL; ctx.font = FONT_UI.replace('{{s}}', 27); ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'FLOWS OVER TIME?' : 'CROWN GLASS SPIN!', cx + dx, cy - 45);
      ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 23);
      ctx.fillText(idx === 0 ? 'MYTH (>10^30 YRS!)' : 'HEAVY EDGE SET AT BASE', cx + dx, cy + 25);
    }});
  }} else if (vis === 'sound_underwater') {{
    pillPath(ctx, 130, cy - 180, 820, 155, 22); ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = SKY; ctx.stroke();
    ctx.fillStyle = SKY; ctx.font = FONT_UI.replace('{{s}}', 32); ctx.textAlign = 'center'; ctx.fillText('IN AIR: 343 M/S (SPARSE)', cx, cy - 102);
    pillPath(ctx, 130, cy + 25, 820, 165, 22); ctx.fillStyle = '#064E3B'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = TEAL; ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 34); ctx.fillText('IN WATER: 1,480 M/S (4.3X!)', cx, cy + 108);
  }} else if (vis === 'microwave_door_mesh') {{
    pillPath(ctx, 150, cy - 185, 780, 370, 24); ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 30); ctx.textAlign = 'center'; ctx.fillText('2.45 GHZ WAVE: 122 MM WIDE', cx, cy - 95);
    ctx.fillStyle = CRIMSON; ctx.fillText('MESH HOLES: 1-2 MM -> BLOCKED!', cx, cy - 5);
    ctx.fillStyle = TEAL; ctx.fillText('LIGHT: 500 NM -> PASSES FREE!', cx, cy + 95);
  }} else if (vis === 'knuckle_pop_bubbles') {{
    pillPath(ctx, 160, cy - 160, 760, 320, 26); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = SKY; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - 25, 62 + Math.sin(t * 7) * 14, 0, Math.PI * 2); ctx.fillStyle = SKY; ctx.fill();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center'; ctx.fillText('GAS BUBBLE!', cx, cy - 18);
    ctx.fillStyle = GOLD_BRIGHT; ctx.fillText('CAVITATION POP (NO BONE GRIND)', cx, cy + 105);
  }} else if (vis === 'orange_peel_float') {{
    ctx.fillStyle = '#0369A1'; ctx.fillRect(100, cy + 20, 880, 175);
    ctx.beginPath(); ctx.arc(cx - 200, cy + 15, 76, 0, Math.PI * 2); ctx.fillStyle = '#EA580C'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 200, cy + 125, 64, 0, Math.PI * 2); ctx.fillStyle = GOLD_BRIGHT; ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 24); ctx.textAlign = 'center';
    ctx.fillText('WITH PEEL: FLOATS', cx - 200, cy - 90); ctx.fillText('PEELED: SINKS FAST!', cx + 200, cy - 90);
  }} else if (vis === 'train_wheel_coned') {{
    ctx.fillStyle = '#334155'; ctx.fillRect(160, cy + 85, 760, 36);
    ctx.beginPath(); ctx.moveTo(cx - 220, cy - 95); ctx.lineTo(cx + 220, cy - 55); ctx.lineTo(cx + 220, cy + 55); ctx.lineTo(cx - 220, cy + 85); ctx.closePath();
    ctx.fillStyle = '#94A3B8'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center'; ctx.fillText('CONED TREAD -> SELF-STEERS!', cx, cy - 135);
  }} else if (vis === 'black_box_orange') {{
    pillPath(ctx, cx - 210, cy - 150, 420, 300, 26); ctx.fillStyle = '#EA580C'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = FONT_UI.replace('{{s}}', 34); ctx.textAlign = 'center'; ctx.fillText('FLIGHT RECORDER', cx, cy - 35);
    ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 26); ctx.fillText('3,400 G · 1,100°C FIRE SAFE', cx, cy + 35);
  }} else if (vis === 'salt_ice_road') {{
    [-195, 195].forEach((dx, idx) => {{
      pillPath(ctx, cx + dx - 160, cy - 165, 320, 330, 22); ctx.fillStyle = idx === 0 ? '#0369A1' : '#0F172A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = idx === 0 ? SKY : TEAL; ctx.stroke();
      ctx.fillStyle = PAPER; ctx.font = FONT_UI.replace('{{s}}', 28); ctx.textAlign = 'center';
      ctx.fillText(idx === 0 ? 'PURE ICE: 0°C' : '+ NA+ CL- SALT', cx + dx, cy - 25);
      ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 24);
      ctx.fillText(idx === 0 ? 'CRYSTAL LOCKED' : 'MELTS DOWN TO -9°C!', cx + dx, cy + 38);
    }});
  }} else if (vis === 'pencil_graphene') {{
    pillPath(ctx, 130, cy - 175, 820, 350, 24); ctx.fillStyle = '#1E293B'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = GOLD_BRIGHT; ctx.stroke();
    ctx.fillStyle = GOLD_BRIGHT; ctx.font = FONT_UI.replace('{{s}}', 34); ctx.textAlign = 'center'; ctx.fillText('0% LEAD — PURE GRAPHITE!', cx, cy - 55);
    ctx.fillStyle = TEAL; ctx.font = FONT_UI.replace('{{s}}', 26); ctx.fillText('SCOTCH TAPE -> 2010 NOBEL GRAPHENE', cx, cy + 45);
  }} else {{
    // Emotional Moral Story Duo (Cycles cleanly through character costumes + beat props)
    const storyProps = {{
      moral_cycle: ['BIKE', 'TUITION'], moral_tiffin: ['LUNCH', 'SHARE'], moral_auto: ['SCAN', 'CARE'],
      moral_coat: ['COAT', 'WARM'], moral_letter: ['EP01', 'DOC'], moral_book: ['NOTES', '10YR'],
      moral_note: ['$20', 'HOME'], moral_umbrella: ['RAIN', 'HERO'], moral_finale: ['ZERO+1', '2027'],
      moral_bench: ['SEAT', 'KIND'], moral_diary: ['RECIPE', 'MOM'], moral_token: ['FARE', 'TRUST'],
      moral_clock: ['4 AM', 'LIGHT'], moral_key: ['KEY', 'DOOR'], moral_bridge: ['NOTE', 'PEACE'],
      moral_feb_finale: ['1%+DAY', '2027']
    }}[vis] || ['STORY', 'TRUTH'];
    drawCartoonPerson(cx - 200, cy + 60, 1.15, shot < 2 ? '#64748B' : TEAL, shot >= 2 ? 'smile' : 'sad', t, storyProps[0]);
    drawCartoonPerson(cx + 200, cy + 60, 1.10, shot >= 3 ? GOLD : '#475569', shot >= 3 ? 'smile' : 'calm', t, storyProps[1]);
  }}

  ctx.restore();
  claim('hero', 'keep', 100, 420, 880, 540);
}}

function drawTornPaperCaptions(t) {{
  const page = CAPTION_PAGES.find(p => t >= p.start && t < p.end);
  if (!page) return;
  const capY = 1485; let fs = 45, spaceW = 22;
  ctx.save(); ctx.font = FONT_UI.replace('{{s}}', fs);
  let ww = page.words.map(w => ctx.measureText(w.text.toUpperCase()).width);
  let tot = ww.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, page.words.length - 1);
  if (tot > 800) {{
    const s = 800 / tot; fs = Math.floor(fs * s); spaceW = Math.max(15, Math.round(spaceW * s));
    ctx.font = FONT_UI.replace('{{s}}', fs); ww = page.words.map(w => ctx.measureText(w.text.toUpperCase()).width);
    tot = ww.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, page.words.length - 1);
  }}
  const boxW = tot + 90, boxH = fs + 48, bx = W / 2 - boxW / 2, by = capY - boxH / 2;
  const ep = back(prog(t, page.start, page.start + 0.13));
  ctx.translate(W / 2, capY); ctx.rotate(-0.015); ctx.scale(0.92 + 0.08 * ep, 0.92 + 0.08 * ep); ctx.translate(-W / 2, -capY);
  const torn = (ox, oy) => {{
    ctx.beginPath(); ctx.moveTo(bx + ox, by + oy); ctx.lineTo(bx + boxW + ox, by + oy);
    for (let k = 1; k <= 5; k++) ctx.lineTo(bx + boxW + ox + (k % 2 ? 7 : -9), by + (boxH * k) / 6 + oy);
    ctx.lineTo(bx + boxW + ox, by + boxH + oy); ctx.lineTo(bx + ox, by + boxH + oy);
    for (let k = 5; k >= 1; k--) ctx.lineTo(bx + ox + (k % 2 ? -7 : 9), by + (boxH * k) / 6 + oy);
    ctx.closePath();
  }};
  torn(6, 10); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill();
  torn(0, 0); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
  let cx = W / 2 - tot / 2; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  for (let i = 0; i < page.words.length; i++) {{
    const w = page.words[i], active = t >= w.start && t <= w.end + 0.06, spoken = t >= w.start;
    ctx.fillStyle = active ? (w.hi === 'GOLD' ? GOLD : CRIMSON) : (spoken ? INK : '#64748B');
    ctx.fillText(w.text.toUpperCase(), cx, capY + 2); cx += ww[i] + spaceW;
  }}
  ctx.restore();
  claim('caption', 'text', bx - 14, by - 12, boxW + 28, boxH + 24);
}}

function draw(frame) {{
  const t = frame / FPS;
  LAYOUT = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  let shot = 4;
  for (let i = 0; i < CUES.length; i++) {{ if (t < CUES[i]) {{ shot = i; break; }} }}
  const lt = shot === 0 ? t : (t - CUES[shot - 1]);

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, EP.palette[0]);
  g.addColorStop(0.55, shot >= 3 ? EP.palette[1] : '#131D3A');
  g.addColorStop(1, '#070B19');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  const beat = EP.beats[shot];
  drawFactBadge('top_badge', beat.badge, beat.color, W / 2, shot === 0 ? 210 : 228, shot === 0 ? -0.01 : -0.015, shot === 0);

  if (shot === 0 && lt >= 1.8) {{
    drawQuestPill('mid_quest', EP.quest.mid_tag, EP.quest.mid, '#0F172A', EP.palette[2], 95, 330, 890, 66, back(prog(lt, 1.8, 2.2)));
  }}

  drawHeroVisual(shot, lt, t);

  const barLabels = [
    ['CURIOSITY CHECK', '90% MISS THIS!', 0.45, EP.palette[3]],
    ['CORE MECHANISM', 'STEP 1 ACTIVE', 0.68, GOLD_BRIGHT],
    ['REAL PROOF', 'FACTS VERIFIED', 0.88, CRIMSON],
    ['TRUE TAKEAWAY', '100% UNLOCKED!', 1.0, TEAL],
    ['SEASON QUEST', 'YOUR TURN BELOW!', 1.0, SKY],
  ];
  const [mLbl, mVal, mRatio, mCol] = barLabels[shot];
  drawStatMeter('stat_meter', mLbl, mVal, mRatio, mCol, 130, 1020, 820, 122, easeOut(prog(lt, 0.15, 2.2)));

  if (t >= SHOW_CLOSING) {{
    drawQuestPill('end_quest', EP.quest.end_tag, EP.quest.end, '#1E1B4B', EP.palette[2], 90, 1300, 900, 68, back(prog(t, SHOW_CLOSING, SHOW_CLOSING + 0.4)));
    const p = back(prog(t, SHOW_CLOSING, SHOW_CLOSING + 0.48));
    const bw = 880, bh = 96, bx = W / 2 - bw / 2, by = 1440;
    ctx.save(); ctx.translate(W / 2, by + bh / 2); ctx.scale(0.90 + 0.10 * p, 0.90 + 0.10 * p); ctx.translate(-W / 2, -(by + bh / 2));
    pillPath(ctx, bx + 6, by + 10, bw, bh, 24); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
    pillPath(ctx, bx, by, bw, bh, 24); ctx.fillStyle = '#1E1B4B'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD_BRIGHT; ctx.stroke();
    let bfs = 31; ctx.font = FONT_UI.replace('{{s}}', bfs);
    while (bfs > 20 && ctx.measureText(EP.beats[4].badge).width > bw - 60) {{ bfs--; ctx.font = FONT_UI.replace('{{s}}', bfs); }}
    ctx.fillStyle = GOLD_BRIGHT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(EP.beats[4].badge, W / 2, by + bh / 2 + 2);
    ctx.restore();
    claim('closing_badge', 'text', bx, by, bw, bh);
  }}

  drawTornPaperCaptions(t);
  window.LAYOUT = LAYOUT;
}}

window.draw = draw; window.FRAMES = FRAMES; window.FPS = FPS; window.CUES = CUES;
function buildScore(ac) {{
  const T0 = ac.currentTime + (ac instanceof OfflineAudioContext ? 0 : 0.05);
  const g = ac.createGain(); g.gain.setValueAtTime(0.05, T0); g.gain.linearRampToValueAtTime(0, T0 + DUR); g.connect(ac.destination);
  [220, 261.63, 329.63].forEach(f => {{ const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(T0); o.stop(T0 + DUR); }});
}}
window.SCORE = buildScore;
if (!new URLSearchParams(location.search).has('render')) {{
  let start = performance.now();
  const loop = () => {{ draw(Math.floor(((performance.now() - start) / 1000) * FPS) % FRAMES); requestAnimationFrame(loop); }}; loop();
  addEventListener('click', () => {{ const ac = new AudioContext(); window.SCORE(ac); start = performance.now() + 50; }}, {{ once: true }});
}}
</script>
</body>
</html>
"""


def generate_one(ep_spec, force=False, verify_layout=True):
    slug = ep_spec['slug']
    ep_dir = ROOT / 'episodes' / slug
    audio_dir = ep_dir / 'audio'
    ep_dir.mkdir(parents=True, exist_ok=True)
    audio_dir.mkdir(parents=True, exist_ok=True)

    # 1. Script cleanly split at [pause]
    script_text = '\n[pause]\n'.join(b.get('en') or b['hi'] for b in ep_spec['beats']) + '\n'
    script_p = ep_dir / 'script.txt'
    script_p.write_text(script_text, encoding='utf-8')

    # 2. Optional Real CSV Dataset
    csv_stats = generate_csv_dataset(ep_dir, ep_spec)

    # 3. Synthesize English Neural Voiceover (edge-tts) + self-contained SFX
    vo_wav = audio_dir / 'vo_raw.wav'
    vo_json = audio_dir / 'vo_raw.json'
    if force or not vo_wav.exists() or not vo_json.exists():
        run([
            sys.executable, ROOT / 'scripts' / 'tts_free.py',
            '--script', script_p,
            '--out-wav', vo_wav,
            '--out-json', vo_json,
            '--voice', 'en-US-AndrewNeural',
            '--rate', '+10%',
            '--pitch', '+0Hz',
            '--pause-ms', '300',
        ])
    ensure_sfx_assets(audio_dir)

    vo_data = json.loads(vo_json.read_text(encoding='utf-8'))
    cues, pages, dur_s = build_beat_locked_captions(vo_data, ep_spec['beats'])
    (audio_dir / 'captions.json').write_text(json.dumps(pages, ensure_ascii=False, indent=2), encoding='utf-8')
    (ep_dir / 'story.srt').write_text(pages_to_srt(pages), encoding='utf-8')

    total_dur = round(max(dur_s + 1.35, (pages[-1]['end'] if pages else dur_s) + 1.45), 2)
    html_p = ep_dir / 'story.html'
    html_p.write_text(render_story_html(ep_spec, cues, pages, dur_s, csv_stats=csv_stats), encoding='utf-8')

    # 4. Storyboard & episode.json
    sb_lines = [
        f"# {ep_spec['id'].upper()} — {ep_spec['title']}",
        "",
        f"- **Scheduled IST:** `{ep_spec['publish_at_ist']}`",
        f"- **Pillar:** `{ep_spec['pillar']}` (`visual: {ep_spec['visual']}`)",
        f"- **Verified Grounding:** {ep_spec['facts']}",
        f"- **Ask + Mind-Game Quest:** Mid `{ep_spec['quest']['mid']}` | End `{ep_spec['quest']['end']}`",
    ]
    if csv_stats:
        sb_lines.append(f"- **Real Dataset:** `{csv_stats['file']}` (`{csv_stats['days']}` rows, Saved `${csv_stats['simple_total']:,}`, 12% Compound `${csv_stats['compound_total']:,}`)")
    (ep_dir / 'storyboard.md').write_text('\n'.join(sb_lines) + '\n', encoding='utf-8')

    ep_json = {
        'id': ep_spec['id'],
        'slug': slug,
        'title': ep_spec['title'],
        'duration_s': total_dur,
        'width': 1080,
        'height': 1920,
        'fps': 30,
        'html': 'story.html',
        'voice_provider': 'edge-tts-andrew',
        'tts': {'voice': 'en-US-AndrewNeural', 'rate': '+10%', 'pitch': '+0Hz', 'pause_ms': 300},
        'audio': {
            'voice': 'audio/vo_raw.wav',
            'switch_s': cues[2],
            'bgm1_vol': 0.48,
            'bgm2_vol': 0.45,
            'sfx': [
                {'file': 'audio/sfx_whoosh.wav', 'at': max(0.1, round(cues[0] - 0.12, 2)), 'gain': 0.16, 'lp': 1600, 'trim': 0.42},
                {'file': 'audio/sfx_whoosh.wav', 'at': max(0.1, round(cues[1] - 0.12, 2)), 'gain': 0.16, 'lp': 1600, 'trim': 0.42},
                {'file': 'audio/sfx_whoosh.wav', 'at': max(0.1, round(cues[2] - 0.12, 2)), 'gain': 0.16, 'lp': 1500, 'trim': 0.42},
                {'file': 'audio/sfx_chime.wav', 'at': max(0.1, round(cues[3] - 0.05, 2)), 'gain': 0.22, 'lp': 2200, 'trim': 1.30},
            ],
        },
        'youtube': {
            'title': ep_spec['yt_title'],
            'description': (
                f"{ep_spec['beats'][0]['rom']}\n\n"
                f"{ep_spec['facts']}\n\n"
                f"{ep_spec['quest']['end']}\n\n"
                + ' '.join(f"#{t.replace(' ', '')}" for t in ep_spec['tags'][:5])
            ),
            'tags': ep_spec['tags'],
            'category_id': '24' if ep_spec['pillar'] == 'story' else '27',
            'privacy_status': 'public',
            'made_for_kids': False,
            'default_language': 'en',
            'default_audio_language': 'en',
        },
        'instagram': {
            'caption': f"{ep_spec['title']}\n\n{ep_spec['quest']['mid']}\n{ep_spec['quest']['end']}\n\n#Shorts #Storytime #ScienceFacts",
        },
    }
    (ep_dir / 'episode.json').write_text(json.dumps(ep_json, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    # 5. Mandatory Static + Dynamic Layout Gates before promotion
    if verify_layout:
        run(['node', ROOT / 'scripts' / 'asset-audit.mjs', html_p])
        run(['node', ROOT / 'scripts' / 'layout-check.mjs', html_p, '--every', '0.1'])

    # Promote status to "ready" in episodes/schedule.json
    sched = json.loads(SCHEDULE_PATH.read_text(encoding='utf-8'))
    for item in sched.get('queue', []):
        if item['slug'] == slug and item.get('status') == 'planned':
            item['status'] = 'ready'
    SCHEDULE_PATH.write_text(json.dumps(sched, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"[GENERATED & VERIFIED] {slug} ({total_dur}s, {len(pages)} caption strips) -> status=ready")


def main():
    ap = argparse.ArgumentParser(description='Generate planned Shorts episodes cleanly from episodes/next_month_slate.json.')
    ap.add_argument('--episode', help='Single episode ID or slug (e.g. ep11 or ep11-phone-battery-swell)')
    ap.add_argument('--next-n', type=int, help='Generate the next N planned episodes from schedule.json/next_month_slate.json')
    ap.add_argument('--maintain-buffer', type=int, help='Ensure at least N episodes with status=="ready" exist in schedule.json')
    ap.add_argument('--skip-tags', default='', help='Comma-separated release tags already published in GitHub')
    ap.add_argument('--force', action='store_true', help='Re-synthesize voiceover even if vo_raw.wav already exists')
    ap.add_argument('--skip-layout-check', action='store_true', help='Skip Playwright layout-check (only when headless Chromium unavailable)')
    args = ap.parse_args()

    slate = json.loads(SLATE_PATH.read_text(encoding='utf-8'))
    by_key = {}
    for ep in slate['episodes']:
        by_key[ep['id']] = ep
        by_key[ep['slug']] = ep

    skip_tags = {t.strip() for t in args.skip_tags.split(',') if t.strip()}
    sched = json.loads(SCHEDULE_PATH.read_text(encoding='utf-8'))
    sched_changed = False
    for item in sched.get('queue', []):
        rel_tag = f"short-{item['id']}-{item['slug']}"
        if rel_tag in skip_tags or item['slug'] in skip_tags:
            if item.get('status') in ('ready', 'planned'):
                item['status'] = 'queued_to_zapier'
                sched_changed = True
    if sched_changed:
        SCHEDULE_PATH.write_text(json.dumps(sched, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    ready_count = sum(
        1 for item in sched['queue']
        if item.get('status') == 'ready' and f"short-{item['id']}-{item['slug']}" not in skip_tags
    )
    planned = [item for item in sched['queue'] if item.get('status') == 'planned' and item['id'] in by_key]

    targets = []
    if args.episode:
        if args.episode not in by_key:
            raise SystemExit(f'Unknown episode in slate: {args.episode}')
        targets = [by_key[args.episode]]
    elif args.next_n:
        targets = [by_key[item['id']] for item in planned[:args.next_n]]
    elif args.maintain_buffer is not None:
        needed = max(0, args.maintain_buffer - ready_count)
        print(f"Current ready buffer: {ready_count} | Target: {args.maintain_buffer} | Need to generate: {needed}")
        targets = [by_key[item['id']] for item in planned[:needed]]
    else:
        ap.error('Supply --episode, --next-n, or --maintain-buffer')

    for ep_spec in targets:
        generate_one(ep_spec, force=args.force, verify_layout=not args.skip_layout_check)

    if not targets:
        print("Buffer already satisfied — nothing to generate.")


if __name__ == '__main__':
    main()
