import json
import pathlib

ROOT = pathlib.Path(r"C:\Users\Admin\.gemini\antigravity\scratch\shorts-factory")
V4_DIR = ROOT / "v4"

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

# Standard beats_manifest.json structure based on reference from v4-01
ref_manifest_path = ROOT / "v4" / "v4-01-obby-1000-speed-jump" / "audio" / "beats_manifest.json"
ref_manifest = None
if ref_manifest_path.exists():
    with open(ref_manifest_path, "r", encoding="utf-8") as f:
        ref_manifest = json.load(f)
    print(f"Reference beats_manifest loaded: {len(ref_manifest.get('beats', []))} beats")

for slug in slugs:
    ep_dir = V4_DIR / slug
    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    
    # Create beats_manifest.json with beat events aligned to the 6-shot structure
    # Each beat has id, time, type, and parameters
    # The structure should match what master_audio.py and qa_verify.py expect
    
    # 6 shots approximately evenly distributed across the 19.5s duration
    duration = 19.5
    shot_boundaries = [0.0, 3.25, 6.5, 9.5, 13.0, 16.0, duration]
    
    beats = []
    for i in range(6):
        # Beat at the center of each shot interval
        beat_time = (shot_boundaries[i] + shot_boundaries[i+1]) / 2
        beats.append({
            "id": i,
            "time": round(beat_time, 1),
            "type": "cut" if i % 2 == 0 else "transition",
            "shot": i,
            "description": f"Shot {i+1} transition"
        })
    
    # Also include the V4 Roblox SFX events structure
    # that was created earlier in sfx_events.json
    # But beats_manifest should have the standard format
    
    manifest = {
        "duration": duration,
        "bpm": 138,  # default, will be overridden per episode
        "beats": beats
    }
    
    manifest_path = audio_dir / "beats_manifest.json"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Created {manifest_path} with {len(manifest['beats'])} beat entries")

print("\nALL beats_manifest.json CREATED")