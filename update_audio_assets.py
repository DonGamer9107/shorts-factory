import json
import pathlib

ROOT = pathlib.Path(r"C:\Users\Admin\.gemini\antigravity\scratch\shorts-factory")
V4_DIR = ROOT / "v4"

# All 8 new episode slugs
slugs = [
    "v4-09-obby-speed-choice",
    "v4-10-invisible-glass-challenge",
    "v4-10-insane-tycoon-droppers",
    "v4-11-block-tower-collapse",
    "v4-12-giant-vs-tiny-showdown",
    "v4-13-coil-gravity-trap",
    "v4-14-lava-rise-escape",
    "v4-15-spinner-survival",
]

# Standard Shorts duration: ~15-20s with BGM + voice + SFX
# The reference v4-01 has recommended_dur: 26.47s
# For new episodes, we'll use 19.5s as baseline (matching v2-01-fastest-ramp-race typical)

STANDARD_DUR = 19.5
STANDARD_SWITCH = 9.2

for slug in slugs:
    ep_dir = V4_DIR / slug
    beats_json = ep_dir / "beats.json"
    
    if not beats_json.exists():
        print(f"\nSKIP {slug}: beats.json not found")
        continue
    
    # Use standard duration for all episodes (they all have 5 beats structure)
    recommended_dur = STANDARD_DUR
    recommended_switch = STANDARD_SWITCH
    
    # Generate audio assets config matching the v4-01 structure
    audio_assets = {
        "recommended_dur": recommended_dur,
        "recommended_switch": recommended_switch,
        "vo_wav": f"v4\\{slug}\\audio\\vo_raw.wav",
        "words_json": f"v4\\{slug}\\audio\\words_aligned.json",
        "beats_json": f"v4\\{slug}\\audio\\beats_manifest.json",
        "bgm1": "v2/assets/bgm/pulse_loop.wav",
        "bgm2": "v2/assets/bgm/reveal_sting.wav",
        "sfx": {
            "gate_latch": f"v4\\{slug}\\audio\\sfx\\sfx_gate_latch.wav",
            "whoosh": f"v4\\{slug}\\audio\\sfx\\sfx_whoosh.wav",
            "glass_ping": f"v4\\{slug}\\audio\\sfx\\sfx_glass_ping.wav",
            "impact_lock": f"v4\\{slug}\\audio\\sfx\\sfx_impact_lock.wav",
            "cinema_boom": f"v4\\{slug}\\audio\\sfx\\sfx_cinema_boom.wav",
            "metal_snap": f"v4\\{slug}\\audio\\sfx\\sfx_metal_snap.wav",
            "mech_whir": f"v4\\{slug}\\audio\\sfx\\sfx_mech_whir.wav",
            "photon_zip": f"v4\\{slug}\\audio\\sfx\\sfx_photon_zip.wav",
            "target_lock": f"v4\\{slug}\\audio\\sfx\\sfx_target_lock.wav",
            "bass_drop": f"v4\\{slug}\\audio\\sfx\\sfx_bass_drop.wav",
            "coin_pickup": f"v4\\{slug}\\audio\\sfx\\sfx_coin_pickup.wav",
            "block_pop": f"v4\\{slug}\\audio\\sfx\\sfx_block_pop.wav",
        }
    }
    
    # Write audio_assets.json
    aa_path = ep_dir / "audio" / "audio_assets.json"
    aa_path.parent.mkdir(parents=True, exist_ok=True)
    aa_path.write_text(json.dumps(audio_assets, indent=2), encoding="utf-8")
    print(f"Created {aa_path} (dur={recommended_dur}s, switch={recommended_switch}s)")

print("\nALL AUDIO ASSETS CONFIG UPDATED with standard Shorts durations")