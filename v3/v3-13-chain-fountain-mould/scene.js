/* v3-13-chain-fountain-mould — Daylight Lab Table (useBloom:false) + Tall Glass Beaker + 35cm Gold Bead Fountain + Cyan Kick Vectors */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.5;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_SPILL = B.spill ? B.spill.start : 4.6;
  const T_FOUNTAIN = B.fountain ? B.fountain.start : 9.2;
  const T_KICK = B.kick_math ? B.kick_math.start : 13.8;
  const T_LOOP = B.loop ? B.loop.start : 18.5;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x9fb4c9, 0.012);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight lab scene: crisp specular gold & glass with zero bright glare clipping!
    envIntensity: 0.62,
    exposure: 0.94,
  });

  // ---------------- GLSL DAYLIGHT LAB SKY & STUDIO GRADIENT DOME ----------------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      void main() {
        float h = clamp(normalize(vPos).y, -0.3, 1.0);
        vec3 lower = vec3(0.32, 0.40, 0.50);
        vec3 mid = vec3(0.56, 0.68, 0.80);
        vec3 upper = vec3(0.28, 0.48, 0.72);
        vec3 col = h < 0.15
          ? mix(lower, mid, smoothstep(-0.3, 0.15, h))
          : mix(mid, upper, smoothstep(0.15, 0.95, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(55, 32, 24), skyMat));

  // ---------------- DAYLIGHT LABORATORY LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x6b4c35, 1.15);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(0xfff5e6, 2.0);
  sunKey.position.set(5, 12, 8);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(1024, 1024);
  sunKey.shadow.camera.left = -6; sunKey.shadow.camera.right = 6;
  sunKey.shadow.camera.top = 6; sunKey.shadow.camera.bottom = -6;
  scene.add(sunKey);

  const coolFill = new THREE.DirectionalLight(0x93c5fd, 0.9);
  coolFill.position.set(-7, 6, -4);
  scene.add(coolFill);

  // ---------------- OAK DAYLIGHT LAB BENCH + FLOOR CATCH TRAY ----------------
  function makeWoodTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#8b5a36';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3) {
      const tone = Math.round(Math.sin(y * 0.12) * 14 + Math.sin(y * 1.7) * 6);
      g.fillStyle = `rgb(${135 + tone}, ${86 + Math.round(tone * 0.65)}, ${50 + Math.round(tone * 0.45)})`;
      g.fillRect(0, y, 512, 2);
    }
    g.strokeStyle = 'rgba(40, 24, 12, 0.32)';
    g.lineWidth = 3;
    for (let y = 64; y < 512; y += 128) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }

  // Elevated Lab Table Slab on left-center supporting Beaker (top at y = 0.28)
  const labTable = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.18, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xa47148, map: makeWoodTex(), roughness: 0.58, metalness: 0.05 })
  );
  labTable.position.set(-0.55, 0.19, 0);
  labTable.castShadow = true;
  labTable.receiveShadow = true;
  scene.add(labTable);

  // Anodized Steel Table Legs down to floor (y = -0.60)
  const matSlate = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 });
  for (const [lx, lz] of [[-1.65, -0.9], [0.55, -0.9], [-1.65, 0.9], [0.55, 0.9]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.70, 0.10), matSlate);
    leg.position.set(lx, -0.25, lz);
    scene.add(leg);
  }

  // Lower Lab Floor
  const labFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75, metalness: 0.12 })
  );
  labFloor.rotation.x = -Math.PI / 2;
  labFloor.position.y = -0.60;
  labFloor.receiveShadow = true;
  scene.add(labFloor);

  // Steel Catch Tray on Floor to collect falling beads (+X side)
  const catchTray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.48, 0.14, 28),
    matSlate
  );
  catchTray.position.set(1.05, -0.53, 0);
  catchTray.receiveShadow = true;
  scene.add(catchTray);

  // ---------------- CALIBRATION HEIGHT RULER BOARD (-1.35) ----------------
  const BEAKER_X = -0.40;
  const BEAKER_BASE_Y = 0.28;
  const BEAKER_H = 1.75;
  const BEAKER_R = 0.50;
  const RIM_Y = BEAKER_BASE_Y + BEAKER_H; // 2.03
  const PEAK_35CM_Y = RIM_Y + 1.08;       // 3.11 (+35 cm above rim!)

  function makeRulerTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#1e293b';
    g.fillRect(0, 0, 256, 512);
    g.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    g.lineWidth = 2;
    g.strokeRect(4, 4, 248, 504);

    // Draw ticks from -20cm to +40cm relative to RIM_Y
    for (let cm = -20; cm <= 40; cm += 5) {
      const worldY = RIM_Y + (cm / 35) * 1.08;
      // Ruler plane covers worldY from 1.25 to 3.45 (span 2.20m)
      const py = 512 - ((worldY - 1.25) / 2.20) * 512;
      const isHighlight = cm === 0 || cm === 35;
      g.strokeStyle = cm === 35 ? '#06b6d4' : cm === 0 ? '#f59e0b' : 'rgba(203, 213, 225, 0.55)';
      g.lineWidth = isHighlight ? 5 : 2;
      g.beginPath();
      g.moveTo(140, py);
      g.lineTo(246, py);
      g.stroke();

      if (cm % 10 === 0 || cm === 35) {
        g.fillStyle = cm === 35 ? '#22d3ee' : cm === 0 ? '#fbbf24' : '#cbd5e1';
        g.font = 'bold 26px Consolas, monospace';
        g.fillText(cm === 0 ? 'RIM 0cm' : cm > 0 ? `+${cm}cm` : `${cm}cm`, 16, py + 9);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const rulerStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.15, 0.08), matSlate);
  rulerStand.position.set(-1.32, 1.85, -0.32);
  scene.add(rulerStand);

  const rulerBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 2.20),
    new THREE.MeshStandardMaterial({ map: makeRulerTex(), roughness: 0.45, metalness: 0.25 })
  );
  rulerBoard.position.set(-1.12, 2.35, -0.25);
  scene.add(rulerBoard);

  // Crisp cyan +35 cm datum laser rod extending gently toward arch peak
  const datumBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.55, 8),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.72 })
  );
  datumBar.rotation.z = Math.PI / 2;
  datumBar.position.set(-0.22, PEAK_35CM_Y, -0.20);
  scene.add(datumBar);

  // ---------------- TALL TRANSLUCENT GLASS BEAKER ----------------
  function makeBeakerMarksTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(248, 250, 252, 0.65)';
    g.fillStyle = 'rgba(248, 250, 252, 0.75)';
    g.lineWidth = 3;
    g.font = 'bold 22px Consolas, monospace';
    for (let i = 1; i <= 5; i++) {
      const y = 512 - i * 82;
      g.beginPath(); g.moveTo(210, y); g.lineTo(280, y); g.stroke();
      g.fillText(`${i * 200}mL`, 290, y + 7);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.06,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const beakerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(BEAKER_R, BEAKER_R, BEAKER_H, 40, 1, true),
    glassWallMat
  );
  beakerWall.position.set(BEAKER_X, BEAKER_BASE_Y + BEAKER_H * 0.5, 0);
  scene.add(beakerWall);

  const beakerMarks = new THREE.Mesh(
    new THREE.CylinderGeometry(BEAKER_R + 0.004, BEAKER_R + 0.004, BEAKER_H, 40, 1, true),
    new THREE.MeshBasicMaterial({ map: makeBeakerMarksTex(), transparent: true, opacity: 0.75, depthWrite: false })
  );
  beakerMarks.position.copy(beakerWall.position);
  beakerMarks.rotation.y = -Math.PI * 0.55;
  scene.add(beakerMarks);

  const beakerRim = new THREE.Mesh(
    new THREE.TorusGeometry(BEAKER_R, 0.028, 12, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.58 })
  );
  beakerRim.rotation.x = Math.PI / 2;
  beakerRim.position.set(BEAKER_X, RIM_Y, 0);
  scene.add(beakerRim);

  const beakerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(BEAKER_R + 0.02, BEAKER_R + 0.02, 0.06, 40),
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.1, transparent: true, opacity: 0.55 })
  );
  beakerBase.position.set(BEAKER_X, BEAKER_BASE_Y + 0.03, 0);
  scene.add(beakerBase);

  // ---------------- GOLD METALLIC BALL-CHAIN BEADS (COIL + ARCH + CATCH) ----------------
  const matGold = new THREE.MeshStandardMaterial({
    color: 0xe6b422,
    metalness: 0.90,
    roughness: 0.20,
  });
  const matGoldDark = new THREE.MeshStandardMaterial({
    color: 0xb48214,
    metalness: 0.88,
    roughness: 0.28,
  });

  // Packed Coiled Gold Bead Pile inside Beaker
  const COIL_N = 240;
  const beadGeo = new THREE.SphereGeometry(0.044, 14, 14);
  const coilMesh = new THREE.InstancedMesh(beadGeo, matGold, COIL_N);
  coilMesh.castShadow = true;
  scene.add(coilMesh);

  // Precompute spiral coil coordinates inside beaker
  const coilPts = [];
  for (let i = 0; i < COIL_N; i++) {
    const layer = Math.floor(i / 48);
    const inLayer = i % 48;
    const rad = 0.08 + ((inLayer % 16) / 16) * (BEAKER_R - 0.14);
    const ang = inLayer * 0.72 + layer * 1.1;
    coilPts.push({
      x: BEAKER_X + Math.cos(ang) * rad,
      y: BEAKER_BASE_Y + 0.09 + layer * 0.082 + (inLayer / 48) * 0.06,
      z: Math.sin(ang) * rad,
    });
  }

  // Catch Tray Coiled Heap on Floor (+1.05, -0.46)
  const CATCH_N = 80;
  const catchMesh = new THREE.InstancedMesh(beadGeo, matGold, CATCH_N);
  scene.add(catchMesh);

  // Active Fountain Loop: 136 Gold Beads + 135 Stiff Rod Links!
  const CHAIN_N = 136;
  const chainBeads = new THREE.InstancedMesh(beadGeo, matGold, CHAIN_N);
  chainBeads.castShadow = true;
  scene.add(chainBeads);

  const linkUnitGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.0, 8);
  const chainLinks = new THREE.InstancedMesh(linkUnitGeo, matGoldDark, CHAIN_N - 1);
  scene.add(chainLinks);

  // ---------------- CYAN UPWARD KICK FORCE VECTORS (RIGID ROD REACTION) ----------------
  const vectorGroup = new THREE.Group();
  const vecMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.2,
  });
  const vectors = [];
  for (let i = 0; i < 3; i++) {
    const ag = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 10), vecMat);
    shaft.position.y = 0.18;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.062, 0.15, 12), vecMat);
    head.position.y = 0.42;
    ag.add(shaft, head);
    vectorGroup.add(ag);
    vectors.push(ag);
  }
  scene.add(vectorGroup);

  // ---------------- SOFT LOOSE YARN COMPARISON STRAND (LOOP BEAT) ----------------
  const yarnMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.92,
    metalness: 0.02,
  });
  const yarnPts = [
    new THREE.Vector3(BEAKER_X + 0.16, 0.95, 0.14),
    new THREE.Vector3(BEAKER_X + 0.32, 1.58, 0.16),
    new THREE.Vector3(BEAKER_X + 0.44, RIM_Y + 0.01, 0.16),
    new THREE.Vector3(BEAKER_X + 0.50, RIM_Y + 0.055, 0.16),
    new THREE.Vector3(BEAKER_X + 0.58, RIM_Y + 0.01, 0.15),
    new THREE.Vector3(BEAKER_X + 0.78, 1.48, 0.13),
    new THREE.Vector3(0.78, 0.35, 0.10),
    new THREE.Vector3(0.92, -0.46, 0.08),
  ];
  const yarnMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yarnPts), 64, 0.036, 10, false),
    yarnMat
  );
  yarnMesh.castShadow = true;
  yarnMesh.visible = false;
  scene.add(yarnMesh);

  // Smooth C2-Continuous Catmull-Rom Mould Fountain Spline (reused in-place per frame!)
  const fPts = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ];
  const fountainCurve = new THREE.CatmullRomCurve3(fPts, false, 'centripetal', 0.5);

  function updateFountainCurve(liftFrac, pileTopY, phaseWave) {
    const yPeak = RIM_Y + 0.07 + liftFrac * (PEAK_35CM_Y - RIM_Y - 0.07);
    const xRim = BEAKER_X + BEAKER_R; // +0.10
    const xPeak = BEAKER_X + 0.46;    // +0.06
    const xFloor = 1.05;
    const xPick = BEAKER_X - 0.10 + Math.sin(phaseWave * 2.0) * 0.07;
    const zPick = Math.cos(phaseWave * 2.0) * 0.07;

    fPts[0].set(xPick, pileTopY, zPick);
    fPts[1].set(xPick + 0.04, (pileTopY + RIM_Y) * 0.52, zPick * 0.45);
    fPts[2].set(xPeak - 0.22, RIM_Y + Math.max(0.05, (yPeak - RIM_Y) * 0.55), 0.0);
    fPts[3].set(xPeak + 0.02, yPeak, 0.0);
    fPts[4].set(xPeak + 0.26, RIM_Y + Math.max(0.04, (yPeak - RIM_Y) * 0.58), 0.0);
    fPts[5].set(xRim + 0.68, 0.85, 0.0);
    fPts[6].set(xFloor, -0.45, 0.0);
  }

  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);
  const diffVec = new THREE.Vector3();
  const ptsCache = new Array(CHAIN_N);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Fountain Lift Height & Bead Stream Speed across beats
    // Frame t=0.00s starts ALREADY soaring at 35cm above rim with beads flying fast!
    let liftFrac = 1.0;
    let speed = 1.25;
    let pileFrac = 0.82;

    if (t < T_SPILL - 0.4) {
      // Hook: high 35cm levitating fountain already in mid-air!
      liftFrac = 0.94 + 0.06 * Math.sin(t * 4.2);
      speed = 1.35;
      pileFrac = 0.82;
    } else if (t < T_FOUNTAIN) {
      // Spill beat: reset cleanly to low rim tug -> accelerating upward!
      const u = clamp((t - T_SPILL) / (T_FOUNTAIN - T_SPILL), 0, 1);
      if (t < T_SPILL) {
        const dropU = easeInOutCubic((t - (T_SPILL - 0.4)) / 0.4);
        liftFrac = 0.96 * (1 - dropU) + 0.04 * dropU;
        speed = 0.35;
      } else {
        liftFrac = 0.04 + easeInOutCubic(u) * 0.96;
        speed = 0.45 + u * 0.95;
      }
      pileFrac = 0.92 - u * 0.16;
    } else {
      // Full +35cm self-sustaining Mould fountain!
      liftFrac = 1.0 + 0.02 * Math.sin(t * 3.8);
      speed = 1.40;
      pileFrac = 0.76 - 0.14 * clamp((t - T_FOUNTAIN) / (TOTAL_DUR - T_FOUNTAIN), 0, 1);
    }

    const activeCoilCount = Math.round(COIL_N * pileFrac);
    const pileTopY = coilPts[Math.max(10, activeCoilCount - 1)].y;

    for (let i = 0; i < COIL_N; i++) {
      if (i < activeCoilCount) {
        const p = coilPts[i];
        // Subtle vibrational stir near top layer as links whip up
        const topJitter = i > activeCoilCount - 16 ? Math.sin(t * 24 + i) * 0.012 : 0;
        dummy.position.set(p.x + topJitter, p.y, p.z + topJitter);
        dummy.scale.setScalar(1.0);
      } else {
        dummy.scale.setScalar(0.0001);
      }
      dummy.updateMatrix();
      coilMesh.setMatrixAt(i, dummy.matrix);
    }
    coilMesh.instanceMatrix.needsUpdate = true;

    // Update Catch Tray heap
    const catchFill = clamp(0.35 + (1 - pileFrac) * 2.2, 0.35, 1.0);
    const activeCatch = Math.round(CATCH_N * catchFill);
    for (let i = 0; i < CATCH_N; i++) {
      if (i < activeCatch) {
        const r = 0.04 + ((i % 16) / 16) * 0.38;
        const a = i * 1.45;
        const h = Math.floor(i / 16) * 0.055;
        dummy.position.set(1.05 + Math.cos(a) * r, -0.45 + h, Math.sin(a) * r);
        dummy.scale.setScalar(1.0);
      } else {
        dummy.scale.setScalar(0.0001);
      }
      dummy.updateMatrix();
      catchMesh.setMatrixAt(i, dummy.matrix);
    }
    catchMesh.instanceMatrix.needsUpdate = true;

    // Compute exact positions along smooth C2 Catmull-Rom Mould arch
    updateFountainCurve(liftFrac, pileTopY, t * 4.5);
    const stepShift = (t * speed * 0.35) % (1 / CHAIN_N);
    for (let i = 0; i < CHAIN_N; i++) {
      const s = clamp((i / (CHAIN_N - 1)) + stepShift * 0.85, 0, 1);
      const pt = fountainCurve.getPoint(s);
      ptsCache[i] = pt;
      dummy.position.copy(pt);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1.0);
      dummy.updateMatrix();
      chainBeads.setMatrixAt(i, dummy.matrix);
    }
    chainBeads.instanceMatrix.needsUpdate = true;

    // Rigid rod links connecting consecutive gold beads
    for (let i = 0; i < CHAIN_N - 1; i++) {
      const a = ptsCache[i];
      const b = ptsCache[i + 1];
      diffVec.subVectors(b, a);
      const len = diffVec.length();
      dummy.position.copy(a).addScaledVector(diffVec, 0.5);
      dummy.quaternion.setFromUnitVectors(upVec, diffVec.normalize());
      dummy.scale.set(1, len, 1);
      dummy.updateMatrix();
      chainLinks.setMatrixAt(i, dummy.matrix);
    }
    chainLinks.instanceMatrix.needsUpdate = true;

    // Cyan Upward Reaction Kick Vectors inside beaker at pickup pivot
    const vecStrength = t >= T_KICK ? 1.15 : t < T_SPILL ? 0.85 : clamp(liftFrac, 0.2, 1.0);
    const pBase = ptsCache[0];
    for (let i = 0; i < vectors.length; i++) {
      const pulse = ((t * 1.9 + i * 0.33) % 1.0);
      const ox = (i - 1) * 0.14;
      vectors[i].position.set(pBase.x + ox, pBase.y + 0.04 + pulse * 0.24, pBase.z + 0.10);
      vectors[i].scale.setScalar(vecStrength * (0.75 + 0.35 * Math.sin(pulse * Math.PI)));
    }

    // Soft Yarn Comparison in Loop beat
    yarnMesh.visible = t >= T_LOOP;

    // 2. Cinema Camera Choreography (all geometry framed comfortably inside 9:16!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_SPILL) {
      const u = easeInOutCubic(t / T_SPILL);
      camPos.set(-0.2 + u * 0.5, 2.25 - u * 0.25, 8.6 - u * 0.4);
      camLook.set(0.05, 1.55, 0.0);
    } else if (t < T_FOUNTAIN) {
      // Track rising arch upward above glass beaker rim
      const u = easeInOutCubic((t - T_SPILL) / (T_FOUNTAIN - T_SPILL));
      camPos.set(0.3 - u * 0.2, 2.0 + u * 0.4, 8.2 - u * 0.6);
      camLook.set(0.05, 1.55 + u * 0.35, 0.0);
    } else if (t < T_KICK) {
      // Dynamic orbit showcasing the +35cm floating arch in crisp daylight!
      const u = clamp((t - T_FOUNTAIN) / (T_KICK - T_FOUNTAIN), 0, 1);
      const ang = Math.sin(u * Math.PI) * 0.36;
      camPos.set(0.1 + Math.sin(ang) * 3.0, 2.4 + u * 0.2, 7.6);
      camLook.set(0.05, 1.90, 0.0);
    } else if (t < T_LOOP) {
      // Macro close-up into the clear glass beaker showing coiled beads + upward cyan kick vectors!
      const u = easeInOutCubic((t - T_KICK) / (T_LOOP - T_KICK));
      camPos.set(-0.35 + u * 0.4, 1.35 + u * 0.15, 4.6 + u * 0.5);
      camLook.set(BEAKER_X + 0.05, pileTopY + 0.30, 0.0);
    } else {
      // Pull cleanly back to compare soaring 35cm Gold Fountain vs 0cm Flat-Draping Yarn!
      const u = easeOutCubic((t - T_LOOP) / 1.4);
      camPos.set(0.05 - u * 0.15, 1.50 + u * 0.70, 5.1 + u * 3.8);
      camLook.set(-0.15 + u * 0.22, 1.15 + u * 0.45, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.16);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'FALLING CHAIN BEADS',
      line2: 'WHY DO THEY LEAP UP?',
      accent: '#06B6D4',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      const cmHeight = Math.round(liftFrac * 35);
      let title = 'FOUNTAIN HEIGHT ABOVE RIM';
      let val = `+${cmHeight} cm LEVITATING`;
      let accent = '#06B6D4';
      if (t >= T_KICK && t < T_LOOP) {
        title = 'RIGID ROD LEVERAGE';
        val = 'UPWARD KICK FORCE ↑';
        accent = '#22D3EE';
      } else if (t >= T_LOOP) {
        title = 'GOLD CHAIN vs SOFT YARN';
        val = '+35 cm vs 0 cm';
        accent = '#F59E0B';
      }
      V3Hud.drawCornerReadout(stage, 'fountain-hud', title, val, accent, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_FOUNTAIN && t < T_KICK) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(BEAKER_X + 0.42, PEAK_35CM_Y, 0), {
        id: 'pin-peak',
        label: '+35cm ABOVE RIM!',
        accent: '#06B6D4',
        ox: 10,
        oy: -80,
        minY: 360,
      });
    } else if (t >= T_KICK && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(pBase.x, pBase.y + 0.35, 0.1), {
        id: 'pin-kick',
        label: 'STIFF LINK KICKS UP',
        accent: '#22D3EE',
        ox: 20,
        oy: -95,
        minY: 360,
      });
    } else if (t >= T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(BEAKER_X + 0.50, RIM_Y + 0.055, 0.22), {
        id: 'pin-yarn',
        label: 'YARN: 0cm DRAPE',
        accent: '#FB7185',
        ox: 55,
        oy: -65,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
