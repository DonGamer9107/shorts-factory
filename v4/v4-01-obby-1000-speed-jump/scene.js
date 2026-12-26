/* v4-01-obby-1000-speed-jump — Sky-High Studded Cyan/Gold Obby over Molten Lava + Speed 1,000 Overshoot Pop vs Speed 48 Gold Checkpoint */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic, easeOutBack } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 26.47;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 5.381);
  const T_TWIST = beatStart('twist', 10.576);
  const T_PAYOFF = beatStart('payoff', 15.301);
  const T_LOOP = beatStart('loop', 20.003);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x38bdf8);
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0085);

  const camera = new THREE.PerspectiveCamera(48, 1080 / 1920, 0.1, 240);
  // Daylight sky: disable bloom + tuned exposure so bright yellow Noob & clouds NEVER blow out (YHIGH < 245)
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false,
    envIntensity: 0.42,
    exposure: 0.92,
  });

  // ---------------- DAYLIGHT ROBLOX SKY + STUDIO LIGHTING ----------------
  const skyDome = V4Roblox.makeSkyDome(0x1d4ed8, 0x38bdf8, 0x93c5fd);
  scene.add(skyDome);

  const clouds = V4Roblox.makeBlockyClouds(12, 16, 44);
  clouds.traverse((o) => {
    if (o.isMesh && o.material) {
      o.material.color.setHex(0xd6e2f0);
      o.material.roughness = 0.92;
    }
  });
  scene.add(clouds);

  const hemi = new THREE.HemisphereLight(0xcbe8ff, 0xea580c, 0.65);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(0xfff4e0, 1.32);
  sunKey.position.set(14, 24, 16);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(1024, 1024);
  sunKey.shadow.camera.left = -22; sunKey.shadow.camera.right = 22;
  sunKey.shadow.camera.top = 18; sunKey.shadow.camera.bottom = -18;
  sunKey.shadow.camera.near = 2; sunKey.shadow.camera.far = 70;
  sunKey.shadow.bias = -0.0008;
  scene.add(sunKey);

  const rimCyan = new THREE.DirectionalLight(0x38bdf8, 0.55);
  rimCyan.position.set(-16, 8, -14);
  scene.add(rimCyan);

  const lavaGlow = new THREE.PointLight(0xf97316, 3.2, 26, 1.4);
  lavaGlow.position.set(8, -3.5, 0);
  scene.add(lavaGlow);

  // ---------------- MOLTEN LAVA SEA BELOW (y = -5.8) ----------------
  function makeLavaTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#9a1b0c';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 65; i++) {
      const x = (i * 97) % 512;
      const y = (i * 157) % 512;
      const r = 24 + (i % 34);
      const grad = g.createRadialGradient(x, y, 4, x, y, r);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.55, '#ea580c');
      grad.addColorStop(1, 'rgba(154,27,12,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = '#fb923c';
    g.lineWidth = 4;
    for (let k = 0; k < 18; k++) {
      g.beginPath();
      g.moveTo(0, (k * 29) % 512);
      g.bezierCurveTo(170, ((k * 73) % 512), 340, ((k * 131) % 512), 512, ((k * 29 + 40) % 512));
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    return t;
  }

  const lavaTex = makeLavaTex();
  const lavaSea = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({
      map: lavaTex,
      emissiveMap: lavaTex,
      emissive: 0xea580c,
      emissiveIntensity: 0.72,
      roughness: 0.75,
      metalness: 0.05,
    })
  );
  lavaSea.rotation.x = -Math.PI / 2;
  lavaSea.position.y = -5.8;
  scene.add(lavaSea);

  // Rising cubic lava embers (40 instanced glowing cubes over the lava abyss)
  const EMBER_N = 40;
  const emberMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.24, 0.24, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xfb923c }),
    EMBER_N
  );
  scene.add(emberMesh);

  // ---------------- SKY-HIGH STUDDED CYAN & GOLD OBBY PLATFORMS ----------------
  const Y_DECK = 2.0;

  // Start / Runway Platform: x = -13.0 to -2.0 (len 11.0), z width = 4.6
  const texCyanRun = V4Roblox.makeStudTexture('#0891b2', 6, 3);
  const matCyanDeck = new THREE.MeshStandardMaterial({ map: texCyanRun, roughness: 0.42, metalness: 0.10 });
  const matDarkTrim = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.48, metalness: 0.35 });
  const matCyanGlow = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.42, roughness: 0.25 });

  const startDeck = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.9, 4.6), matCyanDeck);
  startDeck.position.set(-7.5, Y_DECK - 0.45, 0);
  startDeck.castShadow = true;
  startDeck.receiveShadow = true;
  scene.add(startDeck);

  // Side support truss beams & neon edge rails along start deck
  for (const sz of [-2.35, 2.35]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.18, 0.18), matCyanGlow);
    rail.position.set(-7.5, Y_DECK + 0.08, sz);
    scene.add(rail);
  }
  const startSupport = new THREE.Mesh(new THREE.BoxGeometry(3.2, 8.2, 3.2), matDarkTrim);
  startSupport.position.set(-10.8, Y_DECK - 4.5, 0);
  scene.add(startSupport);

  // Launch Lip Pad at x = -2.35 (bright neon edge strip)
  const launchPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.14, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.50, roughness: 0.25 })
  );
  launchPad.position.set(-2.45, Y_DECK + 0.07, 0);
  scene.add(launchPad);

  // Speed chevron arrows embedded on runway
  for (let i = 0; i < 4; i++) {
    const chev = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.06, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.35 })
    );
    chev.position.set(-10.0 + i * 2.1, Y_DECK + 0.04, 0);
    scene.add(chev);
  }

  // Finish / Checkpoint Platform: x = +6.6 to +12.4 (center x = +9.5), width z = 5.4
  const texFinish = V4Roblox.makeStudTexture('#0284c7', 4, 4);
  const finishDeck = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.95, 5.4),
    new THREE.MeshStandardMaterial({ map: texFinish, roughness: 0.40, metalness: 0.12 })
  );
  finishDeck.position.set(9.5, Y_DECK - 0.475, 0);
  finishDeck.castShadow = true;
  finishDeck.receiveShadow = true;
  scene.add(finishDeck);

  const finishSupport = new THREE.Mesh(new THREE.BoxGeometry(2.8, 8.2, 2.8), matDarkTrim);
  finishSupport.position.set(9.5, Y_DECK - 4.5, 0);
  scene.add(finishSupport);

  // Glowing Gold Checkpoint Pad at x = +9.2, y = Y_DECK + 0.12
  const CHECKPOINT_X = 9.2;
  const texGoldPad = V4Roblox.makeStudTexture('#d97706', 3, 3);
  const goldPad = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.22, 3.2),
    new THREE.MeshStandardMaterial({
      map: texGoldPad,
      color: 0xeab308,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.30,
      metalness: 0.38,
    })
  );
  goldPad.position.set(CHECKPOINT_X, Y_DECK + 0.11, 0);
  goldPad.receiveShadow = true;
  scene.add(goldPad);

  // Checkpoint Flag Pole + Waving Pennant
  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.10, 3.4, 14),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.28 })
  );
  flagPole.position.set(CHECKPOINT_X + 1.8, Y_DECK + 1.7, -1.6);
  scene.add(flagPole);

  const flagBanner = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.68, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xb45309, emissiveIntensity: 0.32, roughness: 0.35 })
  );
  flagBanner.position.set(CHECKPOINT_X + 2.38, Y_DECK + 3.0, -1.6);
  scene.add(flagBanner);

  // Vertical translucent gold checkpoint ring beacon
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.24, side: THREE.DoubleSide });
  const beaconRing = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 1.45, 24, 1, true), beaconMat);
  beaconRing.position.set(CHECKPOINT_X, Y_DECK + 0.90, 0);
  scene.add(beaconRing);

  // ---------------- TRAJECTORY ARC MARKERS (SPEED 1,000 OVERSHOOT vs SPEED 48 SAFE ARC) ----------------
  const ARC_PTS = 18;
  const redArcMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 }),
    ARC_PTS
  );
  scene.add(redArcMesh);

  const greenArcMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.88 }),
    ARC_PTS
  );
  scene.add(greenArcMesh);

  // Speed Wind Streaks behind Noob during Speed 1,000 rocket flight
  const STREAK_N = 14;
  const streakMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.4, 0.08, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 }),
    STREAK_N
  );
  scene.add(streakMesh);

  // ---------------- HERO ROBLOX NOOB AVATAR ----------------
  const noob = V4Roblox.createBlockAvatar({
    headColor: '#f5cd30',
    torsoColor: '#0d69ac',
    legColor: '#70953c',
    accentColor: '#f5cd30',
    badge: 'NOOB',
    mood: 'determined',
    scale: 1.0,
  });
  // Face forward along +X by rotating root Y = +PI/2
  noob.root.rotation.y = Math.PI * 0.5;
  scene.add(noob.root);

  // Helper trajectories from launch edge x0 = -2.2, y0 = Y_DECK + 0.1
  function evalOvershootPos(u) {
    // u in [0..1]: launches at x=-2.2, shoots flat & high right OVER checkpoint (x=9.2) straight to lava (x=18.2, y=-5.6)
    const x = -2.2 + u * 20.4;
    const arc = 4.6 * u - 12.3 * u * u; // peaks ~+2.5m above deck around u=0.19, passes x=9.2 at u=0.56 (y=Y_DECK - 1.2? wait!)
    // Make sure at x=9.2 (u = 11.4/20.4 = 0.558), arc is WELL ABOVE checkpoint (+1.8m higher!), then plunges into lava by u=1.0!
    const y = (Y_DECK + 0.15) + 9.2 * u - 16.8 * u * u; // at u=0.56 -> 9.2*0.56 - 16.8*0.313 = 5.15 - 5.26 ~ -0.11? Adjust!
    // Let's make parabola: yOffset(u) = 12.8*u - 20.6*u*u -> at u=0.56: 7.17 - 6.46 = +0.71 + 2.15 = +2.86 above deck! At u=1.0: -7.8 -> y=-5.65 (lava!)
    const yReal = (Y_DECK + 0.15) + 12.8 * u - 20.6 * u * u;
    return { x, y: yReal };
  }

  function evalSafePos(u) {
    // u in [0..1]: launches at x=-2.2, lands dead-center on gold checkpoint x=9.2 at y = Y_DECK + 0.22
    const x = -2.2 + u * (CHECKPOINT_X - (-2.2));
    const y = (Y_DECK + 0.14) + 13.6 * u * (1 - u); // symmetric clean jump peaking +3.4m above deck!
    return { x, y };
  }

  const dummy = new THREE.Object3D();

  // Populate static arc guide geometries once (toggled/pulsed per beat)
  for (let i = 0; i < ARC_PTS; i++) {
    const u = i / (ARC_PTS - 1);
      const p = evalOvershootPos(u);
      dummy.position.set(p.x, p.y, 0);
      dummy.scale.setScalar(1.0);
      dummy.updateMatrix();
      redArcMesh.setMatrixAt(i, dummy.matrix);
    }
    redArcMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < ARC_PTS; i++) {
      const u = i / (ARC_PTS - 1);
      const pG = evalSafePos(u);
      dummy.position.set(pG.x, pG.y, 0);
      dummy.scale.setScalar(1.0);
      dummy.updateMatrix();
      greenArcMesh.setMatrixAt(i, dummy.matrix);
    }
    greenArcMesh.instanceMatrix.needsUpdate = true;

  // ---------------- TIMELINE EVENTS ----------------
  const T_CUT1 = 3.45;              // Hook mid-air cut -> Spawn Pad Sprint
  const T_CUT2 = 7.75;              // Runway sprint -> Wide gap launch
  const T_LAUNCH_FAST = 8.45;       // Leaves cyan edge at Speed 1,000!
  const T_LAVA_POP = 12.35;         // Plunges into red molten lava & POPS into R6 bricks!
  const T_CUT3 = 11.40;             // Cut to tight overshoot lava pit camera
  const T_CUT4 = T_PAYOFF;          // 15.301s: Drop slider to Speed 48!
  const T_LAUNCH_SAFE = 16.55;      // Jumps cleanly at Speed 48
  const T_LAND_GOLD = 18.65;        // Lands dead-center on gold checkpoint! (Climax Impact Ring!)
  const T_CUT5 = T_LOOP;            // 20.003s: Hero orbit loop

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Molten lava scroll + ember cubes + flag flutter + beacon pulse
    lavaTex.offset.x = (t * 0.045) % 1.0;
    lavaTex.offset.y = (t * 0.030) % 1.0;
    flagBanner.rotation.y = Math.sin(t * 7.5) * 0.16;
    beaconRing.rotation.y = t * 1.4;
    beaconMat.opacity = t >= T_LAND_GOLD ? 0.32 : 0.20;

    for (let i = 0; i < EMBER_N; i++) {
      const phase = ((t * 0.35 + i * 0.173) % 1.0);
      const ex = -8.0 + ((i * 3.7) % 30.0);
      const ez = -7.0 + ((i * 2.9) % 14.0);
      const ey = -5.6 + phase * 6.5;
      dummy.position.set(ex, ey, ez);
      dummy.rotation.set(t * 2 + i, t * 1.6, 0);
      dummy.scale.setScalar((1 - phase) * 1.15);
      dummy.updateMatrix();
      emberMesh.setMatrixAt(i, dummy.matrix);
    }
    emberMesh.instanceMatrix.needsUpdate = true;

    // 2. Trajectory Guides & Speed Streaks visibility
    redArcMesh.visible = t < 3.45 || (t >= 9.6 && t < T_PAYOFF) || t >= T_LOOP;
    greenArcMesh.visible = t >= T_PAYOFF;

    // 3. Noob Avatar Motion & State Machine
    noob.leftArm.rotation.z = 0;
    noob.rightArm.rotation.z = 0;
    noob.root.rotation.set(0, Math.PI * 0.5, 0);
    let speedVal = 1000;
    let showStreaks = false;

    if (t < T_CUT1) {
      // HOOK (Frame 0 MID-ACTION!): Soaring mid-air across the lava gap at Speed 1,000!
      const uHook = 0.26 + (t / T_CUT1) * 0.28; // u: 0.26 -> 0.54 (soaring right over lava toward gold pad!)
      const p = evalOvershootPos(uHook);
      noob.setPopTime(0);
      noob.setMood('shocked');
      noob.animateFlail(t);
      noob.root.position.set(p.x, p.y, 0);
      noob.root.rotation.z = -0.22; // tilted forward in rocket trajectory
      showStreaks = true;
      speedVal = 1000;
    } else if (t < T_LAUNCH_FAST) {
      // SETUP: Spawn at Speed 1,000 on left deck -> explosive hyper-run to edge!
      noob.setPopTime(0);
      noob.setMood('determined');
      speedVal = 1000;
      const prepEnd = T_SETUP + 0.65; // pause briefly on spawn pad then rocket!
      if (t < prepEnd) {
        const idleBob = Math.sin((t - T_CUT1) * 5) * 0.04;
        noob.root.position.set(-11.4, Y_DECK + Math.max(0, idleBob), 0);
        noob.animateRun((t - T_CUT1) * 4, 0.25);
      } else {
        const uRun = clamp((t - prepEnd) / (T_LAUNCH_FAST - prepEnd), 0, 1);
        const rx = -11.4 + easeInOutCubic(uRun) * 9.2; // to x = -2.2
        noob.root.position.set(rx, Y_DECK, 0);
        noob.animateRun(t * 26.0, 0.92);
        noob.root.rotation.z = -0.18;
        showStreaks = true;
      }
    } else if (t < T_LAVA_POP) {
      // TWIST FLIGHT: Overshoots gold checkpoint high into red lava!
      const uAir = clamp((t - T_LAUNCH_FAST) / (T_LAVA_POP - T_LAUNCH_FAST), 0, 1);
      const p = evalOvershootPos(uAir);
      noob.setPopTime(0);
      noob.setMood(uAir > 0.45 ? 'shocked' : 'determined');
      noob.animateFlail(t);
      noob.root.position.set(p.x, p.y, 0);
      noob.root.rotation.z = -0.24 - uAir * 0.45;
      showStreaks = uAir < 0.75;
      speedVal = 1000;
    } else if (t < T_CUT4) {
      // LAVA POP! Explodes into 12 spinning R6 bricks right ON TOP of molten lava surface (y = -4.2 -> shards settle at -5.7!)
      const pEnd = evalOvershootPos(1.0);
      noob.root.position.set(pEnd.x, -4.15, 0);
      noob.setMood('oof');
      noob.setPopTime(t - T_LAVA_POP);
      speedVal = 1000;
    } else if (t < T_LAUNCH_SAFE) {
      // PAYOFF: Slider drops 1,000 -> 48! Noob sprints calmly from x=-9.5 to launch edge x=-2.2
      const dropU = easeOutCubic((t - T_CUT4) / 0.75);
      speedVal = Math.round(1000 - dropU * 952);
      noob.setPopTime(0);
      noob.setMood('determined');
      const uRun = clamp((t - T_CUT4) / (T_LAUNCH_SAFE - T_CUT4), 0, 1);
      noob.root.position.set(-9.5 + uRun * 7.3, Y_DECK, 0);
      noob.animateRun(t * 11.5, 0.72);
    } else if (t < T_LAND_GOLD) {
      // Clean parabolic Speed 48 arc right onto the Gold Checkpoint Pad!
      speedVal = 48;
      const uArc = clamp((t - T_LAUNCH_SAFE) / (T_LAND_GOLD - T_LAUNCH_SAFE), 0, 1);
      const p = evalSafePos(uArc);
      noob.setPopTime(0);
      noob.setMood('smile');
      noob.root.position.set(p.x, p.y, 0);
      // Clean mid-air jump tuck pose
      noob.leftArm.rotation.x = -0.95;
      noob.rightArm.rotation.x = -0.95;
      noob.leftLeg.rotation.x = 0.45;
      noob.rightLeg.rotation.x = -0.45;
    } else {
      // Landed dead-center on Gold Checkpoint! Happy victory bounce
      speedVal = 48;
      noob.setPopTime(0);
      noob.setMood('smile');
      const hop = Math.abs(Math.sin((t - T_LAND_GOLD) * 5.2)) * 0.28;
      noob.root.position.set(CHECKPOINT_X, Y_DECK + 0.22 + hop, 0);
      noob.leftArm.rotation.x = -2.4 + Math.sin(t * 8) * 0.25;
      noob.rightArm.rotation.x = -2.4 - Math.sin(t * 8) * 0.25;
      noob.leftLeg.rotation.x = 0;
      noob.rightLeg.rotation.x = 0;
    }

    // Update speed wind streaks around Noob
    streakMesh.visible = showStreaks;
    if (showStreaks) {
      for (let i = 0; i < STREAK_N; i++) {
        const back = 1.2 + ((i * 0.55 + (t * 16) % 2.4));
        const oy = ((i % 5) - 2) * 0.55;
        const oz = (((i * 3) % 5) - 2) * 0.45;
        dummy.position.set(noob.root.position.x - back, noob.root.position.y + 1.3 + oy, oz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.8 + (i % 3) * 0.5, 1, 1);
        dummy.updateMatrix();
        streakMesh.setMatrixAt(i, dummy.matrix);
      }
      streakMesh.instanceMatrix.needsUpdate = true;
    }

    // 4. 6-Shot Multi-Cut Camera Choreography
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT1) {
      // Shot 1 (Frame 0 Mid-Air Action!): Tracks soaring Noob centered cleanly below Hook Banner, showing gap + gold pad!
      const u = t / T_CUT1;
      const nx = noob.root.position.x;
      const ny = noob.root.position.y;
      camPos.set(nx - 1.6 + u * 0.4, ny + 3.6, 14.2 - u * 0.4);
      camLook.set(nx + 1.8, ny + 0.4, 0);
    } else if (t < T_CUT2) {
      // Shot 2 (Cut): Launch Pad Rear-3/4 Chase Camera framing full Noob & runway cleanly centered!
      const u = clamp((t - T_CUT1) / (T_CUT2 - T_CUT1), 0, 1);
      const nx = noob.root.position.x;
      camPos.set(nx - 3.6, Y_DECK + 3.8, 10.8 - u * 0.6);
      camLook.set(nx + 3.6, Y_DECK + 1.2, 0);
    } else if (t < T_CUT3) {
      // Shot 3 (Cut): Wide Gap Tracking Camera following Noob rocketing right OVER the gold checkpoint!
      const u = clamp((t - T_CUT2) / (T_CUT3 - T_CUT2), 0, 1);
      const nx = noob.root.position.x;
      const trackX = clamp(nx * 0.68 + 3.2, 4.5, 13.5);
      camPos.set(trackX - 0.8, 6.4, 17.5);
      camLook.set(trackX + 1.0, 1.8, 0);
    } else if (t < T_CUT4) {
      // Shot 4 (Cut): Tight Lava Overshoot Pit Shot capturing all 12 spinning R6 "Oof" bricks on molten lava!
      const u = clamp((t - T_CUT3) / (T_CUT4 - T_CUT3), 0, 1);
      camPos.set(14.0 + u * 0.6, -0.4 + u * 0.3, 8.6 - u * 0.5);
      camLook.set(17.8, -3.4, 0);
    } else if (t < T_CUT5) {
      // Shot 5 (Cut): Speed 48 Graceful Parabolic Arc -> Dead-Center Gold Checkpoint Landing!
      const u = clamp((t - T_CUT4) / (T_CUT5 - T_CUT4), 0, 1);
      const nx = noob.root.position.x;
      camPos.set(nx + 0.6, Y_DECK + 4.4 - u * 0.6, 13.8 - u * 1.8);
      camLook.set(clamp(nx + 1.6, -9.2, CHECKPOINT_X), Y_DECK + 1.3, 0);
    } else {
      // Shot 6 (Cut): Hero Victory Orbit around Gold Checkpoint + Both Arcs Visible
      const u = clamp((t - T_CUT5) / Math.max(0.5, TOTAL_DUR - T_CUT5), 0, 1);
      const ang = -0.35 + u * 0.72;
      camPos.set(CHECKPOINT_X - 2.0 + Math.sin(ang) * 11.8, Y_DECK + 4.4, Math.cos(ang) * 11.8);
      camLook.set(CHECKPOINT_X - 1.5, Y_DECK + 1.2, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.16);

    // 1. Muted Hook Banner (0..2.70s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '1,000 SPEED JUMP',
      line2: 'WHY MAX SPEED FAILS?',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.20,
      fadeOutEnd: 2.70,
    });

    // 2. Speed Slider Corner Readout (after hook banner clears)
    if (t >= 2.78) {
      const isSafe = speedVal <= 60;
      const modeLbl = t >= T_LAVA_POP && t < T_CUT4 ? 'OVERSHOOT = OOF!' : `SPEED ${speedVal.toLocaleString()}`;
      V3Hud.drawCornerReadout(
        stage,
        'speed-hud',
        'OBBY WALKSPEED SLIDER',
        modeLbl,
        isSafe ? '#10B981' : '#F43F5E',
        68,
        198,
        clamp((t - 2.78) / 0.28, 0, 1)
      );
    }

    // 3. Clean World Pin during Setup / Payoff (never during TargetReticle or Loop)
    if (t >= 8.60 && t < 11.20) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(CHECKPOINT_X, Y_DECK + 1.1, 0), {
        id: 'pin-overshoot',
        label: 'OVERSHOOTS GOLD PAD',
        accent: '#F43F5E',
        ox: -40,
        oy: 120,
        minY: 400,
      });
    } else if (t >= 16.70 && t < T_LAND_GOLD) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(CHECKPOINT_X, Y_DECK + 0.8, 0), {
        id: 'pin-safe',
        label: 'SPEED 48 LANDS CENTER',
        accent: '#10B981',
        ox: 30,
        oy: 110,
        minY: 400,
      });
    }

    // 4. Target Reticle during B.twist (11.50 .. 15.00s) locking onto the Lava Pop / Checkpoint contrast
    if (t >= 11.55 && t <= 15.00) {
      const focusPt = new THREE.Vector3(noob.root.position.x, noob.root.position.y + 1.2, 0);
      const pt = V3Hud.projectToScreen(focusPt, camera);
      const rx = pt ? clamp(pt.x, 240, 820) : 540;
      const ry = pt ? clamp(pt.y, 510, 1050) : 820;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: 11.55,
        end: 15.00,
        x: rx,
        y: ry,
        radius: 64,
        accent: '#F43F5E',
        label: 'LAVA OVERSHOOT POP!',
      });
    }

    // 5. Climax Impact Ring on Gold Checkpoint Landing (t = 18.65s)
    const ptGold = V3Hud.projectToScreen(new THREE.Vector3(CHECKPOINT_X, Y_DECK + 0.4, 0), camera);
    V3Hud.drawImpactRing(stage, t, T_LAND_GOLD, {
      x: ptGold ? clamp(ptGold.x, 220, 840) : 540,
      y: ptGold ? clamp(ptGold.y, 440, 1060) : 860,
      r0: 36,
      rMax: 390,
      color: '#F2D450',
    });

    // 6. Captions + End Ask Pill
    V3Hud.drawKineticCaptions(stage, t, phrases);
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.05,
      end: TOTAL_DUR + 1,
      cx: 490,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT 48 vs 1000',
      subText: 'SUBSCRIBE',
    });
  };
};
