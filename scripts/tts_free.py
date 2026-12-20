#!/usr/bin/env python3
"""
tts_free.py — Free neural Hinglish/English voiceover generator using edge-tts.
Splits text at [pause] markers to guarantee crisp cut pockets, synthesizes clean
48 kHz WAV chunks via FFmpeg, and writes HeyGen-compatible vo_raw.json timestamps.
"""
import argparse
import asyncio
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import wave


def read_wav_pcm(path):
    with wave.open(str(path), 'rb') as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        frames = wf.readframes(wf.getnframes())
    return sr, ch, sw, frames


def write_concat_wav(out_wav, seg_wavs, pause_ms=380):
    sr, ch, sw = 48000, 1, 2
    silence_bytes = b'\x00' * int(sr * (pause_ms / 1000.0) * ch * sw)
    with wave.open(str(out_wav), 'wb') as out:
        out.setnchannels(ch)
        out.setsampwidth(sw)
        out.setframerate(sr)
        for idx, p in enumerate(seg_wavs):
            _, _, _, data = read_wav_pcm(p)
            out.writeframes(data)
            if idx + 1 < len(seg_wavs):
                out.writeframes(silence_bytes)


def ffprobe_dur(path):
    out = subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', str(path)],
        text=True,
    )
    return float(json.loads(out)['format']['duration'])


async def synth_segment(text, voice, rate, pitch, mp3_path):
    import edge_tts

    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary='WordBoundary')
    words = []
    with open(mp3_path, 'wb') as f:
        async for chunk in comm.stream():
            if chunk['type'] == 'audio':
                f.write(chunk['data'])
            elif chunk['type'] == 'WordBoundary':
                s = chunk['offset'] / 10_000_000.0
                d = chunk['duration'] / 10_000_000.0
                words.append({'text': chunk['text'], 'start': round(s, 3), 'end': round(s + d, 3)})
    return words


def synthesize(script_text, out_wav, out_json, voice='hi-IN-MadhurNeural', rate='+12%', pitch='-3Hz', pause_ms=340):
    segments = [s.strip() for s in re.split(r'\[pause\]', script_text) if s.strip()]
    if not segments:
        raise ValueError('Empty script after removing [pause] tags')

    out_wav_p = pathlib.Path(out_wav)
    out_json_p = pathlib.Path(out_json)
    out_wav_p.parent.mkdir(parents=True, exist_ok=True)
    out_json_p.parent.mkdir(parents=True, exist_ok=True)

    all_words = []
    offset_s = 0.0
    pause_s = pause_ms / 1000.0

    with tempfile.TemporaryDirectory(prefix='tts-free-') as td:
        tmp = pathlib.Path(td)
        seg_wavs = []
        for idx, seg in enumerate(segments):
            mp3_p = tmp / f'seg_{idx}.mp3'
            wav_p = tmp / f'seg_{idx}.wav'
            words = asyncio.run(synth_segment(seg, voice, rate, pitch, mp3_p))
            trim_args = ['-t', f"{words[-1]['end'] + 0.15:.3f}"] if words else []
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp3_p), *trim_args, '-ar', '48000', '-ac', '1', str(wav_p)], check=True)
            seg_dur = ffprobe_dur(wav_p)
            for w in words:
                all_words.append({
                    'text': w['text'],
                    'start_time': round(offset_s + w['start'], 3),
                    'end_time': round(offset_s + max(w['end'], w['start'] + 0.06), 3),
                })
            seg_wavs.append(wav_p)
            offset_s += seg_dur
            if idx + 1 < len(segments):
                all_words.append({'text': 'pause', 'start_time': round(offset_s, 3), 'end_time': round(offset_s, 3)})
                offset_s += pause_s

        write_concat_wav(out_wav_p, seg_wavs, pause_ms=pause_ms)

    total_dur = ffprobe_dur(out_wav_p)
    payload = {
        'duration': round(total_dur, 4),
        'model': f'edge-tts:{voice}',
        'original_words': all_words,
    }
    out_json_p.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'Synthesized {len(segments)} beats ({total_dur:.2f}s, {len([w for w in all_words if w["text"] != "pause"])} words) -> {out_wav_p}')
    return payload


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    ap = argparse.ArgumentParser(description='Synthesize neural Hinglish/English voiceover + WordBoundary JSON via edge-tts.')
    ap.add_argument('--script', required=True, help='Path to script.txt with optional [pause] separators')
    ap.add_argument('--out-wav', required=True, help='Output 48kHz mono WAV path')
    ap.add_argument('--out-json', required=True, help='Output timestamp JSON path')
    ap.add_argument('--voice', default='en-US-AndrewNeural', help='Edge TTS voice (default: en-US-AndrewNeural)')
    ap.add_argument('--rate', default='+10%', help='Speech rate (default: +10%%)')
    ap.add_argument('--pitch', default='+0Hz', help='Pitch adjustment (default: +0Hz)')
    ap.add_argument('--pause-ms', type=int, default=340, help='Silence inserted at each [pause] (default: 340ms)')
    args = ap.parse_args()

    text = pathlib.Path(args.script).read_text(encoding='utf-8')
    synthesize(text, args.out_wav, args.out_json, voice=args.voice, rate=args.rate, pitch=args.pitch, pause_ms=args.pause_ms)


if __name__ == '__main__':
    main()
