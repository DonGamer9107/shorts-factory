/* v3-02-googol-gearbox — Extruded PBR Brass/Chrome 10:1 Compound Gear Train vs Concrete Monolith */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 19.0;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_SPIN = B.spin_fast ? B.spin_fast.start : 4.6;
  const T_CASCADE = B.cascade ? B.cascade.start : 8.2;
  const T_CONCRETE = B.concrete_lock ? B.concrete_lock.start : 12.2;
  const T_LOOP = B.loop ? B.loop.start : 15.8;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c111c);
  scene.fog = new THREE.FogExp2(0x0c111c, 0.022);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 100);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.20,
    bloomRadius: 0.32,
    bloomThreshold: 0.90,
    envIntensity: 0.72,
  });

  // ---------------- STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff1d6, 2.4);
  key.position.set(4, 11, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.7);
  cyanRim.position.set(-7, 6, -5);
  scene.add(cyanRim);

  const torqueGlow = new THREE.PointLight(0xf59e0b, 2.5, 7, 1.8);
  torqueGlow.position.set(1.55, 1.85, -0.35);
  scene.add(torqueGlow);

  // Gridded Industrial Lab Plinth
  function makeLabTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#151e30';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(245, 158, 11, 0.14)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = 1000;
    tex.repeat.set(14, 14);
    return tex;
  }
  const plinth = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, map: makeLabTex(), roughness: 0.40, metalness: 0.45 })
  );
  plinth.rotation.x = -Math.PI / 2;
  plinth.position.y = -0.9;
  plinth.receiveShadow = true;
  scene.add(plinth);

  // ---------------- PROCEDURAL EXTRUDED BEVELLED SPUR GEAR GENERATOR ----------------
  function makeSpurGearGeo(teeth, pitchR, thick, boreR) {
    const toothH = (pitchR * 2 * Math.PI) / (teeth * 2.6);
    const rOut = pitchR + toothH * 0.55;
    const rRoot = Math.max(boreR + 0.06, pitchR - toothH * 0.52);
    const shape = new THREE.Shape();
    const step = (Math.PI * 2) / teeth;

    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.30;
      const a3 = a0 + step * 0.56;
      const a4 = a0 + step * 0.68;

      const p0x = Math.cos(a0) * rRoot, p0y = Math.sin(a0) * rRoot;
      if (i === 0) shape.moveTo(p0x, p0y); else shape.lineTo(p0x, p0y);
      shape.lineTo(Math.cos(a1) * rRoot, Math.sin(a1) * rRoot);
      shape.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
      shape.lineTo(Math.cos(a3) * rOut, Math.sin(a3) * rOut);
      shape.lineTo(Math.cos(a4) * rRoot, Math.sin(a4) * rRoot);
    }
    shape.closePath();

    const hole = new THREE.Path();
    hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thick,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -thick * 0.5);
    return geo;
  }

  const matBrass = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.24, metalness: 0.88 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0x6b7a8c, roughness: 0.28, metalness: 0.88 });
  const matCyanAxle = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, metalness: 0.78, roughness: 0.2 });

  // Build 8 Compound Meshed Reduction Stages descending across [-2.45 .. +2.15] so ALL fit in 9:16!
  const STAGES = 8;
  const gears = [];
  const stageSpacing = 0.62;
  const bullGeo = makeSpurGearGeo(20, 0.44, 0.14, 0.08);
  const pinionGeo = makeSpurGearGeo(8, 0.18, 0.16, 0.07);
  const axleGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.46, 16);
  axleGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < STAGES; i++) {
    const gx = -2.25 + i * stageSpacing;
    const gy = 1.9 + Math.sin(i * 0.7) * 0.22;
    const gz = (i % 2 === 0 ? 0.12 : -0.12);

    const stageGroup = new THREE.Group();
    stageGroup.position.set(gx, gy, gz);

    const mainWheel = new THREE.Mesh(bullGeo, i === 0 ? matBrass : (i % 2 === 0 ? matBrass : matSteel));
    mainWheel.castShadow = true;
    mainWheel.receiveShadow = true;
    stageGroup.add(mainWheel);

    if (i < STAGES - 1) {
      const pin = new THREE.Mesh(pinionGeo, matSteel);
      pin.position.z = (i % 2 === 0 ? -0.22 : 0.22);
      pin.castShadow = true;
      stageGroup.add(pin);
    }

    const axle = new THREE.Mesh(axleGeo, i === 0 ? matCyanAxle : matSteel);
    stageGroup.add(axle);

    // Sleek steel mounting pedestal down to plinth
    const standH = gy + 0.9;
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, standH, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.65 })
    );
    stand.position.set(gx, -0.9 + standH * 0.5, gz - (i % 2 === 0 ? -0.28 : 0.28));
    scene.add(stand);

    scene.add(stageGroup);
    gears.push({ group: stageGroup, x: gx, y: gy, z: gz });
  }

  // Heavy Textured Concrete Monolith Block embedding Final Gear #100 on the right (+2.55)
  function makeStoneTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#3b4554';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 450; i++) {
      const shade = 44 + ((i * 37) % 36);
      g.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 14})`;
      g.fillRect((i * 89) % 508, (i * 53) % 508, 4 + (i % 8), 4 + (i % 6));
    }
    g.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    g.lineWidth = 3;
    g.strokeRect(4, 4, 504, 504);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const monoGeo = new THREE.BoxGeometry(1.75, 2.75, 1.45);
  const monoMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    map: makeStoneTex(),
    roughness: 0.92,
    metalness: 0.04,
  });
  const monolith = new THREE.Mesh(monoGeo, monoMat);
  monolith.position.set(2.55, 1.25, 0.0);
  monolith.castShadow = true;
  monolith.receiveShadow = true;
  scene.add(monolith);

  // Glowing 3D Fracture Tubes proud on Monolith Face (clearly legible under torque climax!)
  const crackMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.0 });
  const crackPaths = [
    [new THREE.Vector3(1.66, 1.88, 0.25), new THREE.Vector3(1.92, 1.72, 0.745), new THREE.Vector3(2.38, 1.26, 0.745)],
    [new THREE.Vector3(1.92, 1.72, 0.745), new THREE.Vector3(2.26, 2.18, 0.745), new THREE.Vector3(2.62, 2.38, 0.745)],
    [new THREE.Vector3(1.66, 1.88, 0.25), new THREE.Vector3(1.88, 2.16, 0.745), new THREE.Vector3(2.08, 2.45, 0.745)],
  ];
  crackPaths.forEach((pts) => {
    const cg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.022, 6, false);
    scene.add(new THREE.Mesh(cg, crackMat));
  });

  // Rotational Friction Sparks bursting from fast Gear #1!
  const SPARKS = 40;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.085, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  scene.add(sparks);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // Speed cascade: Gear 0 spins furiously at 18 rad/s right from t=0.00s!
    const omega0 = 22.0;
    for (let i = 0; i < STAGES; i++) {
      // Visual reduction factor per stage: fast 10x drop initially, then asymptotic freeze on final stages!
      const speedScale = i < 4 ? Math.pow(0.16, i) : Math.pow(0.08, i);
      const dir = (i % 2 === 0 ? 1 : -1);
      gears[i].group.rotation.z = t * omega0 * speedScale * dir + i * 0.2;
    }

    // Orbiting sparks spraying cleanly off fast Gear #1
    const posArr = sparkGeo.attributes.position.array;
    for (let k = 0; k < SPARKS; k++) {
      const life = ((t * 2.8 + k / SPARKS) % 1.0);
      const ang = k * 2.4 + t * 5.0;
      const r = 0.48 + life * 0.65;
      posArr[k * 3 + 0] = gears[0].x + Math.cos(ang) * r * 0.9;
      posArr[k * 3 + 1] = gears[0].y + Math.sin(ang) * r - life * life * 0.45;
      posArr[k * 3 + 2] = gears[0].z + Math.sin(k) * 0.25;
    }
    sparkGeo.attributes.position.needsUpdate = true;

    // Concrete torque buildup glow on Act III
    const crackLevel = clamp((t - T_CONCRETE) / 1.4, 0, 1);
    crackMat.opacity = crackLevel * (0.72 + 0.28 * Math.sin(t * 14));
    torqueGlow.intensity = 1.5 + crackLevel * 2.5;

    // Cinema Camera Choreography (9:16 safe!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_SPIN) {
      const u = easeInOutCubic(t / T_SPIN);
      camPos.set(-0.1 + u * 0.2, 3.8 - u * 0.4, 13.8 - u * 1.8);
      camLook.set(0.05, 1.65, 0.0);
    } else if (t < T_CONCRETE) {
      // Smooth dolly along the entire gear train from Gear #1 blurring -> Gear #20 slowing -> Concrete!
      const u = clamp((t - T_SPIN) / (T_CONCRETE - T_SPIN), 0, 1);
      camPos.set(-1.8 + u * 3.6, 2.9 - u * 0.4, 7.6 + u * 1.4);
      camLook.set(-1.2 + u * 3.2, 1.65, 0.0);
    } else if (t < T_LOOP) {
      // Close-up pressure tension on Concrete Block embedding Gear #100!
      const u = easeOutCubic((t - T_CONCRETE) / 1.6);
      const microShake = crackLevel > 0.3 ? Math.sin(t * 48) * 0.025 * crackLevel : 0;
      camPos.set(1.8 + microShake, 2.3 + microShake, 6.2 - u * 0.8);
      camLook.set(2.05, 1.45, 0.0);
    } else {
      // Pull back wide showing fast Gear 1 left + frozen Gear 100 concrete monolith right!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(1.8 - u * 1.9, 2.3 + u * 1.3, 5.4 + u * 6.8);
      camLook.set(2.05 - u * 2.0, 1.45 + u * 0.2, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.30);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '1,000 RPM INPUT',
      line2: 'WHY GEAR 100 FREEZES?',
      accent: '#F59E0B',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    // Dynamic Exponential Speed / Torque Counter
    if (t >= 2.8) {
      let val = '1,000 RPM';
      let label = 'GEAR #1 SPEED';
      let col = '#F59E0B';
      if (t >= T_CONCRETE) {
        label = 'GEAR #100 TORQUE';
        val = '10^100 YRS / TURN';
        col = '#38BDF8';
      } else if (t >= T_CASCADE) {
        const expVal = Math.min(20, Math.round(2 + 18 * clamp((t - T_CASCADE) / (T_CONCRETE - T_CASCADE), 0, 1)));
        label = `STAGE #${expVal} RATIO`;
        val = `10^-${expVal} RPM`;
        col = '#F2D450';
      }
      V3Hud.drawCornerReadout(stage, 'gear-hud', label, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t < T_CASCADE) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(gears[0].x, gears[0].y + 0.45, 0), {
        id: 'pin-fast',
        label: '1,000 RPM',
        accent: '#F59E0B',
        ox: 30,
        oy: -70,
        minY: 410,
      });
    } else if (t >= T_CONCRETE) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(2.3, 1.9, 0.5), {
        id: 'pin-lock',
        label: 'LOCKED IN STONE',
        accent: '#38BDF8',
        ox: -20,
        oy: -100,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
