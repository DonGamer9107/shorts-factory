/* v3-24-rolling-sphere-vs-cylinder — Neon-Edged Steel Ramp: Liquid Cyan vs Solid Silver vs Hollow Gold Ring */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 27.92;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_CUT_SETUP = 3.85; // Sync Shot 2 cut with roller reset at starting gate!
  const T_TWIST = B.twist ? B.twist.start : 11.701;
  const T_PAYOFF = B.payoff ? B.payoff.start : 15.497;
  const T_LOOP = B.loop ? B.loop.start : 20.975;

  const T_GATE_DROP = 7.35;
  const T_HALFWAY_FREEZE = T_TWIST + 0.35; // ~12.05s
  const T_UNFREEZE = T_PAYOFF;             // ~15.50s
  const T_FINISH_CYAN = 18.75;             // synced with cinema_boom + impact_lock!

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a14);
  scene.fog = new THREE.FogExp2(0x060a14, 0.017);

  const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 120);
  // Controlled bloom threshold >= 0.89 so zero white washout on metallic ramp
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.16,
    bloomRadius: 0.32,
    bloomThreshold: 0.90,
    envIntensity: 0.72,
    exposure: 0.98,
  });

  // ---------------- STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff4e2, 1.55);
  key.position.set(4, 14, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.25);
  cyanRim.position.set(-7, 8, -6);
  scene.add(cyanRim);

  const amberRim = new THREE.DirectionalLight(0xf59e0b, 1.05);
  amberRim.position.set(6, 5, 8);
  scene.add(amberRim);

  const raceSpot = new THREE.PointLight(0x22d3ee, 1.15, 12, 1.8);
  scene.add(raceSpot);

  // ---------------- DARK STUDIO FLOOR ----------------
  function makeStudioGridTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#090e1a';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(18, 18);
    return t;
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, map: makeStudioGridTex(), roughness: 0.42, metalness: 0.45 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.05;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------- STEEP NEON-EDGED STEEL RAMP & LEVEL FINISH APRON ----------------
  const RAMP_ANGLE = (21 * Math.PI) / 180;
  const RAMP_LEN = 14.5;
  const RAMP_W = 3.10;
  const S_START = 0.85;
  const S_HALF = 7.25;
  const S_FINISH = 13.55;
  const ROLLER_R = 0.34;
  const ROLLER_W = 0.44;

  const BOT_X = 6.5;
  const rampGroup = new THREE.Group();
  rampGroup.position.set(BOT_X, 0.0, 0);
  rampGroup.rotation.z = -RAMP_ANGLE;
  scene.add(rampGroup);

  function makeRampDeckTex() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#121928';
    g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    g.lineWidth = 2;
    for (let y = 0; y < 512; y += 8) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke();
    }
    g.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    g.lineWidth = 4;
    for (let x = 64; x < 1024; x += 96) {
      for (const cy of [85, 256, 427]) {
        g.beginPath();
        g.moveTo(x - 16, cy - 26);
        g.lineTo(x + 8, cy);
        g.lineTo(x - 16, cy + 26);
        g.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const matDeck = new THREE.MeshStandardMaterial({ color: 0x1e293b, map: makeRampDeckTex(), roughness: 0.56, metalness: 0.38 });
  const matDarkSteel = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.44, metalness: 0.72 });
  const matNeonCyan = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.52, roughness: 0.30 });
  const matNeonAmber = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.50, roughness: 0.30 });

  const rampDeck = new THREE.Mesh(new THREE.BoxGeometry(RAMP_LEN, 0.22, RAMP_W), matDeck);
  rampDeck.position.set(-RAMP_LEN * 0.5, -0.11, 0);
  rampDeck.receiveShadow = true;
  rampDeck.castShadow = true;
  rampGroup.add(rampDeck);

  for (const sz of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(RAMP_LEN, 0.08, 0.065), matNeonCyan);
    rail.position.set(-RAMP_LEN * 0.5, 0.04, sz * (RAMP_W * 0.5 - 0.035));
    rampGroup.add(rail);
  }
  for (const lz of [-0.46, 0.46]) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(RAMP_LEN, 0.012, 0.032), matNeonCyan);
    div.position.set(-RAMP_LEN * 0.5, 0.006, lz);
    rampGroup.add(div);
  }

  for (const sFrac of [0.15, 0.42, 0.70, 0.95]) {
    const distFromBot = sFrac * RAMP_LEN;
    const wx = BOT_X - distFromBot * Math.cos(RAMP_ANGLE);
    const wy = distFromBot * Math.sin(RAMP_ANGLE) - 0.22;
    if (wy > 0.15) {
      for (const sz of [-1.18, 1.18]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, wy, 0.16), matDarkSteel);
        leg.position.set(wx, wy * 0.5, sz);
        leg.castShadow = true;
        scene.add(leg);
      }
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.45), matDarkSteel);
      cross.position.set(wx, wy * 0.65, 0);
      scene.add(cross);
    }
  }

  const apron = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, RAMP_W + 0.2), matDeck);
  apron.position.set(BOT_X + 2.15, -0.06, 0);
  apron.receiveShadow = true;
  scene.add(apron);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, RAMP_W + 0.2), matDarkSteel);
  bumper.position.set(BOT_X + 4.25, 0.36, 0);
  bumper.castShadow = true;
  scene.add(bumper);
  const bumperPad = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, RAMP_W), matNeonAmber);
  bumperPad.position.set(BOT_X + 4.11, 0.36, 0);
  scene.add(bumperPad);

  function sToLocalX(s) {
    return -RAMP_LEN + s;
  }
  function sToWorld(s, laneZ, heightOffset) {
    const lx = sToLocalX(s);
    const ly = ROLLER_R + (heightOffset || 0);
    const cosA = Math.cos(RAMP_ANGLE);
    const sinA = Math.sin(RAMP_ANGLE);
    if (s <= RAMP_LEN) {
      return new THREE.Vector3(
        BOT_X + lx * cosA + ly * sinA,
        -lx * sinA + ly * cosA,
        laneZ
      );
    }
    return new THREE.Vector3(BOT_X + (s - RAMP_LEN), ROLLER_R + (heightOffset || 0) + 0.02, laneZ);
  }

  // Starting Gate Bar
  const gatePivot = new THREE.Group();
  gatePivot.position.set(sToLocalX(S_START + ROLLER_R + 0.08), 0, 0);
  rampGroup.add(gatePivot);
  const gateLaserMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.90 });
  const gateBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, RAMP_W - 0.16), gateLaserMat);
  gateBar.position.y = 0.30;
  gatePivot.add(gateBar);

  // Halfway Arch (subtle overhead marker)
  const halfX = sToLocalX(S_HALF);
  for (const sz of [-1.50, 1.50]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.55, 0.09), matDarkSteel);
    post.position.set(halfX, 0.77, sz);
    rampGroup.add(post);
  }
  const halfBeam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 3.12), matNeonAmber);
  halfBeam.position.set(halfX, 1.55, 0);
  rampGroup.add(halfBeam);

  // Finish Line Arch & Laser Plane
  const finX = sToLocalX(S_FINISH);
  for (const sz of [-1.50, 1.50]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.75, 0.11), matDarkSteel);
    post.position.set(finX, 0.87, sz);
    rampGroup.add(post);
  }
  const finBeam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.14), matNeonCyan);
  finBeam.position.set(finX, 1.75, 0);
  rampGroup.add(finBeam);
  const finLaserMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  const finLaser = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, RAMP_W - 0.16), finLaserMat);
  finLaser.position.set(finX, 0.04, 0);
  rampGroup.add(finLaser);

  // ---------------- THE 3 EQUAL-MASS EQUAL-RADIUS ROLLERS ----------------
  const LANES = { silver: -0.92, cyan: 0.0, gold: 0.92 };

  // 1. SILVER: Solid Brushed Steel Billet Cylinder
  const silverShell = new THREE.Group();
  const matSilver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.86, roughness: 0.26 });
  const matSilverDark = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.80, roughness: 0.34 });
  const silverCore = new THREE.Mesh(new THREE.CylinderGeometry(ROLLER_R, ROLLER_R, ROLLER_W, 36), matSilver);
  silverCore.rotation.x = Math.PI / 2;
  silverCore.castShadow = true;
  silverShell.add(silverCore);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(ROLLER_R * 1.88, 0.035, ROLLER_W + 0.015), matSilverDark);
    spoke.rotation.z = (i * Math.PI) / 6;
    silverShell.add(spoke);
  }
  const silverAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, ROLLER_W + 0.04, 16), matSilverDark);
  silverAxle.rotation.x = Math.PI / 2;
  silverShell.add(silverAxle);
  scene.add(silverShell);

  // 2. CYAN: Glass Shell + Glowing Cyan Liquid Core
  const cyanOuterGroup = new THREE.Group();
  const cyanShellSpin = new THREE.Group();
  cyanOuterGroup.add(cyanShellSpin);

  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.68,
    thickness: 0.12,
    transparent: true,
    opacity: 0.38,
  });
  const cyanGlassCyl = new THREE.Mesh(new THREE.CylinderGeometry(ROLLER_R, ROLLER_R, ROLLER_W - 0.04, 36), matGlass);
  cyanGlassCyl.rotation.x = Math.PI / 2;
  cyanShellSpin.add(cyanGlassCyl);

  for (const sz of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(ROLLER_R - 0.018, 0.024, 12, 36), matSilver);
    rim.position.z = sz * (ROLLER_W * 0.5 - 0.02);
    cyanShellSpin.add(rim);
  }
  for (let i = 0; i < 4; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, ROLLER_W + 0.01), matSilver);
    const a = (i * Math.PI) / 2;
    tick.position.set(Math.cos(a) * (ROLLER_R - 0.01), Math.sin(a) * (ROLLER_R - 0.01), 0);
    cyanShellSpin.add(tick);
  }

  const cyanFluidGroup = new THREE.Group();
  cyanOuterGroup.add(cyanFluidGroup);
  const matCyanLiquid = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.15,
    transparent: true,
    opacity: 0.88,
  });
  const fluidCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(ROLLER_R * 0.86, ROLLER_R * 0.86, ROLLER_W - 0.07, 32, 1, false, 0, Math.PI * 1.48),
    matCyanLiquid
  );
  fluidCyl.rotation.x = Math.PI / 2;
  fluidCyl.rotation.y = Math.PI * 0.76;
  cyanFluidGroup.add(fluidCyl);
  const fluidCore = new THREE.Mesh(
    new THREE.BoxGeometry(ROLLER_R * 1.45, 0.055, ROLLER_W - 0.08),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  fluidCore.position.y = -0.02;
  cyanFluidGroup.add(fluidCore);
  scene.add(cyanOuterGroup);

  // 3. GOLD: Hollow Thick Bronze/Gold Ring
  const goldShell = new THREE.Group();
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, ROLLER_R, 0, Math.PI * 2, false);
  const holePath = new THREE.Path();
  holePath.absarc(0, 0, ROLLER_R * 0.74, 0, Math.PI * 2, true);
  ringShape.holes.push(holePath);
  const goldGeo = new THREE.ExtrudeGeometry(ringShape, { depth: ROLLER_W, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 2, curveSegments: 36 });
  goldGeo.translate(0, 0, -ROLLER_W * 0.5);
  const matGold = new THREE.MeshStandardMaterial({ color: 0xd99b26, metalness: 0.88, roughness: 0.24 });
  const goldRing = new THREE.Mesh(goldGeo, matGold);
  goldRing.castShadow = true;
  goldShell.add(goldRing);
  for (let i = 0; i < 8; i++) {
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.075, ROLLER_W + 0.03), matDarkSteel);
    const a = (i * Math.PI) / 4;
    notch.position.set(Math.cos(a) * (ROLLER_R * 0.87), Math.sin(a) * (ROLLER_R * 0.87), 0);
    notch.rotation.z = a + Math.PI / 2;
    goldShell.add(notch);
  }
  scene.add(goldShell);

  // ---------------- EXACT ROLLING KINEMATICS ----------------
  function effectiveRaceTime(t) {
    if (t < T_CUT_SETUP) {
      // Teaser mid-race snippet around halfway
      return 3.05 + (t / T_CUT_SETUP) * 1.40;
    }
    if (t < T_GATE_DROP) return 0.0; // Parked cleanly at gate as soon as Shot 2 cuts at 3.85s!
    if (t < T_HALFWAY_FREEZE) return t - T_GATE_DROP;
    const raceAtFreeze = T_HALFWAY_FREEZE - T_GATE_DROP;
    if (t < T_UNFREEZE) {
      return raceAtFreeze + (t - T_HALFWAY_FREEZE) * 0.14;
    }
    const raceAtUnfreeze = raceAtFreeze + (T_UNFREEZE - T_HALFWAY_FREEZE) * 0.14;
    return raceAtUnfreeze + (t - T_UNFREEZE);
  }

  const RACE_DUR_CYAN = effectiveRaceTime(T_FINISH_CYAN);
  const DIST_TO_FINISH = S_FINISH - S_START;
  const A_CYAN = (2 * DIST_TO_FINISH) / (RACE_DUR_CYAN * RACE_DUR_CYAN);
  const A_SILVER = A_CYAN * (0.667 / 0.89);
  const A_GOLD = A_CYAN * (0.52 / 0.89);

  function rollerDistance(a, tau, maxApron) {
    const sRaw = S_START + 0.5 * a * tau * tau;
    if (sRaw <= RAMP_LEN) return sRaw;
    const vExit = Math.sqrt(2 * a * (RAMP_LEN - S_START));
    const tOver = (sRaw - RAMP_LEN) / Math.max(0.01, vExit);
    const decel = (vExit * vExit) / (2 * maxApron);
    const tStop = vExit / decel;
    const tc = Math.min(tOver, tStop);
    return RAMP_LEN + vExit * tc - 0.5 * decel * tc * tc;
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const tau = effectiveRaceTime(t);

    // Staggered parking distances on finish apron so all 3 line up clearly in 1-2-3 order!
    const sCyan = rollerDistance(A_CYAN, tau, 2.95);
    const sSilver = rollerDistance(A_SILVER, tau, 1.95);
    const sGold = rollerDistance(A_GOLD, tau, 0.95);

    const pCyan = sToWorld(sCyan, LANES.cyan, 0);
    const pSilver = sToWorld(sSilver, LANES.silver, 0);
    const pGold = sToWorld(sGold, LANES.gold, 0);

    silverShell.position.copy(pSilver);
    silverShell.rotation.z = -(sSilver - S_START) / ROLLER_R;

    cyanOuterGroup.position.copy(pCyan);
    cyanShellSpin.rotation.z = -(sCyan - S_START) / ROLLER_R;
    cyanFluidGroup.rotation.z = 0.14 * Math.sin(t * 6.5) * (sCyan > S_START && sCyan < RAMP_LEN + 2.5 ? 1 : 0);

    goldShell.position.copy(pGold);
    goldShell.rotation.z = -(sGold - S_START) / ROLLER_R;

    if (t < T_CUT_SETUP) {
      gatePivot.visible = false;
    } else {
      gatePivot.visible = true;
      const dropU = t >= T_GATE_DROP ? easeOutCubic((t - T_GATE_DROP) / 0.25) : 0;
      gatePivot.position.y = -dropU * 0.65;
      gateLaserMat.opacity = 0.90 * (1 - dropU);
    }

    const finFlash = Math.exp(-Math.pow((t - T_FINISH_CYAN) / 0.28, 2));
    finLaserMat.opacity = 0.22 + 0.45 * finFlash;
    raceSpot.position.set(pCyan.x + 0.8, pCyan.y + 3.2, 0.4);

    // ---------------- 6-SHOT MULTI-CUT CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT_SETUP) {
      // Shot 1: Hook Mid-Climax — wider front-3/4 chase framing ALL 3 rollers cleanly!
      const u = t / T_CUT_SETUP;
      camPos.set(pCyan.x + 4.45 - u * 0.35, pCyan.y + 1.85, 3.35 - u * 0.2);
      camLook.set(pCyan.x - 1.05, pCyan.y + 0.20, 0.0);
    } else if (t < 7.45) {
      // Shot 2: Setup @ Starting Gate — all 3 equal-radius rollers cleanly visible behind red gate
      const u = easeInOutCubic((t - T_CUT_SETUP) / (7.45 - T_CUT_SETUP));
      const pGate = sToWorld(S_START, 0, 0);
      camPos.set(pGate.x + 3.85 + u * 0.45, pGate.y + 2.45 - u * 0.15, 3.15 - u * 0.25);
      camLook.set(pGate.x + 0.35, pGate.y + 0.15, 0.0);
    } else if (t < T_TWIST) {
      // Shot 3: Dynamic side-3/4 chase tracking rollers racing down steep neon ramp
      const u = clamp((t - 7.45) / (T_TWIST - 7.45), 0, 1);
      camPos.set(pCyan.x + 2.65, pCyan.y + 2.05, 4.35 - u * 0.3);
      camLook.set(pCyan.x - 0.85, pCyan.y - 0.05, 0.0);
    } else if (t < T_PAYOFF) {
      // Shot 4: B.twist Halfway Slow-Mo telephoto front-3/4 framing ALL 3 rollers cleanly!
      const u = easeInOutCubic((t - T_TWIST) / (T_PAYOFF - T_TWIST));
      camPos.set(pCyan.x + 4.35 - u * 0.25, pCyan.y + 1.95 + u * 0.15, 3.25 - u * 0.2);
      camLook.set(pCyan.x - 0.95, pCyan.y + 0.15, 0.0);
    } else if (t < T_LOOP) {
      // Shot 5: B.payoff Dynamic Finish Chase tracking Cyan bursting past Silver & Gold through Finish Gate!
      const u = easeOutCubic((t - T_PAYOFF) / (T_LOOP - T_PAYOFF));
      camPos.set(pCyan.x + 4.05 - u * 0.25, pCyan.y + 1.95 + u * 0.25, 3.85 - u * 0.2);
      camLook.set(pCyan.x - 0.85, pCyan.y + 0.15, 0.0);
    } else {
      // Shot 6: B.loop Catch Apron Hero Orbit showing ALL 3 rollers parked 1-2-3 cleanly centered!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = 0.72 + u * 0.28;
      const cx = BOT_X + 1.85;
      camPos.set(cx + Math.cos(ang) * 6.3, 2.75 + u * 0.25, Math.sin(ang) * 6.3);
      camLook.set(cx - 0.15, 0.35, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.24);

    // 1. Hook Banner
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '3 SAME-WEIGHT ROLLERS',
      line2: 'WHICH SHAPE WINS?',
      accent: '#22D3EE',
      y: 195,
      fadeOutStart: 2.35,
      fadeOutEnd: 2.80,
    });

    // 2. Corner Readout
    if (t >= 2.85) {
      let title = 'RACE TELEMETRY';
      let val = 'GATE LOCKED';
      let accent = '#38BDF8';
      if (t < T_CUT_SETUP) {
        title = 'ROTATION CHECK';
        val = 'CYAN SURGES!';
        accent = '#22D3EE';
      } else if (t < T_GATE_DROP) {
        title = 'EQUAL MASS & RADIUS';
        val = '3 SHAPES READY';
        accent = '#F2D450';
      } else if (t < T_TWIST) {
        title = 'RAMP ACCELERATION';
        val = 'FLUID GLIDES 1ST';
        accent = '#22D3EE';
      } else if (t < T_PAYOFF) {
        title = 'HALFWAY FREEZE';
        val = 'I_RIM = mR² SLOW!';
        accent = '#F43F5E';
      } else if (t < T_FINISH_CYAN) {
        title = 'FINISH APPROACH';
        val = 'CYAN +1.8m LEAD';
        accent = '#22D3EE';
      } else {
        title = 'FINAL ORDER';
        val = '1 CYAN  2 SILV  3 GOLD';
        accent = '#F2D450';
      }
      V3Hud.drawCornerReadout(stage, 'race-hud', title, val, accent, 72, 205, clamp((t - 2.85) / 0.3, 0, 1));
    }

    // 3. Clean Pins during Setup
    if (t >= 4.05 && t < T_GATE_DROP - 0.1) {
      const aPin = clamp((t - 4.05) / 0.3, 0, 1) * clamp((T_GATE_DROP - 0.1 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, pSilver, { id: 'pin-silver', label: 'SOLID SILVER', accent: '#E2E8F0', ox: 90, oy: -140, minY: 360, alpha: aPin });
      V3Hud.drawCleanPin(stage, camera, pCyan, { id: 'pin-cyan', label: 'LIQUID CYAN', accent: '#22D3EE', ox: -10, oy: -230, minY: 360, alpha: aPin });
      V3Hud.drawCleanPin(stage, camera, pGold, { id: 'pin-gold', label: 'HOLLOW GOLD', accent: '#F59E0B', ox: -110, oy: -95, minY: 360, alpha: aPin });
    }

    // 4. Target Reticle during B.twist
    if (t >= T_TWIST + 0.15 && t <= T_PAYOFF - 0.1) {
      const pt = V3Hud.projectToScreen(pCyan, camera);
      const rx = pt ? clamp(pt.x, 220, 760) : 490;
      const ry = pt ? clamp(pt.y, 430, 1060) : 840;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.15,
        end: T_PAYOFF - 0.1,
        x: rx,
        y: ry,
        radius: 64,
        accent: '#22D3EE',
        label: 'TAP WINNER: CYAN?',
      });
    }

    // 5. Climax Impact Ring on Finish
    const ptFin = V3Hud.projectToScreen(pCyan, camera) || { x: 500, y: 880 };
    V3Hud.drawImpactRing(stage, t, T_FINISH_CYAN, {
      x: clamp(ptFin.x, 200, 820),
      y: clamp(ptFin.y, 380, 1120),
      r0: 36,
      rMax: 380,
      color: '#22D3EE',
    });

    // 6. Explicit End Ask Pill during B.loop
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.1,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT GOLD / CYAN',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
