/* v2-02-light-heart-caustics — Full 3D Three.js Specular Caustic Cardioid & Coffee Mug Morph */
window.V2Scene = function (DATA) {
  const stage = V2Hud.createStage();
  const { ctx, claim, beginFrame, clamp, easeOutCubic } = {
    ...stage,
    ...V2Hud,
  };

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.97;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V2Hud.buildCaptionPhrases(DATA.words || [], 0.55);

  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_ONE_RAY = B.one_ray ? B.one_ray.start : 5.73;
  const T_ACCEL = B.accelerate ? B.accelerate.start : 9.29;
  const T_REVEAL = B.reveal ? B.reveal.start : 12.56;
  const T_MUG = B.real_world ? B.real_world.start : 16.88;
  const T_LOOP = B.loop ? B.loop.start : 21.48;

  // ---------------- THREE.JS OPTICAL BENCH STAGE ----------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1626);
  scene.fog = new THREE.FogExp2(0x0f1626, 0.020);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 100);

  const hemi = new THREE.HemisphereLight(0xb2d8ff, 0x1e2638, 1.48);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe9cc, 2.35);
  keyLight.position.set(6, 14, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 36;
  keyLight.shadow.camera.left = -8;
  keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  scene.add(keyLight);

  const rimCyan = new THREE.DirectionalLight(0x38bdf8, 1.55);
  rimCyan.position.set(-8, 7, -6);
  scene.add(rimCyan);

  const warmCuspLight = new THREE.PointLight(0xf59e0b, 18, 15, 1.5);
  warmCuspLight.position.set(-1.18, 0.9, 0);
  scene.add(warmCuspLight);

  function makeBenchTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#182236';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(245, 158, 11, 0.13)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = 1000;
    tex.repeat.set(12, 12);
    return tex;
  }

  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(55, 55),
    new THREE.MeshStandardMaterial({ color: 0x222c40, map: makeBenchTex(), roughness: 0.42, metalness: 0.38 })
  );
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.82;
  table.receiveShadow = true;
  scene.add(table);

  // ---------------- RING / MUG REFLECTOR CHAMBER ----------------
  const R = 3.45;
  const chamberGroup = new THREE.Group();
  scene.add(chamberGroup);

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xd9a84e,
    roughness: 0.22,
    metalness: 0.86,
    side: THREE.DoubleSide,
  });
  const wallOuterMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.32,
    metalness: 0.78,
  });

  const ringWall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.55, 96, 1, true), wallMat);
  ringWall.position.y = -0.04;
  ringWall.castShadow = true;
  ringWall.receiveShadow = true;
  chamberGroup.add(ringWall);

  const ringOuter = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.16, R + 0.16, 1.55, 96, 1, true), wallOuterMat);
  ringOuter.position.y = -0.04;
  chamberGroup.add(ringOuter);

  const topRim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.08, 0.11, 18, 96), wallOuterMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.74;
  topRim.castShadow = true;
  chamberGroup.add(topRim);

  const diskMat = new THREE.MeshStandardMaterial({
    color: 0x161216,
    roughness: 0.30,
    metalness: 0.26,
  });
  const floorDisk = new THREE.Mesh(new THREE.CircleGeometry(R + 0.04, 96), diskMat);
  floorDisk.rotation.x = -Math.PI / 2;
  floorDisk.position.y = -0.78;
  floorDisk.receiveShadow = true;
  chamberGroup.add(floorDisk);

  const handleMat = new THREE.MeshStandardMaterial({
    color: 0xdcd3c3,
    roughness: 0.26,
    metalness: 0.08,
  });
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.23, 20, 48, Math.PI * 1.15), handleMat);
  mugHandle.rotation.z = -Math.PI * 0.57;
  mugHandle.position.set(R + 0.12, -0.05, 0);
  mugHandle.castShadow = true;
  mugHandle.visible = false;
  chamberGroup.add(mugHandle);

  const emitterGroup = new THREE.Group();
  emitterGroup.position.set(-R - 0.18, -0.05, 0);
  const emitterBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.44, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.85 })
  );
  const emitterTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.26, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  emitterTip.rotation.z = Math.PI / 2;
  emitterTip.position.x = 0.46;
  emitterGroup.add(emitterBody, emitterTip);
  chamberGroup.add(emitterGroup);

  // ---------------- EXACT OPTICAL CARDIOID RAY GEOMETRY ----------------
  const MAX_RAYS = 220;
  const RAY_Y = -0.35;

  const totalSegVerts = MAX_RAYS * 4;
  const rayPositions = new Float32Array(totalSegVerts * 3);
  const rayColors = new Float32Array(totalSegVerts * 3);
  const rayGeo = new THREE.BufferGeometry();
  rayGeo.setAttribute('position', new THREE.BufferAttribute(rayPositions, 3));
  rayGeo.setAttribute('color', new THREE.BufferAttribute(rayColors, 3));

  const cIn = new THREE.Color(0x22d3ee);
  const cRefA = new THREE.Color(0xf59e0b);
  const cRefB = new THREE.Color(0xfbbf24);

  for (let i = 0; i < MAX_RAYS; i++) {
    const frac = (i + 0.5) / MAX_RAYS;
    const beta = (frac - 0.5) * Math.PI * 0.94;
    const phi1 = 2.0 * beta;
    const phi2 = 4.0 * beta;

    const sx = -R * 0.985, sz = 0;
    const p1x = R * 0.985 * Math.cos(phi1), p1z = R * 0.985 * Math.sin(phi1);
    const p2x = R * 0.985 * Math.cos(phi2), p2z = R * 0.985 * Math.sin(phi2);

    const base = i * 4 * 3;
    rayPositions[base + 0] = sx;  rayPositions[base + 1] = RAY_Y; rayPositions[base + 2] = sz;
    rayPositions[base + 3] = p1x; rayPositions[base + 4] = RAY_Y; rayPositions[base + 5] = p1z;
    rayPositions[base + 6] = p1x; rayPositions[base + 7] = RAY_Y; rayPositions[base + 8] = p1z;
    rayPositions[base + 9] = p2x; rayPositions[base + 10] = RAY_Y; rayPositions[base + 11] = p2z;

    rayColors[base + 0] = cIn.r * 0.45;   rayColors[base + 1] = cIn.g * 0.45;   rayColors[base + 2] = cIn.b * 0.45;
    rayColors[base + 3] = cRefA.r * 0.55; rayColors[base + 4] = cRefA.g * 0.55; rayColors[base + 5] = cRefA.b * 0.55;
    rayColors[base + 6] = cRefB.r * 0.88; rayColors[base + 7] = cRefB.g * 0.88; rayColors[base + 8] = cRefB.b * 0.88;
    rayColors[base + 9] = cRefA.r * 0.48; rayColors[base + 10] = cRefA.g * 0.48; rayColors[base + 11] = cRefA.b * 0.48;
  }
  rayGeo.setDrawRange(0, 0);

  const rayMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const rayMesh = new THREE.LineSegments(rayGeo, rayMat);
  chamberGroup.add(rayMesh);

  const heroInBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const heroOutBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  const heroNormal = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 1.4, 8), new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.75 }));
  const bounceSpot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  chamberGroup.add(heroInBeam, heroOutBeam, heroNormal, bounceSpot);

  // Exact tangent envelope of chord (cos phi, sin phi) -> (cos 2*phi, sin 2*phi):
  // z(phi) = (R/3)*(2*exp(i*phi) + exp(i*2*phi)) => sharp cusp precisely at (-R/3, 0)!
  const cardioidPts = [];
  for (let k = 0; k <= 180; k++) {
    const u = (k / 180) * Math.PI * 2;
    const ex = (R / 3.0) * (2.0 * Math.cos(u) + Math.cos(2.0 * u));
    const ez = (R / 3.0) * (2.0 * Math.sin(u) + Math.sin(2.0 * u));
    cardioidPts.push(new THREE.Vector3(ex, RAY_Y + 0.03, ez));
  }
  const causticTubeMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
  });
  const causticGlow = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cardioidPts, true), 160, 0.042, 10, true),
    causticTubeMat
  );
  chamberGroup.add(causticGlow);

  function setCylinderBetween(mesh, a, b) {
    const dir = b.clone().sub(a);
    const len = Math.max(0.01, dir.length());
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  }

  let lastP1 = new THREE.Vector3();
  let lastBetaDeg = 28;
  let activeRaysCount = 1;

  // ---------------- DETERMINISTIC FRAME LOOP ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    let mugMix = 0;
    let cuspGlowAlpha = 0;
    let heroBeta = 0.52;

    if (t < T_ONE_RAY) {
      // Muted Hook (0..5.73s): fast sweeping laser + brief multi-ray tease WITHOUT spoiling full heart!
      heroBeta = 0.36 + 0.38 * Math.sin(t * 2.5);
      activeRaysCount = t < 2.2 ? Math.round(1 + 26 * Math.max(0, Math.sin(t * 1.45))) : 1;
      cuspGlowAlpha = 0.0; // Never spoil exact curve before T_REVEAL!
    } else if (t < T_ACCEL) {
      activeRaysCount = 1;
      const u = clamp((t - T_ONE_RAY) / (T_ACCEL - T_ONE_RAY), 0, 1);
      heroBeta = 0.25 + u * 0.62;
      cuspGlowAlpha = 0.0;
    } else if (t < T_REVEAL) {
      const u = clamp((t - T_ACCEL) / (T_REVEAL - T_ACCEL), 0, 1);
      if (u < 0.42) {
        activeRaysCount = Math.max(2, Math.round(24 * easeOutCubic(u / 0.42)));
      } else {
        activeRaysCount = Math.round(24 + 196 * easeOutCubic((u - 0.42) / 0.58));
      }
      heroBeta = -0.75 + u * 1.5;
      cuspGlowAlpha = 0.45 * clamp((u - 0.45) / 0.55, 0, 1);
    } else if (t < T_MUG) {
      activeRaysCount = MAX_RAYS;
      cuspGlowAlpha = 0.85;
    } else if (t < T_LOOP) {
      mugMix = easeOutCubic((t - T_MUG) / 1.3);
      activeRaysCount = Math.round(MAX_RAYS * (1 - 0.28 * mugMix));
      cuspGlowAlpha = 0.82;
    } else {
      mugMix = 1.0 - easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP)) * 0.85;
      activeRaysCount = Math.round(MAX_RAYS * (0.72 + 0.28 * (1 - mugMix)));
      cuspGlowAlpha = 0.82 * (1 - easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP)));
    }

    lastBetaDeg = Math.round(Math.abs((heroBeta * 180) / Math.PI));

    const ceramic = new THREE.Color(0xdcd3c3);
    const steel = new THREE.Color(0x64748b);
    const brass = new THREE.Color(0xd9a84e);
    wallMat.color.copy(brass).lerp(ceramic, mugMix);
    wallMat.metalness = 0.86 * (1 - mugMix) + 0.08 * mugMix;
    wallMat.roughness = 0.22 * (1 - mugMix) + 0.30 * mugMix;
    wallOuterMat.color.copy(steel).lerp(ceramic, mugMix);
    wallOuterMat.metalness = 0.78 * (1 - mugMix) + 0.08 * mugMix;
    wallOuterMat.roughness = 0.32 * (1 - mugMix) + 0.26 * mugMix;
    diskMat.color.copy(new THREE.Color(0x161216)).lerp(new THREE.Color(0x281910), mugMix);

    mugHandle.visible = mugMix > 0.04;
    mugHandle.scale.setScalar(clamp(mugMix * 1.1, 0.01, 1.0));
    emitterGroup.visible = mugMix < 0.75;
    chamberGroup.rotation.z = mugMix > 0.45 ? Math.sin((t - T_MUG) * 1.8) * 0.12 * mugMix : 0;

    rayGeo.setDrawRange(0, clamp(activeRaysCount, 0, MAX_RAYS) * 4);
    rayMat.opacity = clamp(0.75 - 0.22 * mugMix, 0.2, 0.8);
    causticTubeMat.opacity = cuspGlowAlpha;
    warmCuspLight.intensity = 10 + cuspGlowAlpha * 24;

    const showHero = t < T_REVEAL;
    heroInBeam.visible = showHero;
    heroOutBeam.visible = showHero;
    heroNormal.visible = showHero && t >= T_ONE_RAY;
    bounceSpot.visible = showHero;

    if (showHero) {
      const pS = new THREE.Vector3(-R * 0.985, RAY_Y, 0);
      const phi1 = 2.0 * heroBeta;
      const phi2 = 4.0 * heroBeta;
      const p1 = new THREE.Vector3(R * 0.985 * Math.cos(phi1), RAY_Y, R * 0.985 * Math.sin(phi1));
      const p2 = new THREE.Vector3(R * 0.985 * Math.cos(phi2), RAY_Y, R * 0.985 * Math.sin(phi2));
      const pNormEnd = p1.clone().lerp(new THREE.Vector3(0, RAY_Y, 0), 0.35);
      setCylinderBetween(heroInBeam, pS, p1);
      setCylinderBetween(heroOutBeam, p1, p2);
      setCylinderBetween(heroNormal, p1, pNormEnd);
      bounceSpot.position.copy(p1);
      lastP1.copy(p1);
    } else {
      lastP1.set(-R / 3.0, RAY_Y, 0);
    }

    // 2. Smooth Wide 3D Framing keeping entire ring + emitter + coffee mug handle in safe view!
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(-0.1, -0.15, 0);

    if (t < T_ONE_RAY) {
      const u = easeOutCubic(t / T_ONE_RAY);
      camPos.set(-2.4 + u * 1.4, 8.0 + u * 1.2, 13.4 - u * 1.8);
      camLook.set(-0.15 + u * 0.15, -0.15, 0);
    } else if (t < T_ACCEL) {
      const u = easeOutCubic((t - T_ONE_RAY) / (T_ACCEL - T_ONE_RAY));
      camPos.set(-1.0 + u * 1.0, 9.2 + u * 2.2, 11.6 - u * 4.2);
      camLook.set(0.0, -0.2, 0);
    } else if (t < T_MUG) {
      // Top-down symmetrical reveal framed cleanly with breathing room around brass ring!
      const u = easeOutCubic((t - T_ACCEL) / (T_MUG - T_ACCEL));
      camPos.set(0.0, 11.4 + u * 2.2, 7.4 - u * 5.8);
      camLook.set(0.0, -0.25, 0);
    } else {
      // Pull back & shift gently so BOTH ceramic mug body + curved handle fit completely in frame!
      const u = easeOutCubic((t - T_MUG) / 1.8);
      camPos.set(0.0 + u * 3.6, 13.6 - u * 5.6, 1.6 + u * 12.6);
      camLook.set(0.45 * u, -0.1, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE WEBGL2 + 2D TELEMETRY & CAPTIONS ----------------
    beginFrame(scene, camera, 0.32);

    V2Hud.drawMutedHookBanner(stage, t, {
      tag: '3D RAY OPTICS LAB',
      line1: '1 BEAM = WHAT?',
      line2: 'WHY 200 NEVER MUDDY!',
      accent: '#F59E0B',
      y: 192,
      fadeOutStart: 2.45,
      fadeOutEnd: 2.95,
    });

    if (t < T_ACCEL) {
      const minBannerSafeY = t < 2.95 ? 430 : 190;
      V2Hud.drawWorldPill(stage, camera, new THREE.Vector3(-R, 0.25, 0), {
        id: 'emitter-pin',
        title: 'LASER SOURCE',
        sub: `ANGLE θ = ${lastBetaDeg}°`,
        accent: '#38BDF8',
        ox: 55,
        oy: -100,
        minY: minBannerSafeY,
      });
      V2Hud.drawWorldPill(stage, camera, lastP1.clone(), {
        id: 'bounce-pin',
        title: 'θ IN = θ OUT',
        sub: 'MIRROR RING',
        accent: '#F59E0B',
        ox: -20,
        oy: 105,
        minY: minBannerSafeY,
      });
    } else if (t < T_MUG) {
      V2Hud.drawWorldPill(stage, camera, new THREE.Vector3(-2.3, 0.45, -2.3), {
        id: 'rays-counter',
        title: `CHORDS: ${activeRaysCount}`,
        sub: 'φ₂ = 2 · φ₁',
        accent: '#F59E0B',
        ox: 20,
        oy: -80,
      });
      if (t >= T_REVEAL) {
        V2Hud.drawWorldPill(stage, camera, new THREE.Vector3(-R / 3.0, RAY_Y + 0.1, 0), {
          id: 'cusp-pin',
          title: 'CARDIOID CUSP',
          sub: 'FOCUSED CAUSTIC',
          accent: '#FBBF24',
          ox: 45,
          oy: 115,
        });
      }
    } else {
      V2Hud.drawWorldPill(stage, camera, new THREE.Vector3(R + 0.15, 0.55, 0), {
        id: 'mug-pin',
        title: 'COFFEE MUG',
        sub: 'REAL-LIFE CAUSTIC',
        accent: '#F59E0B',
        ox: -120,
        oy: -105,
      });
    }

    V2Hud.drawKineticCaptions(stage, t, phrases);
  };
};
