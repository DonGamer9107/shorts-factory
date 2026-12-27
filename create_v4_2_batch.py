import json
import pathlib
import sys

sys.path.insert(0, r"C:\Users\Admin\.claude\skills\yt-script")
sys.path.insert(0, r"C:\Users\Admin\.claude\skills\yt-package")
import hookscore
import title as title_lint

ROOT = pathlib.Path(r"C:\Users\Admin\.gemini\antigravity\scratch\shorts-factory")
V4_DIR = ROOT / "v4"

EPISODES = [
    {
        "slug": "v4-09-obby-speed-choice",
        "title": "1000 Speed vs 48 Speed Obby Jump #shorts",
        "thumb": "CHOOSE YOUR SPEED!",
        "voice": "am_michael",
        "bpm": 138,
        "beats": [
            ("hook", "Your eyes lose this 1000-speed obby jump before 2 seconds—why does max speed fail?", "Your eyes lose this one thousand speed obby jump before two seconds. Why does max speed fail?"),
            ("setup", "Spawn at Speed 1,000 beside the lava gap. Tap jump cleanly off the neon tile edge.", "Spawn at speed one thousand beside the lava gap. Tap jump cleanly off the neon tile edge."),
            ("twist", "Overspeed rockets past the finish platform straight into red lava—shattering every block!", "Overspeed rockets past the finish platform straight into red lava, shattering every block!"),
            ("payoff", "Drop slider to Speed 48. Gravity curves your arc right onto the glowing gold checkpoint.", "Drop slider to speed forty eight. Gravity curves your arc right onto the glowing gold checkpoint."),
            ("loop", "Double-tap the target checkpoint dot, comment Speed 48 or 1,000, and subscribe for Stage 2!", "Double tap the target checkpoint dot, comment speed forty eight or one thousand, and subscribe for stage two!"),
        ],
    },
    {
        "slug": "v4-10-invisible-glass-challenge",
        "title": "3 Glass Panes: Which Holds? #shorts",
        "thumb": "SPOT THE REAL GLASS!",
        "voice": "am_onyx",
        "bpm": 136,
        "beats": [
            ("hook", "Your eyes fail this 50/50 glass bridge bet before 2 seconds—how spot fake tiles?", "Your eyes fail this fifty fifty glass bridge bet before two seconds. How spot fake tiles?"),
            ("setup", "Step blind onto Stage 12 over empty sky. Red racer jumps left—pane snaps into shards!", "Step blind onto stage twelve over empty sky. Red racer jumps left. Pane snaps into shards!"),
            ("twist", "Switch to X-ray camera below. Real glass rests locked on one-millimeter steel rails.", "Switch to X ray camera below. Real glass rests locked on one millimeter steel rails."),
            ("payoff", "Fake glass floats with a hairline shadow gap—letting pros sprint clear across every stage!", "Fake glass floats with a hairline shadow gap, letting pros sprint clear across every stage!"),
            ("loop", "Double-tap the safe glass target before time runs out, comment Left or Right, and subscribe!", "Double tap the safe glass target before time runs out, comment Left or Right, and subscribe!"),
        ],
    },
    {
        "slug": "v4-10-insane-tycoon-droppers",
        "title": "10x Fast Droppers CRASH Tycoons! #shorts",
        "thumb": "MEGA vs SPAM!",
        "voice": "am_michael",
        "bpm": 136,
        "beats": [
            ("hook", "Your tycoon loses $1,000 per second before 2 seconds—why do 10 fast droppers stall?", "Your tycoon loses one thousand dollars per second before two seconds. Why do ten fast droppers stall?"),
            ("setup", "Buy ten cheap speed droppers side by side. Hundreds of cubes flood onto one conveyor belt.", "Buy ten cheap speed droppers side by side. Hundreds of cubes flood onto one conveyor belt."),
            ("twist", "Collision boxes jam at the collector chute! Overflow blocks spill straight off the edge.", "Collision boxes jam at the collector chute! Overflow blocks spill straight off the edge."),
            ("payoff", "Swap to one Neon Diamond Mega-Dropper instead—hitting one million cleanly at 60 FPS!", "Swap to one neon diamond mega dropper instead, hitting one million cleanly at sixty frames!"),
            ("loop", "Tap the mega upgrade pad right now, comment Fast Spam or Mega Drop, and subscribe!", "Tap the mega upgrade pad right now, comment Fast Spam or Mega Drop, and subscribe!"),
        ],
    },
    {
        "slug": "v4-11-block-tower-collapse",
        "title": "1 Stud Pull Crushes 100 Floors! #shorts",
        "thumb": "JENGA BASEPLATE!",
        "voice": "am_onyx",
        "bpm": 134,
        "beats": [
            ("hook", "Your eyes lose this 100-floor block tower bet before 2 seconds—why does 1 stud fail?", "Your eyes lose this hundred floor block tower bet before two seconds. Why does one stud fail?"),
            ("setup", "Stack one hundred studded neon bricks high above the baseplate—swaying calmly in crosswind.", "Stack one hundred studded neon bricks high above the baseplate, swaying calmly in crosswind."),
            ("twist", "Pull just one bottom corner brick out once. Entire upper weight shifts past zero support!", "Pull just one bottom corner brick out once. Entire upper weight shifts past zero support!"),
            ("payoff", "Wait zero point four seconds—every top story shears cleanly before exploding across baseplate.", "Wait zero point four seconds. Every top story shears cleanly before exploding across baseplate."),
            ("loop", "Double-tap the weakest stud target first, comment Safe or Collapse, and subscribe for more builds!", "Double tap the weakest stud target first, comment Safe or Collapse, and subscribe for more builds!"),
        ],
    },
    {
        "slug": "v4-12-giant-vs-tiny-showdown",
        "title": "10x GIANT Avatars Lose Jumps! #shorts",
        "thumb": "SCALE TRAP WIN!",
        "voice": "am_michael",
        "bpm": 138,
        "beats": [
            ("hook", "Your 10x giant avatar fails this 3-step stair jump before 2 seconds—why does tiny win?", "Your ten X giant avatar fails this three step stair jump before two seconds. Why does tiny win?"),
            ("setup", "Line up a ten-times Giant Noob beside a zero-point-three Tiny racer facing tall steps.", "Line up a ten times Giant Noob beside a zero point three Tiny racer facing tall steps."),
            ("twist", "Volume scales eight times heavier than muscle strength—pinning giants to barely ankle height!", "Volume scales eight times heavier than muscle strength, pinning giants to barely ankle height!"),
            ("payoff", "Watch the Tiny racer blast clean over ten stairs in a single effortless square-cube leap!", "Watch the Tiny racer blast clean over ten stairs in a single effortless square cube leap!"),
            ("loop", "Double-tap the tiny jumper at peak height, comment Giant or Tiny, and subscribe today!", "Double tap the tiny jumper at peak height, comment Giant or Tiny, and subscribe today!"),
        ],
    },
    {
        "slug": "v4-13-coil-gravity-trap",
        "title": "15-Grav Coil Jumps PAST Skybox! #shorts",
        "thumb": "NEVER LANDS BACK!",
        "voice": "am_onyx",
        "bpm": 136,
        "beats": [
            ("hook", "Your 15-gravity coil jump loses this 400-stud map before 2 seconds—why never land back?", "Your fifteen gravity coil jump loses this four hundred stud map before two seconds. Why never land back?"),
            ("setup", "Equip a glowing cyan Gravity Coil and drop world pull down from two hundred to fifteen.", "Equip a glowing cyan Gravity Coil and drop world pull down from two hundred to fifteen."),
            ("twist", "Take one casual spacebar hop! Low gravity stops pulling you sideways before drifting past clouds.", "Take one casual spacebar hop! Low gravity stops pulling you sideways before drifting past clouds."),
            ("payoff", "Your block avatar sails four hundred studs horizontally—missing every tiny safe tile far below!", "Your block avatar sails four hundred studs horizontally, missing every tiny safe tile far below!"),
            ("loop", "Double-tap the falling target dot to rescue him, comment Moon or Earth, and subscribe!", "Double tap the falling target dot to rescue him, comment Moon or Earth, and subscribe!"),
        ],
    },
    {
        "slug": "v4-14-lava-rise-escape",
        "title": "Spiral Stairs BEAT Straight in 5m/s Lava! #shorts",
        "thumb": "FASTEST ESCAPE!",
        "voice": "am_michael",
        "bpm": 138,
        "beats": [
            ("hook", "You burn in 5-m/s rising lava before 2 seconds building straight—why does spiral escape?", "You burn in five meter per second rising lava before two seconds building straight. Why does spiral escape?"),
            ("setup", "Race two builders up a narrow glass shaft while neon magma floods upward nonstop.", "Race two builders up a narrow glass shaft while neon magma floods upward nonstop."),
            ("twist", "Straight stairs crash into the wall at half height—trapping the red builder cleanly!", "Straight stairs crash into the wall at half height, trapping the red builder cleanly!"),
            ("payoff", "Spiral bricks hug one center pillar tightly, climbing three times higher per brick straight to freedom!", "Spiral bricks hug one center pillar tightly, climbing three times higher per brick straight to freedom!"),
            ("loop", "Double-tap the golden escape hatch, comment Straight or Spiral, and subscribe right now!", "Double tap the golden escape hatch, comment Straight or Spiral, and subscribe right now!"),
        ],
    },
    {
        "slug": "v4-15-spinner-survival",
        "title": "60 RPM Spinner Trap: Outer Rim FAILS! #shorts",
        "thumb": "STAND AT CENTER!",
        "voice": "am_onyx",
        "bpm": 138,
        "beats": [
            ("hook", "Your eyes lose on this 60-RPM spinner before 2 seconds—why do outer players always lose?", "Your eyes lose on this sixty RPM spinner before two seconds. Why do outer players always lose?"),
            ("setup", "Stand six blocky players across a hexagon survival disc as a red laser beam locks to spin.", "Stand six blocky players across a hexagon survival disc as a red laser beam locks to spin."),
            ("twist", "At the rim, tangential speed whips six times faster—blasting edge rookies off the map!", "At the rim, tangential speed whips six times faster, blasting edge rookies off the map!"),
            ("payoff", "Step half a meter near the center axle—barely hopping a slow beam while dodging wipeout!", "Step half a meter near the center axle, barely hopping a slow beam while dodging wipeout!"),
            ("loop", "Double-tap the safe center target circle, comment Center or Rim, and subscribe for Stage 2!", "Double tap the safe center target circle, comment Center or Rim, and subscribe for stage two!"),
        ],
    },
]

failed = False
print("=== V4 ROBLOX HOOKSCORE & TITLE LINT ===")
for ep in EPISODES:
    hook_txt = ep["beats"][0][1]
    parts, verdict, formula, _ = hookscore.score(hook_txt)
    band = hookscore.band(verdict)
    t_res = title_lint.check(ep["title"], ep["thumb"])
    print(f"{ep['slug']:42} hook={verdict:3d} ({band:6}) [{formula}] | title={t_res['score']:3d}/100 ({t_res['chars']}c)")
    if verdict < 72:
        print("  -> WEAK HOOK:", parts, t_res["issues"])
        failed = True
    if t_res["score"] < 84:
        print("  -> TITLE ISSUES:", t_res["issues"])
        failed = True

if failed:
    raise SystemExit("Fix weak hooks or titles before creating beats.json")

for ep in EPISODES:
    ep_dir = V4_DIR / ep["slug"]
    ep_dir.mkdir(parents=True, exist_ok=True)
    beats_cfg = {
        "slug": ep["slug"],
        "engine": "v4",
        "title": ep["title"],
        "thumb": ep["thumb"],
        "voice": ep["voice"],
        "speed": 1.15,
        "bpm": ep["bpm"],
        "cta": {
            "like": "Double-tap target",
            "comment": "Drop your pick below",
            "subscribe": "Subscribe for Stage 2",
        },
        "beats": [
            {
                "id": bid,
                "text": txt,
                "spoken": spk,
                "gap_ms": 110 if bid == "loop" else (80 if bid == "hook" else 85),
            }
            for bid, txt, spk in ep["beats"]
        ],
    }
    (ep_dir / "beats.json").write_text(json.dumps(beats_cfg, indent=2), encoding="utf-8")

print(f"\nCREATED {len(EPISODES)} V4 Roblox-style episodes in {V4_DIR}")