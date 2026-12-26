/* v3-31-light-switch-poynting-energy-field — 300,000-km Earth-Moon Copper Loop + 1m Gap + Poynting Field Tubes in 3.3ns */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 25.67;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 5.32);
  const T_TWIST = beatStart('twist', 9.66);
  const T_PAYOFF = beatStart('payoff', 14.74);
  const T_LOOP = beatStart('loop', 20.03);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040711);
  scene.fog = new THREE.FogExp2(0x040711, 0.014);

  const camera = new THREE.PerspectiveCamera(48, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.26,
    bloomRadius: 0.35,
    bloomThreshold: 0.87,
    envIntensity: 0.72,
    exposure: 1.00,
  });

  // ---------------- COSMIC-LAB LIGHTING ----------------
  const keyLight = new THREE.DirectionalLight(0xeef6ff, 1.85);
  keyLight.position.set(5, 11, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -8; keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 8; keyLight.shadow.camera.bottom = -8;
  scene.add(keyLight);

  const cyanFill = new THREE.DirectionalLight(0x38bdf8, 1.25);
  cyanFill.position.set(-7, 5, 4);
  scene.add(cyanFill);

  const bulbLight = new THREE.PointLight(0xfbbf24, 0.0, 6.5, 1.6);
  bulbLight.position.set(0.75, 0.85, 0.55);
  scene.add(bulbLight);

  // ---------------- SUBTLE STARFIELD & LAB PLATFORM ----------------
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    // Deterministic seeded stars using golden angle / hash
    const a = (i * 137.508) % 360;
    const rad = 14 + ((i * 29) % 28);
    starPos[i * 3] = Math.cos(a) * rad * 0.9;
    starPos[i * 3 + 1] = (((i * 73) % 100) / 100 - 0.15) * 24;
    starPos[i * 3 + 2] = -6 - ((i * 41) % 36);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.12, transparent: true, opacity: 0.72 })));

  // Foreground Lab Platform (holding Battery, Switch, and Bulb separated by 1.0m Air Gap!)
  function makePlatformTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0c1322';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.15)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(8, 5);
    return t;
  }

  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.24, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x152036, map: makePlatformTex(), roughness: 0.30, metalness: 0.70 })
  );
  bench.position.set(0, -0.12, 0.55);
  bench.receiveShadow = true;
  scene.add(bench);

  // ---------------- EARTH & MOON ORBITAL TURNAROUND IN DEEP BACKGROUND ----------------
  function makeEarthTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#1e40af');
    grad.addColorStop(0.5, '#0c4a6e');
    grad.addColorStop(1, '#1e3a8a');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 256);

    // Rich irregular continents instead of single dot
    g.fillStyle = '#15803d';
    const blobs = [
      [110, 95, 38, 22], [140, 125, 22, 34], [250, 82, 46, 26],
      [295, 118, 34, 40], [380, 98, 52, 28], [415, 145, 24, 22],
      [180, 165, 26, 20], [330, 168, 28, 18]
    ];
    for (const [x, y, rx, ry] of blobs) {
      g.beginPath(); g.ellipse(x, y, rx, ry, 0.35, 0, Math.PI * 2); g.fill();
    }
    // Atmospheric wispy cloud bands
    g.fillStyle = 'rgba(224, 242, 254, 0.32)';
    for (let i = 0; i < 14; i++) {
      const cx = (i * 43) % 512;
      const cy = 35 + ((i * 29) % 185);
      g.beginPath(); g.ellipse(cx, cy, 48, 7, 0.08, 0, Math.PI * 2); g.fill();
    }
    // Polar caps
    g.fillStyle = 'rgba(241, 245, 249, 0.72)';
    g.fillRect(0, 0, 512, 16);
    g.fillRect(0, 240, 512, 16);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeMoonTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#64748b';
    g.fillRect(0, 0, 256, 128);
    const craters = [[50, 42, 12], [115, 76, 16], [170, 38, 10], [210, 85, 14], [85, 30, 8], [140, 48, 7], [30, 88, 11]];
    for (const [cx, cy, r] of craters) {
      g.fillStyle = '#475569';
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.5;
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(0.98, 28, 22),
    new THREE.MeshStandardMaterial({ map: makeEarthTex(), roughness: 0.55, metalness: 0.10 })
  );
  earth.position.set(-0.55, 0.82, -9.5);
  scene.add(earth);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.70, 24, 20),
    new THREE.MeshStandardMaterial({ map: makeMoonTex(), roughness: 0.80, metalness: 0.05 })
  );
  moon.position.set(0.85, 1.48, -18.8);
  scene.add(moon);

  // ---------------- FOREGROUND BATTERY + KNIFE SWITCH (LEFT, x = -0.75) ----------------
  const matCopper = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.24, metalness: 0.90 });
  const matAnodized = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.78 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.20, metalness: 0.88 });

  const batBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.46), matAnodized);
  batBody.position.set(-0.82, 0.26, 0.55);
  batBody.castShadow = true;
  scene.add(batBody);

  // Glowing battery label strip
  const batBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.10, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.45 })
  );
  batBand.position.set(-0.82, 0.36, 0.55);
  scene.add(batBand);

  for (const tz of [0.42, 0.68]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.12, 14), matCopper);
    post.position.set(-0.82, 0.56, tz);
    scene.add(post);
  }

  // Knife Switch Pedestal at (-0.52, 0, 1.15)
  const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.26), matAnodized);
  swBase.position.set(-0.56, 0.04, 1.12);
  scene.add(swBase);

  const swContactL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.08), matCopper);
  swContactL.position.set(-0.72, 0.14, 1.12);
  const swContactR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.08), matCopper);
  swContactR.position.set(-0.40, 0.14, 1.12);
  scene.add(swContactL, swContactR);

  const switchPivot = new THREE.Group();
  switchPivot.position.set(-0.72, 0.19, 1.12);
  const swBlade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.03), matCopper);
  swBlade.position.set(0.18, 0, 0);
  const swHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.036, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 })
  );
  swHandle.rotation.z = Math.PI / 2;
  swHandle.position.set(0.42, 0, 0);
  switchPivot.add(swBlade, swHandle);
  scene.add(switchPivot);

  const switchSpark = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 14, 14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 })
  );
  switchSpark.position.set(-0.40, 0.22, 1.12);
  scene.add(switchSpark);

  // ---------------- FOREGROUND TUNGSTEN BULB (RIGHT, x = +0.75) ----------------
  const bulbGroup = new THREE.Group();
  bulbGroup.position.set(0.75, 0.0, 0.55);
  scene.add(bulbGroup);

  const socketBase = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, 0.22, 24), matAnodized);
  socketBase.position.y = 0.11;
  bulbGroup.add(socketBase);

  const brassCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.16, 20), matCopper);
  brassCollar.position.y = 0.28;
  bulbGroup.add(brassCollar);

  // Coiled tungsten filament inside bulb
  const filPts = [];
  for (let i = 0; i <= 36; i++) {
    const u = i / 36;
    const ang = u * Math.PI * 10;
    filPts.push(new THREE.Vector3((u - 0.5) * 0.20, 0.62 + Math.sin(ang) * 0.045, Math.cos(ang) * 0.045));
  }
  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.0,
    roughness: 0.30,
    metalness: 0.70,
  });
  const filament = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(filPts), 48, 0.013, 8, false),
    filamentMat
  );
  bulbGroup.add(filament);

  // Bulb inner warm core & clear glass globe
  const bulbCoreMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.0 });
  const bulbCore = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 16), bulbCoreMat);
  bulbCore.position.y = 0.64;
  bulbGroup.add(bulbCore);

  const bulbGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 28, 24),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.06,
      metalness: 0.15,
      transparent: true,
      opacity: 0.28,
    })
  );
  bulbGlass.position.y = 0.64;
  bulbGroup.add(bulbGlass);

  // 1.0m Air Gap Measurement Ruler Bar between Battery/Switch (-0.50) and Bulb (+0.52)
  const gapBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.018, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.72 })
  );
  gapBar.position.set(0, 0.02, 0.55);
  scene.add(gapBar);

  // ---------------- 300,000-KM TWIN COPPER LOOP RAILS OUT PAST EARTH & MOON ----------------
  const loopPtsA = [
    new THREE.Vector3(-0.82, 0.54, 0.42),
    new THREE.Vector3(-0.82, 0.16, 0.15),
    new THREE.Vector3(-1.35, 0.25, -2.5),
    new THREE.Vector3(-1.95, 0.55, -8.0),
    new THREE.Vector3(-1.85, 0.75, -14.5),
    new THREE.Vector3(-1.25, 0.65, -19.8),
    new THREE.Vector3(0.0,   0.65, -20.8),
  ];
  const loopPtsB = [
    new THREE.Vector3(0.0,   0.65, -20.8),
    new THREE.Vector3(1.25,  0.65, -19.8),
    new THREE.Vector3(1.85,  0.75, -14.5),
    new THREE.Vector3(1.95,  0.55, -8.0),
    new THREE.Vector3(1.35,  0.25, -2.5),
    new THREE.Vector3(0.75,  0.16, 0.15),
    new THREE.Vector3(0.75,  0.28, 0.42),
  ];
  const fullRailCurve = new THREE.CatmullRomCurve3([...loopPtsA, ...loopPtsB.slice(1)]);
  const railTube = new THREE.Mesh(
    new THREE.TubeGeometry(fullRailCurve, 120, 0.042, 12, false),
    matCopper
  );
  scene.add(railTube);

  // Short front connector wires from battery -> switch -> rail
  const frontWireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.82, 0.54, 0.68),
    new THREE.Vector3(-0.82, 0.16, 1.00),
    new THREE.Vector3(-0.72, 0.16, 1.12),
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(frontWireCurve, 24, 0.036, 10, false), matCopper));

  // Return wire from switch right contact (-0.40, 0.16, 1.12) to outer loop entry
  const swReturnCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.40, 0.16, 1.12),
    new THREE.Vector3(-0.40, 0.12, 0.25),
    new THREE.Vector3(-0.82, 0.16, 0.15),
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(swReturnCurve, 24, 0.036, 10, false), matCopper));

  // ---------------- MACRO TRANSPARENT COPPER CUTAWAY WITH CRAWLING DRIFT ELECTRONS ----------------
  // Positioned prominently on the foreground left lead (-0.82, 0.24, 0.90) -> clear glass sleeve!
  const cutawayGroup = new THREE.Group();
  cutawayGroup.position.set(-0.62, 0.15, 0.92);
  cutawayGroup.rotation.y = 0.35;
  scene.add(cutawayGroup);

  const sleeveGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.54, 22, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.1, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
  );
  sleeveGlass.rotation.z = Math.PI / 2;
  cutawayGroup.add(sleeveGlass);

  const ELECTRON_N = 18;
  const electronMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.022, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e }),
    ELECTRON_N
  );
  cutawayGroup.add(electronMesh);
  const dummy = new THREE.Object3D();

  // ---------------- POYNTING ELECTROMAGNETIC FIELD ARCS ACROSS 1.0m AIR GAP ----------------
  const FIELD_ARCS = 6;
  const fieldArcs = [];
  for (let i = 0; i < FIELD_ARCS; i++) {
    const h = 0.55 + (i % 3) * 0.38;
    const zOff = ((Math.floor(i / 3) - 0.5) * 0.42);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 0.42, 0.58 + zOff * 0.3),
      new THREE.Vector3(-0.25, 0.42 + h, 0.55 + zOff),
      new THREE.Vector3(0.25,  0.42 + h, 0.55 + zOff),
      new THREE.Vector3(0.72,  0.58, 0.55 + zOff * 0.3),
    ]);
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x38bdf8 : 0xf2d450,
      transparent: true,
      opacity: 0.0,
    });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.014, 8, false), mat);
    scene.add(tube);
    fieldArcs.push({ tube, mat, curve });
  }

  // Flowing glowing Poynting Energy Photons leaping across the 1m gap along the flux arcs
  const PHOTONS_PER_ARC = 4;
  const photonMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.036, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.95 }),
    FIELD_ARCS * PHOTONS_PER_ARC
  );
  scene.add(photonMesh);

  // Secondary slow-traveling signal marker creeping out along the 300,000km loop for comparison
  const loopPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 14),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 })
  );
  scene.add(loopPulse);

  // ---------------- CIRCUIT STATE ----------------
  function evalCircuit(t) {
    // Returns { switchClosed (0..1), bulbGlow (0..1), fieldAlpha (0..1), driftSpeed, wireFrac }
    if (t < T_SETUP - 1.35) {
      // Frame 0 Climax! Switch closed, Poynting field surging across 1m gap, bulb lit brightly!
      return { switchClosed: 1.0, bulbGlow: 1.0, fieldAlpha: 1.0, driftPhase: t * 0.05, wireFrac: 0.14 };
    } else if (t < T_SETUP) {
      const u = easeInOutCubic((t - (T_SETUP - 1.35)) / 1.35);
      return { switchClosed: 1.0 - u, bulbGlow: 1.0 - u, fieldAlpha: 1.0 - u, driftPhase: 0, wireFrac: 0 };
    } else if (t < T_TWIST) {
      // Setup: switch OPEN, bulb DARK, establishing 300,000km scale
      return { switchClosed: 0.0, bulbGlow: 0.0, fieldAlpha: 0.0, driftPhase: 0, wireFrac: 0 };
    } else if (t < T_PAYOFF) {
      // Twist: switch slams shut right at T_TWIST! Electrons crawl slowly; field prepares/arcs
      const uClose = easeOutCubic((t - T_TWIST) / 0.25);
      const dtSince = Math.max(0, t - T_TWIST);
      const postGap = clamp((t - (T_TWIST + 2.6)) / 1.8, 0, 1);
      return {
        switchClosed: uClose,
        bulbGlow: postGap * 0.45,
        fieldAlpha: postGap * 0.75,
        driftPhase: dtSince * 0.045,
        wireFrac: clamp(dtSince * 0.035, 0, 0.28),
      };
    } else {
      // Payoff + Loop: Full radiant Poynting field tubes arcing across 1m gap lighting bulb in 3.3ns!
      const dtSince = t - T_TWIST;
      const ramp = easeOutCubic((t - T_PAYOFF) / 0.45);
      return {
        switchClosed: 1.0,
        bulbGlow: 0.45 + 0.55 * ramp,
        fieldAlpha: 0.75 + 0.25 * ramp,
        driftPhase: dtSince * 0.045,
        wireFrac: clamp(0.28 + (t - T_PAYOFF) * 0.04, 0, 0.48),
      };
    }
  }

  // ---------------- MULTI-SHOT CAMERA CHOREOGRAPHY (6 SHOTS / 5 CUTS) ----------------
  const T_SHOT1 = 4.10;
  const T_SHOT2 = 8.15;
  const T_SHOT3 = 12.15;
  const T_SHOT4 = 16.05;
  const T_SHOT5 = T_LOOP + 0.02; // ~20.05s

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const st = evalCircuit(t);

    // Subtle planet rotation
    earth.rotation.y = t * 0.14;
    moon.rotation.y = t * 0.08;

    // Knife switch hinge (open = +0.85 rad upward, closed = 0 rad horizontal)
    switchPivot.rotation.z = (1.0 - st.switchClosed) * 0.85;
    const sparkPulse = Math.exp(-Math.pow((t - (T_TWIST + 0.15)) / 0.18, 2));
    switchSpark.material.opacity = sparkPulse * 0.90;
    switchSpark.scale.setScalar(0.8 + sparkPulse * 1.1);

    // Bulb lighting & filament emission (carefully capped to avoid white glare!)
    filamentMat.emissiveIntensity = st.bulbGlow * 0.90;
    bulbCoreMat.opacity = st.bulbGlow * 0.55;
    bulbLight.intensity = st.bulbGlow * 3.8;

    // Crawling red drift electrons inside glass cutaway
    for (let i = 0; i < ELECTRON_N; i++) {
      const lane = (i % 3) - 1;
      const frac = ((i / ELECTRON_N) + st.driftPhase) % 1.0;
      dummy.position.set((frac - 0.5) * 0.48, lane * 0.042, ((i % 2) - 0.5) * 0.045);
      dummy.scale.setScalar(1.0);
      dummy.updateMatrix();
      electronMesh.setMatrixAt(i, dummy.matrix);
    }
    electronMesh.instanceMatrix.needsUpdate = true;

    // Poynting Field Tubes & Flowing Gap Photons
    let pIdx = 0;
    for (let i = 0; i < FIELD_ARCS; i++) {
      const fa = fieldArcs[i];
      fa.mat.opacity = st.fieldAlpha * (0.38 + 0.25 * Math.sin(t * 6.0 + i));
      for (let j = 0; j < PHOTONS_PER_ARC; j++) {
        if (st.fieldAlpha < 0.05) {
          dummy.scale.setScalar(0.0001);
        } else {
          const u = (t * 1.35 + i * 0.17 + j / PHOTONS_PER_ARC) % 1.0;
          const pt = fa.curve.getPointAt(u);
          dummy.position.copy(pt);
          dummy.scale.setScalar(0.95);
        }
        dummy.updateMatrix();
        photonMesh.setMatrixAt(pIdx++, dummy.matrix);
      }
    }
    photonMesh.instanceMatrix.needsUpdate = true;

    // Slow wire pulse out along the 300,000km loop
    if (st.wireFrac > 0.01) {
      loopPulse.visible = true;
      loopPulse.position.copy(fullRailCurve.getPointAt(st.wireFrac));
    } else {
      loopPulse.visible = false;
    }

    // Multi-shot Camera Choreography
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_SHOT1) {
      // Shot 0 (Frame 0 Climax!): Centered elevated 3/4 view framing BOTH Battery/Switch (left) AND glowing Bulb (right) + Earth-Moon loop!
      const u = easeOutCubic(t / T_SHOT1);
      camPos.set(0.55 - u * 0.30, 2.35 + u * 0.15, 5.45 - u * 0.25);
      camLook.set(0, 0.62, -1.8);
    } else if (t < T_SHOT2) {
      // Shot 1 (Cut): Elevated Orbital Wide Shot revealing full 300,000 km Earth-to-Moon rail loop vs 1m gap
      const u = easeOutCubic((t - T_SHOT1) / (T_SHOT2 - T_SHOT1));
      camPos.set(-1.35 + u * 0.45, 3.85 - u * 0.35, 5.45);
      camLook.set(0, 0.48, -5.2);
    } else if (t < T_SHOT3) {
      // Shot 2 (Cut): Switch Slam & Macro Cutaway Close-Up on crawling red electrons
      const u = easeOutCubic((t - T_SHOT2) / (T_SHOT3 - T_SHOT2));
      camPos.set(-0.55 - u * 0.15, 1.25 - u * 0.18, 2.75 - u * 0.25);
      camLook.set(-0.58, 0.20, 0.90);
    } else if (t < T_SHOT4) {
      // Shot 3 (Cut): Top-Quarter 1.0m Gap Shortcut Angle (Reticle locks right on 1m gap!)
      const u = easeOutCubic((t - T_SHOT3) / (T_SHOT4 - T_SHOT3));
      camPos.set(0.25 + u * 0.25, 2.35 - u * 0.15, 4.45 - u * 0.20);
      camLook.set(0, 0.48, 0.55);
    } else if (t < T_SHOT5) {
      // Shot 4 (Cut): Payoff Ignition Close-Up showing BOTH Battery + Bulb + Poynting arcs lighting bulb in 3.3ns!
      const u = easeOutCubic((t - T_SHOT4) / (T_SHOT5 - T_SHOT4));
      camPos.set(-0.75 + u * 0.55, 1.95 + u * 0.15, 4.65 - u * 0.20);
      camLook.set(0.05, 0.55, 0.45);
    } else {
      // Shot 5 (Cut): Sweeping Cosmic-Lab Hero Orbit + End Ask Pill
      const u = easeOutCubic((t - T_SHOT5) / Math.max(0.5, TOTAL_DUR - T_SHOT5));
      const ang = -0.25 + u * 0.50;
      camPos.set(Math.sin(ang) * 5.2, 2.45 + u * 0.15, Math.cos(ang) * 5.2);
      camLook.set(0, 0.58, -2.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.24);

    // 1. Muted Hook Banner (0..2.70s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '300,000 KM WIRE LOOP',
      line2: 'BULB LIGHTS IN 3.3ns?!',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.20,
      fadeOutEnd: 2.70,
    });

    // 2. Corner Timing HUD Readout (after hook fades)
    if (t >= 2.78) {
      let title = 'SIGNAL TRAVEL PATH';
      let val = 'GAP: 3.3ns (LIGHT)';
      let accent = '#F2D450';
      if (t >= T_SETUP && t < T_TWIST) {
        title = 'SWITCH OPEN';
        val = '300,000 KM LOOP';
        accent = '#38BDF8';
      } else if (t >= T_TWIST && t < T_TWIST + 2.7) {
        title = 'ELECTRON DRIFT';
        val = '0.1 mm/s (YEARS!)';
        accent = '#F43F5E';
      } else if (st.bulbGlow > 0.4) {
        title = 'POYNTING FIELD';
        val = '1m GAP -> 3.3ns LIT!';
        accent = '#F2D450';
      }
      V3Hud.drawCornerReadout(
        stage,
        'poynting-hud',
        title,
        val,
        accent,
        68,
        198,
        clamp((t - 2.78) / 0.30, 0, 1)
      );
    }

    // 3. Target Reticle on 1.0m air gap during Twist beat
    if (t >= 12.40 && t <= 15.80) {
      const ptGap = V3Hud.projectToScreen(new THREE.Vector3(0, 0.72, 0.55), camera);
      const rx = ptGap ? clamp(ptGap.x, 260, 800) : 520;
      const ry = ptGap ? clamp(ptGap.y, 460, 1080) : 840;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: 12.40,
        end: 15.80,
        x: rx,
        y: ry,
        radius: 56,
        accent: '#38BDF8',
        label: '1.0m FIELD SHORTCUT',
      });
    }

    // 4. Clean World Pins
    if (t >= 8.35 && t < 11.95) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-0.62, 0.28, 0.92), {
        id: 'pin-electrons',
        label: 'DRIFT: 0.1 mm/s',
        accent: '#F43F5E',
        ox: 70,
        oy: -120,
        minY: 360,
      });
    } else if (t >= T_PAYOFF + 0.45 && t < T_LOOP - 0.25) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0.0, 1.30, 0.55), {
        id: 'pin-poynting',
        label: 'S = E x B FIELD WAVE',
        accent: '#38BDF8',
        ox: 0,
        oy: -125,
        minY: 340,
      });
    }

    // 5. Climax Impact Ring on bulb ignition synced with cinema_boom / impact_lock at 16.50s
    const ptBulb = V3Hud.projectToScreen(new THREE.Vector3(0.75, 0.64, 0.55), camera);
    V3Hud.drawImpactRing(stage, t, 16.50, {
      x: ptBulb ? clamp(ptBulb.x, 240, 840) : 640,
      y: ptBulb ? clamp(ptBulb.y, 380, 1060) : 820,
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
      commentText: 'COMMENT 1s vs 3ns',
      subText: 'SUBSCRIBE',
    });
  };
};
