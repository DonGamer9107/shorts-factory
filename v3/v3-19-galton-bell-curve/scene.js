/* v3-19-galton-bell-curve — Glass-Front 10-Row Chrome-Peg Galton Board + 300 Deterministic Spheres + Gaussian Bell */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 25.77;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_PINS = beatStart('pins', 5.94);
  const T_COMBINE = beatStart('combine', 10.89);
  const T_GAUSS = beatStart('gaussian', 16.07);
  const T_LOOP = beatStart('loop', 21.12);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x070b14, 0.017);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.16,
    bloomRadius: 0.30,
    bloomThreshold: 0.92,
    envIntensity: 0.58,
  });

  // ---------------- STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff1d6, 1.9);
  key.position.set(7, 11, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.45);
  cyanRim.position.set(-8, 7, -3);
  scene.add(cyanRim);

  const bellGlowLight = new THREE.PointLight(0xfbbf24, 1.2, 8, 1.8);
  bellGlowLight.position.set(0, 0.8, 2.2);
  scene.add(bellGlowLight);

  // Gridded Slate Lab Floor
  function makeFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0e1525';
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
    t.repeat.set(16, 16);
    return t;
  }
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({ color: 0x162033, map: makeFloorTex(), roughness: 0.42, metalness: 0.48 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.75;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------- GALTON BOARD CABINET (PIVOTED AT BASE FOR BEAT 5 TILT) ----------------
  const boardPivot = new THREE.Group();
  boardPivot.position.set(0, -1.65, 0);
  scene.add(boardPivot);

  const DX = 0.36;
  const DY = 0.245;
  const SLOTS = 11;
  const ROWS = 10;
  const Y_FLOOR = 0.28;
  const SLOT_H = 2.18;
  const Y_SLOT_TOP = Y_FLOOR + SLOT_H; // 2.46
  const Y_ROW9 = 2.68;
  const Y_ROW0 = Y_ROW9 + (ROWS - 1) * DY; // 4.885
  const R_BALL = 0.056;
  const BOARD_W = SLOTS * DX + 0.36; // 4.32
  const CAVITY_W = SLOTS * DX; // 3.96

  // Brushed dark titanium chassis
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.90 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.24, metalness: 0.88 });
  const backMat = new THREE.MeshStandardMaterial({ color: 0x050912, roughness: 0.88, metalness: 0.15 });

  // Back plate
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W, 5.75, 0.08), backMat);
  backPlate.position.set(0, 2.92, -0.26);
  backPlate.receiveShadow = true;
  boardPivot.add(backPlate);

  // Subtle vertical slot markings on backplate
  for (let k = 0; k < SLOTS; k++) {
    const sx = (k - 5) * DX;
    const isCenter = k === 5;
    const stripe = new THREE.Mesh(
      new THREE.PlaneGeometry(0.025, SLOT_H),
      new THREE.MeshBasicMaterial({
        color: isCenter ? 0xfbbf24 : 0x38bdf8,
        transparent: true,
        opacity: isCenter ? 0.22 : 0.08,
      })
    );
    stripe.position.set(sx, Y_FLOOR + SLOT_H * 0.5, -0.215);
    boardPivot.add(stripe);
  }

  // Left, Right, Bottom, Top rails
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.75, 0.58), frameMat);
  leftRail.position.set(-CAVITY_W * 0.5 - 0.09, 2.92, 0.0);
  leftRail.castShadow = true;
  const rightRail = leftRail.clone();
  rightRail.position.x = CAVITY_W * 0.5 + 0.09;

  const baseRail = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W + 0.24, 0.28, 0.68), frameMat);
  baseRail.position.set(0, 0.14, 0.0);
  baseRail.castShadow = true;
  baseRail.receiveShadow = true;

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(BOARD_W + 0.10, 0.18, 0.58), frameMat);
  topRail.position.set(0, 5.78, 0.0);
  boardPivot.add(leftRail, rightRail, baseRail, topRail);

  // Brass top hopper funnel guiding spheres onto Row 0 center peg (x=0)
  const funnelGeo = new THREE.BoxGeometry(1.95, 0.11, 0.44);
  const fL = new THREE.Mesh(funnelGeo, brassMat);
  fL.position.set(-1.08, 5.36, 0.0);
  fL.rotation.z = -0.32;
  const fR = new THREE.Mesh(funnelGeo, brassMat);
  fR.position.set(1.08, 5.36, 0.0);
  fR.rotation.z = 0.32;
  boardPivot.add(fL, fR);

  // Top hopper collar throat
  const throatL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.44), brassMat);
  throatL.position.set(-0.11, 5.08, 0.0);
  const throatR = throatL.clone();
  throatR.position.x = 0.11;
  boardPivot.add(throatL, throatR);

  // 10 vertical collector slot dividers
  const divGeo = new THREE.BoxGeometry(0.032, SLOT_H, 0.46);
  const divCapGeo = new THREE.BoxGeometry(0.044, 0.04, 0.48);
  for (let d = 0; d < SLOTS - 1; d++) {
    const dx = (d - 4.5) * DX;
    const wall = new THREE.Mesh(divGeo, trimMat);
    wall.position.set(dx, Y_FLOOR + SLOT_H * 0.5, 0.0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    const cap = new THREE.Mesh(divCapGeo, brassMat);
    cap.position.set(dx, Y_SLOT_TOP, 0.0);
    boardPivot.add(wall, cap);
  }

  // 10 Staggered Chrome Peg Rows (InstancedMesh with per-peg bounce flash!)
  const pegs = [];
  for (let r = 0; r < ROWS; r++) {
    const py = Y_ROW0 - r * DY;
    if (r % 2 === 0) {
      for (let m = -5; m <= 5; m++) {
        pegs.push({ r, x: m * DX, y: py });
      }
    } else {
      for (let m = -5; m <= 4; m++) {
        pegs.push({ r, x: (m + 0.5) * DX, y: py });
      }
    }
  }
  const pegGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.44, 14);
  pegGeo.rotateX(Math.PI / 2);
  const pegMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x0f172a,
    emissiveIntensity: 0.35,
    roughness: 0.14,
    metalness: 0.94,
  });
  const pegMesh = new THREE.InstancedMesh(pegGeo, pegMat, pegs.length);
  pegMesh.castShadow = true;
  const dummy = new THREE.Object3D();
  const cPegIdle = new THREE.Color(0x7c8ea4);
  const cPegHitGold = new THREE.Color(0xfbbf24);
  const cPegHitCyan = new THREE.Color(0x38bdf8);
  pegs.forEach((p, i) => {
    dummy.position.set(p.x, p.y, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    pegMesh.setMatrixAt(i, dummy.matrix);
    pegMesh.setColorAt(i, cPegIdle);
  });
  pegMesh.instanceMatrix.needsUpdate = true;
  if (pegMesh.instanceColor) pegMesh.instanceColor.needsUpdate = true;
  boardPivot.add(pegMesh);

  // Build quick lookup from (row, x) -> peg index for bounce flashing
  const pegIndexMap = new Map();
  pegs.forEach((p, i) => {
    pegIndexMap.set(`${p.r}:${Math.round(p.x / (DX * 0.5))}`, i);
  });

  // Sleek Glass Front Pane + Trim Bezel
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(CAVITY_W + 0.06, 5.42),
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.045,
      roughness: 0.22,
      metalness: 0.05,
      depthWrite: false,
    })
  );
  glassPane.position.set(0, 2.98, 0.255);
  boardPivot.add(glassPane);

  // 4 Corner stainless glass clamps
  const boltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.08, 12);
  boltGeo.rotateX(Math.PI / 2);
  for (const bx of [-CAVITY_W * 0.5 - 0.09, CAVITY_W * 0.5 + 0.09]) {
    for (const by of [0.42, 5.54]) {
      const bolt = new THREE.Mesh(boltGeo, trimMat);
      bolt.position.set(bx, by, 0.29);
      boardPivot.add(bolt);
    }
  }

  // ---------------- DETERMINISTIC 300-BALL PRE-SIMULATION (SEED 602) ----------------
  function makeRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  const rng = makeRng(602);
  const N_BALLS = 300;
  const balls = [];
  const slotCounts = new Array(SLOTS).fill(0);
  const STEP_DUR = 0.125; // per peg row
  const DROP_FALL = 0.18;

  for (let i = 0; i < N_BALLS; i++) {
    // Spread first 34 spheres early so Frame 0 already shows active mid-board cascade + starter stacks!
    let tDrop;
    if (i < 34) {
      tDrop = -2.45 + (i / 34) * 7.25;
    } else {
      const u = (i - 34) / (N_BALLS - 34);
      const tSpanEnd = Math.max(17.2, T_GAUSS + 1.45);
      tDrop = 4.80 + u * (tSpanEnd - 4.80);
    }

    const dirs = [];
    let xSteps = 0; // units of DX * 0.5
    const hitPegs = [];
    for (let r = 0; r < ROWS; r++) {
      const pIdx = pegIndexMap.get(`${r}:${xSteps}`);
      hitPegs.push({ tHit: tDrop + DROP_FALL + r * STEP_DUR, pegIdx: pIdx !== undefined ? pIdx : -1 });
      const goRight = rng() < 0.5 ? 1 : -1;
      dirs.push(goRight);
      xSteps += goRight;
    }

    const slotIdx = Math.round((xSteps + ROWS) * 0.5); // 0..10
    const countInSlot = slotCounts[slotIdx];
    slotCounts[slotIdx]++;

    // 2 across X * 2 deep Z = 4 spheres per layer inside slot
    const layer = Math.floor(countInSlot / 4);
    const sub = countInSlot % 4;
    const subX = (sub % 2 === 0 ? -1 : 1) * 0.068 + (layer % 2 === 0 ? 0.012 : -0.012);
    const subZ = (sub < 2 ? 1 : -1) * 0.072;

    const slotCenterX = (slotIdx - 5) * DX;
    const stackX = slotCenterX + subX;
    const stackY = Y_FLOOR + R_BALL + layer * 0.104;
    const stackZ = subZ;

    // Speed up fall duration slightly as balls fill up column
    const exitY = Y_ROW9 - DY * 0.85;
    const fallDist = Math.max(0.15, exitY - stackY);
    const slotDropDur = 0.16 + 0.11 * Math.sqrt(fallDist / 2.0);
    const tPegStart = tDrop + DROP_FALL;
    const tLeavePegs = tPegStart + ROWS * STEP_DUR;
    const tSettle = tLeavePegs + slotDropDur;

    const isOuter = slotIdx <= 2 || slotIdx >= 8 || (i % 5 === 0);
    balls.push({
      tDrop,
      tPegStart,
      tLeavePegs,
      tSettle,
      dirs,
      hitPegs,
      slotIdx,
      slotCenterX,
      stackX,
      stackY,
      stackZ,
      isOuter,
      zJitter: (rng() - 0.5) * 0.08,
    });
  }

  // Build 300-sphere InstancedMesh
  const ballGeo = new THREE.SphereGeometry(R_BALL, 14, 12);
  const ballMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x1a1203,
    emissiveIntensity: 0.18,
    roughness: 0.20,
    metalness: 0.86,
  });
  const ballMesh = new THREE.InstancedMesh(ballGeo, ballMat, N_BALLS);
  ballMesh.castShadow = true;
  const cGold = new THREE.Color(0xf59e0b);
  const cCyan = new THREE.Color(0x0ea5e9);
  const cGoldBright = new THREE.Color(0xfbbf24);

  for (let i = 0; i < N_BALLS; i++) {
    const col = balls[i].isOuter ? cCyan : (i % 3 === 0 ? cGoldBright : cGold);
    ballMesh.setColorAt(i, col);
  }
  if (ballMesh.instanceColor) ballMesh.instanceColor.needsUpdate = true;
  boardPivot.add(ballMesh);

  // ---------------- OVERLAID GLOWING GAUSSIAN BELL CURVE ----------------
  function makeBellMesh(colorHex, opacityInit, xShift) {
    const pts = [];
    const SAMPLES = 72;
    const sigma = Math.sqrt(ROWS * 0.25) * DX; // 0.569m exact binomial std dev
    const peakH = 1.94;
    for (let s = 0; s <= SAMPLES; s++) {
      const u = s / SAMPLES;
      const bx = -5.45 * DX + u * (10.9 * DX);
      const by = Y_FLOOR + 0.04 + peakH * Math.exp(-0.5 * Math.pow((bx - xShift) / sigma, 2));
      pts.push(new THREE.Vector3(bx, by, 0.29));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 80, 0.032, 10, false);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: opacityInit,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.visible = opacityInit > 0.02;
    return m;
  }

  const bellCurveMesh = makeBellMesh(0xfde047, 0.0, 0.0);
  const bellHaloMesh = makeBellMesh(0x38bdf8, 0.0, 0.0);
  bellHaloMesh.scale.set(1, 1, 1.3);
  bellHaloMesh.position.z = -0.01;
  boardPivot.add(bellCurveMesh, bellHaloMesh);

  // Shifted ghost curve for Beat 5 (5 deg tilt)
  const tiltedBellMesh = makeBellMesh(0x22d3ee, 0.0, 0.34);
  tiltedBellMesh.position.z = 0.02;
  boardPivot.add(tiltedBellMesh);

  // Subtle combination highlight arcs (center path vs rare right edge path during combine beat)
  function makePathRibbon(points, colorHex) {
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 44, 0.018, 8, false);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.0, depthWrite: false });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    return m;
  }
  const edgePathArc = makePathRibbon([
    new THREE.Vector3(0, Y_ROW0, 0.275),
    new THREE.Vector3(2.2 * DX, Y_ROW0 - 4.4 * DY, 0.275),
    new THREE.Vector3(4.5 * DX, Y_ROW9, 0.275),
    new THREE.Vector3(5.0 * DX, Y_FLOOR + 0.35, 0.275),
  ], 0x38bdf8);
  const centerPathArc = makePathRibbon([
    new THREE.Vector3(0, Y_ROW0, 0.275),
    new THREE.Vector3(-0.4 * DX, Y_ROW0 - 3 * DY, 0.275),
    new THREE.Vector3(0.4 * DX, Y_ROW0 - 6 * DY, 0.275),
    new THREE.Vector3(0.0, Y_FLOOR + 1.85, 0.275),
  ], 0xfbbf24);
  boardPivot.add(edgePathArc, centerPathArc);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  const pegFlash = new Float32Array(pegs.length);

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // Reset peg flash intensities
    pegFlash.fill(0);

    let droppedCount = 0;
    let settledCount = 0;

    for (let i = 0; i < N_BALLS; i++) {
      const b = balls[i];
      if (t < b.tDrop) {
        // Waiting quietly stacked in upper brass hopper
        const rowH = Math.floor((i % 24) / 6);
        const colH = (i % 6) - 2.5;
        dummy.position.set(colH * 0.13, 5.45 + rowH * 0.11, ((i % 3) - 1) * 0.08);
        dummy.scale.setScalar(0.88);
        dummy.updateMatrix();
        ballMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      droppedCount++;

      // Light up recently hit pegs
      for (let h = 0; h < b.hitPegs.length; h++) {
        const hp = b.hitPegs[h];
        const dtHit = t - hp.tHit;
        if (dtHit >= 0 && dtHit < 0.22 && hp.pegIdx >= 0) {
          const fl = 1 - dtHit / 0.22;
          if (fl > pegFlash[hp.pegIdx]) pegFlash[hp.pegIdx] = fl;
        }
      }

      if (t < b.tPegStart) {
        // Dropping cleanly down funnel throat onto Row 0 center peg
        const u = clamp((t - b.tDrop) / (b.tPegStart - b.tDrop), 0, 1);
        const bx = (i % 3 - 1) * 0.02 * (1 - u);
        const by = 5.30 + (Y_ROW0 + 0.09 - 5.30) * (u * u);
        dummy.position.set(bx, by, b.zJitter * 0.5);
        dummy.scale.setScalar(1.0);
      } else if (t < b.tLeavePegs) {
        // Bouncing step-by-step across the 10 staggered chrome peg rows!
        const elapsed = t - b.tPegStart;
        const r = Math.min(ROWS - 1, Math.floor(elapsed / STEP_DUR));
        const u = (elapsed - r * STEP_DUR) / STEP_DUR;
        let xAccum = 0;
        for (let prev = 0; prev < r; prev++) xAccum += b.dirs[prev];
        const x0 = xAccum * (DX * 0.5);
        const x1 = (xAccum + b.dirs[r]) * (DX * 0.5);
        const y0 = Y_ROW0 - r * DY + 0.085;
        const y1 = Y_ROW0 - (r + 1) * DY + 0.085;
        const bx = x0 + (x1 - x0) * u;
        const arc = 0.088 * 4 * u * (1 - u);
        const by = y0 + (y1 - y0) * (u * u * 0.65 + u * 0.35) + arc;
        dummy.position.set(bx, by, b.zJitter);
        dummy.scale.setScalar(1.0);
      } else if (t < b.tSettle) {
        // Falling into vertical collector slot toward exact column top
        const u = clamp((t - b.tLeavePegs) / (b.tSettle - b.tLeavePegs), 0, 1);
        const startY = Y_ROW9 - DY + 0.085;
        const bx = b.slotCenterX + (b.stackX - b.slotCenterX) * u;
        const by = startY + (b.stackY - startY) * (u * u);
        const bz = b.zJitter + (b.stackZ - b.zJitter) * u;
        dummy.position.set(bx, by, bz);
        dummy.scale.setScalar(1.0);
      } else {
        settledCount++;
        const dtS = t - b.tSettle;
        const bounce = dtS < 0.16 ? Math.abs(Math.sin(dtS * Math.PI * 6.5)) * 0.045 * (1 - dtS / 0.16) : 0;
        dummy.position.set(b.stackX, b.stackY + bounce, b.stackZ);
        dummy.scale.setScalar(1.0);
      }
      dummy.updateMatrix();
      ballMesh.setMatrixAt(i, dummy.matrix);
    }
    ballMesh.instanceMatrix.needsUpdate = true;

    // Apply peg hit-glow colors
    const cTmp = new THREE.Color();
    for (let p = 0; p < pegs.length; p++) {
      const fl = pegFlash[p];
      if (fl > 0.02) {
        cTmp.copy(cPegIdle).lerp(p % 2 === 0 ? cPegHitGold : cPegHitCyan, fl);
        pegMesh.setColorAt(p, cTmp);
      } else {
        pegMesh.setColorAt(p, cPegIdle);
      }
    }
    if (pegMesh.instanceColor) pegMesh.instanceColor.needsUpdate = true;

    // Combination guide lines during T_COMBINE..T_GAUSS
    const combU = t >= T_COMBINE && t < T_GAUSS + 1.2
      ? Math.sin(clamp((t - T_COMBINE) / (T_GAUSS + 1.2 - T_COMBINE), 0, 1) * Math.PI)
      : 0;
    edgePathArc.material.opacity = 0.78 * combU;
    centerPathArc.material.opacity = 0.78 * combU;
    edgePathArc.visible = combU > 0.03;
    centerPathArc.visible = combU > 0.03;

    // Overlaid glowing Gaussian Bell Curve builds cleanly in Act II/III (plus subtle Frame 0 preview outline!)
    const hookCurve = t < 2.3 ? 0.38 * Math.sin((t / 2.3) * Math.PI) : 0.0;
    const gaussU = clamp((t - (T_GAUSS - 2.2)) / 2.8, 0, 1);
    const bellAlpha = Math.max(hookCurve, easeOutCubic(gaussU) * 0.94);
    bellCurveMesh.material.opacity = bellAlpha;
    bellHaloMesh.material.opacity = bellAlpha * 0.38;
    bellCurveMesh.visible = bellAlpha > 0.02;
    bellHaloMesh.visible = bellAlpha > 0.02;

    // Beat 5: Tilt entire board 5 degrees right & reveal shifted curve!
    const tiltU = t >= T_LOOP ? easeInOutCubic((t - T_LOOP) / 1.4) : 0;
    boardPivot.rotation.z = -tiltU * (5.0 * Math.PI / 180);
    const tiltOp = tiltU * (0.65 + 0.25 * Math.sin(t * 7));
    tiltedBellMesh.material.opacity = tiltOp;
    tiltedBellMesh.visible = tiltOp > 0.02;
    bellGlowLight.intensity = 1.0 + 1.1 * bellAlpha;

    // ---------------- 9:16 CINEMA CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_PINS) {
      // Wide-medium hero view: entire Galton board cleanly inside 9:16 below HUD
      const u = easeInOutCubic(t / T_PINS);
      camPos.set(-1.15 + u * 0.45, 2.05 - u * 0.15, 12.2 - u * 1.1);
      camLook.set(0.0, 1.45, 0.0);
    } else if (t < T_COMBINE) {
      // Push closer onto the 10 staggered chrome peg rows bouncing spheres 50/50
      const u = easeInOutCubic((t - T_PINS) / 1.6);
      camPos.set(-0.70 + u * 1.25, 2.45 + u * 0.25, 11.1 - u * 3.1);
      camLook.set(0.0, 2.25, 0.0);
    } else if (t < T_GAUSS) {
      // Pull slightly right & pan down to watch center vs outer edge combinations build
      const u = easeInOutCubic((t - T_COMBINE) / 1.8);
      camPos.set(0.55 - u * 0.95, 2.70 - u * 1.60, 8.0 + u * 1.4);
      camLook.set(0.0, 2.25 - u * 1.55, 0.0);
    } else if (t < T_LOOP) {
      // Frame the 11 stacked collector columns + glowing Gaussian curve directly
      const u = easeOutCubic((t - T_GAUSS) / 1.6);
      camPos.set(-0.40 + u * 0.80, 0.95 - u * 0.10, 9.4 + u * 0.5);
      camLook.set(0.0, 0.25, 0.0);
    } else {
      // Pull out cleanly to show full board tilting 5 degrees right
      const u = easeOutCubic((t - T_LOOP) / 1.4);
      camPos.set(0.40 - u * 1.10, 0.85 + u * 1.05, 9.9 + u * 2.3);
      camLook.set(0.0, 0.25 + u * 1.15, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '300 RANDOM DROPS',
      line2: 'ONE EXACT BELL CURVE?',
      accent: '#FBBF24',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.85) {
      const a = clamp((t - 2.85) / 0.35, 0, 1);
      V3Hud.drawCornerReadout(
        stage,
        'ball-hud',
        'SETTLED SPHERES',
        `${settledCount} / 300`,
        '#FBBF24',
        72,
        205,
        a
      );
      if (t >= T_GAUSS) {
        V3Hud.drawCornerReadout(
          stage,
          'gauss-hud',
          t >= T_LOOP ? 'BOARD TILT' : 'DISTRIBUTION',
          t >= T_LOOP ? '5.0° RIGHT SHIFT' : 'GAUSSIAN FIT',
          '#38BDF8',
          72,
          300,
          clamp((t - T_GAUSS) / 0.4, 0, 1)
        );
      }
    }

    if (t >= T_PINS && t < T_COMBINE) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, Y_ROW0 - 1.65 - 3 * DY, 0.2), {
        id: 'pin-5050',
        label: '50 / 50 PEG FLIP',
        accent: '#38BDF8',
        ox: 140,
        oy: -60,
        minY: 420,
      });
    } else if (t >= T_COMBINE && t < T_GAUSS) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(4.6 * DX, Y_FLOOR + 0.5 - 1.65, 0.2), {
        id: 'pin-rare',
        label: '1 IN 1,024 EDGE',
        accent: '#38BDF8',
        ox: -120,
        oy: -70,
        minY: 420,
      });
    } else if (t >= T_GAUSS && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, Y_FLOOR + 2.0 - 1.65, 0.3), {
        id: 'pin-bell',
        label: 'GAUSSIAN CURVE',
        accent: '#FBBF24',
        ox: 0,
        oy: -90,
        minY: 420,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
