/* v4-05-giant-noob-vs-tiny-gravity — 10x Giant Noob vs 0.35x Tiny Racer Square-Cube Stair Jump */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;
  const { makeStudTexture, createBlockAvatar, makeSkyDome, makeBlockyClouds } = V4Roblox;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 25.54;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_TWIST = B.twist ? B.twist.start : 10.774;
  const T_PAYOFF = B.payoff ? B.payoff.start : 15.500;
  const T_LOOP = B.loop ? B.loop.start : 20.157;

  const T_CUT_SETUP = 4.35;
  const T_GATE_OPEN = 8.90;
  const T_GIANT_SLAM = 12.60;
  const T_TINY_LAUNCH = 16.50;
  const T_TINY_LAND = 18.85;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0040);

  const camera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 240);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight Roblox sky — crisp bright colors with zero glare blowout
    envIntensity: 0.50,
    exposure: 0.92,
  });

  // ---------------- DAYLIGHT SKY & CLOUDS ----------------
  scene.add(makeSkyDome(0x1e3a8a, 0x0284c7, 0x7dd3fc));
  const clouds = makeBlockyClouds(10, 22, 48);
  clouds.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      obj.material.color.setHex(0xdce6f2);
    }
  });
  scene.add(clouds);

  const hemi = new THREE.HemisphereLight(0xbae6fd, 0x334155, 0.72);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4de, 1.28);
  sun.position.set(14, 26, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -14;
  sun.shadow.camera.near = 2; sun.shadow.camera.far = 70;
  scene.add(sun);

  const fillRim = new THREE.DirectionalLight(0x38bdf8, 0.52);
  fillRim.position.set(-14, 12, -10);
  scene.add(fillRim);

  // ---------------- FLOATING STUDDED ROBLOX ARENA & 10 STACKED PASTEL OBBY STEPS ----------------
  const Z_GIANT = -4.2;
  const Z_TINY = 3.2;

  const baseTopMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#475569', 14, 9, { cells: 2 }),
    roughness: 0.58,
    metalness: 0.08,
  });
  const baseSideMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#1e293b', 8, 1, { cells: 2 }),
    roughness: 0.70,
    metalness: 0.12,
  });
  const arenaDeck = new THREE.Mesh(
    new THREE.BoxGeometry(34, 2.2, 22),
    [baseSideMat, baseSideMat, baseTopMat, baseSideMat, baseSideMat, baseSideMat]
  );
  arenaDeck.position.set(3.0, -1.1, -0.5);
  arenaDeck.receiveShadow = true;
  scene.add(arenaDeck);

  const divMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#0f172a', 12, 1, { cells: 2 }),
    roughness: 0.45,
    metalness: 0.2,
  });
  const divider = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.36, 0.55), divMat);
  divider.position.set(-5.6, 0.18, 0.4);
  divider.receiveShadow = true;
  divider.castShadow = true;
  scene.add(divider);

  const startStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.04, 14.5),
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 })
  );
  startStrip.position.set(-3.6, 0.02, -0.8);
  scene.add(startStrip);

  const gatePivot = new THREE.Group();
  gatePivot.position.set(-3.0, 0, -0.8);
  scene.add(gatePivot);
  const gateBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.22, 15.0),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 })
  );
  gateBeam.position.y = 1.6;
  gatePivot.add(gateBeam);

  // 10 Tall Stacked Pastel Obby Steps
  const STEP_COLORS = [
    '#fb7185', '#fb923c', '#facc15', '#4ade80', '#2dd4bf',
    '#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#a3e635',
  ];
  const STEP_X0 = -0.5;
  const STEP_W = 1.15;
  const STEP_H = 0.62;
  const STEPS_COUNT = 10;

  for (let i = 0; i < STEPS_COUNT; i++) {
    const hTotal = (i + 1) * STEP_H;
    const stepTop = new THREE.MeshStandardMaterial({
      map: makeStudTexture(STEP_COLORS[i], 1, 8, { cells: 2 }),
      roughness: 0.46,
      metalness: 0.06,
    });
    const stepSide = new THREE.MeshStandardMaterial({
      map: makeStudTexture(STEP_COLORS[i], 1, Math.max(1, Math.round(hTotal)), { cells: 2 }),
      roughness: 0.52,
      metalness: 0.06,
    });
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(STEP_W, hTotal, 13.6),
      [stepSide, stepSide, stepTop, stepSide, stepSide, stepSide]
    );
    mesh.position.set(STEP_X0 + (i + 0.5) * STEP_W, hTotal * 0.5, -1.0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const WIN_Y = STEPS_COUNT * STEP_H;
  const winPlatTop = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#eab308', 4, 8, { cells: 2 }),
    roughness: 0.42,
    metalness: 0.14,
  });
  const winPlatSide = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#ca8a04', 4, 4, { cells: 2 }),
    roughness: 0.48,
    metalness: 0.14,
  });
  const winPlat = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, WIN_Y, 13.6),
    [winPlatSide, winPlatSide, winPlatTop, winPlatSide, winPlatSide, winPlatSide]
  );
  winPlat.position.set(STEP_X0 + STEPS_COUNT * STEP_W + 2.4, WIN_Y * 0.5, -1.0);
  winPlat.receiveShadow = true;
  winPlat.castShadow = true;
  scene.add(winPlat);

  // Victory Arch & Spinning Golden Crown on Tiny's Winner Pad
  const archGroup = new THREE.Group();
  archGroup.position.set(13.2, WIN_Y, Z_TINY);
  scene.add(archGroup);
  const archMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.35, metalness: 0.3 });
  for (const sz of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 0.32), archMat);
    post.position.set(0, 1.55, sz);
    post.castShadow = true;
    archGroup.add(post);
  }
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 3.3), archMat);
  archTop.position.set(0, 3.15, 0);
  archGroup.add(archTop);

  const trophyGroup = new THREE.Group();
  trophyGroup.position.set(13.2, WIN_Y + 2.1, Z_TINY);
  scene.add(trophyGroup);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.70, roughness: 0.25 });
  trophyGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.42, 0.36, 8), crownMat));
  for (let k = 0; k < 4; k++) {
    const ang = (k * Math.PI) / 2;
    const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.14, 0.32, 6), crownMat);
    spike.position.set(Math.cos(ang) * 0.36, 0.32, Math.sin(ang) * 0.36);
    trophyGroup.add(spike);
  }

  // Height Marker Tower placed cleanly behind Giant's lane (z = -8.4) so it NEVER blocks Tiny!
  const markerTower = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, WIN_Y + 1.4, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  markerTower.position.set(-0.7, (WIN_Y + 1.4) * 0.5, -8.3);
  scene.add(markerTower);
  const ankleBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.14, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.4 })
  );
  ankleBar.position.set(-0.7, 0.95, -8.3);
  scene.add(ankleBar);

  // ---------------- AVATARS: 10x GIANT NOOB & 0.35x TINY NEON RACER ----------------
  const giant = createBlockAvatar({
    headColor: '#e5b822',
    torsoColor: '#0d69ac',
    legColor: '#6d913a',
    accentColor: '#eab308',
    badge: '10x',
    scale: 3.4,
    mood: 'determined',
  });
  giant.root.rotation.y = Math.PI / 2;
  scene.add(giant.root);

  const tiny = createBlockAvatar({
    headColor: '#eab308',
    torsoColor: '#0891b2',
    legColor: '#0f172a',
    accentColor: '#22d3ee',
    capColor: '#06b6d4',
    badge: '0.3x',
    scale: 0.42,
    mood: 'smile',
  });
  tiny.root.rotation.y = Math.PI / 2;
  scene.add(tiny.root);

  const tinyRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.58, 24),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  tinyRing.rotation.x = -Math.PI / 2;
  scene.add(tinyRing);

  const trailBeads = [];
  const beadMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 });
  for (let i = 0; i < 16; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), beadMat);
    b.visible = false;
    scene.add(b);
    trailBeads.push(b);
  }

  const slamRingMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const slamRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.35, 32), slamRingMat);
  slamRing.rotation.x = -Math.PI / 2;
  slamRing.position.set(-1.3, 0.06, Z_GIANT);
  scene.add(slamRing);

  function resetPoses(av) {
    av.leftArm.rotation.set(0, 0, 0);
    av.rightArm.rotation.set(0, 0, 0);
    av.leftLeg.rotation.set(0, 0, 0);
    av.rightLeg.rotation.set(0, 0, 0);
    av.torso.position.y = 1.5;
    av.head.position.y = 2.34;
    av.root.rotation.set(0, Math.PI / 2, 0);
    av.setPopTime(0);
  }

  function evalTinyLeap(u) {
    const x0 = -1.2;
    const x1 = 12.6;
    const x = x0 + (x1 - x0) * u;
    const y = WIN_Y * u + 4 * 4.9 * u * (1 - u);
    return { x, y };
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    clouds.rotation.y = t * 0.015;
    trophyGroup.rotation.y = t * 1.8;
    trophyGroup.position.y = WIN_Y + 2.1 + Math.sin(t * 3.0) * 0.16;

    resetPoses(giant);
    resetPoses(tiny);
    for (let i = 0; i < trailBeads.length; i++) trailBeads[i].visible = false;
    slamRingMat.opacity = 0;

    let gx = -5.2, gy = 0;
    let tx = -4.2, ty = 0;

    if (t < T_CUT_SETUP) {
      // Shot 1 Hook Teaser: Giant mid-leap slamming ankle at Step 2 while Tiny vaults over steps!
      gatePivot.visible = false;
      if (t < 1.45) {
        const ju = clamp(t / 1.45, 0, 1);
        gx = -2.6 + ju * 0.85;
        gy = Math.sin(ju * Math.PI) * 0.92;
        giant.animateFlail(t * 0.7);
        giant.setMood('shocked');
      } else {
        const fu = clamp((t - 1.45) / 1.2, 0, 1);
        gx = -1.75 - fu * 0.35;
        gy = 0;
        giant.root.rotation.z = 0.22 * Math.sin(fu * Math.PI);
        giant.setMood('oof');
        const su = clamp((t - 1.45) / 0.9, 0, 1);
        slamRing.scale.setScalar(1 + su * 2.8);
        slamRingMat.opacity = (1 - su) * 0.75;
      }
      const tu = easeOutCubic(clamp(t / 3.4, 0, 1));
      const pT = evalTinyLeap(tu * 0.68);
      tx = pT.x;
      ty = pT.y;
      tiny.animateRun(t * 14, 0.78);
      tiny.setMood('determined');
    } else if (t < T_GATE_OPEN) {
      gatePivot.visible = true;
      gatePivot.position.y = 0;
      gx = -5.6; gy = 0;
      tx = -4.4; ty = 0;
      giant.animateRun(t * 2.2, 0.08);
      giant.setMood('determined');
      tiny.animateRun(t * 5.0, 0.14);
      tiny.setMood('smile');
    } else if (t < T_TWIST) {
      gatePivot.visible = true;
      const gu = easeOutCubic((t - T_GATE_OPEN) / 0.30);
      gatePivot.position.y = -gu * 2.2;
      const ru = clamp((t - T_GATE_OPEN) / (T_TWIST - T_GATE_OPEN), 0, 1);
      gx = -5.6 + ru * 3.0;
      gy = 0;
      giant.animateRun(t * 7.5, 0.65);
      giant.setMood('determined');

      tx = -4.4 + ru * 3.0;
      ty = 0;
      tiny.animateRun(t * 18.0, 0.80);
      tiny.setMood('determined');
    } else if (t < T_PAYOFF) {
      gatePivot.visible = false;
      if (t < T_GIANT_SLAM) {
        const ju = clamp((t - T_TWIST) / (T_GIANT_SLAM - T_TWIST), 0, 1);
        gx = -2.6 + ju * 0.85;
        gy = Math.sin(ju * Math.PI * 0.78) * 0.92;
        giant.animateFlail(t * 0.65);
        giant.setMood('shocked');
      } else {
        const su = clamp((t - T_GIANT_SLAM) / 1.1, 0, 1);
        gx = -1.75 - easeOutCubic(su) * 0.45;
        gy = 0;
        giant.root.rotation.z = 0.25 * Math.exp(-su * 3.0) * Math.sin(su * 10);
        giant.setMood('oof');
        slamRing.scale.setScalar(1 + su * 3.2);
        slamRingMat.opacity = (1 - su) * 0.85;
      }
      tx = -1.4 + clamp((t - T_TWIST) / 1.2, 0, 1) * 0.2;
      ty = 0;
      tiny.torso.position.y = 1.38;
      tiny.setMood('determined');
    } else if (t < T_LOOP) {
      gatePivot.visible = false;
      gx = -2.2;
      gy = 0;
      giant.setMood('oof');
      giant.leftArm.rotation.x = -0.35;
      giant.rightArm.rotation.x = -0.35;

      if (t < T_TINY_LAUNCH) {
        const ru = clamp((t - T_PAYOFF) / (T_TINY_LAUNCH - T_PAYOFF), 0, 1);
        tx = -1.4 + ru * 0.2;
        ty = 0;
        tiny.animateRun(t * 20, 0.8);
      } else if (t < T_TINY_LAND) {
        const lu = clamp((t - T_TINY_LAUNCH) / (T_TINY_LAND - T_TINY_LAUNCH), 0, 1);
        const pT = evalTinyLeap(lu);
        tx = pT.x;
        ty = pT.y;
        tiny.leftArm.rotation.x = -2.6;
        tiny.rightArm.rotation.x = -2.6;
        tiny.leftLeg.rotation.x = 0.55;
        tiny.rightLeg.rotation.x = -0.45;
        tiny.setMood('smile');
        for (let i = 0; i < trailBeads.length; i++) {
          const bu = (i / (trailBeads.length - 1)) * lu;
          const bp = evalTinyLeap(bu);
          trailBeads[i].position.set(bp.x, bp.y + 0.3, Z_TINY);
          trailBeads[i].visible = true;
        }
      } else {
        const cu = t - T_TINY_LAND;
        tx = 12.6;
        ty = WIN_Y + Math.abs(Math.sin(cu * 6.5)) * 0.55;
        tiny.leftArm.rotation.x = -2.8;
        tiny.rightArm.rotation.x = -2.8;
        tiny.setMood('smile');
        for (let i = 0; i < trailBeads.length; i++) {
          const bp = evalTinyLeap(i / (trailBeads.length - 1));
          trailBeads[i].position.set(bp.x, bp.y + 0.3, Z_TINY);
          trailBeads[i].visible = true;
        }
      }
    } else {
      gatePivot.visible = false;
      gx = -2.2; gy = 0;
      giant.setMood('oof');

      const cu = t - T_LOOP;
      tx = 12.6;
      ty = WIN_Y + Math.abs(Math.sin(cu * 5.8)) * 0.65;
      tiny.leftArm.rotation.x = -2.85 + Math.sin(cu * 10) * 0.25;
      tiny.rightArm.rotation.x = -2.85 - Math.sin(cu * 10) * 0.25;
      tiny.setMood('smile');
      for (let i = 0; i < trailBeads.length; i++) {
        const bp = evalTinyLeap(i / (trailBeads.length - 1));
        trailBeads[i].position.set(bp.x, bp.y + 0.3, Z_TINY);
        trailBeads[i].visible = true;
      }
    }

    giant.root.position.set(gx, gy, Z_GIANT);
    tiny.root.position.set(tx, ty, Z_TINY);
    tinyRing.position.set(tx, ty + 0.05, Z_TINY);

    // ---------------- 6-SHOT CAMERA CHOREOGRAPHY (WIDE & CLEAR BELOW TOP BANNER) ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT_SETUP) {
      // Shot 1 Hook: Wider 3/4 framing so Giant's full head & arms sit cleanly below the Hook Banner!
      const u = t / T_CUT_SETUP;
      camPos.set(9.8 - u * 1.4, 5.8 + u * 0.6, 20.5 - u * 1.0);
      camLook.set(0.8, 5.4, -0.5);
    } else if (t < T_GATE_OPEN) {
      // Shot 2 Setup: Wide lineup comparing 10x Giant full body + 0.35x Tiny + pastel steps
      const u = easeInOutCubic((t - T_CUT_SETUP) / (T_GATE_OPEN - T_CUT_SETUP));
      camPos.set(-11.5 + u * 1.8, 5.8 - u * 0.2, 20.8 - u * 0.8);
      camLook.set(-1.5, 4.8, -1.2);
    } else if (t < T_TWIST) {
      // Shot 3 Sprint to Stairs: Full Giant height visible
      const u = clamp((t - T_GATE_OPEN) / (T_TWIST - T_GATE_OPEN), 0, 1);
      camPos.set(-10.2 + u * 2.6, 5.4, 18.8);
      camLook.set(-1.4 + u * 1.8, 4.6, -0.8);
    } else if (t < T_PAYOFF) {
      // Shot 4 B.twist: Framed cleanly to see Giant's oof head AND ankle slamming Step 2!
      const u = easeInOutCubic((t - T_TWIST) / (T_PAYOFF - T_TWIST));
      camPos.set(7.5 - u * 1.0, 4.8 + u * 0.4, 16.5 - u * 0.6);
      camLook.set(-1.2, 4.5, -1.8);
    } else if (t < T_LOOP) {
      // Shot 5 B.payoff: Dynamic tracking chase as Tiny rockets clean over all 10 steps!
      const u = easeOutCubic((t - T_PAYOFF) / (T_LOOP - T_PAYOFF));
      camPos.set(tx - 1.5, Math.max(5.2, ty + 2.6), 14.5 - u * 1.2);
      camLook.set(tx + 1.8, Math.max(3.4, ty * 0.78), 1.4);
    } else {
      // Shot 6 B.loop: Clean front-right 3/4 victory orbit keeping Tiny + Crown centered & Giant visible below!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(18.8 - u * 1.8, WIN_Y + 4.8 + u * 0.3, 16.6 - u * 1.2);
      camLook.set(11.6, WIN_Y + 0.8, 2.2);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.18);

    // 1. Muted Hook Banner (fades 2.30 -> 2.75s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '10x GIANT FAILS IN 2s',
      line2: 'WHY DOES TINY WIN?',
      accent: '#22D3EE',
      y: 195,
      fadeOutStart: 2.30,
      fadeOutEnd: 2.75,
    });

    // 2. Corner Readout
    if (t >= 2.85) {
      let title = 'SQUARE-CUBE TEST';
      let val = '10x vs 0.35x';
      let accent = '#38BDF8';
      if (t < T_GATE_OPEN) {
        title = 'SCALING LAW';
        val = 'WEIGHT x³  FORCE x²';
        accent = '#F2D450';
      } else if (t < T_TWIST) {
        title = 'OBBY APPROACH';
        val = '10 TALL STEPS';
        accent = '#22D3EE';
      } else if (t < T_PAYOFF) {
        title = 'GIANT JUMP';
        val = 'ANKLE HIGH (FAIL)';
        accent = '#F43F5E';
      } else if (t < T_TINY_LAND) {
        title = 'TINY RACER LEAP';
        val = '10 STEPS CLEARED!';
        accent = '#22D3EE';
      } else {
        title = 'SQUARE-CUBE WINNER';
        val = '0.35x TINY +10 STEPS';
        accent = '#10B981';
      }
      V3Hud.drawCornerReadout(stage, 'scale-hud', title, val, accent, 68, 200, clamp((t - 2.85) / 0.3, 0, 1));
    }

    // 3. Clean Pins during Setup
    if (t >= 4.65 && t < T_GATE_OPEN - 0.15) {
      const aPin = clamp((t - 4.65) / 0.3, 0, 1) * clamp((T_GATE_OPEN - 0.15 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(gx, 9.6, Z_GIANT), {
        id: 'pin-giant', label: '10x GIANT (HEAVY x³)', accent: '#F43F5E', ox: 30, oy: -40, minY: 365, alpha: aPin,
      });
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(tx, 1.3, Z_TINY), {
        id: 'pin-tiny', label: '0.35x TINY RACER', accent: '#22D3EE', ox: 40, oy: 75, minY: 365, alpha: aPin,
      });
    }

    // 4. Target Reticle during B.twist
    if (t >= T_TWIST + 0.20 && t <= T_PAYOFF - 0.10) {
      const target3D = new THREE.Vector3(gx + 0.8, 1.2, Z_GIANT);
      const pt = V3Hud.projectToScreen(target3D, camera);
      const rx = pt ? clamp(pt.x, 240, 740) : 490;
      const ry = pt ? clamp(pt.y, 415, 1060) : 820;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.20,
        end: T_PAYOFF - 0.10,
        x: rx,
        y: ry,
        radius: 58,
        accent: '#F43F5E',
        label: 'PINNED AT ANKLE HEIGHT!',
      });
    }

    // 5. Impact Ring on Tiny's Step 10 victory touchdown
    const ptWin = V3Hud.projectToScreen(new THREE.Vector3(12.6, WIN_Y + 0.6, Z_TINY), camera) || { x: 520, y: 780 };
    V3Hud.drawImpactRing(stage, t, T_TINY_LAND, {
      x: clamp(ptWin.x, 200, 820),
      y: clamp(ptWin.y, 380, 1080),
      r0: 36,
      rMax: 360,
      color: '#22D3EE',
    });

    // 6. End Ask Pill during B.loop
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.10,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT GIANT / TINY',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
