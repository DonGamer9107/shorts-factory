/* v4-06-coil-spring-moon-gravity-trap — Cyan TubeGeometry Gravity Coil on Right Arm + 196->15 Moon Gravity Overshoot */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic, easeOutBack } = V3Hud;
  const { makeStudTexture, createBlockAvatar, makeSkyDome, makeBlockyClouds } = V4Roblox;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.57;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_TWIST = B.twist ? B.twist.start : 9.563;
  const T_PAYOFF = B.payoff ? B.payoff.start : 14.385;
  const T_LOOP = B.loop ? B.loop.start : 19.533;

  const T_CUT_SETUP = 4.20;
  const T_COIL_EQUIP = 5.45;
  const T_GRAV_DROP = 7.35;
  const T_HOP_START = 9.65;
  const T_PASS_CLOUD = 12.65;
  const T_400_STILL_SAILING = 17.65;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0035);

  const camera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 240);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight sky + puffy clouds with zero glare blowout
    envIntensity: 0.52,
    exposure: 0.92,
  });

  // ---------------- DAYLIGHT SKY & BACKGROUND PUFFY BLOCKY CLOUDS ----------------
  scene.add(makeSkyDome(0x1e3a8a, 0x0284c7, 0x7dd3fc));

  const clouds = makeBlockyClouds(12, 13, 52);
  clouds.traverse((obj) => {
    if (obj.isMesh && obj.material) obj.material.color.setHex(0xdce6f2);
  });
  scene.add(clouds);

  // Mid-flight Puffy Blocky Clouds placed strictly BEHIND & staggered in depth (z <= -11.5) so sky & islands stay crystal clear!
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.90, metalness: 0.0 });
  const pathCloudSpecs = [
    [16, 8.5, -11.5, 0.75],
    [27, 14.8, -13.0, 0.85],
    [36, 7.6, -12.0, 0.80],
    [47, 13.2, -13.5, 0.82],
    [56, 6.2, -12.5, 0.78],
    [66, 10.5, -13.0, 0.75],
  ];
  pathCloudSpecs.forEach(([cx, cy, cz, sc]) => {
    const cg = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.0, 4.0), cloudMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.2, 3.4), cloudMat);
    b2.position.set(1.0, 1.0, 0);
    cg.add(b1, b2);
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(sc);
    scene.add(cg);
  });

  const hemi = new THREE.HemisphereLight(0xbae6fd, 0x334155, 0.72);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4de, 1.28);
  sun.position.set(16, 28, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -20; sun.shadow.camera.right = 40;
  sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -16;
  scene.add(sun);

  const cyanGlowLight = new THREE.PointLight(0x22d3ee, 1.3, 8, 1.6);
  scene.add(cyanGlowLight);

  // ---------------- FLOATING STUDDED START ISLAND & DISTANT TARGET LANDING TILES ----------------
  function makeFloatingIsland(x, y, z, w, d, topHex, dirtHex, isTarget) {
    const grp = new THREE.Group();
    const grassMat = new THREE.MeshStandardMaterial({
      map: makeStudTexture(topHex, Math.max(1, Math.round(w * 0.6)), Math.max(1, Math.round(d * 0.6)), { cells: 2 }),
      roughness: 0.50,
      metalness: 0.06,
    });
    const dirtMat = new THREE.MeshStandardMaterial({
      map: makeStudTexture(dirtHex, Math.max(1, Math.round(w * 0.5)), 2, { cells: 2 }),
      roughness: 0.76,
      metalness: 0.04,
    });
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.65, d), grassMat);
    topSlab.position.y = -0.325;
    topSlab.receiveShadow = true;
    topSlab.castShadow = true;
    grp.add(topSlab);

    const underRock = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 1.6, d * 0.84), dirtMat);
    underRock.position.y = -1.45;
    underRock.castShadow = true;
    grp.add(underRock);

    const taper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.54, 1.2, d * 0.54), dirtMat);
    taper.position.y = -2.85;
    grp.add(taper);

    if (isTarget) {
      const bullseye = new THREE.Mesh(
        new THREE.RingGeometry(w * 0.18, w * 0.34, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
      );
      bullseye.rotation.x = -Math.PI / 2;
      bullseye.position.y = 0.04;
      grp.add(bullseye);
    }

    grp.position.set(x, y, z);
    scene.add(grp);
    return grp;
  }

  // Start Island
  makeFloatingIsland(0, 0, 0, 9.6, 7.6, '#4d7c0f', '#78350f', false);

  const spawnPad = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.12, 2.2),
    new THREE.MeshStandardMaterial({ map: makeStudTexture('#64748b', 2, 2, { cells: 2 }), roughness: 0.45 })
  );
  spawnPad.position.set(-1.8, 0.06, 0);
  spawnPad.receiveShadow = true;
  scene.add(spawnPad);

  // Gravity Control Terminal with readable canvas display (196 -> 15)
  const termGroup = new THREE.Group();
  termGroup.position.set(-1.6, 0, -2.5);
  scene.add(termGroup);
  const termBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 2.7, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.35 })
  );
  termBody.position.y = 1.35;
  termBody.castShadow = true;
  termGroup.add(termBody);
  const gravGaugeMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.65 });
  const gravBar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.85, 0.12), gravGaugeMat);
  gravBar.position.set(0, 1.4, 0.38);
  termGroup.add(gravBar);

  function makeGravScreenTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#091120';
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#22d3ee';
    g.lineWidth = 6;
    g.strokeRect(4, 4, 248, 120);
    g.fillStyle = '#94a3b8';
    g.font = '800 26px Consolas, monospace';
    g.textAlign = 'center';
    g.fillText('WORLD GRAVITY', 128, 42);
    g.fillStyle = '#22d3ee';
    g.font = '900 44px Arial Black, sans-serif';
    g.fillText('196 -> 15', 128, 94);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const termSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.05),
    new THREE.MeshBasicMaterial({ map: makeGravScreenTex() })
  );
  termSign.position.set(0, 3.35, 0);
  termGroup.add(termSign);

  // Safe target landing tiles below the flight arc
  makeFloatingIsland(15.5, -0.4, 0, 5.2, 5.2, '#16a34a', '#78350f', true);
  makeFloatingIsland(30.0, -1.8, 0, 4.8, 4.8, '#16a34a', '#78350f', true);
  makeFloatingIsland(46.0, -4.0, 0, 4.6, 4.6, '#16a34a', '#78350f', true);
  makeFloatingIsland(62.0, -6.5, 0, 4.6, 4.6, '#eab308', '#78350f', true);

  // ---------------- BLOCKY AVATAR + GLOWING CYAN TUBEGEOMETRY GRAVITY COIL ----------------
  const avatar = createBlockAvatar({
    headColor: '#eab308',
    torsoColor: '#1d4ed8',
    legColor: '#1e293b',
    accentColor: '#22d3ee',
    capColor: '#0284c7',
    badge: '15G',
    scale: 1.0,
    mood: 'smile',
  });
  avatar.root.rotation.y = Math.PI / 2;
  scene.add(avatar.root);

  // Spiral TubeGeometry Gravity Coil on rightArm!
  const coilGroup = new THREE.Group();
  const coilPts = [];
  const coilTurns = 4.5;
  const coilSteps = 64;
  for (let i = 0; i <= coilSteps; i++) {
    const f = i / coilSteps;
    const ang = f * coilTurns * Math.PI * 2;
    const r = 0.34;
    const y = -0.12 - f * 0.68;
    coilPts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
  }
  const coilCurve = new THREE.CatmullRomCurve3(coilPts);
  const coilGeo = new THREE.TubeGeometry(coilCurve, 72, 0.048, 10, false);
  const coilMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
    roughness: 0.18,
    metalness: 0.35,
  });
  coilGroup.add(new THREE.Mesh(coilGeo, coilMat));
  for (const cy of [-0.10, -0.82]) {
    const capRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.045, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.75 })
    );
    capRing.rotation.x = Math.PI / 2;
    capRing.position.y = cy;
    coilGroup.add(capRing);
  }
  avatar.rightArm.add(coilGroup);

  const arcDots = [];
  const arcMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.82 });
  for (let i = 0; i < 28; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), arcMat);
    d.visible = false;
    scene.add(d);
    arcDots.push(d);
  }

  function evalMoonArc(tau) {
    const vx = 6.2;
    const vy0 = 5.4;
    const gScene = 0.96;
    const x = 3.4 + vx * tau;
    const y = vy0 * tau - 0.5 * gScene * tau * tau;
    return { x, y };
  }

  function resetAvatar() {
    avatar.leftArm.rotation.set(0, 0, 0);
    avatar.rightArm.rotation.set(0, 0, 0);
    avatar.leftLeg.rotation.set(0, 0, 0);
    avatar.rightLeg.rotation.set(0, 0, 0);
    avatar.torso.position.y = 1.5;
    avatar.head.position.y = 2.34;
    avatar.root.rotation.set(0, Math.PI / 2, 0);
    avatar.setPopTime(0);
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    clouds.rotation.y = t * 0.012;
    resetAvatar();
    for (let i = 0; i < arcDots.length; i++) arcDots[i].visible = false;

    let ax = 0, ay = 0;
    let gravVal = 196;
    let studDist = 0;
    let coilScale = 1.0;

    if (t < T_CUT_SETUP) {
      // Shot 1 Hook: Open Frame 0 mid-flight sailing past background puffy clouds above tiny safe islands!
      const tau = 2.6 + (t / T_CUT_SETUP) * 3.8;
      const p = evalMoonArc(tau);
      ax = p.x; ay = p.y;
      gravVal = 15;
      studDist = Math.round((ax - 3.4) * 6.2);
      coilScale = 1.0;
      avatar.animateFlail(t);
      avatar.setMood('shocked');
      for (let i = 0; i < arcDots.length; i++) {
        const dt = (i / (arcDots.length - 1)) * tau;
        const dp = evalMoonArc(dt);
        arcDots[i].position.set(dp.x, dp.y + 0.5, 0);
        arcDots[i].visible = true;
      }
    } else if (t < T_HOP_START) {
      ax = -1.8 + clamp((t - T_GRAV_DROP) / 2.1, 0, 1) * 5.2;
      ay = 0;
      if (t < T_COIL_EQUIP) {
        coilScale = 0.01;
        coilGroup.visible = false;
      } else {
        coilGroup.visible = true;
        coilScale = easeOutBack(clamp((t - T_COIL_EQUIP) / 0.35, 0, 1));
      }
      if (t >= T_GRAV_DROP) {
        const gu = easeInOutCubic(clamp((t - T_GRAV_DROP) / 1.5, 0, 1));
        gravVal = Math.round(196 - (196 - 15) * gu);
        avatar.animateRun((t - T_GRAV_DROP) * 10, 0.68);
        avatar.setMood('determined');
      } else {
        gravVal = 196;
        avatar.rightArm.rotation.x = -0.85 * clamp((t - T_COIL_EQUIP) / 0.6, 0, 1);
        avatar.setMood('smile');
      }
    } else {
      coilGroup.visible = true;
      gravVal = 15;
      const tau = t - T_HOP_START;
      const p = evalMoonArc(tau);
      ax = p.x; ay = p.y;
      studDist = Math.round((ax - 3.4) * 6.2);
      if (t < T_PASS_CLOUD) {
        avatar.leftArm.rotation.x = -1.6;
        avatar.rightArm.rotation.x = -2.2;
        avatar.leftLeg.rotation.x = 0.4;
        avatar.rightLeg.rotation.x = -0.35;
        avatar.setMood('smile');
      } else {
        avatar.animateFlail(t);
        avatar.setMood(t >= T_400_STILL_SAILING ? 'oof' : 'shocked');
      }
      for (let i = 0; i < arcDots.length; i++) {
        const dt = (i / (arcDots.length - 1)) * tau;
        const dp = evalMoonArc(dt);
        arcDots[i].position.set(dp.x, dp.y + 0.5, 0);
        arcDots[i].visible = true;
      }
    }

    coilGroup.scale.setScalar(coilScale);
    const barFrac = clamp(gravVal / 196, 0.08, 1.0);
    gravBar.scale.y = barFrac;
    gravBar.position.y = 0.48 + 0.87 * barFrac;
    avatar.root.position.set(ax, ay, 0);
    cyanGlowLight.position.set(ax + 0.4, ay + 1.8, 1.5);

    // ---------------- 6-SHOT CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT_SETUP) {
      // Shot 1 Hook: Avatar centered cleanly below Hook Banner with puffy clouds behind & tiny safe islands visible below!
      camPos.set(ax - 5.0, ay + 3.6, 16.8);
      camLook.set(ax + 1.6, ay - 0.8, -0.5);
    } else if (t < 7.20) {
      // Shot 2 Setup: Clean hero view on Start Island showing avatar equipping cyan coil + Gravity Terminal
      const u = easeInOutCubic((t - T_CUT_SETUP) / (7.20 - T_CUT_SETUP));
      camPos.set(-5.0 + u * 2.2, 3.0 - u * 0.2, 8.6 - u * 0.6);
      camLook.set(-1.3, 1.35, -0.6);
    } else if (t < T_TWIST) {
      // Shot 3: Track avatar running across Start Island toward the edge
      const u = clamp((t - 7.20) / (T_TWIST - 7.20), 0, 1);
      camPos.set(ax - 4.8, 3.0 + u * 0.6, 10.6);
      camLook.set(ax + 0.8, 1.2, 0);
    } else if (t < T_PAYOFF) {
      // Shot 4 B.twist: Rising cleanly in front of puffy clouds as Island #1 shrinks underneath!
      const u = easeInOutCubic((t - T_TWIST) / (T_PAYOFF - T_TWIST));
      camPos.set(ax - 4.8, ay + 2.8 + u * 0.8, 12.6);
      camLook.set(ax + 1.2, ay - 0.6, -0.5);
    } else if (t < T_LOOP) {
      // Shot 5 B.payoff: High telephoto showing 400-stud glide & tiny safe landing tiles far below!
      const u = easeOutCubic((t - T_PAYOFF) / (T_LOOP - T_PAYOFF));
      camPos.set(ax - 5.6, ay + 4.4 + u * 0.6, 16.8);
      camLook.set(ax + 1.5, ay - 1.8, 0);
    } else {
      // Shot 6 B.loop: Centered orbit around drifting avatar keeping full avatar centered & distant tile below!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = 0.55 - u * 0.65;
      camPos.set(ax + Math.sin(ang) * 13.5, ay + 3.8 + u * 0.4, Math.cos(ang) * 13.5);
      camLook.set(ax - 0.4, ay - 0.8, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.18);

    // 1. Hook Banner
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '15-GRAV COIL TRAP',
      line2: 'WHY NEVER LAND BACK?',
      accent: '#22D3EE',
      y: 195,
      fadeOutStart: 2.30,
      fadeOutEnd: 2.75,
    });

    // 2. Corner Readout
    if (t >= 2.85) {
      let title = 'WORLD GRAVITY';
      let val = `G = ${gravVal} (${studDist} STUDS)`;
      let accent = '#22D3EE';
      if (t >= T_CUT_SETUP && t < T_GRAV_DROP) {
        title = 'EQUIP GRAVITY COIL';
        val = `G = ${gravVal} (EARTH)`;
        accent = '#F2D450';
      } else if (t >= T_GRAV_DROP && t < T_HOP_START) {
        title = 'LOW-GRAVITY MODE';
        val = `G = ${gravVal} (-92%)`;
        accent = '#22D3EE';
      } else if (t >= T_HOP_START && t < T_PAYOFF) {
        title = 'SINGLE SPACEBAR HOP';
        val = `${studDist} STUDS & RISING`;
        accent = '#38BDF8';
      } else if (t >= T_PAYOFF) {
        title = 'SKYBOX OVERSHOOT';
        val = `${Math.min(440, studDist)} STUDS (MISSED!)`;
        accent = '#F43F5E';
      }
      V3Hud.drawCornerReadout(stage, 'grav-hud', title, val, accent, 68, 200, clamp((t - 2.85) / 0.3, 0, 1));
    }

    // 3. Clean Pins during Setup & Payoff
    if (t >= 5.65 && t < T_TWIST - 0.15) {
      const aPin = clamp((t - 5.65) / 0.3, 0, 1) * clamp((T_TWIST - 0.15 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(ax + 0.3, ay + 1.5, 0.8), {
        id: 'pin-coil', label: 'CYAN GRAVITY COIL', accent: '#22D3EE', ox: 90, oy: -115, minY: 365, alpha: aPin,
      });
    } else if (t >= T_PAYOFF + 0.5 && t < T_LOOP - 0.2) {
      const aPin = clamp((t - (T_PAYOFF + 0.5)) / 0.3, 0, 1) * clamp((T_LOOP - 0.2 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(46.0, -4.0, 0), {
        id: 'pin-tile', label: 'TINY SAFE TILE BELOW', accent: '#F2D450', ox: 0, oy: -65, minY: 380, alpha: aPin,
      });
    }

    // 4. Target Reticle during B.twist
    if (t >= T_TWIST + 0.25 && t <= T_PAYOFF - 0.10) {
      const pt = V3Hud.projectToScreen(new THREE.Vector3(ax, ay + 1.5, 0), camera);
      const rx = pt ? clamp(pt.x, 240, 740) : 490;
      const ry = pt ? clamp(pt.y, 415, 1060) : 780;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.25,
        end: T_PAYOFF - 0.10,
        x: rx,
        y: ry,
        radius: 62,
        accent: '#22D3EE',
        label: 'DRIFTING PAST CLOUDS!',
      });
    }

    // 5. Impact Ring on 400-stud overshoot milestone
    const ptSail = V3Hud.projectToScreen(new THREE.Vector3(ax, ay + 1.4, 0), camera) || { x: 490, y: 760 };
    V3Hud.drawImpactRing(stage, t, T_400_STILL_SAILING, {
      x: clamp(ptSail.x, 220, 800),
      y: clamp(ptSail.y, 380, 1080),
      r0: 36,
      rMax: 360,
      color: '#F43F5E',
    });

    // 6. End Ask Pill during B.loop
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.10,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT MOON / EARTH',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
