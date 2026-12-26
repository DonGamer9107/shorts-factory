/* v3-27-tuned-mass-damper-skyscraper — 101-Floor Translucent Glass Tower + 88F 730-Ton Gold Sphere TMD */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 25.66;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_SETUP = B.setup ? B.setup.start : 5.765;
  const T_TWIST = B.twist ? B.twist.start : 11.225;
  const T_PAYOFF = B.payoff ? B.payoff.start : 15.873;
  const T_LOOP = B.loop ? B.loop.start : 20.029;

  const T_CRUSH_CLIMAX = 17.65;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b16);
  scene.fog = new THREE.FogExp2(0x060b16, 0.014);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 160);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.18,
    bloomRadius: 0.34,
    bloomThreshold: 0.89,
    envIntensity: 0.72,
    exposure: 0.98,
  });

  // ---------------- SEISMIC NIGHT SKYLINE LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff5e4, 1.75);
  key.position.set(7, 15, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 12; key.shadow.camera.bottom = -12;
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.45);
  cyanRim.position.set(-8, 8, -7);
  scene.add(cyanRim);

  const damperGlow = new THREE.PointLight(0xf59e0b, 1.85, 7.5, 1.8);
  damperGlow.position.set(0, 4.1, 1.4);
  scene.add(damperGlow);

  // ---------------- GROUND CRUST GRID & SEISMIC WAVES ----------------
  const Y_GROUND = -4.2;
  function makeCityGridTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#090f1d';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(16, 16);
    return t;
  }

  const groundGroup = new THREE.Group();
  groundGroup.position.y = Y_GROUND;
  scene.add(groundGroup);

  const groundPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshStandardMaterial({ color: 0x0b1322, map: makeCityGridTex(), roughness: 0.48, metalness: 0.40 })
  );
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.receiveShadow = true;
  groundGroup.add(groundPlane);

  const waveRings = [];
  for (let i = 0; i < 4; i++) {
    const rMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const rGeo = new THREE.RingGeometry(0.95, 1.15, 48);
    rGeo.rotateX(-Math.PI / 2);
    const rm = new THREE.Mesh(rGeo, rMat);
    rm.position.y = 0.03;
    groundGroup.add(rm);
    waveRings.push({ mesh: rm, mat: rMat, offset: i * 0.25 });
  }

  function makeCityBuildingTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 128, 256);
    for (let y = 10; y < 248; y += 16) {
      for (let x = 8; x < 120; x += 18) {
        const lit = ((x * 7 + y * 13) % 5) === 0;
        g.fillStyle = lit ? 'rgba(125, 211, 252, 0.45)' : 'rgba(30, 41, 59, 0.7)';
        g.fillRect(x, y, 10, 8);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const cityMat = new THREE.MeshStandardMaterial({ map: makeCityBuildingTex(), roughness: 0.45, metalness: 0.55 });
  const citySpecs = [
    [-4.8, -4.5, 1.4, 3.2], [-3.2, -5.8, 1.6, 4.1], [3.6, -5.2, 1.5, 3.8], [5.4, -3.8, 1.4, 2.7],
    [-5.5, 1.5, 1.5, 2.5], [5.2, 1.8, 1.6, 2.9], [-2.8, -7.8, 1.9, 4.6], [2.4, -8.2, 1.8, 4.2],
    [-6.6, -1.8, 1.6, 3.1], [6.6, -1.5, 1.7, 3.5], [0.2, -9.2, 2.1, 3.9],
  ];
  citySpecs.forEach(([bx, bz, bw, bh]) => {
    const bm = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw), cityMat);
    bm.position.set(bx, bh * 0.5, bz);
    bm.castShadow = true;
    groundGroup.add(bm);
  });

  // ---------------- 101-FLOOR TRANSLUCENT GLASS/STEEL PAGODA MEGATOWER ----------------
  const TOWER_BASE_Y = Y_GROUND;
  const N_SLICES = 22;
  const SLICE_H = 0.44;
  const CUTAWAY_LO = 16;
  const CUTAWAY_HI = 18;
  const W_CUTAWAY = 1.86; // Uniform straight architectural mega-columns around 88F atrium!

  const matGlassFacade = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.14,
    metalness: 0.16,
    transmission: 0.50,
    transparent: true,
    opacity: 0.44,
  });
  const matGlassStress = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.0,
    roughness: 0.16,
    metalness: 0.18,
    transparent: true,
    opacity: 0.50,
  });
  const matSteelRib = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.38 });
  const matSteelDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.76, roughness: 0.40 });
  const matGoldSphere = new THREE.MeshStandardMaterial({ color: 0xe6a122, metalness: 0.88, roughness: 0.22 });
  const matGoldBand = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.28, metalness: 0.82, roughness: 0.26 });

  const towerSlices = [];
  for (let i = 0; i < N_SLICES; i++) {
    const sg = new THREE.Group();
    const hNorm = (i + 0.5) / N_SLICES;
    const baseW = 2.55 * (1 - hNorm * 0.38);
    const flare = 1 + ((i % 3) * 0.045);
    const isCutaway = i >= CUTAWAY_LO && i <= CUTAWAY_HI;
    const w = isCutaway ? W_CUTAWAY : baseW * flare;

    if (isCutaway) {
      const colR = 0.075;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const col = new THREE.Mesh(new THREE.BoxGeometry(colR * 2, SLICE_H + 0.01, colR * 2), matSteelRib);
          col.position.set(sx * (w * 0.48), 0, sz * (w * 0.48));
          sg.add(col);
        }
      }
      const backGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, SLICE_H * 0.94, 0.04), matGlassFacade);
      backGlass.position.set(0, 0, -w * 0.47);
      sg.add(backGlass);
    } else {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(w, SLICE_H * 0.88, w), i < 10 ? matGlassStress : matGlassFacade);
      glass.castShadow = true;
      sg.add(glass);

      const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.07, 0.055, w + 0.07), matSteelRib);
      slab.position.y = SLICE_H * 0.46;
      sg.add(slab);
    }

    if (i === CUTAWAY_LO - 1) {
      const deck87 = new THREE.Mesh(new THREE.BoxGeometry(W_CUTAWAY + 0.14, 0.09, W_CUTAWAY + 0.14), matSteelDark);
      deck87.position.y = SLICE_H * 0.45;
      sg.add(deck87);
    }
    if (i === CUTAWAY_HI + 1) {
      const ceil92 = new THREE.Mesh(new THREE.BoxGeometry(W_CUTAWAY + 0.14, 0.11, W_CUTAWAY + 0.14), matSteelDark);
      ceil92.position.y = -SLICE_H * 0.45;
      sg.add(ceil92);
    }

    sg.position.set(0, TOWER_BASE_Y + (i + 0.5) * SLICE_H, 0);
    scene.add(sg);
    towerSlices.push({ grp: sg, hNorm, baseY: TOWER_BASE_Y + (i + 0.5) * SLICE_H, w });
  }

  const spireGroup = new THREE.Group();
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 0.55, 8), matSteelDark);
  crownBase.position.y = 0.275;
  const spireShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.16, 1.55, 12), matSteelRib);
  spireShaft.position.y = 1.28;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  beacon.position.y = 2.08;
  spireGroup.add(crownBase, spireShaft, beacon);
  scene.add(spireGroup);

  // ---------------- 88TH FLOOR 730-TON GOLDEN SPHERE + CABLES + HYDRAULIC PISTONS ----------------
  const CHAMBER_CEIL_Y = TOWER_BASE_Y + (CUTAWAY_HI + 1) * SLICE_H - 0.16;
  const CHAMBER_FLOOR_Y = TOWER_BASE_Y + CUTAWAY_LO * SLICE_H - 0.10;
  const SPHERE_REST_Y = (CHAMBER_CEIL_Y + CHAMBER_FLOOR_Y) * 0.5 + 0.02;
  const SPHERE_R = 0.46;

  const sphereGroup = new THREE.Group();
  const goldBall = new THREE.Mesh(new THREE.SphereGeometry(SPHERE_R, 32, 24), matGoldSphere);
  goldBall.castShadow = true;
  const eqBand = new THREE.Mesh(new THREE.TorusGeometry(SPHERE_R + 0.012, 0.025, 10, 36), matGoldBand);
  eqBand.rotation.x = Math.PI / 2;
  const yokeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.14, 16), matSteelDark);
  yokeTop.position.y = SPHERE_R + 0.04;
  const yokeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.12, 16), matSteelDark);
  yokeBot.position.y = -SPHERE_R - 0.02;
  sphereGroup.add(goldBall, eqBand, yokeTop, yokeBot);
  scene.add(sphereGroup);

  const cables = [];
  const cableOffsets = [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]];
  const matCable = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.26 });
  for (let i = 0; i < 4; i++) {
    const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 8), matCable);
    scene.add(cm);
    cables.push(cm);
  }

  const pistons = [];
  const matPistonTube = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 });
  const matPistonHeat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.2,
    metalness: 0.65,
    roughness: 0.30,
  });
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI * 2) / 8 + Math.PI / 8;
    const outerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 10), matPistonHeat);
    const innerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 10), matPistonTube);
    scene.add(outerMesh, innerRod);
    pistons.push({ ang, outerMesh, innerRod });
  }

  function aimCylinder(mesh, pA, pB, lengthScale) {
    const dir = pB.clone().sub(pA);
    const len = Math.max(0.05, dir.length());
    mesh.position.copy(pA).lerp(pB, lengthScale * 0.5);
    mesh.scale.set(1, len * lengthScale, 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  }

  function evalBuildingDynamics(t) {
    const omega = 4.4;
    let groundX = 0;
    let towerAmp = 0;
    let damperRel = 0;
    let heatIntensity = 0.15;
    let stressGlow = 0;

    if (t < T_SETUP) {
      groundX = 0.16 * Math.sin(t * omega);
      towerAmp = 0.36;
      damperRel = -0.36;
      heatIntensity = 0.65;
    } else if (t < T_TWIST) {
      const uSeis = easeOutCubic((t - T_SETUP) / 2.2);
      groundX = 0.20 * uSeis * Math.sin(t * omega);
      towerAmp = 0.88 * easeInOutCubic((t - T_SETUP) / 3.4);
      damperRel = 0.0;
      stressGlow = uSeis * clamp((t - (T_SETUP + 1.2)) / 2.0, 0, 1);
    } else if (t < T_PAYOFF) {
      const uUnlock = easeInOutCubic((t - T_TWIST) / (T_PAYOFF - T_TWIST));
      groundX = 0.20 * Math.sin(t * omega);
      towerAmp = 0.88 - 0.30 * uUnlock;
      damperRel = -0.40 * uUnlock;
      stressGlow = 1.0 - 0.55 * uUnlock;
      heatIntensity = 0.25 + 0.50 * uUnlock;
    } else {
      const uDamp = easeOutCubic((t - T_PAYOFF) / 2.0);
      groundX = 0.18 * Math.sin(t * omega);
      towerAmp = 0.58 - 0.42 * uDamp;
      damperRel = -0.44 * (1 - 0.35 * clamp((t - T_LOOP) / 3.0, 0, 1));
      stressGlow = Math.max(0, 0.45 * (1 - uDamp));
      heatIntensity = 0.78 * (1 - 0.4 * clamp((t - T_LOOP) / 3.0, 0, 1));
    }

    const phaseSin = Math.sin(t * omega);
    const towerTopX = groundX + towerAmp * phaseSin;
    const sphereX = (groundX + towerAmp * Math.pow(0.78, 1.55) * phaseSin) + damperRel * phaseSin;
    return { groundX, towerAmp, phaseSin, towerTopX, sphereX, stressGlow, heatIntensity, omega };
  }

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const dyn = evalBuildingDynamics(t);

    groundGroup.position.x = dyn.groundX;
    const waveSpeed = 0.55;
    waveRings.forEach((wr) => {
      const p = (t * waveSpeed + wr.offset) % 1.0;
      const rad = 1.5 + p * 18.0;
      wr.mesh.scale.set(rad, 1, rad);
      wr.mat.opacity = (1 - p) * (t >= T_PAYOFF ? 0.28 : 0.55);
    });

    matGlassStress.emissiveIntensity = dyn.stressGlow * 0.58;
    matPistonHeat.emissiveIntensity = dyn.heatIntensity * 0.72;

    for (let i = 0; i < N_SLICES; i++) {
      const s = towerSlices[i];
      const dx = dyn.groundX + dyn.towerAmp * Math.pow(s.hNorm, 1.55) * dyn.phaseSin;
      const slope = (dyn.towerAmp * 1.55 * Math.pow(s.hNorm, 0.55) / (N_SLICES * SLICE_H)) * dyn.phaseSin;
      s.grp.position.x = dx;
      s.grp.rotation.z = -Math.atan(slope) * 0.65;
    }

    const topSlice = towerSlices[N_SLICES - 1];
    spireGroup.position.set(topSlice.grp.position.x, topSlice.baseY + SLICE_H * 0.5, 0);
    spireGroup.rotation.z = topSlice.grp.rotation.z;

    const ceilSlice = towerSlices[CUTAWAY_HI + 1];
    const floorSlice = towerSlices[CUTAWAY_LO - 1];
    const ceilX = ceilSlice.grp.position.x;
    const floorX = floorSlice.grp.position.x;

    const swingDx = dyn.sphereX - ceilX;
    const cableL = CHAMBER_CEIL_Y - SPHERE_REST_Y;
    const arcDrop = Math.min(0.14, (swingDx * swingDx) / (2 * cableL));
    const spherePos = new THREE.Vector3(dyn.sphereX, SPHERE_REST_Y + arcDrop, 0);
    sphereGroup.position.copy(spherePos);
    sphereGroup.rotation.z = -swingDx * 0.12;
    damperGlow.position.set(spherePos.x, spherePos.y, 1.6);

    for (let i = 0; i < 4; i++) {
      const [ox, oz] = cableOffsets[i];
      const pTop = new THREE.Vector3(ceilX + ox * 1.35, CHAMBER_CEIL_Y, oz * 1.35);
      const pBot = new THREE.Vector3(spherePos.x + ox * 0.55, spherePos.y + SPHERE_R, oz * 0.55);
      aimCylinder(cables[i], pTop, pBot, 1.0);
    }

    for (let i = 0; i < 8; i++) {
      const p = pistons[i];
      const pWall = new THREE.Vector3(floorX + Math.cos(p.ang) * 0.85, CHAMBER_FLOOR_Y + 0.10, Math.sin(p.ang) * 0.85);
      const pBall = new THREE.Vector3(spherePos.x + Math.cos(p.ang) * 0.24, spherePos.y - SPHERE_R * 0.72, Math.sin(p.ang) * 0.24);
      aimCylinder(p.outerMesh, pWall, pBall, 0.58);
      aimCylinder(p.innerRod, pWall, pBall, 1.0);
    }

    // ---------------- 6-SHOT MULTI-CUT CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < 3.60) {
      // Shot 1: Hook Mid-Earthquake — framed cleanly so top spire & 88F sphere clear the Hook Banner!
      const u = t / 3.60;
      camPos.set(4.95 - u * 0.55, 1.45 + u * 0.35, 11.4 - u * 0.45);
      camLook.set(0.0, 2.75, 0.0);
    } else if (t < 7.40) {
      // Shot 2: Wide seismic establishing shot showing ground crust waves & entire 101-floor tower
      const u = easeInOutCubic((t - 3.60) / (7.40 - 3.60));
      camPos.set(-6.4 + u * 1.4, 0.8 + u * 1.0, 14.5 - u * 0.8);
      camLook.set(0.0, 1.4, 0.0);
    } else if (t < T_TWIST) {
      // Shot 3: Upper-tower undamped whip shot showing violent ±3.0m top-floor oscillation
      const u = clamp((t - 7.40) / (T_TWIST - 7.40), 0, 1);
      camPos.set(4.2 - u * 0.5, 4.9 + u * 0.5, 8.6 - u * 0.6);
      camLook.set(0.0, 4.1, 0.0);
    } else if (t < T_PAYOFF) {
      // Shot 4: B.twist X-Ray Cutaway tight framing on 88th floor 730-ton gold sphere & straight columns
      const u = easeInOutCubic((t - T_TWIST) / (T_PAYOFF - T_TWIST));
      camPos.set(-1.1 + u * 2.2, 3.65, 5.05 - u * 0.25);
      camLook.set(0.0, 3.45, 0.0);
    } else if (t < T_LOOP) {
      // Shot 5: B.payoff Dynamic slightly low cutaway angle watching pistons crush sway into heat!
      const u = easeOutCubic((t - T_PAYOFF) / (T_LOOP - T_PAYOFF));
      camPos.set(2.45 - u * 0.4, 2.85 + u * 0.4, 5.15 + u * 1.0);
      camLook.set(0.0, 3.55, 0.0);
    } else {
      // Shot 6: B.loop Majestic 3/4 tower orbit showing steady skyscraper & calm 88F sphere
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = 0.42 - u * 0.55;
      camPos.set(Math.sin(ang) * 10.2, 3.45 + u * 0.45, Math.cos(ang) * 10.2);
      camLook.set(0.0, 2.65, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.24);

    // 1. Hook Banner
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '101 FLOORS FAIL IN 3s',
      line2: '1 BALL SAVES TOWER!',
      accent: '#F59E0B',
      y: 195,
      fadeOutStart: 2.30,
      fadeOutEnd: 2.75,
    });

    // 2. Corner Sway Readout
    if (t >= 2.80) {
      const swayMeters = (dyn.towerAmp / 0.88) * 3.0;
      let title = 'TOP FLOOR SWAY';
      let val = `${swayMeters.toFixed(1)}m SEISMIC`;
      let accent = '#38BDF8';
      if (t >= T_SETUP && t < T_TWIST) {
        title = 'ZERO DAMPER MODE';
        val = `${swayMeters.toFixed(1)}m DANGER WHIP`;
        accent = '#F43F5E';
      } else if (t >= T_TWIST && t < T_PAYOFF) {
        title = '88F MASS DAMPER';
        val = '730-TON GOLD BALL';
        accent = '#F59E0B';
      } else if (t >= T_PAYOFF) {
        title = 'HALF-BEAT COUNTER';
        val = `${swayMeters.toFixed(1)}m (-85% SWAY)`;
        accent = '#10B981';
      }
      V3Hud.drawCornerReadout(stage, 'tower-hud', title, val, accent, 72, 205, clamp((t - 2.80) / 0.3, 0, 1));
    }

    // 3. Clean Pins during Setup / Payoff
    if (t >= 7.5 && t < T_TWIST - 0.15) {
      const aPin = clamp((t - 7.5) / 0.3, 0, 1) * clamp((T_TWIST - 0.15 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(topSlice.grp.position.x, 5.4, 0), {
        id: 'pin-top', label: '±3.0m TOP WHIP', accent: '#F43F5E', ox: 60, oy: -60, minY: 360, alpha: aPin,
      });
    } else if (t >= T_PAYOFF + 0.3 && t < T_LOOP - 0.2) {
      const aPin = clamp((t - (T_PAYOFF + 0.3)) / 0.3, 0, 1) * clamp((T_LOOP - 0.2 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, spherePos.clone().add(new THREE.Vector3(0, -0.45, 0)), {
        id: 'pin-piston', label: 'PISTONS -> HEAT', accent: '#F97316', ox: 95, oy: 95, minY: 380, alpha: aPin,
      });
    }

    // 4. Target Reticle on 730-ton Golden Sphere during B.twist
    if (t >= T_TWIST + 0.2 && t <= T_PAYOFF - 0.1) {
      const pt = V3Hud.projectToScreen(spherePos, camera);
      const rx = pt ? clamp(pt.x, 240, 760) : 500;
      const ry = pt ? clamp(pt.y, 440, 1060) : 820;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.2,
        end: T_PAYOFF - 0.1,
        x: rx,
        y: ry,
        radius: 68,
        accent: '#F59E0B',
        label: '730-TON DAMPER',
      });
    }

    // 5. Climax Impact Ring
    const ptBall = V3Hud.projectToScreen(spherePos, camera) || { x: 500, y: 840 };
    V3Hud.drawImpactRing(stage, t, T_CRUSH_CLIMAX, {
      x: clamp(ptBall.x, 220, 820),
      y: clamp(ptBall.y, 400, 1100),
      r0: 36,
      rMax: 380,
      color: '#F59E0B',
    });

    // 6. Explicit End Ask Pill
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.1,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT YES / NO',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
