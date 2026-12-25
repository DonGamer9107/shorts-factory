/* v3-04-cantilever-block-overhang — Architectural Studio + Harmonic 6-Brick Overhang + X-Ray COM Plumb Line */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic, easeOutBack } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.53;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_SETUP = B.setup ? B.setup.start : 5.47;
  const T_XRAY = B.xray ? B.xray.start : 10.23;
  const T_PAYOFF = B.payoff ? B.payoff.start : 15.19;
  const T_LOOP = B.loop ? B.loop.start : 20.09;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c111b);
  scene.fog = new THREE.FogExp2(0x0c111b, 0.022);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.24,
    bloomRadius: 0.36,
    bloomThreshold: 0.88,
    envIntensity: 0.72,
    exposure: 1.0,
  });

  // ---------------- STUDIO ARCHITECTURAL LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff1d6, 2.3);
  key.position.set(4.5, 11.5, 8.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -6; key.shadow.camera.right = 6;
  key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.65);
  cyanRim.position.set(-7.5, 5.5, -5.0);
  scene.add(cyanRim);

  const warmFill = new THREE.PointLight(0xf59e0b, 4.5, 10, 1.7);
  warmFill.position.set(1.2, 2.0, 2.4);
  scene.add(warmFill);

  // ---------------- ARCHITECTURAL FLOOR & MEASUREMENT GRID ----------------
  function makeStudioGridTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#111827';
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
    t.repeat.set(12, 12);
    return t;
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, map: makeStudioGridTex(), roughness: 0.45, metalness: 0.35 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.35;
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle architectural drafting backdrop wall with millimeter ticks
  function makeRulerWallTex() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0e1523';
    g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    g.lineWidth = 2;
    for (let x = 0; x <= 1024; x += 32) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
    }
    for (let y = 0; y <= 512; y += 32) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke();
    }
    // Subtle cliff datum vertical line at center x=512
    g.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(512, 0); g.lineTo(512, 512); g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 18),
    new THREE.MeshStandardMaterial({ map: makeRulerWallTex(), roughness: 0.8, metalness: 0.1 })
  );
  backWall.position.set(0.0, 2.2, -2.2);
  scene.add(backWall);

  // ---------------- CLIFF PEDESTAL (x <= 0.0) ----------------
  function makeStoneTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#263244';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 650; i++) {
      const v = 34 + ((i * 29) % 30);
      g.fillStyle = `rgb(${v}, ${v + 8}, ${v + 18})`;
      g.fillRect((i * 83) % 506, (i * 59) % 506, 5 + (i % 7), 4 + (i % 6));
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const CLIFF_W = 4.2;
  const CLIFF_H = 2.35;
  const cliffMesh = new THREE.Mesh(
    new THREE.BoxGeometry(CLIFF_W, CLIFF_H, 1.55),
    new THREE.MeshStandardMaterial({ color: 0x3b485c, map: makeStoneTex(), roughness: 0.82, metalness: 0.12 })
  );
  cliffMesh.position.set(-CLIFF_W * 0.5, -CLIFF_H * 0.5, 0);
  cliffMesh.castShadow = true;
  cliffMesh.receiveShadow = true;
  scene.add(cliffMesh);

  // Precision machined brass datum edge strip at x = 0.0
  const cliffLip = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.09, 1.58),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.35, metalness: 0.86, roughness: 0.22 })
  );
  cliffLip.position.set(-0.04, -0.045, 0);
  scene.add(cliffLip);

  // Vertical glowing cyan Cliff-Edge Laser Datum Plane at x = 0 (cleanly spanning cliff & stack height)
  const cliffLaser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 3.8, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
  );
  cliffLaser.position.set(0, -0.35, 0.72);
  scene.add(cliffLaser);

  // ---------------- TEXTURED OAK & BRUSHED BRASS CANTILEVER BLOCKS ----------------
  function makeWoodTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#9c6334';
    g.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 5) {
      g.fillStyle = y % 10 === 0 ? 'rgba(65, 36, 14, 0.24)' : 'rgba(195, 138, 84, 0.16)';
      g.fillRect(0, y, 512, 3);
    }
    g.strokeStyle = 'rgba(42, 22, 8, 0.35)';
    g.lineWidth = 4;
    g.strokeRect(2, 2, 508, 252);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeBrassTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#c89228';
    g.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 4) {
      g.fillStyle = y % 8 === 0 ? 'rgba(255, 236, 179, 0.14)' : 'rgba(92, 60, 12, 0.14)';
      g.fillRect(0, y, 512, 2);
    }
    g.strokeStyle = 'rgba(254, 240, 138, 0.35)';
    g.lineWidth = 4;
    g.strokeRect(2, 2, 508, 252);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const woodTex = makeWoodTex();
  const brassTex = makeBrassTex();

  const N_BLOCKS = 6;
  const BLK_L = 1.66;
  const BLK_H = 0.255;
  const BLK_D = 0.74;
  const SAFETY = 0.96;

  // Compute harmonic overhang positions (index 0 = TOP block #1, index 5 = BOTTOM block #6)
  // Step delta_k = SAFETY * BLK_L / (2 * k) for k = 1..6
  const rightEdges = new Array(N_BLOCKS);
  let curR = 0;
  for (let i = N_BLOCKS - 1; i >= 0; i--) {
    const k = i + 1;
    curR += SAFETY * (BLK_L / (2 * k));
    rightEdges[i] = curR;
  }
  // Center X of each block at full 6-block stack equilibrium:
  const eqCenterX = rightEdges.map((r) => r - BLK_L * 0.5);

  const blocks = [];
  const blkGeo = new THREE.BoxGeometry(BLK_L, BLK_H, BLK_D);
  const edgeGeo = new THREE.EdgesGeometry(blkGeo);

  for (let i = 0; i < N_BLOCKS; i++) {
    const isTop = i === 0;
    const isBrass = i % 2 === 0;
    const mat = new THREE.MeshStandardMaterial({
      color: isTop ? 0xfbbf24 : (isBrass ? 0xd99b26 : 0xb8763e),
      map: isBrass ? brassTex : woodTex,
      roughness: isBrass ? 0.26 : 0.54,
      metalness: isBrass ? 0.84 : 0.14,
      emissive: isTop ? 0xd97706 : 0x000000,
      emissiveIntensity: isTop ? 0.28 : 0.0,
      transparent: true,
      opacity: 1.0,
    });
    const mesh = new THREE.Mesh(blkGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const wire = new THREE.LineSegments(
      edgeGeo,
      new THREE.LineBasicMaterial({ color: isTop ? 0xfde047 : 0x38bdf8, transparent: true, opacity: 0.0 })
    );
    mesh.add(wire);

    // Inner X-ray Center-Of-Mass sphere
    const comSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.0 })
    );
    mesh.add(comSphere);

    scene.add(mesh);
    blocks.push({ index: i, mesh, mat, wire, comSphere });
  }

  // ---------------- X-RAY COLLECTIVE COM PLUMB LINE & AIR-GAP BRACKET ----------------
  const plumbLineMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.0 });
  const mainPlumb = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.2, 10), plumbLineMat);
  scene.add(mainPlumb);

  const plumbReticle = new THREE.Mesh(
    new THREE.RingGeometry(0.08, 0.14, 24),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
  );
  plumbReticle.rotation.x = -Math.PI / 2;
  plumbReticle.position.set(-0.03, 0.015, 0);
  scene.add(plumbReticle);

  // Joint mini-plumb dots showing each upper sub-stack's COM landing cleanly on the edge below
  const jointPlumbs = [];
  for (let i = 0; i < N_BLOCKS - 1; i++) {
    const line = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, BLK_H * 1.15, 8),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.0 })
    );
    scene.add(line);
    jointPlumbs.push(line);
  }

  // Air-gap laser span underneath floating top brick (#1) from x = 0 to xL[0] (+0.29)
  const gapBeamMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 });
  const gapBeam = new THREE.Mesh(new THREE.BoxGeometry(eqCenterX[0] - BLK_L * 0.5, 0.035, 0.06), gapBeamMat);
  scene.add(gapBeam);

  // Holographic Ghost Harmonic Series Bricks (#7 .. #10) for Loop Teaser
  const ghostBlocks = [];
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.0 });
  for (let g = 0; g < 4; g++) {
    const gm = new THREE.Mesh(blkGeo, ghostMat);
    scene.add(gm);
    ghostBlocks.push(gm);
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Determine each block's animated (x, y) position across all 5 story beats
    // In Hook (t < T_SETUP): show dramatic 6-brick overhang ALREADY hovering in tension with subtle shimmer!
    // In Setup (T_SETUP .. T_XRAY): demonstrate step-by-step stacking from 1 block up to all 6 blocks!
    const blockX = new Array(N_BLOCKS);
    const blockY = new Array(N_BLOCKS);
    const blockAlpha = new Array(N_BLOCKS).fill(1.0);

    if (t < T_SETUP) {
      // Dynamic Frame 0 hook: 6-brick harmonic overhang already built, gentle breathing slide-settle
      const settle = 1 - 0.05 * Math.sin(t * 2.4);
      for (let i = 0; i < N_BLOCKS; i++) {
        const levelFromBottom = N_BLOCKS - 1 - i;
        blockX[i] = eqCenterX[i] * (0.94 + 0.06 * settle);
        blockY[i] = BLK_H * 0.5 + levelFromBottom * BLK_H;
      }
    } else if (t < T_XRAY) {
      // Setup beat: step-by-step construction!
      // Phase A (0..1.35s): Block #1 sits alone on cliff, slides 50% over edge
      // Phase B (1.35..T_XRAY): Blocks #2..#6 slide cleanly underneath one by one!
      const el = t - T_SETUP;
      const setupDur = Math.max(2.5, T_XRAY - T_SETUP);
      const stepWindow = (setupDur - 1.25) / 5.0;

      // How many supporting layers (0..5) have been inserted underneath Block #1?
      let layersBelow = 0;
      let partialSlide = 0;
      if (el < 1.25) {
        // Block #1 slides halfway over cliff edge (x = 0 -> x = SAFETY * L/2 - L/2)
        const u1 = easeOutCubic(el / 1.15);
        blockX[0] = -BLK_L * 0.55 * (1 - u1) + (SAFETY * BLK_L * 0.5 - BLK_L * 0.5) * u1;
        blockY[0] = BLK_H * 0.5;
        for (let i = 1; i < N_BLOCKS; i++) {
          blockX[i] = -3.8;
          blockY[i] = BLK_H * 0.5;
          blockAlpha[i] = 0.0;
        }
      } else {
        const subT = el - 1.25;
        const fStep = clamp(subT / stepWindow, 0, 5);
        layersBelow = Math.floor(fStep); // 0..5
        const frac = fStep - layersBelow; // 0..1 of current block sliding underneath
        const sEase = easeInOutCubic(frac);

        // Compute current cumulative overhang for top (1 + layersBelow + sEase) blocks
        const activeCount = 1 + Math.min(5, layersBelow + sEase);
        // Smooth stack elevation rises as each block inserts underneath from the left!
        const stackLift = (Math.min(5, layersBelow + easeOutCubic(clamp(frac * 1.6, 0, 1)))) * BLK_H;

        for (let i = 0; i < N_BLOCKS; i++) {
          if (i === 0) {
            // Top block advances outward as each layer below inserts!
            const targetR = SAFETY * (BLK_L / 2) * (function sumH(n) {
              let s = 0;
              const whole = Math.floor(n);
              for (let m = 1; m <= whole; m++) s += 1 / m;
              if (whole < 6 && n > whole) s += (n - whole) / (whole + 1);
              return s;
            })(activeCount);
            blockX[0] = targetR - BLK_L * 0.5;
            blockY[0] = BLK_H * 0.5 + stackLift;
          } else if (i <= layersBelow) {
            // Already inserted underneath: compute its position relative to top block
            let rEdge = blockX[0] + BLK_L * 0.5;
            for (let m = 1; m <= i; m++) rEdge -= SAFETY * (BLK_L / (2 * m));
            blockX[i] = rEdge - BLK_L * 0.5;
            blockY[i] = BLK_H * 0.5 + stackLift - i * BLK_H;
          } else if (i === layersBelow + 1 && layersBelow < 5) {
            // Currently sliding in from left cliff!
            let rEdge = blockX[0] + BLK_L * 0.5;
            for (let m = 1; m <= i; m++) rEdge -= SAFETY * (BLK_L / (2 * m));
            const destX = rEdge - BLK_L * 0.5;
            blockX[i] = -2.4 * (1 - sEase) + destX * sEase;
            blockY[i] = BLK_H * 0.5;
            blockAlpha[i] = clamp(frac * 3.0, 0, 1);
          } else {
            blockX[i] = -3.8;
            blockY[i] = BLK_H * 0.5;
            blockAlpha[i] = 0.0;
          }
        }
      }
    } else {
      // X-Ray, Payoff, Loop: crisp full 6-brick harmonic equilibrium!
      // During Loop beat, gently lift stack upward as holographic lower harmonic bricks slide underneath above y=0!
      const loopShift = t >= T_LOOP ? easeOutCubic((t - T_LOOP) / 1.4) : 0;
      for (let i = 0; i < N_BLOCKS; i++) {
        const levelFromBottom = N_BLOCKS - 1 - i;
        blockX[i] = eqCenterX[i] + loopShift * 0.42;
        blockY[i] = BLK_H * 0.5 + (levelFromBottom + loopShift * 3.0) * BLK_H;
      }
    }

    // 2. X-ray visibility & collective COM plumb line
    const xrayMix = t < 2.2
      ? 0.25 * Math.max(0, Math.sin(t * 2.2))
      : t < T_XRAY
      ? 0.0
      : t < T_PAYOFF
      ? easeInOutCubic((t - T_XRAY) / 0.65)
      : Math.max(0.28, 1.0 - 0.72 * easeOutCubic((t - T_PAYOFF) / 0.8));

    // Collective COM of all visible blocks
    let sumX = 0, countVis = 0;
    for (let i = 0; i < N_BLOCKS; i++) {
      if (blockAlpha[i] > 0.5) {
        sumX += blockX[i];
        countVis++;
      }
    }
    const totalComX = countVis > 0 ? sumX / countVis : -0.05;

    for (let i = 0; i < N_BLOCKS; i++) {
      const b = blocks[i];
      b.mesh.visible = blockAlpha[i] > 0.02;
      b.mesh.position.set(blockX[i], blockY[i], 0);
      b.mat.opacity = blockAlpha[i] * (1.0 - 0.70 * xrayMix);
      b.wire.material.opacity = blockAlpha[i] * (0.12 + 0.78 * xrayMix);
      b.comSphere.material.opacity = blockAlpha[i] * xrayMix;
      if (i === 0) {
        b.mat.emissiveIntensity = 0.24 + 0.35 * (t >= T_PAYOFF ? 1 : 0.4 * Math.sin(t * 3) + 0.3);
      }
    }

    // Joint mini plumb lines showing COM of top m blocks right behind support edge
    for (let i = 0; i < N_BLOCKS - 1; i++) {
      const jp = jointPlumbs[i];
      if (xrayMix > 0.08 && blockAlpha[i + 1] > 0.5) {
        let subSum = 0;
        for (let m = 0; m <= i; m++) subSum += blockX[m];
        const subComX = subSum / (i + 1);
        jp.visible = true;
        jp.position.set(subComX, blockY[i] - BLK_H * 0.5, 0.38);
        jp.material.opacity = xrayMix * 0.92;
      } else {
        jp.visible = false;
      }
    }

    mainPlumb.visible = xrayMix > 0.05;
    plumbLineMat.opacity = xrayMix * 0.95;
    mainPlumb.position.set(totalComX, 0.9, 0.40);
    plumbReticle.visible = xrayMix > 0.05;
    plumbReticle.material.opacity = xrayMix * 0.92;
    plumbReticle.position.set(totalComX, 0.015, 0.40);

    // Air-gap beam showing empty space under 100% of Block #1
    const showGap = t < 2.4 || t >= T_PAYOFF - 0.2;
    const gapA = t < 2.4
      ? 0.65 * (0.6 + 0.4 * Math.sin(t * 4))
      : clamp((t - (T_PAYOFF - 0.2)) / 0.5, 0, 1) * 0.92;
    gapBeam.visible = showGap;
    gapBeamMat.opacity = gapA;
    const topLeftEdge = blockX[0] - BLK_L * 0.5;
    const gapW = Math.max(0.05, topLeftEdge);
    gapBeam.scale.set(gapW / Math.max(0.05, eqCenterX[0] - BLK_L * 0.5), 1, 1);
    gapBeam.position.set(gapW * 0.5, blockY[0] - BLK_H * 0.5 - 0.08, 0.39);

    // Holographic loop teaser blocks sliding cleanly underneath above the cliff (y >= 0)
    const loopU = t >= T_LOOP ? easeOutCubic((t - T_LOOP) / 1.4) : 0;
    ghostMat.opacity = loopU * 0.58;
    for (let g = 0; g < ghostBlocks.length; g++) {
      ghostBlocks[g].visible = loopU > 0.02;
      ghostBlocks[g].position.set(
        eqCenterX[5] + loopU * 0.42 - (g + 1) * 0.14,
        BLK_H * 0.5 + (2 - g + loopU) * BLK_H - BLK_H * 0.4,
        0
      );
    }

    // 3. Cinema Camera Choreography (all props guaranteed inside 10%..90% 9:16 frame!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_SETUP) {
      const u = easeInOutCubic(t / T_SETUP);
      camPos.set(0.35 - u * 0.25, 2.35 - u * 0.25, 11.8 - u * 0.8);
      camLook.set(0.22, 0.65, 0.0);
    } else if (t < T_XRAY) {
      // Follow step-by-step stacking growth smoothly
      const u = clamp((t - T_SETUP) / (T_XRAY - T_SETUP), 0, 1);
      camPos.set(0.1 + u * 0.25, 1.95 + u * 0.3, 10.6 + u * 1.0);
      camLook.set(0.15 + u * 0.1, 0.55 + u * 0.2, 0.0);
    } else if (t < T_PAYOFF) {
      // Slight 3/4 angle to reveal internal X-ray COM spheres + plumb line landing behind x=0!
      const u = easeInOutCubic((t - T_XRAY) / (T_PAYOFF - T_XRAY));
      camPos.set(0.85 - u * 0.45, 2.15 - u * 0.2, 10.4 - u * 0.6);
      camLook.set(0.15, 0.72, 0.05);
    } else if (t < T_LOOP) {
      // Hero Payoff framing the floating 100% air-gap under Block #1!
      const u = easeOutCubic((t - T_PAYOFF) / 1.4);
      camPos.set(0.45 + u * 0.35, 1.75 - u * 0.15, 9.8 - u * 0.6);
      camLook.set(0.45 + u * 0.25, 0.85, 0.0);
    } else {
      // Pull wide for 1,000-brick harmonic series loop
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(0.8 - u * 0.6, 1.6 + u * 0.7, 9.2 + u * 3.4);
      camLook.set(0.7 - u * 0.5, 0.85 - u * 0.4, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE + MINIMALIST HUD ----------------
    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '6 LOOSE BRICKS',
      line2: 'ZERO GLUE. ZERO FALL.',
      accent: '#F59E0B',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'CANTILEVER SPAN';
      let val = '122% OVERHANG';
      let col = '#F59E0B';
      if (t >= T_SETUP && t < T_XRAY) {
        const el = t - T_SETUP;
        const step = el < 1.25 ? 1 : Math.min(6, 2 + Math.floor((el - 1.25) / ((T_XRAY - T_SETUP - 1.25) / 5.0)));
        title = `STACKED BRICKS: ${step}/6`;
        const reachPct = Math.round(96 * 0.5 * (function h(n) { let s = 0; for (let k = 1; k <= n; k++) s += 1 / k; return s; })(step));
        val = `${reachPct}% REACH`;
        col = '#F2D450';
      } else if (t >= T_XRAY && t < T_PAYOFF) {
        title = 'COMBINED CENTER OF MASS';
        val = 'BEHIND CLIFF EDGE';
        col = '#22D3EE';
      } else if (t >= T_PAYOFF && t < T_LOOP) {
        title = 'TOP BRICK CLEARANCE';
        val = '100% OVER AIR';
        col = '#38BDF8';
      } else if (t >= T_LOOP) {
        title = '1,000 BRICKS REACH';
        val = '3.74x SIDEWAYS';
        col = '#38BDF8';
      }
      V3Hud.drawCornerReadout(stage, 'cantilever-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_XRAY && t < T_PAYOFF) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(totalComX, 0.12, 0.4), {
        id: 'pin-com',
        label: 'COM SAFE LINE',
        accent: '#22D3EE',
        ox: -120,
        oy: 150,
        minY: 360,
      });
    } else if (t >= T_PAYOFF && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(blockX[0] + 0.15, blockY[0] + 0.15, 0), {
        id: 'pin-top',
        label: '100% PAST CLIFF',
        accent: '#F59E0B',
        ox: 10,
        oy: -110,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
