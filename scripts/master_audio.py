#!/usr/bin/env python3
"""
master_audio.py — Broadcast Studio Audio Master (-14.0 LUFS / <= -1.0 dBTP).
Processes voiceover EQ/compression, crossfades two-act BGM stems (or synthesizes
warm felt-piano/pad Act I + Act II stems via --builtin-bgm), adds optional stereo
rain ambience and lowpassed Foley SFX, applies smooth non-pumping optical ducking,
executes two-pass FFmpeg loudnorm, and optionally muxes into the final MP4.
"""
import argparse
import array
import json
import math
import pathlib
import random
import re
import shutil
import subprocess
import sys
import tempfile
import wave

SR = 48000


def ffprobe_duration(path):
    out = subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', str(path)],
        text=True,
    )
    return float(json.loads(out)['format']['duration'])


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def write_stereo_wav(path, left, right):
    n = min(len(left), len(right))
    pcm = array.array('h')
    for i in range(n):
        pcm.append(int(max(-0.98, min(0.98, left[i])) * 32767))
        pcm.append(int(max(-0.98, min(0.98, right[i])) * 32767))
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def synth_builtin_bgm(out_dir, dur, switch_t):
    """Synthesize two warm felt-piano + string-pad stereo beds (Act I -> Act II)."""
    n_tot = int(dur * SR)
    L1, R1 = [0.0] * n_tot, [0.0] * n_tot
    L2, R2 = [0.0] * n_tot, [0.0] * n_tot

    def add_felt_note(bufL, bufR, start_s, midi, length_s, amp=0.14, pan=0.0):
        f0 = midi_to_hz(midi)
        i0 = max(0, int(start_s * SR))
        i1 = min(n_tot, int((start_s + length_s + 1.4) * SR))
        gL = amp * math.sqrt(0.5 * (1.0 - pan))
        gR = amp * math.sqrt(0.5 * (1.0 + pan))
        for idx in range(i0, i1):
            dt = (idx - i0) / SR
            att = min(1.0, dt / 0.018)
            d1 = math.exp(-dt * 2.1)
            d2 = math.exp(-dt * 5.2)
            d3 = math.exp(-dt * 9.0)
            sig = att * (0.72 * math.sin(2 * math.pi * f0 * dt) * d1 +
                         0.22 * math.sin(2 * math.pi * f0 * 2.0 * dt) * d2 +
                         0.07 * math.sin(2 * math.pi * f0 * 3.0 * dt) * d3)
            bufL[idx] += sig * gL
            bufR[idx] += sig * gR

    def add_warm_pad(bufL, bufR, start_s, chord_midis, length_s, amp=0.045):
        i0 = max(0, int(start_s * SR))
        i1 = min(n_tot, int((start_s + length_s + 0.8) * SR))
        for idx in range(i0, i1):
            dt = (idx - i0) / SR
            rel = min(1.0, max(0.0, (start_s + length_s + 0.8 - idx / SR) / 0.9))
            env = min(1.0, dt / 0.65) * rel * amp
            sL = sR = 0.0
            for k, m in enumerate(chord_midis):
                f = midi_to_hz(m)
                sL += math.sin(2 * math.pi * (f - 0.35 + k * 0.15) * dt) + 0.15 * math.sin(4 * math.pi * f * dt)
                sR += math.sin(2 * math.pi * (f + 0.35 - k * 0.15) * dt) + 0.15 * math.sin(4 * math.pi * f * dt)
            bufL[idx] += sL * env
            bufR[idx] += sR * env

    # Act I: Pensive Dm -> Bb -> F -> C progression
    act1_chords = [[62, 65, 69], [58, 62, 65], [65, 69, 72], [60, 64, 67]]
    beat = 0.50
    t_cur, bar = 0.0, 0
    while t_cur < min(dur, switch_t + 2.2):
        ch = act1_chords[bar % 4]
        add_warm_pad(L1, R1, t_cur, [m - 12 for m in ch], beat * 4, amp=0.038)
        for step in range(4):
            add_felt_note(L1, R1, t_cur + step * beat, ch[step % 3] + (12 if step == 2 else 0), beat * 2.4, amp=0.14, pan=-0.2 + 0.13 * step)
        add_felt_note(L1, R1, t_cur, ch[0] - 24, beat * 3.8, amp=0.16, pan=0.0)
        t_cur += beat * 4
        bar += 1

    # Act II: Warm hopeful F -> C -> Dm -> Bb/C resolution swelling cleanly
    act2_chords = [[65, 69, 72], [60, 64, 67], [62, 65, 69], [58, 62, 65]]
    t_cur, bar = max(0.0, switch_t - 0.5), 0
    while t_cur < dur - 0.2:
        ch = act2_chords[bar % 4]
        bloom = 1.25 if t_cur >= dur - 5.5 else 1.0
        add_warm_pad(L2, R2, t_cur, [m for m in ch], beat * 4, amp=0.055 * bloom)
        for step in range(4):
            add_felt_note(L2, R2, t_cur + step * beat, ch[step % 3] + 12, beat * 2.6, amp=0.13 * bloom, pan=-0.25 + 0.16 * step)
        add_felt_note(L2, R2, t_cur, ch[0] - 24, beat * 3.8, amp=0.17 * bloom, pan=0.0)
        t_cur += beat * 4
        bar += 1

    p1 = out_dir / 'builtin_bgm1.wav'
    p2 = out_dir / 'builtin_bgm2.wav'
    write_stereo_wav(p1, L1, R1)
    write_stereo_wav(p2, L2, R2)
    return p1, p2


def synth_rain_wav(path, dur_s):
    """Synthesize velvety filtered stereo pink-noise drizzle fading smoothly indoors at end."""
    rng = random.Random(2026)
    n = max(SR, int(dur_s * SR))
    states = [[0.0] * 7, [0.0] * 7]
    lp = [0.0, 0.0]
    hp_in, hp_out = [0.0, 0.0], [0.0, 0.0]
    bufL, bufR = [0.0] * n, [0.0] * n
    muffle_at = max(0.8, dur_s - 1.2)
    for i in range(n):
        t = i / SR
        if t < 0.65:
            env = math.sin((t / 0.65) * math.pi / 2)
        elif t < muffle_at:
            env = 1.0
        else:
            env = max(0.0, math.cos(((t - muffle_at) / max(0.2, dur_s - muffle_at)) * math.pi / 2)) * 0.55
        fc = 3400.0 if t < muffle_at else 950.0
        alp = (2 * math.pi * fc / SR) / (1 + 2 * math.pi * fc / SR)
        ahp = 1.0 / (1.0 + 2 * math.pi * 220.0 / SR)
        out_c = []
        for c in range(2):
            w = rng.uniform(-1.0, 1.0)
            b = states[c]
            b[0] = 0.99886 * b[0] + w * 0.0555179
            b[1] = 0.99332 * b[1] + w * 0.0750759
            b[2] = 0.96900 * b[2] + w * 0.1538520
            b[3] = 0.86650 * b[3] + w * 0.3104856
            b[4] = 0.55000 * b[4] + w * 0.5329522
            b[5] = -0.7616 * b[5] - w * 0.0168980
            pink = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + w * 0.5362) * 0.11
            b[6] = w * 0.115926
            sig = pink + (rng.uniform(-0.18, 0.18) if rng.random() < 0.002 else 0.0)
            hp = ahp * (hp_out[c] + sig - hp_in[c])
            hp_in[c], hp_out[c] = sig, hp
            lp[c] += alp * (hp - lp[c])
            out_c.append(lp[c] * env * 0.48)
        bufL[i], bufR[i] = out_c[0], out_c[1]
    write_stereo_wav(path, bufL, bufR)


def run_loudnorm_stats(audio_path, tp='-1.35'):
    p = subprocess.run(
        ['ffmpeg', '-i', str(audio_path), '-af', f'loudnorm=I=-14.0:TP={tp}:LRA=5.5:print_format=json', '-f', 'null', '-'],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r'\{[\s\S]*?"input_i"[\s\S]*?\}', p.stderr)
    return json.loads(m.group(0))


def main():
    ap = argparse.ArgumentParser(description='Mix voice, BGM, ambience, and SFX to -14.0 LUFS.')
    ap.add_argument('--voice', required=True, help='Voiceover audio file')
    ap.add_argument('--dur', type=float, help='Total duration in seconds (default: voice + 1.8s)')
    ap.add_argument('--bgm1', help='Act I BGM path')
    ap.add_argument('--bgm2', help='Act II/III BGM path (optional)')
    ap.add_argument('--bgm1-start', type=float, default=0.0, help='Start offset in bgm1 (s)')
    ap.add_argument('--bgm2-start', type=float, default=0.0, help='Start offset in bgm2 (s)')
    ap.add_argument('--switch', type=float, help='Time in seconds to crossfade bgm1->bgm2 (default: 42 percent of dur)')
    ap.add_argument('--bgm1-vol', type=float, default=0.52, help='BGM1 gain before ducking')
    ap.add_argument('--bgm2-vol', type=float, default=0.42, help='BGM2 gain before ducking')
    ap.add_argument('--builtin-bgm', action='store_true', help='Synthesize warm built-in felt piano/pad BGM')
    ap.add_argument('--rain', help='Optional stereo rain span "START-END" in seconds (e.g. 10.0-15.1)')
    ap.add_argument('--rain-vol', type=float, default=0.28, help='Rain drizzle gain')
    ap.add_argument('--sfx', help='Optional JSON file with [{file, at, gain, lp, trim, fade_in, fade_out}]')
    ap.add_argument('--out', required=True, help='Output mastered WAV path')
    ap.add_argument('--mux-video', help='Optional video MP4 to mux audio into')
    ap.add_argument('--mux-out', help='Output MP4 path when --mux-video is set')
    args = ap.parse_args()

    vo_dur = ffprobe_duration(args.voice)
    dur = args.dur if args.dur else round(vo_dur + 1.8, 2)
    switch_t = args.switch if args.switch else round(dur * 0.42, 2)

    out_wav = pathlib.Path(args.out)
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix='master-audio-') as td:
        tmp = pathlib.Path(td)
        inputs = ['-i', str(args.voice)]
        fc = [
            f"[0:a]aformat=sample_rates={SR}:channel_layouts=stereo,apad=whole_dur={dur},atrim=duration={dur},"
            "highpass=f=85,equalizer=f=240:t=q:w=1.2:g=1.4,equalizer=f=3200:t=q:w=1.4:g=1.8,"
            "acompressor=threshold=-18dB:ratio=2.2:attack=12:release=140:makeup=1.5,asplit=2[vo_main][vo_sc]"
        ]

        bgm1_path, bgm2_path = args.bgm1, args.bgm2
        if args.builtin_bgm or not bgm1_path:
            b1, b2 = synth_builtin_bgm(tmp, dur, switch_t)
            bgm1_path = str(b1)
            bgm2_path = bgm2_path or str(b2)
            b1_start, b2_start, b1_vol, b2_vol = 0.0, 0.0, 0.65, 0.65
        else:
            b1_start, b2_start, b1_vol, b2_vol = args.bgm1_start, args.bgm2_start, args.bgm1_vol, args.bgm2_vol

        idx = 1
        if bgm2_path:
            b1_len = min(dur, switch_t + 1.8)
            inputs += ['-i', bgm1_path]
            fc.append(
                f"[{idx}:a]aformat=sample_rates={SR}:channel_layouts=stereo,atrim=start={b1_start}:duration={b1_len},asetpts=PTS-STARTPTS,"
                f"volume={b1_vol},afade=t=in:st=0:d=0.35,afade=t=out:st={max(0, b1_len - 1.8)}:d=1.8[bgm1]"
            )
            idx += 1
            b2_len = max(1.0, dur - switch_t)
            delay_ms = int(round(switch_t * 1000))
            inputs += ['-i', bgm2_path]
            fc.append(
                f"[{idx}:a]aformat=sample_rates={SR}:channel_layouts=stereo,atrim=start={b2_start}:duration={b2_len},asetpts=PTS-STARTPTS,"
                f"volume={b2_vol},afade=t=in:st=0:d=1.8,afade=t=out:st={max(0, b2_len - 1.3)}:d=1.3,adelay={delay_ms}|{delay_ms}[bgm2]"
            )
            idx += 1
            fc.append(
                f"[bgm1][bgm2]amix=inputs=2:duration=longest:normalize=0,apad=whole_dur={dur},atrim=duration={dur},"
                "equalizer=f=1800:t=q:w=0.9:g=-2.8,lowpass=f=11000[bgm_bed]"
            )
        else:
            inputs += ['-i', bgm1_path]
            fc.append(
                f"[{idx}:a]aformat=sample_rates={SR}:channel_layouts=stereo,atrim=start={b1_start}:duration={dur},asetpts=PTS-STARTPTS,"
                f"volume={b1_vol},afade=t=in:st=0:d=0.35,afade=t=out:st={max(0, dur - 1.3)}:d=1.3,"
                f"apad=whole_dur={dur},atrim=duration={dur},equalizer=f=1800:t=q:w=0.9:g=-2.8,lowpass=f=11000[bgm_bed]"
            )
            idx += 1

        fc.append("[bgm_bed][vo_sc]sidechaincompress=threshold=0.04:ratio=2.2:attack=85:release=550:knee=6[bgm_duck]")

        sfx_labels = []
        if args.rain:
            s_t, e_t = [float(x) for x in args.rain.split('-')]
            rwav = tmp / 'rain_amb.wav'
            synth_rain_wav(rwav, max(1.0, e_t - s_t))
            inputs += ['-i', str(rwav)]
            d_ms = int(round(s_t * 1000))
            fc.append(f"[{idx}:a]aformat=sample_rates={SR}:channel_layouts=stereo,volume={args.rain_vol},adelay={d_ms}|{d_ms}[sfx_r]")
            sfx_labels.append('[sfx_r]')
            idx += 1

        if args.sfx:
            events = json.loads(pathlib.Path(args.sfx).read_text(encoding='utf-8'))
            for k, ev in enumerate(events):
                inputs += ['-i', ev['file']]
                d_ms = int(round(float(ev['at']) * 1000))
                lp = int(ev.get('lp', 6500))
                vol = float(ev.get('gain', 0.14))
                chain = [f"[{idx}:a]aformat=sample_rates={SR}:channel_layouts=stereo"]
                if ev.get('trim'):
                    chain.append(f"atrim=duration={float(ev['trim'])},asetpts=PTS-STARTPTS")
                chain.append(f"lowpass=f={lp},volume={vol}")
                if ev.get('fade_in'):
                    chain.append(f"afade=t=in:st=0:d={float(ev['fade_in'])}")
                if ev.get('fade_out'):
                    fo = float(ev['fade_out'])
                    st = max(0.0, float(ev.get('trim', 2.0)) - fo)
                    chain.append(f"afade=t=out:st={st}:d={fo}")
                chain.append(f"adelay={d_ms}|{d_ms}[sfx_{k}]")
                fc.append(','.join(chain))
                sfx_labels.append(f"[sfx_{k}]")
                idx += 1

        if sfx_labels:
            fc.append(f"{''.join(sfx_labels)}amix=inputs={len(sfx_labels)}:duration=longest:normalize=0,apad=whole_dur={dur},atrim=duration={dur}[sfx_bus]")
            fc.append(f"[vo_main][bgm_duck][sfx_bus]amix=inputs=3:duration=longest:normalize=0,atrim=duration={dur},alimiter=limit=-1.2dB[out]")
        else:
            fc.append(f"[vo_main][bgm_duck]amix=inputs=2:duration=longest:normalize=0,atrim=duration={dur},alimiter=limit=-1.2dB[out]")

        pre_wav = tmp / 'premix.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(fc), '-map', '[out]', '-ar', str(SR), '-ac', '2', str(pre_wav)], check=True)
        stats = run_loudnorm_stats(pre_wav, tp='-2.0')
        ln2 = (
            f"loudnorm=I=-14.0:TP=-2.0:LRA=5.5:linear=true:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}"
        )
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(pre_wav), '-af', ln2, '-ar', str(SR), '-ac', '2', str(out_wav)], check=True)
        final_wav_stats = run_loudnorm_stats(out_wav, tp='-1.0')
        print(f"Master WAV -> {out_wav} | LUFS={final_wav_stats['input_i']} TP={final_wav_stats['input_tp']} LRA={final_wav_stats['input_lra']}")

        if args.mux_video:
            mux_out = pathlib.Path(args.mux_out or 'final_short.mp4')
            def mux_once(wav_src):
                subprocess.run([
                    'ffmpeg', '-y', '-loglevel', 'error', '-i', args.mux_video, '-i', str(wav_src),
                    '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                    '-ar', str(SR), '-ac', '2', '-movflags', '+faststart', '-shortest', str(mux_out),
                ], check=True)
                return run_loudnorm_stats(mux_out, tp='-1.0')

            post = mux_once(out_wav)
            try:
                post_tp = float(post['input_tp'])
            except (TypeError, ValueError):
                post_tp = -1.5
            if post_tp > -1.05:
                trim_db = round(-1.30 - post_tp, 2)
                trimmed_wav = tmp / 'master_trimmed.wav'
                subprocess.run([
                    'ffmpeg', '-y', '-loglevel', 'error', '-i', str(out_wav),
                    '-af', f'volume={trim_db}dB', '-ar', str(SR), '-ac', '2', str(trimmed_wav),
                ], check=True)
                shutil.copy2(trimmed_wav, out_wav)
                post = mux_once(out_wav)
            print(f"Muxed MP4 -> {mux_out} | Post-AAC LUFS={post['input_i']} TP={post['input_tp']} LRA={post['input_lra']}")


if __name__ == '__main__':
    main()
