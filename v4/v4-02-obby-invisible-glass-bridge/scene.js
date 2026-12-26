/* v4-02-obby-invisible-glass-bridge — High-Altitude Neon Rainbow Glass Bridge + 12-Shard Shatter + 1mm Underside Steel Stud Lock Rails */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 23.43;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 4.656);
  const T_TWIST = beatStart('twist', 9.534);
  const T_PAYOFF = beatStart('payoff', 13.881);
  const T_LOOP = beatStart('loop', 18.25);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x38bdf8);
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0075);

  const camera = new THREE.PerspectiveCamera(48, 1080 / 1920, 0.1, 240);
  // Daylight sky scene: useBloom: false, exposure: 0.92 so clouds & yellow heads NEVER blow out (YHIGH < 245)
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false,
    envIntensity: 0.44,
    exposure: 0.92,
  });

  // ---------------- SKY DOME, BLOCKY CLOUDS & DAYLIGHT RIG ----------------
  scene.add(V4Roblox.makeSkyDome(0x1e40af, 0x38bdf8, 0x93c5fd));

  const cloudsLow = V4Roblox.makeBlockyClouds(14, -9.5, 30);
  const cloudsHigh = V4Roblox.makeBlockyClouds(10, 18.5, 42);
  [cloudsLow, cloudsHigh].forEach((grp) => {
    grp.traverse((o) => {
      if (o.isMesh && o.material) {
        o.material.color.setHex(0xd6e2f0);
        o.material.roughness = 0.92;
      }
    });
    scene.add(grp);
  });

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x475569, 0.68));

  const sunKey = new THREE.DirectionalLight(0xfff4e0, 1.32);
  sunKey.position.set(14, 24, 16);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(1024, 1024);
  sunKey.shadow.camera.left = -18; sunKey.shadow.camera.right = 18;
  sunKey.shadow.camera.top = 20; sunKey.shadow.camera.bottom = -20;
  sunKey.shadow.camera.near = 2; sunKey.shadow.camera.far = 70;
  sunKey.shadow.bias = -0.0008;
  scene.add(sunKey);

  const skyRim = new THREE.DirectionalLight(0x22d3ee, 0.62);
  skyRim.position.set(-14, -6, 10);
  scene.add(skyRim);

  // ---------------- CHECKERED STAGE 12 START & STAGE 13 FINISH PLATFORMS ----------------
  function makeCheckeredTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const cells = 4;
    const s = 256 / cells;
    for (let x = 0; x < cells; x++) {
      for (let y = 0; y < cells; y++) {
        g.fillStyle = (x + y) % 2 === 0 ? '#1e293b' : '#cbd5e1';
        g.fillRect(x * s, y * s, s, s);
        // Stud circle
        g.fillStyle = 'rgba(0,0,0,0.18)';
        g.beginPath(); g.arc((x + 0.5) * s + 2, (y + 0.5) * s + 2, s * 0.24, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.14)';
        g.beginPath(); g.arc((x + 0.5) * s, (y + 0.5) * s, s * 0.24, 0, Math.PI * 2); g.fill();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    return t;
  }

  function makeStageSignTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 512, 128);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 8;
    g.strokeRect(6, 6, 500, 116);
    g.fillStyle = '#f2d450';
    g.font = '900 54px "Arial Black", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('STAGE 12 : GLASS 50/50', 256, 66);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const startDeck = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.9, 5.2),
    new THREE.MeshStandardMaterial({ map: makeCheckeredTex(), roughness: 0.45, metalness: 0.12 })
  );
  startDeck.position.set(0, -0.45, 9.6);
  startDeck.receiveShadow = true;
  startDeck.castShadow = true;
  scene.add(startDeck);

  // Flat glowing Stage 12 floor sign inlaid cleanly on the checkered start deck (NEVER blocks any chase camera!)
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.08, 1.2),
    new THREE.MeshStandardMaterial({ map: makeStageSignTex(), roughness: 0.35 })
  );
  signBoard.position.set(0, 0.04, 10.8);
  scene.add(signBoard);

  // Finish Stage 13 Gold/Cyan Deck (z = -13.2)
  const finishDeck = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.9, 5.2),
    new THREE.MeshStandardMaterial({ map: V4Roblox.makeStudTexture('#0284c7', 4, 3), roughness: 0.42, metalness: 0.12 })
  );
  finishDeck.position.set(0, -0.45, -13.4);
  finishDeck.receiveShadow = true;
  scene.add(finishDeck);

  const finishPad = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.22, 3.0),
    new THREE.MeshStandardMaterial({
      map: V4Roblox.makeStudTexture('#d97706', 3, 2),
      color: 0xeab308,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.32,
    })
  );
  finishPad.position.set(0, 0.11, -13.2);
  scene.add(finishPad);

  // ---------------- NEON RAINBOW GLASS BRIDGE + 1MM STEEL STUD LOCK RAILS ----------------
  // Side bridge suspension beams spanning z = +7.0 -> -10.8 at x = -4.0 and +4.0, plus center spine divider
  const matBridgeFrame = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.65 });
  for (const fx of [-3.85, 0.0, 3.85]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 18.2), matBridgeFrame);
    beam.position.set(fx, -0.18, -1.9);
    scene.add(beam);
  }

  // 4 Rows of Left/Right Rainbow Glass Panes along -Z
  // Row 0: z=+4.4 (Left FAKE, Right REAL)
  // Row 1: z=+0.7 (Left REAL, Right FAKE)
  // Row 2: z=-3.0 (Left FAKE, Right REAL)
  // Row 3: z=-6.7 (Left REAL, Right FAKE)
  const ROWS = [
    { z: 4.4,  realSide: 'R', color: 0x22d3ee },
    { z: 0.7,  realSide: 'L', color: 0xa855f7 },
    { z: -3.0, realSide: 'R', color: 0x10b981 },
    { z: -6.7, realSide: 'L', color: 0xf472b6 },
  ];

  const panes = [];
  const steelRails = [];
  const gapMarkers = [];
  const PANE_W = 3.05;
  const PANE_H = 0.14;
  const PANE_D = 2.65;

  for (let r = 0; r < ROWS.length; r++) {
    const row = ROWS[r];
    ['L', 'R'].forEach((side) => {
      const px = side === 'L' ? -1.92 : 1.92;
      const isReal = row.realSide === side;

      const matGlass = new THREE.MeshPhysicalMaterial({
        color: row.color,
        emissive: row.color,
        emissiveIntensity: 0.20,
        roughness: 0.12,
        metalness: 0.10,
        transparent: true,
        opacity: 0.62,
      });
      const paneMesh = new THREE.Mesh(new THREE.BoxGeometry(PANE_W, PANE_H, PANE_D), matGlass);
      paneMesh.position.set(px, 0, row.z);
      paneMesh.receiveShadow = true;
      scene.add(paneMesh);

      // Neon border rim around glass pane so every tile silhouettes starkly against sky
      const rimMat = new THREE.MeshBasicMaterial({ color: row.color });
      const borderTop = new THREE.Mesh(new THREE.BoxGeometry(PANE_W + 0.08, 0.06, 0.08), rimMat);
      borderTop.position.set(0, 0.05, PANE_D * 0.5);
      const borderBot = borderTop.clone(); borderBot.position.z = -PANE_D * 0.5;
      const borderL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, PANE_D + 0.08), rimMat);
      borderL.position.set(-PANE_W * 0.5, 0.05, 0);
      const borderR = borderL.clone(); borderR.position.x = PANE_W * 0.5;
      paneMesh.add(borderTop, borderBot, borderL, borderR);

      panes.push({ r, side, isReal, mesh: paneMesh, mat: matGlass, x: px, z: row.z });

      if (isReal) {
        // 1mm Tiny Steel Stud Lock Rails ONLY underneath REAL glass panes (dark until X-ray underside cut!)
        const railGroup = new THREE.Group();
        railGroup.position.set(px, -0.14, row.z);
        const railMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          emissive: 0x10b981,
          emissiveIntensity: 0.0,
          metalness: 0.78,
          roughness: 0.32,
        });
        for (const ox of [-1.20, 1.20]) {
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, PANE_D + 0.25), railMat);
          rBar.position.set(ox, 0, 0);
          railGroup.add(rBar);
          // Tiny steel stud lock pins clamping glass underside
          for (const oz of [-0.85, 0.0, 0.85]) {
            const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 12), railMat);
            stud.position.set(ox, 0.05, oz);
            railGroup.add(stud);
          }
        }
        scene.add(railGroup);
        steelRails.push({ group: railGroup, mat: railMat, x: px, z: row.z, r });
      } else {
        // Hairline air-gap warning ribbon underneath FAKE glass (lights up during Twist/Payoff X-ray!)
        const gapMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.0 });
        const gapBar = new THREE.Mesh(new THREE.BoxGeometry(PANE_W * 0.84, 0.06, 0.10), gapMat);
        gapBar.position.set(px, -0.24, row.z);
        scene.add(gapBar);
        gapMarkers.push({ mesh: gapBar, mat: gapMat, r });
      }
    });
  }

  // ---------------- 12 FALLING CYAN GLASS SHARDS (AT ROW 0 LEFT x=-1.92, z=+4.4) ----------------
  const SHARD_N = 12;
  const shards = [];
  const shardMat = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    emissive: 0x0891b2,
    emissiveIntensity: 0.30,
    roughness: 0.12,
    transparent: true,
    opacity: 0.86,
  });
  for (let i = 0; i < SHARD_N; i++) {
    const w = 0.52 + (i % 3) * 0.22;
    const d = 0.48 + ((i + 1) % 3) * 0.20;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), shardMat);
    m.visible = false;
    scene.add(m);
    const ang = (i / SHARD_N) * Math.PI * 2;
    shards.push({
      mesh: m,
      x0: -1.92 + Math.cos(ang) * 0.65,
      z0: 4.4 + Math.sin(ang) * 0.55,
      vx: Math.cos(ang) * (1.2 + (i % 3) * 0.5),
      vz: Math.sin(ang) * (1.1 + (i % 2) * 0.5),
      vy: 0.8 - (i % 4) * 0.5,
      rx: (i % 2 === 0 ? 1 : -1) * (4.5 + i * 0.3),
      rz: (i % 3 === 0 ? 1 : -1) * 3.8,
    });
  }

  // ---------------- TWO ARTICULATED ROBLOX AVATARS ----------------
  // 1. Red-Cap Challenger (jumps Left onto fake Row 0 pane and plummets!)
  const redRacer = V4Roblox.createBlockAvatar({
    headColor: '#f5cd30',
    torsoColor: '#dc2626',
    legColor: '#1e293b',
    accentColor: '#fca5a5',
    capColor: '#ef4444',
    badge: 'RED',
    mood: 'determined',
    scale: 1.0,
  });
  redRacer.root.rotation.y = Math.PI; // Faces -Z (toward bridge!)
  scene.add(redRacer.root);

  // 2. Pro Blue/Cyan Runner (observes -> sprints across all REAL tiles onto Stage 13!)
  const proRacer = V4Roblox.createBlockAvatar({
    headColor: '#f5cd30',
    torsoColor: '#0284c7',
    legColor: '#0f172a',
    accentColor: '#38bdf8',
    badge: 'PRO',
    mood: 'smile',
    scale: 1.0,
  });
  proRacer.root.rotation.y = Math.PI;
  scene.add(proRacer.root);

  // ---------------- TIMELINE EVENTS ----------------
  const T_CUT1 = 3.55;         // Hook -> Stage 12 Setup
  const T_RED_LEAP = 6.20;     // Red racer jumps off Stage 12 toward Row 0 Left
  const T_SHATTER = 7.35;      // Red hits unbraced Left pane -> 12 cyan glass shards + fall!
  const T_CUT2 = 6.75;         // Tight shatter action camera
  const T_CUT3 = T_TWIST;      // 9.534s: X-Ray Underside Cutaway Camera!
  const T_CUT4 = T_PAYOFF;     // 13.881s: Pro sprints across REAL glass tiles!
  const T_PRO_FINISH = 17.55;  // Pro lands on Stage 13 Gold Checkpoint!
  const T_CUT5 = T_LOOP;       // 18.25s: Loop final 50/50 glass row challenge!

  function evalJumpArc(p0, p1, u, height) {
    return {
      x: p0.x + (p1.x - p0.x) * u,
      y: p0.y + (p1.y - p0.y) * u + 4 * height * u * (1 - u),
      z: p0.z + (p1.z - p0.z) * u,
    };
  }

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Shatter state for Row 0 Left pane (panes[0])
    const isShattered = t >= T_SHATTER;
    // In Hook (t < T_CUT1), Row 0 Left is intact so Frame 0 shows Red mid-leap toward it!
    panes[0].mesh.visible = !isShattered;

    // Update 12 falling cyan glass shards
    for (let i = 0; i < SHARD_N; i++) {
      const sh = shards[i];
      if (!isShattered || t > T_CUT4 + 1.0) {
        sh.mesh.visible = false;
      } else {
        sh.mesh.visible = true;
        const dt = t - T_SHATTER;
        sh.mesh.position.set(
          sh.x0 + sh.vx * dt,
          sh.vy * dt - 0.5 * 14.5 * dt * dt,
          sh.z0 + sh.vz * dt
        );
        sh.mesh.rotation.set(sh.rx * dt, sh.rx * 0.4 * dt, sh.rz * dt);
      }
    }

    // 2. X-ray Steel Rail Highlighting (dark/hidden from above; glows bright emerald ONLY during Twist & Payoff X-ray!)
    const xrayMix = t >= T_TWIST && t < T_LOOP
      ? clamp((t - T_TWIST) / 0.45, 0, 1) * (t > T_LOOP - 0.4 ? clamp((T_LOOP - t) / 0.4, 0, 1) : 1)
      : 0;

    for (let i = 0; i < steelRails.length; i++) {
      steelRails[i].mat.emissiveIntensity = xrayMix * 0.95;
    }
    for (let i = 0; i < gapMarkers.length; i++) {
      gapMarkers[i].mat.opacity = xrayMix * 0.85;
    }

    // 3. Red-Cap Racer Motion
    redRacer.leftArm.rotation.z = 0;
    redRacer.rightArm.rotation.z = 0;
    redRacer.root.rotation.set(0, Math.PI, 0);

    if (t < T_CUT1) {
      // HOOK (Frame 0 MID-ACTION!): Red-Cap mid-air leaping from Stage 12 toward Row 0 Left pane!
      const uH = 0.28 + (t / T_CUT1) * 0.52;
      const p = evalJumpArc({ x: -1.4, y: 0, z: 7.4 }, { x: -1.92, y: 0.08, z: 4.4 }, uH, 1.85);
      redRacer.root.visible = true;
      redRacer.root.position.set(p.x, p.y, p.z);
      redRacer.setMood('determined');
      redRacer.animateFlail(t * 0.6);
    } else if (t < T_RED_LEAP) {
      // Setup: Red-Cap sprints aggressively up Stage 12 checkered deck toward Row 0 Left
      redRacer.root.visible = true;
      const uRun = clamp((t - T_CUT1) / (T_RED_LEAP - T_CUT1), 0, 1);
      redRacer.root.position.set(-1.35, 0, 10.6 - uRun * 3.4);
      redRacer.setMood('determined');
      redRacer.animateRun(t * 14, 0.78);
    } else if (t < T_SHATTER) {
      // Red leaps onto Row 0 Left pane!
      redRacer.root.visible = true;
      const uL = clamp((t - T_RED_LEAP) / (T_SHATTER - T_RED_LEAP), 0, 1);
      const p = evalJumpArc({ x: -1.35, y: 0, z: 7.2 }, { x: -1.92, y: 0.08, z: 4.4 }, uL, 1.75);
      redRacer.root.position.set(p.x, p.y, p.z);
      redRacer.setMood('determined');
      redRacer.leftArm.rotation.x = -1.1;
      redRacer.rightArm.rotation.x = -1.1;
    } else if (t < T_CUT4) {
      // Shatters & plummets into sky abyss! (Controlled drop speed so Red stays cleanly framed with 12 shards!)
      const dt = t - T_SHATTER;
      redRacer.root.visible = dt < 3.0;
      redRacer.root.position.set(-1.92, -0.5 * 8.2 * dt * dt, 4.4 - dt * 0.35);
      redRacer.root.rotation.x = dt * 2.0;
      redRacer.setMood('oof');
      redRacer.animateFlail(t);
    } else {
      redRacer.root.visible = false;
    }

    // 4. Pro Runner Motion
    proRacer.leftArm.rotation.z = 0;
    proRacer.rightArm.rotation.z = 0;
    proRacer.root.rotation.set(0, Math.PI, 0);

    if (t < T_CUT4) {
      // Waiting patiently on Stage 12 right side observing the 1mm steel rails!
      proRacer.root.visible = true;
      proRacer.root.position.set(2.2, 0, 9.2);
      proRacer.setMood('smile');
      proRacer.animateRun(t * 2, 0.08);
    } else if (t < T_PRO_FINISH) {
      // Payoff Sprint: hops cleanly Right(4.4) -> Left(0.7) -> Right(-3.0) -> Left(-6.7) -> Stage 13(-12.2)!
      proRacer.root.visible = true;
      proRacer.setMood('determined');
      const waypoints = [
        { x: 1.5,   y: 0,    z: 8.6 },
        { x: 1.92,  y: 0.08, z: 4.4 },
        { x: -1.92, y: 0.08, z: 0.7 },
        { x: 1.92,  y: 0.08, z: -3.0 },
        { x: -1.92, y: 0.08, z: -6.7 },
        { x: 0.0,   y: 0.22, z: -13.2 },
      ];
      const uTot = clamp((t - T_CUT4) / (T_PRO_FINISH - T_CUT4), 0, 1) * (waypoints.length - 1);
      const seg = Math.min(waypoints.length - 2, Math.floor(uTot));
      const f = uTot - seg;
      const p = evalJumpArc(waypoints[seg], waypoints[seg + 1], f, 1.45);
      proRacer.root.position.set(p.x, p.y, p.z);
      proRacer.animateRun(t * 16, 0.75);
    } else {
      // Celebrating victory on Stage 13 Gold Pad!
      proRacer.root.visible = true;
      proRacer.setMood('smile');
      const hop = Math.abs(Math.sin((t - T_PRO_FINISH) * 5.2)) * 0.26;
      proRacer.root.position.set(0.0, 0.22 + hop, -13.2);
      proRacer.leftArm.rotation.x = -2.35;
      proRacer.rightArm.rotation.x = -2.35;
      proRacer.leftLeg.rotation.x = 0;
      proRacer.rightLeg.rotation.x = 0;
    }

    // 5. 6-Shot Multi-Cut Camera Choreography
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT1) {
      // Shot 1 (Frame 0 Mid-Air Action!): Clear 3/4 view framing Red mid-leap centered cleanly BELOW Hook Banner + full rainbow bridge!
      const u = t / T_CUT1;
      camPos.set(-5.0 + u * 0.4, 5.4, 9.8 - u * 0.4);
      camLook.set(0.0, 0.8, 2.2);
    } else if (t < T_CUT2) {
      // Shot 2 (Cut): Stage 12 Left-side chase framing Red charging Row 0 Left cleanly in center, Pro visible on right!
      const u = clamp((t - T_CUT1) / (T_CUT2 - T_CUT1), 0, 1);
      camPos.set(-4.2 + u * 0.6, 3.8, 12.6 - u * 1.4);
      camLook.set(-0.2, 0.7, 5.4);
    } else if (t < T_CUT3) {
      // Shot 3 (Cut): Dramatic Close-Up Shatter Drop on Row 0 Left capturing Red & all 12 cyan glass shards!
      const u = clamp((t - T_CUT2) / (T_CUT3 - T_CUT2), 0, 1);
      camPos.set(-5.8, 2.6 - u * 1.2, 7.2);
      camLook.set(-1.92, -0.3 - u * 1.6, 4.4);
    } else if (t < T_CUT4) {
      // Shot 4 (Cut): Diagonal X-Ray Underside Cutaway looking UP across Left & Right glass undersides (no center spine splitting view!)
      const u = easeInOutCubic((t - T_CUT3) / (T_CUT4 - T_CUT3));
      camPos.set(3.4 - u * 1.4, -2.55, 5.6 - u * 2.8);
      camLook.set(-1.2, 0.1, 0.8 - u * 1.4);
    } else if (t < T_CUT5) {
      // Shot 5 (Cut): Dynamic Over-Shoulder Pro Sprint across all 4 REAL panes to Gold Finish!
      const u = clamp((t - T_CUT4) / (T_CUT5 - T_CUT4), 0, 1);
      const pz = proRacer.root.position.z;
      camPos.set(3.8 - u * 1.2, 4.6, pz + 7.4);
      camLook.set(0.0, 0.8, pz - 3.6);
    } else {
      // Shot 6 (Cut): Loop Suspense 50/50 Challenge Shot framing Pro on Stage 13 & glowing Left vs Right rainbow tiles!
      const u = clamp((t - T_CUT5) / Math.max(0.5, TOTAL_DUR - T_CUT5), 0, 1);
      camPos.set(Math.sin(u * 0.55 - 0.25) * 7.6, 4.8, -1.6 + Math.cos(u * 0.55) * 3.4);
      camLook.set(0.0, 0.7, -7.2);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.16);

    // 1. Muted Hook Banner (0..2.65s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '50 / 50 GLASS BRIDGE',
      line2: 'SPOT FAKE GLASS IN 1s!',
      accent: '#22D3EE',
      y: 195,
      fadeOutStart: 2.15,
      fadeOutEnd: 2.65,
    });

    // 2. Corner HUD Readout (after hook clears)
    if (t >= 2.75) {
      let title = 'BRIDGE SCAN MODE';
      let val = 'STAGE 12: 50/50';
      let col = '#38BDF8';
      if (t >= T_SHATTER && t < T_CUT3) {
        title = 'UNBRACED FAKE GLASS';
        val = 'SHATTERED!';
        col = '#F43F5E';
      } else if (t >= T_CUT3 && t < T_CUT4) {
        title = 'X-RAY UNDERSIDE CUT';
        val = '1mm STEEL RAILS';
        col = '#10B981';
      } else if (t >= T_CUT4) {
        title = 'HAIRLINE RAIL CHECK';
        val = t >= T_PRO_FINISH ? 'STAGE 13 CLEAR!' : '100% SAFE SPRINT';
        col = '#F2D450';
      }
      V3Hud.drawCornerReadout(stage, 'bridge-hud', title, val, col, 68, 198, clamp((t - 2.75) / 0.28, 0, 1));
    }

    // 3. Clean World Pin during Setup / Payoff (clear of Reticle and Loop!)
    if (t >= T_SHATTER + 0.1 && t < T_CUT3 - 0.15) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-1.92, -0.25, 4.4), {
        id: 'pin-shatter', label: 'ZERO RAIL SUPPORT', accent: '#F43F5E', ox: 40, oy: -90, minY: 400,
      });
    } else if (t >= T_CUT4 + 0.6 && t < T_PRO_FINISH - 0.2) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-1.92, -0.15, 0.7), {
        id: 'pin-safe-rail', label: 'REAL = STEEL LOCKED', accent: '#10B981', ox: -60, oy: 110, minY: 400,
      });
    }

    // 4. Target Reticle during B.twist (X-Ray Underside 1mm Steel Rail Lock)
    if (t >= T_CUT3 + 0.45 && t <= T_CUT4 - 0.15) {
      const railPt = new THREE.Vector3(-1.92, -0.14, 0.7);
      const pt = V3Hud.projectToScreen(railPt, camera);
      const rx = pt ? clamp(pt.x, 240, 820) : 480;
      const ry = pt ? clamp(pt.y, 510, 1050) : 820;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_CUT3 + 0.45,
        end: T_CUT4 - 0.15,
        x: rx,
        y: ry,
        radius: 64,
        accent: '#10B981',
        label: '1mm STEEL RAIL',
      });
    }

    // 5. Climax Impact Ring when Pro lands on Stage 13 Gold Pad (t = 17.55s)
    const ptFinish = V3Hud.projectToScreen(new THREE.Vector3(0, 0.35, -13.2), camera);
    V3Hud.drawImpactRing(stage, t, T_PRO_FINISH, {
      x: ptFinish ? clamp(ptFinish.x, 220, 840) : 540,
      y: ptFinish ? clamp(ptFinish.y, 440, 1060) : 860,
      r0: 36,
      rMax: 390,
      color: '#10B981',
    });

    // 6. Captions + End Ask Pill
    V3Hud.drawKineticCaptions(stage, t, phrases);
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.05,
      end: TOTAL_DUR + 1,
      cx: 490,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT L / R',
      subText: 'SUBSCRIBE',
    });
  };
};
