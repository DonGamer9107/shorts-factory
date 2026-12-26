/* v3-30-buoyancy-finger-dip-scale — Precision 500.0g Digital Scale + Illuminated Cyan Beaker + Laser Clearance Halo + Articulated Finger */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 27.75;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 5.69);
  const T_TWIST = beatStart('twist', 11.46);
  const T_PAYOFF = beatStart('payoff', 16.02);
  const T_LOOP = beatStart('loop', 21.63);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070c16);
  scene.fog = new THREE.FogExp2(0x070c16, 0.018);

  const camera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.20,
    bloomRadius: 0.32,
    bloomThreshold: 0.89,
    envIntensity: 0.76,
    exposure: 1.00,
  });

  // ---------------- STUDIO LAB LIGHTING ----------------
  const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.00);
  keyLight.position.set(4.5, 10.5, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -5; keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5; keyLight.shadow.camera.bottom = -5;
  scene.add(keyLight);

  const cyanFill = new THREE.DirectionalLight(0x22d3ee, 1.35);
  cyanFill.position.set(-7, 5, 4);
  scene.add(cyanFill);

  const warmRim = new THREE.DirectionalLight(0xf59e0b, 1.05);
  warmRim.position.set(6, 4, -6);
  scene.add(warmRim);

  const beakerGlow = new THREE.PointLight(0x06b6d4, 2.4, 5.5, 1.5);
  beakerGlow.position.set(0, 1.25, 0.3);
  scene.add(beakerGlow);

  // ---------------- LAB BENCH FLOOR ----------------
  function makeBenchTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0d1526';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(34, 211, 238, 0.14)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(12, 12);
    return t;
  }

  const bench = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ color: 0x111a2c, map: makeBenchTex(), roughness: 0.28, metalness: 0.65 })
  );
  bench.rotation.x = -Math.PI / 2;
  bench.receiveShadow = true;
  scene.add(bench);

  // ---------------- DIGITAL GRAM SCALE WITH LIVE OLED CANVAS ----------------
  const matAnodized = new THREE.MeshStandardMaterial({ color: 0x182234, roughness: 0.40, metalness: 0.72 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.40, metalness: 0.74 });
  const matCopper = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.88 });

  const scaleGroup = new THREE.Group();
  scene.add(scaleGroup);

  // Rubberized leveling feet
  for (const fx of [-0.72, 0.72]) {
    for (const fz of [-0.62, 0.74]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.06, 16), matAnodized);
      foot.position.set(fx, 0.03, fz);
      scaleGroup.add(foot);
    }
  }

  // Scale main chassis
  const scaleBody = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.28, 1.62), matAnodized);
  scaleBody.position.set(0, 0.20, 0.05);
  scaleBody.castShadow = true;
  scaleBody.receiveShadow = true;
  scaleGroup.add(scaleBody);

  // Brushed stainless steel weighing platter (moves slightly down under +45g load!)
  const platter = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.075, 1.24), matSteel);
  platter.position.set(0, 0.38, -0.04);
  platter.castShadow = true;
  platter.receiveShadow = true;
  scaleGroup.add(platter);

  // Angled Front Display Bezel + Live CanvasTexture Screen
  const dispCanvas = document.createElement('canvas');
  dispCanvas.width = 512;
  dispCanvas.height = 192;
  const dispCtx = dispCanvas.getContext('2d');
  const dispTex = new THREE.CanvasTexture(dispCanvas);
  dispTex.colorSpace = THREE.SRGBColorSpace;
  let lastDispKey = '';

  function updateScaleOLED(grams, zeroTouch) {
    const gStr = grams.toFixed(1);
    const key = `${gStr}_${zeroTouch ? 1 : 0}`;
    if (key === lastDispKey) return;
    lastDispKey = key;

    const g = dispCtx;
    g.fillStyle = '#060c18';
    g.fillRect(0, 0, 512, 192);
    g.strokeStyle = grams > 505 ? '#f2d450' : '#22d3ee';
    g.lineWidth = 6;
    g.strokeRect(5, 5, 502, 182);

    g.fillStyle = '#94a3b8';
    g.font = '800 22px "Consolas", monospace';
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillText('PRECISION SCALE', 24, 18);

    g.textAlign = 'right';
    g.fillStyle = zeroTouch ? '#10b981' : '#f59e0b';
    g.fillText(zeroTouch ? 'TOUCH: 0mm' : 'TARE READY', 488, 18);

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 84px "Arial Black", sans-serif';
    g.fillStyle = grams > 505 ? '#f2d450' : '#38bdf8';
    g.fillText(`${gStr} g`, 256, 114);

    if (grams > 505) {
      g.font = '900 26px "Consolas", monospace';
      g.fillStyle = '#10b981';
      g.fillText(`+${(grams - 500).toFixed(1)} g REACTION`, 256, 166);
    }
    dispTex.needsUpdate = true;
  }
  updateScaleOLED(500.0, true);

  const bezelHolder = new THREE.Group();
  bezelHolder.position.set(0, 0.22, 0.88);
  bezelHolder.rotation.x = -0.52;
  const bezelFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.46, 0.08), matAnodized);
  const oledScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.28, 0.38),
    new THREE.MeshBasicMaterial({ map: dispTex })
  );
  oledScreen.position.z = 0.044;
  bezelHolder.add(bezelFrame, oledScreen);
  scaleGroup.add(bezelHolder);

  // ---------------- ILLUMINATED CYAN WATER BEAKER (ON PLATTER) ----------------
  const beakerGroup = new THREE.Group();
  beakerGroup.position.set(0, 0.42, -0.04);
  scaleGroup.add(beakerGroup);

  const BEAKER_R = 0.49;
  const BEAKER_H = 1.42;

  function makeBeakerTicksTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    g.fillStyle = 'rgba(226, 232, 240, 0.85)';
    g.font = '900 24px "Consolas", monospace';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    for (let ml = 100; ml <= 500; ml += 100) {
      const y = 460 - ((ml - 100) / 400) * 320;
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(210, y); g.lineTo(275, y); g.stroke();
      g.fillText(`${ml}mL`, 284, y);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Transparent borosilicate glass wall
  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(BEAKER_R, BEAKER_R, BEAKER_H, 40, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      map: makeBeakerTicksTex(),
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    })
  );
  glassWall.position.y = BEAKER_H * 0.5;
  beakerGroup.add(glassWall);

  // Thick glass bottom & rolled rim
  const glassBase = new THREE.Mesh(
    new THREE.CylinderGeometry(BEAKER_R, BEAKER_R, 0.045, 36),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.12, transparent: true, opacity: 0.52 })
  );
  glassBase.position.y = 0.022;
  beakerGroup.add(glassBase);

  const glassRim = new THREE.Mesh(
    new THREE.TorusGeometry(BEAKER_R, 0.022, 12, 40),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.72 })
  );
  glassRim.rotation.x = Math.PI / 2;
  glassRim.position.y = BEAKER_H;
  beakerGroup.add(glassRim);

  // Glowing cyan water column (unit height 1.0 scaled dynamically as finger displaces!)
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.40,
    roughness: 0.10,
    metalness: 0.18,
    transparent: true,
    opacity: 0.64,
  });
  const waterBody = new THREE.Mesh(new THREE.CylinderGeometry(BEAKER_R - 0.022, BEAKER_R - 0.022, 1.0, 36), waterMat);
  waterBody.position.y = 0.045;
  beakerGroup.add(waterBody);

  // Meniscus glowing surface ring & concentric entry ripple ring
  const meniscusRing = new THREE.Mesh(
    new THREE.TorusGeometry(BEAKER_R - 0.025, 0.015, 10, 38),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.86 })
  );
  meniscusRing.rotation.x = Math.PI / 2;
  beakerGroup.add(meniscusRing);

  const rippleRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.010, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.0 })
  );
  rippleRing.rotation.x = Math.PI / 2;
  beakerGroup.add(rippleRing);

  // ---------------- LASER CLEARANCE HALO (PROVES ZERO GLASS TOUCH!) ----------------
  // Side optical diode emitters flanking beaker
  for (const sx of [-0.94, 0.94]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.040, 2.05, 14), matAnodized);
    post.position.set(sx, 1.025, -0.04);
    scene.add(post);

    const emitter = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.10), matCopper);
    emitter.position.set(sx * 0.94, 1.88, -0.04);
    scene.add(emitter);
  }

  const haloOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.014, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x10b981, emissiveIntensity: 0.55, transparent: true, opacity: 0.90 })
  );
  haloOuter.rotation.x = Math.PI / 2;
  haloOuter.position.set(0, 1.88, -0.04);
  scene.add(haloOuter);

  const haloSubmerged = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.011, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x34d399, emissiveIntensity: 0.45, transparent: true, opacity: 0.72 })
  );
  haloSubmerged.rotation.x = Math.PI / 2;
  haloSubmerged.position.set(0, 1.28, -0.04);
  scene.add(haloSubmerged);

  // ---------------- OVERHEAD GANTRY & ARTICULATED METALLIC TEST FINGER ----------------
  const gantryColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 3.65, 16), matAnodized);
  gantryColumn.position.set(-1.38, 1.82, -0.04);
  gantryColumn.castShadow = true;
  scene.add(gantryColumn);

  const gantryArm = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.09, 0.14), matAnodized);
  gantryArm.position.set(-0.66, 3.56, -0.04);
  scene.add(gantryArm);

  // Vertical linear actuator housing holding articulated finger
  const fingerCarriage = new THREE.Group();
  fingerCarriage.position.set(0, 2.35, -0.04);
  scene.add(fingerCarriage);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.55, 14), matSteel);
  rod.position.y = 0.92;
  fingerCarriage.add(rod);

  // Articulated 3-phalanx metallic robotic test finger pointing straight down to fingertip at local y=0!
  const matTitaniumFinger = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.88 });
  const distalTip = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), matTitaniumFinger);
  distalTip.position.y = 0.112;
  distalTip.castShadow = true;
  fingerCarriage.add(distalTip);

  const distalShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.112, 0.32, 22), matTitaniumFinger);
  distalShaft.position.y = 0.27;
  distalShaft.castShadow = true;
  fingerCarriage.add(distalShaft);

  // Copper knuckle ring 1
  const knuckle1 = new THREE.Mesh(new THREE.SphereGeometry(0.124, 18, 16), matCopper);
  knuckle1.position.y = 0.44;
  fingerCarriage.add(knuckle1);

  const middleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.126, 0.118, 0.38, 22), matTitaniumFinger);
  middleShaft.position.y = 0.64;
  middleShaft.castShadow = true;
  fingerCarriage.add(middleShaft);

  // Copper knuckle ring 2
  const knuckle2 = new THREE.Mesh(new THREE.SphereGeometry(0.132, 18, 16), matCopper);
  knuckle2.position.y = 0.84;
  fingerCarriage.add(knuckle2);

  const proxShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.128, 0.40, 22), matTitaniumFinger);
  proxShaft.position.y = 1.05;
  proxShaft.castShadow = true;
  fingerCarriage.add(proxShaft);

  // ---------------- VISIBLE BUOYANT & REACTION FORCE VECTORS ----------------
  function buildArrow(colorHex, emissiveHex) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: emissiveHex,
      emissiveIntensity: 0.35,
      roughness: 0.28,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.62, 14), mat);
    shaft.position.y = 0.31;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.115, 0.23, 16), mat);
    head.position.y = 0.73;
    grp.add(shaft, head);
    scene.add(grp);
    return grp;
  }

  const buoyantUpArrow = buildArrow(0x10b981, 0x059669);   // Upward emerald force on finger
  const reactionDownArrow = buildArrow(0xf43f5e, 0xe11d48);// Equal downward crimson reaction on scale

  // ---------------- FINGER DIP DEPTH TRAJECTORY ----------------
  // Water surface rests at world y ~ 0.42 + 0.045 + 0.96 = 1.425m (beaker top = 1.84m)
  const Y_TIP_HIGH = 2.16; // Safely hovering above beaker mouth (1.84m)
  const Y_TIP_LOW = 1.08;  // Deeply submerged inside water (surface ~1.54m) without touching bottom (0.46m)

  function evalTipY(t) {
    if (t < T_SETUP - 1.85) {
      // Frame 0 Climax! Submerged cleanly inside water at +45.0g!
      return Y_TIP_LOW;
    } else if (t < T_SETUP) {
      // Smoothly lift right before Setup beat
      const u = easeInOutCubic((t - (T_SETUP - 1.85)) / 1.85);
      return Y_TIP_LOW + u * (Y_TIP_HIGH - Y_TIP_LOW);
    } else if (t < T_TWIST) {
      // Hover clearly above water inside laser clearance halo!
      return Y_TIP_HIGH + Math.sin(t * 2.4) * 0.025;
    } else if (t < T_TWIST + 1.80) {
      // Dip smoothly into open liquid!
      const u = easeInOutCubic((t - T_TWIST) / 1.80);
      return Y_TIP_HIGH - u * (Y_TIP_HIGH - Y_TIP_LOW);
    } else if (t < T_PAYOFF) {
      return Y_TIP_LOW;
    } else if (t < T_LOOP) {
      // Subtle buoyant bobbing test proving proportional displacement
      return Y_TIP_LOW + Math.sin((t - T_PAYOFF) * 1.8) * 0.035;
    } else {
      return Y_TIP_LOW;
    }
  }

  // ---------------- MULTI-SHOT CAMERA CHOREOGRAPHY (6 SHOTS / 5 CUTS) ----------------
  const T_SHOT1 = 3.85;
  const T_SHOT2 = 7.75;
  const T_SHOT3 = T_TWIST - 0.01;  // ~11.45s
  const T_SHOT4 = T_PAYOFF - 0.07; // ~15.95s
  const T_SHOT5 = T_LOOP - 0.03;   // ~21.60s

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const tipY = evalTipY(t);
    fingerCarriage.position.y = tipY;

    // Submerged fraction (water surface base is 1.425m, rises as finger displaces!)
    const subDepth = clamp(1.44 - tipY, 0, 0.40);
    const subFrac = clamp(subDepth / 0.36, 0, 1);
    const grams = 500.0 + subFrac * 45.0;
    const waterH = 0.96 + subFrac * 0.14;

    // Scale platter & beaker sink microscopically (0.018m) under +45g weight
    const pressY = -subFrac * 0.018;
    platter.position.y = 0.38 + pressY;
    beakerGroup.position.y = 0.42 + pressY;

    waterBody.scale.y = waterH;
    waterBody.position.y = 0.045 + waterH * 0.5;
    meniscusRing.position.y = 0.045 + waterH;

    // Ripple pulse right as finger enters water around T_TWIST + 1.15s
    const rippleAge = t - (T_TWIST + 1.15);
    if (rippleAge >= 0 && rippleAge <= 1.6) {
      const ru = rippleAge / 1.6;
      rippleRing.position.y = 0.048 + waterH;
      rippleRing.scale.setScalar(0.65 + ru * 1.65);
      rippleRing.material.opacity = (1 - ru) * 0.85;
    } else {
      rippleRing.material.opacity = 0;
    }

    updateScaleOLED(grams, true);

    // Pulse green clearance halos
    const haloPulse = 0.72 + 0.22 * Math.sin(t * 5.5);
    haloOuter.material.opacity = haloPulse;
    haloSubmerged.visible = subFrac > 0.05;
    haloSubmerged.material.opacity = subFrac * haloPulse;

    // Force vectors visible whenever submerged
    const showForces = subFrac > 0.15;
    buoyantUpArrow.visible = showForces;
    reactionDownArrow.visible = showForces;
    if (showForces) {
      const sVec = clamp(subFrac, 0.2, 1.0);
      buoyantUpArrow.position.set(-0.32, tipY + 0.05, 0.12);
      buoyantUpArrow.scale.set(1, sVec * 0.95, 1);

      reactionDownArrow.position.set(0.32, 1.40, 0.12);
      reactionDownArrow.rotation.z = Math.PI;
      reactionDownArrow.scale.set(1, sVec * 0.95, 1);
    }

    // Crisp Multi-shot Camera Choreography
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 1.15, 0);

    if (t < T_SHOT1) {
      // Shot 0 (Frame 0 Climax!): Dynamic 3/4 view framing ENTIRE digital scale, beaker, finger & vectors cleanly!
      const u = easeOutCubic(t / T_SHOT1);
      camPos.set(1.55 - u * 0.25, 1.95 + u * 0.12, 4.45 - u * 0.18);
      camLook.set(0, 1.05, 0.08);
    } else if (t < T_SHOT2) {
      // Shot 1 (Cut): Low Front Scale Hero Angle proving 500.0g steady & finger lifted clear!
      const u = easeOutCubic((t - T_SHOT1) / (T_SHOT2 - T_SHOT1));
      camPos.set(0.15 - u * 0.30, 1.15 + u * 0.12, 4.55 - u * 0.15);
      camLook.set(0, 1.05, 0.10);
    } else if (t < T_SHOT3) {
      // Shot 2 (Cut): High 3/4 Clearance Halo View looking down into open beaker mouth
      const u = easeOutCubic((t - T_SHOT2) / (T_SHOT3 - T_SHOT2));
      camPos.set(-1.55 + u * 0.45, 3.25 - u * 0.25, 3.75 - u * 0.20);
      camLook.set(0, 1.38, -0.02);
    } else if (t < T_SHOT4) {
      // Shot 3 (Cut): Macro Water-Entry & OLED Jump Shot
      const u = easeOutCubic((t - T_SHOT3) / (T_SHOT4 - T_SHOT3));
      camPos.set(-1.55 + u * 0.35, 1.55 - u * 0.12, 4.10 - u * 0.20);
      camLook.set(0, 1.05, 0.08);
    } else if (t < T_SHOT5) {
      // Shot 4 (Cut): Force-Vector Proof 3/4 Profile showing Buoyant UP vs Reaction DOWN!
      const u = easeOutCubic((t - T_SHOT4) / (T_SHOT5 - T_SHOT4));
      camPos.set(2.25 - u * 0.40, 1.65 + u * 0.12, 4.05);
      camLook.set(0, 1.08, 0.08);
    } else {
      // Shot 5 (Cut): Hero Lab Showcase Orbit keeping scale cleanly below End Ask Pill
      const u = easeOutCubic((t - T_SHOT5) / Math.max(0.5, TOTAL_DUR - T_SHOT5));
      const ang = 0.38 - u * 0.76;
      camPos.set(Math.sin(ang) * 4.55, 2.08 + u * 0.15, Math.cos(ang) * 4.55);
      camLook.set(0, 1.00, 0.06);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.26);

    // 1. Muted Hook Banner (0..2.70s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'ZERO GLASS TOUCH!',
      line2: 'WHY +45.0g JUMP?!',
      accent: '#10B981',
      y: 195,
      fadeOutStart: 2.20,
      fadeOutEnd: 2.70,
    });

    // 2. Corner Scale Readout (after hook fades)
    if (t >= 2.78) {
      const delta = grams - 500.0;
      const valTxt = delta > 1.0 ? `${grams.toFixed(1)} g (+${delta.toFixed(1)}g)` : `${grams.toFixed(1)} g`;
      V3Hud.drawCornerReadout(
        stage,
        'scale-hud',
        'DIGITAL SCALE READING',
        valTxt,
        delta > 1.0 ? '#F2D450' : '#38BDF8',
        68,
        198,
        clamp((t - 2.78) / 0.30, 0, 1)
      );
    }

    // 3. Target Reticle on submerged fingertip / water displacement zone during Twist beat
    if (t >= 12.80 && t <= 15.85) {
      const ptFinger = V3Hud.projectToScreen(new THREE.Vector3(0, tipY + 0.12, -0.04), camera);
      const rx = ptFinger ? clamp(ptFinger.x, 260, 800) : 520;
      const ry = ptFinger ? clamp(ptFinger.y, 460, 1080) : 800;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: 12.80,
        end: 15.85,
        x: rx,
        y: ry,
        radius: 56,
        accent: '#10B981',
        label: '0mm GLASS CONTACT',
      });
    }

    // 4. World Pins (safely clear of top HUD, reticle, captions, and end pill)
    if (t >= 7.85 && t < 11.35) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0.32, 1.88, -0.04), {
        id: 'pin-halo',
        label: 'LASER CLEARANCE HALO',
        accent: '#10B981',
        ox: 100,
        oy: -70,
        minY: 360,
      });
    } else if (t >= T_PAYOFF + 0.35 && t < T_LOOP - 0.25) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0.32, 0.85, 0.12), {
        id: 'pin-reaction',
        label: 'EQUAL REACTION = +45g',
        accent: '#F43F5E',
        ox: 90,
        oy: 65,
        minY: 360,
      });
    }

    // 5. Climax Impact Ring synced with cinema_boom / impact_lock at 17.20s
    const ptImpact = V3Hud.projectToScreen(new THREE.Vector3(0, 0.90, 0), camera);
    V3Hud.drawImpactRing(stage, t, 17.20, {
      x: ptImpact ? clamp(ptImpact.x, 240, 840) : 540,
      y: ptImpact ? clamp(ptImpact.y, 380, 1060) : 840,
      r0: 38,
      rMax: 390,
      color: '#F2D450',
    });

    // 6. Captions + End Ask Pill
    V3Hud.drawKineticCaptions(stage, t, phrases);
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP,
      end: TOTAL_DUR + 1,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT WHY +45g',
      subText: 'SUBSCRIBE',
    });
  };
};
