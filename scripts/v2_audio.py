#!/usr/bin/env python3
r"""
v2_audio.py — Offline Kokoro ONNX + Parakeet ASR Word-Synced Voiceover
& Sci-Tech Procedural Stereo Music + SFX Generator for V2 3D Shorts.

Usage:
  & "C:\Program Files\Python312\python.exe" scripts/v2_audio.py \
      --beats-json v2/v2-01-fastest-ramp-race/beats.json \
      --out-dir v2/v2-01-fastest-ramp-race/audio \
      --dur 19.5 --switch 9.2 --voice am_michael --speed 1.12
"""
import argparse
import array
import inspect
import json
import math
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 48000
ROOT = pathlib.Path(__file__).resolve().parents[1]
MODEL_PATH = os.path.expanduser(r"~/.cache/hyperframes/tts/models/kokoro-v1.0.onnx")
VOICES_PATH = os.path.expanduser(r"~/.cache/hyperframes/tts/voices/voices-v1.0.bin")


def espeak_config_for_long_data_path():
    import kokoro_onnx
    if os.name != "nt" or "espeak_config" not in inspect.signature(kokoro_onnx.Kokoro.__init__).parameters:
        return {}
    import espeakng_loader
    from kokoro_onnx.config import EspeakConfig
    source = espeakng_loader.get_data_path()
    if len(source) < 200:
        return {}
    target = os.path.join(tempfile.gettempdir(), "hyperframes-espeak-ng-data")
    if not os.path.isdir(target):
        staging = target + "." + str(os.getpid())
        shutil.copytree(source, staging)
        try:
            os.rename(staging, target)
        except OSError:
            shutil.rmtree(staging, ignore_errors=True)
    return {"espeak_config": EspeakConfig(data_path=target)}


def write_stereo_wav(path, left, right, sr=SR):
    n = min(len(left), len(right))
    l_clamped = np.clip(left[:n], -0.98, 0.98)
    r_clamped = np.clip(right[:n], -0.98, 0.98)
    interleaved = np.empty(n * 2, dtype=np.int16)
    interleaved[0::2] = (l_clamped * 32767.0).astype(np.int16)
    interleaved[1::2] = (r_clamped * 32767.0).astype(np.int16)
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(interleaved.tobytes())


def write_mono_wav(path, mono, sr=SR):
    clamped = np.clip(mono, -0.98, 0.98)
    pcm = (clamped * 32767.0).astype(np.int16)
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synth_scitech_bgm(out_dir, dur, switch_t, bpm=132.0):
    """Synthesize fast, clean sci-tech curiosity beds (Act I pulse -> Act II bright lift)."""
    n_tot = int(math.ceil(dur * SR))
    t = np.arange(n_tot, dtype=np.float64) / SR
    beat_s = 60.0 / bpm
    step_s = beat_s / 2.0  # 8th-note pulse

    L1 = np.zeros(n_tot, dtype=np.float64)
    R1 = np.zeros(n_tot, dtype=np.float64)
    L2 = np.zeros(n_tot, dtype=np.float64)
    R2 = np.zeros(n_tot, dtype=np.float64)

    def add_pluck(bufL, bufR, start_s, midi, length_s, amp=0.14, pan=0.0, bright=1.0):
        i0 = max(0, int(start_s * SR))
        i1 = min(n_tot, int((start_s + length_s) * SR))
        if i1 <= i0:
            return
        dt = np.arange(i1 - i0, dtype=np.float64) / SR
        f0 = midi_to_hz(midi)
        att = np.minimum(1.0, dt / 0.006)
        env = att * np.exp(-dt * 8.5)
        sig = env * (
            0.78 * np.sin(2 * np.pi * f0 * dt)
            + 0.22 * bright * np.sin(2 * np.pi * f0 * 2.0 * dt) * np.exp(-dt * 12.0)
            + 0.08 * bright * np.sin(2 * np.pi * f0 * 3.0 * dt) * np.exp(-dt * 16.0)
        )
        gL = amp * math.sqrt(0.5 * (1.0 - pan))
        gR = amp * math.sqrt(0.5 * (1.0 + pan))
        bufL[i0:i1] += sig * gL
        bufR[i0:i1] += sig * gR

    def add_pad(bufL, bufR, start_s, midis, length_s, amp=0.042):
        i0 = max(0, int(start_s * SR))
        i1 = min(n_tot, int((start_s + length_s + 0.35) * SR))
        if i1 <= i0:
            return
        dt = np.arange(i1 - i0, dtype=np.float64) / SR
        rel = np.minimum(1.0, np.maximum(0.0, (length_s + 0.35 - dt) / 0.40))
        env = np.minimum(1.0, dt / 0.22) * rel * amp
        sL = np.zeros_like(dt)
        sR = np.zeros_like(dt)
        for k, m in enumerate(midis):
            f = midi_to_hz(m)
            sL += np.sin(2 * np.pi * (f - 0.35 + k * 0.12) * dt) + 0.18 * np.sin(4 * np.pi * f * dt)
            sR += np.sin(2 * np.pi * (f + 0.35 - k * 0.12) * dt) + 0.18 * np.sin(4 * np.pi * f * dt)
        bufL[i0:i1] += sL * env
        bufR[i0:i1] += sR * env

    def add_tick(bufL, bufR, start_s, accent=False):
        i0 = max(0, int(start_s * SR))
        i1 = min(n_tot, int((start_s + 0.055) * SR))
        if i1 <= i0:
            return
        dt = np.arange(i1 - i0, dtype=np.float64) / SR
        rng = np.random.default_rng(int(start_s * 1000) + 17)
        noise = rng.standard_normal(len(dt))
        # Band-limited soft wood/clock click + muted body
        tone = np.sin(2 * np.pi * (1450.0 if accent else 1120.0) * dt) * np.exp(-dt * 95.0)
        soft_air = noise * np.exp(-dt * 120.0) * 0.22
        env = np.minimum(1.0, dt / 0.0015)
        amp = 0.052 if accent else 0.028
        pan = -0.18 if accent else 0.18
        sig = env * (tone * 0.78 + soft_air)
        bufL[i0:i1] += sig * amp * math.sqrt(0.5 * (1.0 - pan))
        bufR[i0:i1] += sig * amp * math.sqrt(0.5 * (1.0 + pan))

    # Act I: Curious Kinetic Tension (Am7 -> Fmaj7 -> Dm9 -> E7sus4)
    act1_prog = [
        ([57, 60, 64, 67], [45, 57, 64, 60, 67, 64, 60, 64]),
        ([53, 57, 60, 64], [41, 53, 60, 57, 64, 60, 57, 60]),
        ([50, 53, 57, 60], [38, 50, 57, 53, 60, 57, 53, 57]),
        ([52, 57, 59, 64], [40, 52, 59, 57, 64, 59, 57, 59]),
    ]
    bar_s = step_s * 8.0
    t_cur = 0.0
    bar = 0
    while t_cur < min(dur, switch_t + 2.2):
        pad_m, arp_m = act1_prog[bar % 4]
        add_pad(L1, R1, t_cur, pad_m, bar_s, amp=0.036)
        add_pluck(L1, R1, t_cur, pad_m[0] - 12, beat_s * 1.8, amp=0.22, pan=0.0, bright=0.3)
        add_pluck(L1, R1, t_cur + beat_s * 2.0, pad_m[0] - 12, beat_s * 1.8, amp=0.19, pan=0.0, bright=0.3)
        for s_idx, m in enumerate(arp_m):
            st = t_cur + s_idx * step_s
            add_pluck(L1, R1, st, m + 12, step_s * 1.5, amp=0.11, pan=-0.28 + 0.08 * s_idx, bright=0.9)
            add_tick(L1, R1, st, accent=(s_idx % 2 == 0))
        t_cur += bar_s
        bar += 1

    # Act II: Breakthrough Lift (Cmaj9 -> G6 -> Am9 -> Fmaj9)
    act2_prog = [
        ([60, 64, 67, 74], [48, 60, 67, 64, 74, 72, 67, 72]),
        ([55, 59, 62, 67], [43, 55, 62, 59, 67, 64, 62, 67]),
        ([57, 60, 64, 71], [45, 57, 64, 60, 71, 67, 64, 67]),
        ([53, 57, 60, 67], [41, 53, 60, 57, 67, 64, 60, 64]),
    ]
    t_cur = 0.0
    bar = 0
    while t_cur < max(3.0, dur - switch_t + 1.5):
        pad_m, arp_m = act2_prog[bar % 4]
        add_pad(L2, R2, t_cur, pad_m, bar_s, amp=0.044)
        add_pluck(L2, R2, t_cur, pad_m[0] - 12, beat_s * 1.9, amp=0.22, pan=0.0, bright=0.45)
        add_pluck(L2, R2, t_cur + beat_s * 2.0, pad_m[0] - 12, beat_s * 1.9, amp=0.19, pan=0.0, bright=0.45)
        for s_idx, m in enumerate(arp_m):
            st = t_cur + s_idx * step_s
            add_pluck(L2, R2, st, m + 12, step_s * 1.7, amp=0.12, pan=0.25 - 0.07 * s_idx, bright=1.15)
            add_tick(L2, R2, st, accent=(s_idx % 2 == 0))
        t_cur += bar_s
        bar += 1

    b1 = pathlib.Path(out_dir) / "bgm_pulse.wav"
    b2 = pathlib.Path(out_dir) / "bgm_reveal.wav"
    write_stereo_wav(b1, L1, R1)
    write_stereo_wav(b2, L2, R2)
    return b1, b2


def synth_sfx_library(sfx_dir):
    """Generate soft, rich 48kHz stereo UI/Physics/Optical SFX files."""
    sfx_dir = pathlib.Path(sfx_dir)
    sfx_dir.mkdir(parents=True, exist_ok=True)
    paths = {}

    # 1. Magnetic start-gate latch snap + micro power hum
    d = 0.24
    dt = np.arange(int(d * SR)) / SR
    f = 420.0 * np.exp(-dt * 24.0) + 120.0
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    sig = (np.sin(phase) * np.exp(-dt * 22.0) * 0.65 + np.sin(2.0 * np.pi * 1280.0 * dt) * np.exp(-dt * 48.0) * 0.35)
    p = sfx_dir / "sfx_gate_latch.wav"
    write_stereo_wav(p, sig * 0.8, sig * 0.8)
    paths["gate_latch"] = str(p)

    # 2. Smooth Doppler whoosh (track plunge / camera sweep)
    d = 0.55
    dt = np.arange(int(d * SR)) / SR
    rng = np.random.default_rng(101)
    wn = rng.standard_normal(len(dt))
    # Soft rolling average low-pass sweep via shaped harmonic wind + filtered noise
    wind = wn * np.sin(np.pi * dt / d) ** 1.6
    # Simple 1-pole smooth lowpass
    lp = np.zeros_like(wind)
    acc = 0.0
    for i in range(len(wind)):
        alpha = 0.03 + 0.14 * math.sin(math.pi * i / len(wind))
        acc = acc + alpha * (wind[i] - acc)
        lp[i] = acc
    sub_sweep = np.sin(2.0 * np.pi * np.cumsum(140.0 + 220.0 * np.sin(np.pi * dt / d)) / SR) * np.sin(np.pi * dt / d) * 0.25
    w_sig = lp * 0.7 + sub_sweep
    p = sfx_dir / "sfx_whoosh.wav"
    write_stereo_wav(p, w_sig * 0.85, w_sig * 0.75)
    paths["whoosh"] = str(p)

    # 3. Clean crystal/glass reflection ping (non-harsh, warm harmonic)
    d = 0.30
    dt = np.arange(int(d * SR)) / SR
    env = np.minimum(1.0, dt / 0.004) * np.exp(-dt * 15.0)
    ping = env * (0.72 * np.sin(2 * np.pi * 1046.5 * dt) + 0.22 * np.sin(2 * np.pi * 1568.0 * dt) + 0.06 * np.sin(2 * np.pi * 2093.0 * dt))
    p = sfx_dir / "sfx_glass_ping.wav"
    write_stereo_wav(p, ping * 0.82, ping * 0.72)
    paths["glass_ping"] = str(p)

    # 4. Impact tie drop + radiant chord lock-in
    d = 0.75
    dt = np.arange(int(d * SR)) / SR
    sub_f = 95.0 * np.exp(-dt * 8.0) + 46.0
    sub_ph = 2.0 * np.pi * np.cumsum(sub_f) / SR
    sub = np.sin(sub_ph) * np.minimum(1.0, dt / 0.006) * np.exp(-dt * 4.5) * 0.7
    chime = (np.sin(2 * np.pi * 523.25 * dt) + 0.65 * np.sin(2 * np.pi * 659.25 * dt) + 0.45 * np.sin(2 * np.pi * 783.99 * dt)) * np.minimum(1.0, dt / 0.01) * np.exp(-dt * 3.8) * 0.38
    p = sfx_dir / "sfx_impact_lock.wav"
    write_stereo_wav(p, (sub + chime) * 0.85, (sub + chime) * 0.85)
    paths["impact_lock"] = str(p)

    # 5. Deep cinema sub-bass boom (for explosive fractures / relativistic jumps)
    d = 1.05
    dt = np.arange(int(d * SR)) / SR
    bf = 105.0 * np.exp(-dt * 7.5) + 36.0
    bph = 2.0 * np.pi * np.cumsum(bf) / SR
    sub_boom = np.sin(bph) * np.minimum(1.0, dt / 0.005) * np.exp(-dt * 3.2) * 0.85
    grit = np.random.default_rng(77).standard_normal(len(dt)) * np.exp(-dt * 18.0) * 0.16
    p = sfx_dir / "sfx_cinema_boom.wav"
    write_stereo_wav(p, sub_boom + grit, sub_boom - grit * 0.5)
    paths["cinema_boom"] = str(p)

    # 6. Sharp steel bolt snap & fracture crack
    d = 0.42
    dt = np.arange(int(d * SR)) / SR
    rng_m = np.random.default_rng(202)
    crack = rng_m.standard_normal(len(dt)) * np.exp(-dt * 65.0) * 0.75
    ring1 = np.sin(2 * np.pi * 880.0 * dt) * np.exp(-dt * 14.0) * 0.35
    ring2 = np.sin(2 * np.pi * 1395.0 * dt) * np.exp(-dt * 19.0) * 0.22
    thump = np.sin(2 * np.pi * 130.0 * dt) * np.exp(-dt * 24.0) * 0.55
    p = sfx_dir / "sfx_metal_snap.wav"
    write_stereo_wav(p, (crack + ring1 + thump) * 0.82, (crack * 0.85 + ring2 + thump) * 0.82)
    paths["metal_snap"] = str(p)

    # 7. Precision high-RPM gear ratchet / mechanical turbine hum
    d = 1.40
    dt = np.arange(int(d * SR)) / SR
    env_g = np.minimum(1.0, dt / 0.08) * np.minimum(1.0, (d - dt) / 0.18)
    ratchet = np.maximum(0.0, np.sin(2 * np.pi * 24.0 * dt)) ** 4
    body_g = (np.sin(2 * np.pi * 210.0 * dt) * 0.5 + np.sin(2 * np.pi * 420.0 * dt) * 0.25) * (0.45 + 0.55 * ratchet)
    p = sfx_dir / "sfx_mech_whir.wav"
    write_stereo_wav(p, body_g * env_g * 0.65, body_g * env_g * 0.62)
    paths["mech_whir"] = str(p)

    # 8. Fast relativistic photon light-zip sweep
    d = 0.45
    dt = np.arange(int(d * SR)) / SR
    env_p = np.sin(np.pi * dt / d) ** 1.2
    zf = 240.0 + 1350.0 * np.sin(np.pi * dt / d) ** 1.5
    zph = 2.0 * np.pi * np.cumsum(zf) / SR
    zip_s = np.sin(zph) * env_p * 0.62 + np.sin(2.0 * zph) * env_p * 0.18
    p = sfx_dir / "sfx_photon_zip.wav"
    write_stereo_wav(p, zip_s * 0.82, zip_s * 0.72)
    paths["photon_zip"] = str(p)

    # 9. Dual-tone interactive target lock chirp (for tap reticle cue)
    d = 0.28
    dt = np.arange(int(d * SR)) / SR
    b1 = np.sin(2 * np.pi * 880.0 * dt) * np.exp(-dt * 28.0) * (dt < 0.11)
    dt2 = np.maximum(0.0, dt - 0.095)
    b2 = np.sin(2 * np.pi * 1318.5 * dt2) * np.exp(-dt2 * 26.0) * (dt >= 0.095)
    lock_s = (b1 * 0.55 + b2 * 0.72)
    p = sfx_dir / "sfx_target_lock.wav"
    write_stereo_wav(p, lock_s * 0.8, lock_s * 0.75)
    paths["target_lock"] = str(p)

    # 10. Clean low sub-bass drop (twist punch-in accent, zero clipping)
    d = 0.65
    dt = np.arange(int(d * SR)) / SR
    df = 140.0 * np.exp(-dt * 6.5) + 42.0
    dph = 2.0 * np.pi * np.cumsum(df) / SR
    drop_s = np.sin(dph) * np.minimum(1.0, dt / 0.008) * np.exp(-dt * 4.2) * 0.78
    p = sfx_dir / "sfx_bass_drop.wav"
    write_stereo_wav(p, drop_s, drop_s)
    paths["bass_drop"] = str(p)

    # 11. Bright Roblox-style coin/checkpoint chime (B5 -> E6 clean harmonic ring)
    d = 0.34
    dt = np.arange(int(d * SR)) / SR
    n1 = (dt < 0.085) * np.sin(2 * np.pi * 987.77 * dt) * np.exp(-dt * 22.0) * 0.65
    dt2 = np.maximum(0.0, dt - 0.075)
    n2 = (dt >= 0.075) * (np.sin(2 * np.pi * 1318.51 * dt2) * 0.72 + np.sin(2 * np.pi * 2637.02 * dt2) * 0.14) * np.exp(-dt2 * 14.0)
    coin_s = (n1 + n2) * 0.78
    p = sfx_dir / "sfx_coin_pickup.wav"
    write_stereo_wav(p, coin_s * 0.85, coin_s * 0.75)
    paths["coin_pickup"] = str(p)

    # 12. Playful plastic block pop / comical fall shatter thump
    d = 0.38
    dt = np.arange(int(d * SR)) / SR
    bf1 = 380.0 * np.exp(-dt * 18.0) + 145.0
    pop1 = np.sin(2 * np.pi * np.cumsum(bf1) / SR) * np.exp(-dt * 18.0) * 0.7
    dt_o = np.maximum(0.0, dt - 0.11)
    bf2 = 240.0 * np.exp(-dt_o * 12.0) + 88.0
    pop2 = (dt >= 0.11) * np.sin(2 * np.pi * np.cumsum(bf2) / SR) * np.exp(-dt_o * 14.0) * 0.65
    pop_s = (pop1 + pop2) * 0.82
    p = sfx_dir / "sfx_block_pop.wav"
    write_stereo_wav(p, pop_s, pop_s * 0.92)
    paths["block_pop"] = str(p)

    return paths


def synth_kokoro_beats(beats, out_dir, voice="am_michael", speed=1.12, gap_ms=95):
    import kokoro_onnx
    import soundfile as sf

    model = kokoro_onnx.Kokoro(MODEL_PATH, VOICES_PATH, **espeak_config_for_long_data_path())
    clips_dir = pathlib.Path(out_dir) / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)

    beat_manifest = []
    cur_t = 0.14  # Crisp 140ms lead-in so first frame breath doesn't clip word 1

    # Build lead-in silence
    full_segments = []
    lead_n = int(round(cur_t * SR))
    full_segments.append(np.zeros(lead_n, dtype=np.float32))

    for i, b in enumerate(beats):
        spoken = re.sub(r"\s+", " ", b.get("spoken") or b["text"]).strip()
        raw_24k = clips_dir / f"beat_{i:02d}_raw.wav"
        clean_48k = clips_dir / f"beat_{i:02d}.wav"

        y, sr = model.create(spoken, voice=voice, speed=speed, lang="en-us")
        sf.write(str(raw_24k), y, sr)

        # Tighten internal silences > 95ms cleanly and convert to 48kHz mono
        af = (
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-38dB:"
            "stop_periods=-1:stop_duration=0.095:stop_threshold=-38dB,"
            "areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-40dB,areverse"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(raw_24k), "-af", af, "-ar", str(SR), "-ac", "1", str(clean_48k)],
            check=True,
        )
        if raw_24k.exists():
            raw_24k.unlink()

        data, rate = sf.read(str(clean_48k), dtype="float32")
        clip_dur = len(data) / float(rate)
        b_start = cur_t
        b_end = cur_t + clip_dur

        beat_manifest.append({
            "id": b["id"],
            "text": b["text"],
            "spoken": spoken,
            "wav": str(clean_48k),
            "start": round(b_start, 3),
            "end": round(b_end, 3),
            "dur": round(clip_dur, 3),
        })

        full_segments.append(data)
        gap_s = float(b.get("gap_ms", gap_ms)) / 1000.0
        full_segments.append(np.zeros(int(round(gap_s * SR)), dtype=np.float32))
        cur_t = b_end + gap_s

    vo_wav = pathlib.Path(out_dir) / "vo_raw.wav"
    concat = np.concatenate(full_segments)
    write_mono_wav(vo_wav, concat, SR)

    manifest_path = pathlib.Path(out_dir) / "beats_manifest.json"
    manifest_path.write_text(json.dumps({
        "voice": voice,
        "speed": speed,
        "totalVoDur": round(cur_t, 3),
        "beats": beat_manifest,
    }, indent=2), encoding="utf-8")

    return vo_wav, manifest_path, beat_manifest


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--beats-json", required=True, help="JSON list/dict of spoken beats [{id, text, spoken?, gap_ms?}]")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--voice", default="am_michael")
    ap.add_argument("--speed", type=float, default=1.12)
    ap.add_argument("--bpm", type=float, default=132.0)
    ap.add_argument("--dur", type=float, help="Target total duration (auto from VO + 0.9s tail if omitted)")
    ap.add_argument("--switch", type=float, help="BGM Act I -> Act II crossfade time")
    args = ap.parse_args()

    cfg = json.loads(pathlib.Path(args.beats_json).read_text(encoding="utf-8"))
    beats = cfg["beats"] if isinstance(cfg, dict) else cfg
    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    if not os.path.exists(MODEL_PATH):
        raise SystemExit(f"Missing Kokoro ONNX model at {MODEL_PATH}")

    vo_wav, manifest_path, beat_manifest = synth_kokoro_beats(beats, out_dir, voice=args.voice, speed=args.speed)
    vo_end = beat_manifest[-1]["end"]
    dur = args.dur if args.dur else round(vo_end + 0.85, 2)
    switch_t = args.switch if args.switch else round(dur * 0.48, 2)

    align_json = out_dir / "words_aligned.json"
    subprocess.run(
        ["node", str(ROOT / "scripts" / "v2_align_parakeet.mjs"), "--beats", str(manifest_path), "--out", str(align_json)],
        check=True,
    )

    b1, b2 = synth_scitech_bgm(out_dir, dur=dur, switch_t=switch_t, bpm=args.bpm)
    sfx_paths = synth_sfx_library(out_dir / "sfx")

    summary = {
        "vo_wav": str(vo_wav),
        "words_json": str(align_json),
        "beats_json": str(manifest_path),
        "bgm1": str(b1),
        "bgm2": str(b2),
        "sfx": sfx_paths,
        "vo_end": round(vo_end, 3),
        "recommended_dur": dur,
        "recommended_switch": switch_t,
    }
    (out_dir / "audio_assets.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
