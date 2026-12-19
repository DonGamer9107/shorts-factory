#!/usr/bin/env python3
"""
align_captions.py — Builds torn-paper CAPTION_PAGES JSON + .srt from speech timestamps
(HeyGen / Whisper / Parakeet / proportional text fallback) with optional 1:1 Hinglish mapping.
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys


def ffprobe_duration(audio_path):
    """Read exact audio duration in seconds via ffprobe."""
    out = subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', str(audio_path)],
        text=True,
    )
    return float(json.loads(out)['format']['duration'])


def load_words_from_json(path):
    """Parse word timestamps from HeyGen original_words or standard [{word/text, start, end}] JSON."""
    raw = json.loads(pathlib.Path(path).read_text(encoding='utf-8'))
    items = raw.get('original_words') if isinstance(raw, dict) and 'original_words' in raw else raw
    if isinstance(raw, dict) and 'words' in raw and not items:
        items = raw['words']
    if not isinstance(items, list):
        raise ValueError(f'Unsupported timestamp JSON schema in {path}')

    words = []
    for item in items:
        txt = str(item.get('text', item.get('word', ''))).strip()
        if not txt or txt.lower() == 'pause':
            continue
        start = float(item.get('start_time', item.get('start', 0.0)))
        end = float(item.get('end_time', item.get('end', start + 0.25)))
        words.append({'text': txt, 'start': start, 'end': max(end, start + 0.06)})
    return words


def build_proportional_words(script_path, total_sec):
    """Estimate proportional syllable-weighted word timings when no ASR JSON exists."""
    text = pathlib.Path(script_path).read_text(encoding='utf-8')
    tokens = [t for t in text.replace('\n', ' ').split() if t != '[pause]']
    if not tokens:
        raise ValueError(f'No words found in script: {script_path}')
    weights = [max(1.5, len(re.sub(r'[^\w]', '', t)) * 0.65) + (1.4 if t.endswith(('.', '!', '?', '।')) else 0.0) for t in tokens]
    total_w = sum(weights)
    speak_start = 0.20
    speak_span = max(1.0, total_sec - 0.55)
    t_cur = speak_start
    words = []
    for tok, w in zip(tokens, weights):
        dur = (w / total_w) * speak_span
        end = min(total_sec - 0.05, t_cur + dur * 0.88)
        words.append({'text': tok, 'start': round(t_cur, 3), 'end': round(max(end, t_cur + 0.08), 3)})
        t_cur += dur
    return words


def apply_roman_map(words, map_path):
    """Map spoken tokens 1:1 to Romanized Hinglish display text, highlight colors, and page breaks."""
    mapping = json.loads(pathlib.Path(map_path).read_text(encoding='utf-8'))
    if len(words) != len(mapping):
        raise ValueError(f'Token count mismatch: {len(words)} timed words vs {len(mapping)} roman_map entries')
    out = []
    for w, entry in zip(words, mapping):
        if isinstance(entry, list):
            deva, rom, hi, brk = entry[0], entry[1], entry[2], bool(entry[3])
        else:
            deva = entry.get('deva', '')
            rom = entry['roman']
            hi = entry.get('hi')
            brk = bool(entry.get('break', False))
        if deva and w['text'] != deva:
            raise ValueError(f'1:1 mismatch: timestamp token "{w["text"]}" != map "{deva}"')
        out.append({'text': rom, 'start': round(w['start'], 3), 'end': round(w['end'], 3), 'hi': hi, '_brk': brk})
    return out


def chunk_pages(words, cues, max_chars):
    """Group timed words into <=max_chars caption strips without crossing shot cuts."""
    has_manual_breaks = any('_brk' in w for w in words)
    pages, cur, cur_len = [], [], 0

    def flush():
        nonlocal cur, cur_len
        if cur:
            clean = [{k: v for k, v in w.items() if k != '_brk'} for w in cur]
            pages.append({'start': clean[0]['start'], 'end': clean[-1]['end'], 'words': clean})
            cur, cur_len = [], 0

    for w in words:
        wlen = len(w['text'])
        if cur:
            next_len = cur_len + 1 + wlen
            crosses_cue = any(cur[-1]['end'] <= c <= w['start'] for c in cues)
            if crosses_cue or next_len > max_chars or len(cur) >= 4:
                flush()
        cur.append(w)
        cur_len = wlen if not cur[:-1] else cur_len + 1 + wlen
        if (has_manual_breaks and w.get('_brk')) or w['text'].endswith(('.', '!', '?')):
            flush()
    flush()

    for i in range(len(pages)):
        if i + 1 < len(pages):
            gap = pages[i + 1]['start'] - pages[i]['end']
            boundary = next((c for c in cues if pages[i]['end'] <= c <= pages[i + 1]['start']), None)
            if boundary is not None:
                pages[i]['end'] = round(min(pages[i]['end'] + 0.14, boundary - 0.02), 3)
            elif gap <= 0.35:
                pages[i]['end'] = pages[i + 1]['start']
            else:
                pages[i]['end'] = round(pages[i]['end'] + 0.16, 3)
        else:
            pages[i]['end'] = round(pages[i]['end'] + 0.24, 3)
    return pages


def to_srt(pages):
    def ts(sec):
        ms = int(round(sec * 1000))
        h, ms = divmod(ms, 3600000)
        m, ms = divmod(ms, 60000)
        s, ms = divmod(ms, 1000)
        return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'

    blocks = []
    for idx, p in enumerate(pages, 1):
        blocks.append(f"{idx}\n{ts(p['start'])} --> {ts(p['end'])}\n{' '.join(w['text'] for w in p['words'])}\n")
    return '\n'.join(blocks)


def main():
    ap = argparse.ArgumentParser(description='Align speech timestamps to <=22-char Hinglish/English torn-paper captions.')
    ap.add_argument('--timestamps', help='JSON file with timed words')
    ap.add_argument('--script', help='Fallback plain text script when no timestamps JSON exists')
    ap.add_argument('--audio', help='Audio file used with --script to read duration via ffprobe')
    ap.add_argument('--roman-map', help='Optional 1:1 Hinglish mapping JSON list')
    ap.add_argument('--cues', default='', help='Comma-separated scene cut timestamps in seconds')
    ap.add_argument('--max-chars', type=int, default=22, help='Maximum characters per caption strip')
    ap.add_argument('--highlights', default='', help='Comma-separated words to highlight GOLD automatically')
    ap.add_argument('--out', required=True, help='Output captions.json path')
    ap.add_argument('--srt', help='Optional output .srt file path')
    ap.add_argument('--patch-html', help='Optional HTML file to update const CAPTION_PAGES = ...; in-place')
    args = ap.parse_args()

    if args.timestamps:
        words = load_words_from_json(args.timestamps)
    elif args.script and args.audio:
        words = build_proportional_words(args.script, ffprobe_duration(args.audio))
    else:
        print('Error: supply either --timestamps OR both --script and --audio.', file=sys.stderr)
        sys.exit(1)

    if args.roman_map:
        words = apply_roman_map(words, args.roman_map)
    else:
        hi_set = {w.strip().lower() for w in args.highlights.split(',') if w.strip()}
        for w in words:
            clean = re.sub(r'[^\w%]', '', w['text']).lower()
            w['hi'] = 'GOLD' if (clean in hi_set or re.search(r'\d|%', w['text'])) else None

    cues = [float(x) for x in args.cues.split(',') if x.strip()]
    pages = chunk_pages(words, cues, args.max_chars)

    out_path = pathlib.Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(pages, ensure_ascii=False, indent=2), encoding='utf-8')

    if args.srt:
        pathlib.Path(args.srt).write_text(to_srt(pages), encoding='utf-8')

    if args.patch_html:
        html_p = pathlib.Path(args.patch_html)
        cap_js = 'const CAPTION_PAGES = ' + json.dumps(pages, ensure_ascii=False, separators=(',', ':')) + ';'
        html = html_p.read_text(encoding='utf-8')
        new_html, n = re.subn(r'^const CAPTION_PAGES = .*?;$', cap_js, html, count=1, flags=re.M)
        if n != 1:
            print(f'Error: could not locate single-line `const CAPTION_PAGES = ...;` in {html_p}', file=sys.stderr)
            sys.exit(1)
        html_p.write_text(new_html, encoding='utf-8')

    print(f'Success! Built {len(pages)} caption strips (max {max(len(" ".join(x["text"] for x in p["words"])) for p in pages)}c) -> {out_path}')


if __name__ == '__main__':
    main()
