/* v3-25-walk-vs-run-in-rain — Side-by-Side Open Glass Wind Tunnels: Walk vs 20 km/h Sprint + Front/Top Exposure Gauges */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.42;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_CUT_SETUP = 3.40; // Sync Shot 2 cut with reset to start line!
  const T_TWIST = B.twist ? B.twist.start : 9.476;
  const T_PAYOFF = B.payoff ? B.payoff.start : 14.197;
  const T_LOOP = B.loop ? B.loop.start : 18.613;

  const T_START_RUN = 5.45;
  const T_FREEZE = T_TWIST + 0.15;      // ~9.63s
  const T_UNFREEZE = T_PAYOFF;          // ~14.20s
  const T_AWNING_HIT = 16.55;           // Sprinter reaches awning dry shield!

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d19);
  scene.fog = new THREE.FogExp2(0x070d19, 0.020);

  const camera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.14,
    bloomRadius: 0.30,
    bloomThreshold: 0.90,
    envIntensity: 0.72,
    exposure: 0.96,
  });

  // ---------------- STORMY ALLEY & TUNNEL LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.85);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xdbeafe, 1.50);
  key.position.set(5, 13, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
  scene.add(key);

  const cyanBack = new THREE.DirectionalLight(0x06b6d4, 1.25);
  cyanBack.position.set(-5, 6, -9);
  scene.add(cyanBack);

  const awningLight = new THREE.PointLight(0xfbbf24, 2.4, 9.5, 1.6);
  awningLight.position.set(0, 2.4, 5.2);
  scene.add(awningLight);

  // ---------------- WET ASPHALT ALLEY FLOOR ----------------
  function makeAsphaltTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0d1524';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(12, 16);
    return t;
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 60),
    new THREE.MeshStandardMaterial({ color: 0x0f1a2d, map: makeAsphaltTex(), roughness: 0.24, metalness: 0.45 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------- OPEN-VIEW SIDE-BY-SIDE GLASS WIND TUNNELS ----------------
  const TUNNEL_X_WALK = -1.05;
  const TUNNEL_X_RUN = 1.05;
  const TUNNEL_W = 1.65;
  const TUNNEL_H = 3.20;
  const TUNNEL_LEN = 10.2;
  const Z_START = -5.4;
  const Z_END = 3.2;

  const matSteel = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.86, roughness: 0.30 });
  const matWalkAccent = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.52, roughness: 0.25 });
  const matRunAccent = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.58, roughness: 0.25 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xcffafe,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.65,
    thickness: 0.04,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
  });

  // Outer twin-tunnel glass shell with ZERO opaque center vertical posts so figures are 100% unobstructed!
  function buildTwinTunnelShell() {
    const grp = new THREE.Group();
    grp.position.set(0, 0, -1.1);
    const outerHalf = 1.98;

    // Outer curbs & low glass divider strip down x=0
    for (const sx of [-outerHalf, 0, outerHalf]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, TUNNEL_LEN), matSteel);
      curb.position.set(sx, 0.035, 0);
      grp.add(curb);
    }

    // Center translucent divider glass (low-opacity, zero posts blocking view)
    const midGlass = new THREE.Mesh(new THREE.PlaneGeometry(TUNNEL_LEN, TUNNEL_H * 0.85), matGlass);
    midGlass.rotation.y = Math.PI / 2;
    midGlass.position.set(0, TUNNEL_H * 0.425, 0);
    grp.add(midGlass);

    // Outer glass walls + slim portal ribs only at z = -5.3, 0, +5.3
    for (const sx of [-outerHalf, outerHalf]) {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(TUNNEL_LEN, TUNNEL_H), matGlass);
      wall.rotation.y = Math.PI / 2;
      wall.position.set(sx, TUNNEL_H * 0.5, 0);
      grp.add(wall);
    }
    for (const z of [-TUNNEL_LEN * 0.5, 0, TUNNEL_LEN * 0.5]) {
      for (const sx of [-outerHalf, outerHalf]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, TUNNEL_H, 0.06), matSteel);
        post.position.set(sx, TUNNEL_H * 0.5, z);
        grp.add(post);
      }
      const arch = new THREE.Mesh(new THREE.BoxGeometry(outerHalf * 2 + 0.06, 0.07, 0.07), matSteel);
      arch.position.set(0, TUNNEL_H, z);
      grp.add(arch);
    }

    // Track lane glowing center guides + curbs
    const walkLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, TUNNEL_LEN), matWalkAccent);
    walkLine.position.set(TUNNEL_X_WALK, 0.008, 0);
    const runLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, TUNNEL_LEN), matRunAccent);
    runLine.position.set(TUNNEL_X_RUN, 0.008, 0);
    const walkRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, TUNNEL_LEN), matWalkAccent);
    walkRail.position.set(-outerHalf, 0.085, 0);
    const runRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, TUNNEL_LEN), matRunAccent);
    runRail.position.set(outerHalf, 0.085, 0);
    grp.add(walkLine, runLine, walkRail, runRail);

    scene.add(grp);
  }
  buildTwinTunnelShell();

  // Warm Dry Shelter Awning at Z_END = +3.2 .. +5.4 (high roof y=3.32 so low/eye-level cameras NEVER hit it!)
  const awningGroup = new THREE.Group();
  awningGroup.position.set(0, 0, Z_END + 1.05);
  const awningRoof = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 0.14, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.28 })
  );
  awningRoof.position.y = TUNNEL_H + 0.12;
  awningRoof.castShadow = true;
  awningGroup.add(awningRoof);

  const awningTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.04, 0.08, 0.10),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.65 })
  );
  awningTrim.position.set(0, TUNNEL_H + 0.08, -1.10);
  awningGroup.add(awningTrim);

  for (const sx of [-2.35, 2.35]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, TUNNEL_H + 0.1, 14), matSteel);
    col.position.set(sx, (TUNNEL_H + 0.1) * 0.5, 1.05);
    awningGroup.add(col);
  }
  const dryPad = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.04, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.2 })
  );
  dryPad.position.y = 0.02;
  awningGroup.add(dryPad);
  scene.add(awningGroup);

  // ---------------- STYLIZED ARTICULATED 3D RUNNER / WALKER RIGS ----------------
  function createFigure(bodyColor, accentColor) {
    const root = new THREE.Group();
    const matBody = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.45 });
    const matAccent = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.35, roughness: 0.25 });

    const pelvis = new THREE.Group();
    pelvis.position.y = 0.92;
    root.add(pelvis);

    const torso = new THREE.Group();
    torso.position.y = 0.06;
    pelvis.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.22), matBody);
    chest.position.y = 0.28;
    chest.castShadow = true;
    torso.add(chest);

    const chestPad = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.04), matAccent);
    chestPad.position.set(0, 0.30, 0.12);
    torso.add(chestPad);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 18), matBody);
    head.position.y = 0.70;
    head.castShadow = true;
    torso.add(head);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.04, 18), matAccent);
    topCap.position.y = 0.83;
    torso.add(topCap);

    function makeLimb(rTop, rBot, len, yPivot) {
      const hip = new THREE.Group();
      hip.position.y = yPivot;
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 12), matBody);
      upper.position.y = -len * 0.5;
      upper.castShadow = true;
      hip.add(upper);

      const knee = new THREE.Group();
      knee.position.y = -len;
      const joint = new THREE.Mesh(new THREE.SphereGeometry(rBot * 1.12, 10, 10), matAccent);
      knee.add(joint);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(rBot, rBot * 0.78, len * 0.95, 12), matBody);
      lower.position.y = -len * 0.475;
      lower.castShadow = true;
      knee.add(lower);
      hip.add(knee);
      return { hip, knee };
    }

    const legL = makeLimb(0.072, 0.056, 0.44, 0);
    legL.hip.position.x = -0.11;
    const legR = makeLimb(0.072, 0.056, 0.44, 0);
    legR.hip.position.x = 0.11;
    pelvis.add(legL.hip, legR.hip);

    const armL = makeLimb(0.054, 0.044, 0.30, 0.48);
    armL.hip.position.x = -0.24;
    const armR = makeLimb(0.054, 0.044, 0.30, 0.48);
    armR.hip.position.x = 0.24;
    torso.add(armL.hip, armR.hip);

    const frontPrismMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.20, side: THREE.DoubleSide });
    const frontPrism = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.90), frontPrismMat);
    frontPrism.position.set(0, 1.05, 0.62);
    root.add(frontPrism);

    const topBeamMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.22 });
    const topBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.15, 16), topBeamMat);
    topBeam.position.set(0, 2.30, 0);
    root.add(topBeam);

    root.scale.setScalar(1.08);
    scene.add(root);
    return { root, pelvis, torso, legL, legR, armL, armR, frontPrism, topBeam };
  }

  const figWalk = createFigure(0x94a3b8, 0xf59e0b);
  const figRun = createFigure(0xe2e8f0, 0x22d3ee);

  function poseFigure(fig, phase, isSprint, speedActive) {
    const stride = isSprint ? 0.78 : 0.42;
    const amp = speedActive ? stride : 0.04;
    const lean = (isSprint && speedActive) ? 0.30 : 0.05;
    fig.torso.rotation.x = lean;
    fig.pelvis.position.y = 0.90 + (speedActive ? Math.abs(Math.sin(phase)) * (isSprint ? 0.09 : 0.03) : 0);

    const sL = Math.sin(phase);
    const sR = Math.sin(phase + Math.PI);
    fig.legL.hip.rotation.x = -sL * amp;
    fig.legR.hip.rotation.x = -sR * amp;
    fig.legL.knee.rotation.x = sL > 0 ? sL * (isSprint ? 1.15 : 0.45) : 0.12;
    fig.legR.knee.rotation.x = sR > 0 ? sR * (isSprint ? 1.15 : 0.45) : 0.12;

    fig.armL.hip.rotation.x = sL * amp * 0.95;
    fig.armR.hip.rotation.x = sR * amp * 0.95;
    fig.armL.knee.rotation.x = isSprint ? -1.35 : -0.45;
    fig.armR.knee.rotation.x = isSprint ? -1.35 : -0.45;
  }

  // ---------------- 3D EXPOSURE VOLUME GAUGE BARS (FRONT vs TOP) ----------------
  function createGaugeColumn(x, z, colorHex) {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    const caseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.8 });
    const barMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.52, roughness: 0.22 });

    const botCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.24), caseMat);
    botCap.position.y = 0.035;
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.24), caseMat);
    topCap.position.y = 1.62;
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.52, 0.22), matGlass);
    glassBox.position.y = 0.83;

    const fillBar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.0, 0.15), barMat);
    fillBar.position.y = 0.55;
    grp.add(botCap, topCap, glassBox, fillBar);
    scene.add(grp);
    return { grp, fillBar };
  }

  const gaugeWalkFront = createGaugeColumn(-1.72, 0.3, 0xf59e0b);
  const gaugeWalkTop = createGaugeColumn(-1.72, 0.75, 0xf43f5e);
  const gaugeRunFront = createGaugeColumn(1.72, 0.3, 0x38bdf8);
  const gaugeRunTop = createGaugeColumn(1.72, 0.75, 0x10b981);

  function setGaugeLevel(g, frac, zAnchor) {
    const f = clamp(frac, 0.03, 1.0);
    g.grp.position.z = zAnchor;
    g.fillBar.scale.y = f * 1.46;
    g.fillBar.position.y = 0.08 + f * 1.46 * 0.5;
  }

  // ---------------- GLOWING CYAN RAINDROP MATRIX (INSTANCED) ----------------
  const RAIN_N = 420;
  const rainSeeds = [];
  for (let i = 0; i < RAIN_N; i++) {
    const lane = i % 2 === 0 ? TUNNEL_X_WALK : TUNNEL_X_RUN;
    rainSeeds.push({
      x: lane + (((i * 73) % 100) / 100 - 0.5) * (TUNNEL_W - 0.18),
      y0: ((i * 197) % 100) / 100 * 3.8,
      z: Z_START - 0.8 + (((i * 131) % 100) / 100) * (Z_END - Z_START + 0.6),
      len: 0.24 + ((i * 29) % 10) * 0.02,
      spd: 5.4 + ((i * 17) % 10) * 0.14,
    });
  }
  const rainGeo = new THREE.CylinderGeometry(0.011, 0.011, 1.0, 6);
  const rainMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68 });
  const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_N);
  scene.add(rainMesh);
  const dummy = new THREE.Object3D();

  // ---------------- DETERMINISTIC RACE TIMELINE ----------------
  function raceTime(t) {
    if (t < T_CUT_SETUP) {
      // Hook mid-alley teaser
      return 2.20 + (t / T_CUT_SETUP) * 1.35;
    }
    if (t < T_START_RUN) return 0; // Parked cleanly at entry gate when Shot 2 cuts in!
    if (t < T_FREEZE) return t - T_START_RUN;
    const atFreeze = T_FREEZE - T_START_RUN;
    if (t < T_UNFREEZE) return atFreeze;
    return atFreeze + (t - T_UNFREEZE);
  }

  const RUN_DUR_TO_AWNING = (T_AWNING_HIT - T_START_RUN) - (T_UNFREEZE - T_FREEZE);
  const TRACK_LEN = Z_END - Z_START;
  const V_RUN = TRACK_LEN / RUN_DUR_TO_AWNING;
  const V_WALK = V_RUN * 0.34;

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const tau = raceTime(t);
    const isFrozen = t >= T_FREEZE && t < T_UNFREEZE;
    const isPreStart = t >= T_CUT_SETUP && t < T_START_RUN;

    const zRun = Math.min(Z_END + 0.95, Z_START + V_RUN * tau);
    const zWalk = Math.min(Z_END + 0.95, Z_START + V_WALK * tau);

    figRun.root.position.set(TUNNEL_X_RUN, 0, zRun);
    figWalk.root.position.set(TUNNEL_X_WALK, 0, zWalk);

    const runMoving = zRun < Z_END + 0.9 && !isFrozen && !isPreStart;
    const walkMoving = zWalk < Z_END + 0.9 && !isFrozen && !isPreStart;
    poseFigure(figRun, tau * 12.5, true, runMoving || isFrozen);
    poseFigure(figWalk, tau * 5.2, false, walkMoving || isFrozen);

    const showVol = (t >= T_TWIST - 0.5 && t < T_LOOP + 1.0) ? 1 : 0.35;
    figRun.frontPrism.material.opacity = 0.20 * showVol;
    figWalk.frontPrism.material.opacity = 0.20 * showVol;
    figRun.topBeam.material.opacity = 0.22 * showVol;
    figWalk.topBeam.material.opacity = 0.22 * showVol;

    const distFracRun = clamp((Math.min(zRun, Z_END) - Z_START) / TRACK_LEN, 0, 1);
    const distFracWalk = clamp((Math.min(zWalk, Z_END) - Z_START) / TRACK_LEN, 0, 1);
    const timeInRainRun = Math.min(tau, RUN_DUR_TO_AWNING);
    const timeInRainWalk = Math.min(tau, RUN_DUR_TO_AWNING / 0.34);

    const gaugeZ = t >= T_PAYOFF ? Z_END - 0.4 : (zRun + zWalk) * 0.5;
    setGaugeLevel(gaugeWalkFront, distFracWalk * 0.65, gaugeZ - 0.22);
    setGaugeLevel(gaugeWalkTop, clamp(timeInRainWalk / (RUN_DUR_TO_AWNING * 1.45), 0, 1.0), gaugeZ + 0.22);
    setGaugeLevel(gaugeRunFront, distFracRun * 0.65, gaugeZ - 0.22);
    setGaugeLevel(gaugeRunTop, clamp(timeInRainRun / (RUN_DUR_TO_AWNING * 2.85), 0, 0.36), gaugeZ + 0.22);

    const rainClock = isFrozen ? (T_FREEZE - T_START_RUN) : (t < T_CUT_SETUP ? t : t - T_CUT_SETUP);
    for (let i = 0; i < RAIN_N; i++) {
      const s = rainSeeds[i];
      const ry = 3.4 - ((s.y0 + rainClock * s.spd) % 3.4);
      dummy.position.set(s.x, ry, s.z);
      dummy.scale.set(1, s.len, 1);
      dummy.updateMatrix();
      rainMesh.setMatrixAt(i, dummy.matrix);
    }
    rainMesh.instanceMatrix.needsUpdate = true;

    // ---------------- 6-SHOT MULTI-CUT CHOREOGRAPHY (BOTH LANES ALWAYS 100% FRAMED!) ----------------
    // Cuts at: 0.0 -> 3.40 -> 7.05 -> 10.65 -> 14.20 -> 18.61
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT_SETUP) {
      // Shot 1: Hook Mid-Downpour — clean centered view framing BOTH Walk & Sprint + gauges!
      const u = t / T_CUT_SETUP;
      camPos.set(0.0, 2.05, Math.max(zRun, zWalk) + 6.8 - u * 0.3);
      camLook.set(0.0, 1.05, (zRun + zWalk) * 0.5);
    } else if (t < 7.05) {
      // Shot 2: Elevated wide setup view looking down both open tunnels from entry gate
      const u = easeInOutCubic((t - T_CUT_SETUP) / (7.05 - T_CUT_SETUP));
      camPos.set(0.0, 2.35, Z_START + 7.4 + u * 0.6);
      camLook.set(0.0, 0.95, Z_START + 1.0);
    } else if (t < 10.65) {
      // Shot 3: Wide front-3/4 tracking shot (y=2.05 well below y=3.32 awning!)
      const u = clamp((t - 7.05) / (10.65 - 7.05), 0, 1);
      const midZ = (zRun + zWalk) * 0.5;
      camPos.set(1.25 - u * 0.35, 2.05, Math.max(zRun, zWalk) + 6.5);
      camLook.set(0.0, 1.05, midZ);
    } else if (t < T_PAYOFF) {
      // Shot 4: B.twist Frozen Rain Matrix centered inspection (y=2.05 clear of awning!)
      const u = easeInOutCubic((t - 10.65) / (T_PAYOFF - 10.65));
      const midZ = (zRun + zWalk) * 0.5;
      camPos.set(-0.35 + u * 0.7, 2.05, Math.max(zRun, zWalk) + 6.6);
      camLook.set(0.0, 1.05, midZ);
    } else if (t < T_LOOP) {
      // Shot 5: B.payoff Low Awning Hero Cam looking cleanly UNDER awning roof at Sprinter + Walker!
      const u = easeOutCubic((t - T_PAYOFF) / (T_LOOP - T_PAYOFF));
      camPos.set(0.55 - u * 0.55, 1.95 + u * 0.1, Z_END + 6.8);
      camLook.set(0.0, 1.05, Z_END - 1.2);
    } else {
      // Shot 6: B.loop Clean Comparison Reveal framing BOTH figures & 4 gauges centered!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = 0.12 - u * 0.24;
      camPos.set(Math.sin(ang) * 7.2, 2.05, Z_END + 6.9);
      camLook.set(0.0, 1.05, Z_END - 1.1);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.22);

    // 1. Hook Banner
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'WALK vs 20KM/H SPRINT',
      line2: 'RUN = 65% DRIER!',
      accent: '#22D3EE',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    // 2. Corner HUDs
    if (t >= 2.80) {
      const aHud = clamp((t - 2.80) / 0.3, 0, 1);
      const walkPct = Math.round(clamp(distFracWalk * 35 + (timeInRainWalk / (RUN_DUR_TO_AWNING * 1.45)) * 65, 0, 100));
      const runPct = Math.round(clamp(distFracRun * 35 + (timeInRainRun / (RUN_DUR_TO_AWNING * 2.85)) * 18, 0, 42));
      V3Hud.drawCornerReadout(stage, 'walk-hud', 'WALK 5 KM/H', `${walkPct}% SOAKED`, '#F59E0B', 72, 205, aHud);
      V3Hud.drawCornerReadout(stage, 'run-hud', 'SPRINT 20 KM/H', `${runPct}% WETNESS`, '#22D3EE', 540, 205, aHud);
    }

    // 3. Clean Pins during Setup / Freeze
    if (t >= 4.70 && t < 9.20) {
      const aPin = clamp((t - 4.70) / 0.3, 0, 1) * clamp((9.20 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, figWalk.root.position.clone().add(new THREE.Vector3(0, 1.95, 0)), {
        id: 'pin-walk', label: 'HIGH TOP RAIN', accent: '#F59E0B', ox: -60, oy: -120, minY: 360, alpha: aPin,
      });
      V3Hud.drawCleanPin(stage, camera, figRun.root.position.clone().add(new THREE.Vector3(0, 1.95, 0)), {
        id: 'pin-run', label: 'LOW TOP RAIN', accent: '#22D3EE', ox: 60, oy: -120, minY: 360, alpha: aPin,
      });
    }

    // 4. Target Reticle on Sprinter's Dry Shield during B.twist
    if (t >= T_TWIST + 0.25 && t <= T_PAYOFF - 0.15) {
      const pt = V3Hud.projectToScreen(figRun.root.position.clone().add(new THREE.Vector3(0, 1.35, 0)), camera);
      const rx = pt ? clamp(pt.x, 260, 760) : 640;
      const ry = pt ? clamp(pt.y, 440, 1050) : 820;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.25,
        end: T_PAYOFF - 0.15,
        x: rx,
        y: ry,
        radius: 62,
        accent: '#22D3EE',
        label: 'DRY SHIELD TARGET',
      });
    }

    // 5. Climax Impact Ring when Sprinter enters Awning
    const ptAwning = V3Hud.projectToScreen(figRun.root.position.clone().add(new THREE.Vector3(0, 1.2, 0)), camera) || { x: 600, y: 860 };
    V3Hud.drawImpactRing(stage, t, T_AWNING_HIT, {
      x: clamp(ptAwning.x, 220, 820),
      y: clamp(ptAwning.y, 400, 1100),
      r0: 36,
      rMax: 360,
      color: '#22D3EE',
    });

    // 6. Explicit End Ask Pill
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.1,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT WALK / RUN',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
