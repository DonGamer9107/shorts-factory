/* v3-15-resonance-wine-glass — Acoustic Chamber + Brass Horn + 556 Hz Elliptical Rim Standing Wave + 600-Shard Shatter */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 27.4;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_OFF_PITCH = B.off_pitch ? B.off_pitch.start : 4.5;
  const T_TUNE      = B.tune_in ? B.tune_in.start : 9.0;
  const T_SHATTER   = B.shatter ? B.shatter.start + 1.15 : 14.8;
  const T_LOOP      = B.loop ? B.loop.start : 19.5;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a14);
  scene.fog = new THREE.FogExp2(0x060a14, 0.022);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.25,
    bloomRadius: 0.36,
    bloomThreshold: 0.86,
    envIntensity: 0.78,
    exposure: 1.04,
  });

  // ---------------- ACOUSTIC STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
  key.position.set(4.5, 10, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.9);
  cyanRim.position.set(-7, 5, -5);
  scene.add(cyanRim);

  const amberBack = new THREE.DirectionalLight(0xf59e0b, 1.4);
  amberBack.position.set(6, 4, -6);
  scene.add(amberBack);

  const waveLight = new THREE.PointLight(0x38bdf8, 4.5, 6.5, 1.6);
  waveLight.position.set(-0.6, 0.65, 0.8);
  scene.add(waveLight);

  const shatterFlash = new THREE.PointLight(0xfef08a, 0, 8.0, 1.5);
  shatterFlash.position.set(0.76, 0.55, 0.2);
  scene.add(shatterFlash);

  // ---------------- OPTICAL BENCH & ANECHOIC CHAMBER WALL ----------------
  const BENCH_Y = -1.12;
  function makeBenchTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#141c2b';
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
    t.repeat.set(6, 4);
    return t;
  }

  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, map: makeBenchTex(), roughness: 0.42, metalness: 0.48 })
  );
  bench.position.set(0, BENCH_Y - 0.2, 0);
  bench.receiveShadow = true;
  scene.add(bench);

  // Anechoic Acoustic Pyramid Foam Wedges on back wall (z = -3.3)
  const wedgeGeo = new THREE.CylinderGeometry(0, 0.26, 0.36, 4);
  wedgeGeo.rotateX(Math.PI * 0.5);
  wedgeGeo.rotateZ(Math.PI * 0.25);
  const wedgeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.92, metalness: 0.05 });
  const WX = 14, WY = 9;
  const wedgeMesh = new THREE.InstancedMesh(wedgeGeo, wedgeMat, WX * WY);
  const wDummy = new THREE.Object3D();
  let wi = 0;
  for (let iy = 0; iy < WY; iy++) {
    for (let ix = 0; ix < WX; ix++) {
      wDummy.position.set((ix - (WX - 1) * 0.5) * 0.46, -0.75 + iy * 0.46, -3.25);
      wDummy.rotation.set(0, 0, ((ix + iy) % 2) * (Math.PI * 0.25));
      wDummy.updateMatrix();
      wedgeMesh.setMatrixAt(wi++, wDummy.matrix);
    }
  }
  wedgeMesh.instanceMatrix.needsUpdate = true;
  scene.add(wedgeMesh);

  // ---------------- CUSTOM PROCEDURAL REVOLVED GEOMETRY HELPER ----------------
  function buildRevolvedGeo(profilePts, radialSegs) {
    const segs = radialSegs || 48;
    const rings = profilePts.length;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let r = 0; r < rings; r++) {
      const rad = profilePts[r][0];
      const py = profilePts[r][1];
      const v = r / (rings - 1);
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const a = u * Math.PI * 2;
        positions.push(Math.cos(a) * rad, py, Math.sin(a) * rad);
        uvs.push(u, v);
      }
    }
    const stride = segs + 1;
    for (let r = 0; r < rings - 1; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * stride + s;
        const b = (r + 1) * stride + s;
        const c = (r + 1) * stride + (s + 1);
        const d = r * stride + (s + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // ---------------- BRASS ACOUSTIC COMPRESSION HORN SPEAKER ----------------
  const SPEAKER_X = -1.72;
  const SPEAKER_Y = 0.38;
  const speakerGroup = new THREE.Group();
  speakerGroup.position.set(SPEAKER_X, SPEAKER_Y, 0);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.22, metalness: 0.88 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.82 });

  // Heavy cylindrical driver chamber
  const driverBody = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.62, 28), darkSteelMat);
  driverBody.rotation.z = -Math.PI * 0.5;
  driverBody.position.x = -0.28;
  driverBody.castShadow = true;
  speakerGroup.add(driverBody);

  // Pedestal mount bolted to optical bench
  const spStandH = SPEAKER_Y - BENCH_Y;
  const spStand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.20, spStandH, 16), darkSteelMat);
  spStand.position.set(-0.26, -spStandH * 0.5, 0);
  spStand.castShadow = true;
  speakerGroup.add(spStand);

  // Flared brass exponential horn bell pointing +X toward wine glass
  const hornProfile = [
    [0.14, 0.0],
    [0.16, 0.14],
    [0.21, 0.28],
    [0.31, 0.42],
    [0.48, 0.56],
    [0.54, 0.60],
    [0.54, 0.64],
    [0.49, 0.64],
    [0.44, 0.56],
    [0.27, 0.42],
    [0.17, 0.28],
    [0.12, 0.12],
    [0.01, 0.02],
  ];
  const hornGeo = buildRevolvedGeo(hornProfile, 40);
  hornGeo.rotateZ(-Math.PI * 0.5);
  const hornMesh = new THREE.Mesh(hornGeo, brassMat);
  hornMesh.position.x = 0.0;
  hornMesh.castShadow = true;
  speakerGroup.add(hornMesh);

  // Pulsing Acoustic Diaphragm Phase Plug inside horn throat
  const coneMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, metalness: 0.6, roughness: 0.2 })
  );
  coneMesh.position.x = 0.16;
  speakerGroup.add(coneMesh);

  // Frequency Dial Box mounted atop speaker driver
  const dialBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.34), darkSteelMat);
  dialBox.position.set(-0.28, 0.48, 0);
  speakerGroup.add(dialBox);

  const dialFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.03, 24),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.5 })
  );
  dialFace.rotation.x = Math.PI * 0.5;
  dialFace.position.set(-0.28, 0.48, 0.175);
  speakerGroup.add(dialFace);

  const dialNeedle = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.075, 0.015),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  dialNeedle.position.set(-0.28, 0.48, 0.195);
  speakerGroup.add(dialNeedle);

  scene.add(speakerGroup);

  // ---------------- TRANSLUCENT LEAD CRYSTAL WINE GLASS STEMWARE ----------------
  const GLASS_X = 0.80;
  const PAD_H = 0.08;
  const GLASS_BASE_Y = BENCH_Y + PAD_H;
  const BOWL_BASE_Y = 0.72; // Relative to glass local origin
  const RIM_Y = 2.02;       // Top rim height above base

  // Rubber isolation pad under wine glass
  const isoPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.72, PAD_H, 36),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.15 })
  );
  isoPad.position.set(GLASS_X, BENCH_Y + PAD_H * 0.5, 0);
  isoPad.receiveShadow = true;
  scene.add(isoPad);

  // Full intact wine glass profile (outer base -> stem -> bowl -> thin lip -> inner bowl)
  const glassProfile = [
    [0.01, 0.00],
    [0.54, 0.00],
    [0.54, 0.04],
    [0.24, 0.09],
    [0.065, 0.18],
    [0.048, 0.42],
    [0.052, 0.68],
    [0.14, 0.77],
    [0.36, 0.92],
    [0.54, 1.15],
    [0.62, 1.42],
    [0.61, 1.68],
    [0.57, 1.88],
    [0.545, 2.02], // Outer rim top
    [0.520, 2.02], // Inner rim top
    [0.542, 1.88],
    [0.580, 1.68],
    [0.590, 1.42],
    [0.510, 1.16],
    [0.330, 0.94],
    [0.110, 0.79],
    [0.010, 0.75],
  ];
  const glassGeo = buildRevolvedGeo(glassProfile, 64);
  const glassBasePos = new Float32Array(glassGeo.attributes.position.array);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.05,
    roughness: 0.04,
    metalness: 0.02,
    transmission: 0.84,
    thickness: 0.25,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
  });

  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.set(GLASS_X, GLASS_BASE_Y, 0);
  glassMesh.castShadow = true;
  scene.add(glassMesh);

  // Deformable glowing Rim Specular Edge Loop so elliptical standing-wave flex pops unmistakably!
  const RIM_SEGS = 72;
  const rimRingPos = new Float32Array(RIM_SEGS * 3);
  const rimRingGeo = new THREE.BufferGeometry();
  rimRingGeo.setAttribute('position', new THREE.BufferAttribute(rimRingPos, 3));
  const rimIndices = [];
  for (let i = 0; i < RIM_SEGS; i++) rimIndices.push(i, (i + 1) % RIM_SEGS);
  const rimLoopMat = new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 });
  const rimLine = new THREE.LineSegments(rimRingGeo, rimLoopMat);
  // Build closed loop segments cleanly
  const rimSegPos = new Float32Array(RIM_SEGS * 2 * 3);
  const rimSegGeo = new THREE.BufferGeometry();
  rimSegGeo.setAttribute('position', new THREE.BufferAttribute(rimSegPos, 3));
  const rimOutline = new THREE.LineSegments(rimSegGeo, rimLoopMat);
  rimOutline.position.set(GLASS_X, GLASS_BASE_Y, 0);
  scene.add(rimOutline);

  // Broken stem stump shown after shatter!
  const stumpProfile = [
    [0.01, 0.00], [0.54, 0.00], [0.54, 0.04], [0.24, 0.09],
    [0.065, 0.18], [0.048, 0.42], [0.052, 0.68], [0.16, 0.78],
    [0.24, 0.85], [0.18, 0.82], [0.08, 0.77], [0.01, 0.75],
  ];
  const stumpMesh = new THREE.Mesh(buildRevolvedGeo(stumpProfile, 36), glassMat);
  stumpMesh.position.set(GLASS_X, GLASS_BASE_Y, 0);
  stumpMesh.visible = false;
  scene.add(stumpMesh);

  // ---------------- EXPANDING CYAN / AMBER TOROIDAL SOUNDWAVE RINGS ----------------
  const RING_COUNT = 9;
  const soundRings = [];
  const torGeo = new THREE.TorusGeometry(1.0, 0.022, 10, 48);
  torGeo.rotateY(Math.PI * 0.5); // Face +X toward glass!
  for (let i = 0; i < RING_COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(torGeo, mat);
    scene.add(m);
    soundRings.push({ mesh: m, mat });
  }

  // ---------------- 600 SHATTERING CRYSTAL SHARD PARTICLES ----------------
  const SHARD_COUNT = 600;
  const shardGeo = new THREE.OctahedronGeometry(0.058, 0);
  shardGeo.scale(1.35, 0.24, 0.85);
  const shardMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.28,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.90,
  });
  const shardInst = new THREE.InstancedMesh(shardGeo, shardMat, SHARD_COUNT);
  shardInst.visible = false;
  scene.add(shardInst);

  // Deterministic initial conditions on the wine glass bowl for all 600 crystal shards
  const shards = [];
  function hash01(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  for (let i = 0; i < SHARD_COUNT; i++) {
    const uH = hash01(i * 3 + 1);
    const theta = hash01(i * 3 + 2) * Math.PI * 2;
    const yLocal = BOWL_BASE_Y + 0.14 + uH * (RIM_Y - BOWL_BASE_Y - 0.14);
    const rad = 0.22 + Math.sin(uH * Math.PI * 0.75) * 0.40;
    const sx = GLASS_X + Math.cos(theta) * rad;
    const sy = GLASS_BASE_Y + yLocal;
    const sz = Math.sin(theta) * rad;

    const blast = 1.6 + hash01(i * 5 + 7) * 3.1;
    const vx = Math.cos(theta) * blast + 0.75; // Acoustic wave momentum pushes +X!
    const vy = 0.5 + hash01(i * 5 + 11) * 2.8 + uH * 0.8;
    const vz = Math.sin(theta) * blast;
    const sc = 0.45 + hash01(i * 7 + 3) * 0.95;

    shards.push({
      sx, sy, sz, vx, vy, vz, sc,
      rx0: hash01(i * 11 + 1) * 6.28,
      ry0: hash01(i * 11 + 2) * 6.28,
      rz0: hash01(i * 11 + 3) * 6.28,
      wx: (hash01(i * 13 + 1) - 0.5) * 18,
      wy: (hash01(i * 13 + 2) - 0.5) * 18,
      wz: (hash01(i * 13 + 3) - 0.5) * 18,
    });
  }

  const sDummy = new THREE.Object3D();
  const cCyan = new THREE.Color(0x38bdf8);
  const cAmber = new THREE.Color(0xf59e0b);
  const cHot = new THREE.Color(0xfbbf24);

  function deformWineGlass(amp, phase) {
    const pos = glassGeo.attributes.position.array;
    const nVerts = pos.length / 3;
    for (let i = 0; i < nVerts; i++) {
      const bx = glassBasePos[i * 3 + 0];
      const by = glassBasePos[i * 3 + 1];
      const bz = glassBasePos[i * 3 + 2];
      if (by <= BOWL_BASE_Y + 0.04) {
        pos[i * 3 + 0] = bx;
        pos[i * 3 + 1] = by;
        pos[i * 3 + 2] = bz;
        continue;
      }
      const r0 = Math.hypot(bx, bz);
      if (r0 < 0.001) continue;
      const theta = Math.atan2(bz, bx);
      const hNorm = clamp((by - BOWL_BASE_Y) / (RIM_Y - BOWL_BASE_Y), 0, 1);
      // True n=2 elliptical standing-wave mode shape!
      const dr = amp * Math.pow(hNorm, 1.75) * Math.cos(2.0 * theta) * Math.sin(phase);
      const scaleR = (r0 + dr) / r0;
      pos[i * 3 + 0] = bx * scaleR;
      // Subtle Poisson vertical dip at antinodes for physical fidelity
      pos[i * 3 + 1] = by - Math.abs(dr) * 0.14 * hNorm;
      pos[i * 3 + 2] = bz * scaleR;
    }
    glassGeo.attributes.position.needsUpdate = true;
    glassGeo.computeVertexNormals();

    // Update glowing rim outline loop to track exact elliptical wobble
    const rimArr = rimSegGeo.attributes.position.array;
    for (let s = 0; s < RIM_SEGS; s++) {
      const a0 = (s / RIM_SEGS) * Math.PI * 2;
      const a1 = ((s + 1) / RIM_SEGS) * Math.PI * 2;
      const r0 = 0.538 + amp * Math.cos(2.0 * a0) * Math.sin(phase);
      const r1 = 0.538 + amp * Math.cos(2.0 * a1) * Math.sin(phase);
      const y0 = RIM_Y - Math.abs(amp * Math.cos(2.0 * a0) * Math.sin(phase)) * 0.14;
      const y1 = RIM_Y - Math.abs(amp * Math.cos(2.0 * a1) * Math.sin(phase)) * 0.14;
      const b = s * 6;
      rimArr[b + 0] = Math.cos(a0) * r0; rimArr[b + 1] = y0; rimArr[b + 2] = Math.sin(a0) * r0;
      rimArr[b + 3] = Math.cos(a1) * r1; rimArr[b + 4] = y1; rimArr[b + 5] = Math.sin(a1) * r1;
    }
    rimSegGeo.attributes.position.needsUpdate = true;
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Frequency, Resonance Factor & Standing Wave Amplitude
    let freqHz = 556;
    let resonanceMix = 0;
    let rimAmp = 0;
    let waveSpeed = 2.6;
    let phase = t * 24.0;

    if (t < T_OFF_PITCH) {
      // Hook Act: Tease glowing soundwave rings & vivid resonant rim shimmer right at Frame 0!
      freqHz = 556;
      resonanceMix = 0.72 + 0.25 * Math.sin(t * 2.5);
      rimAmp = 0.065 + 0.04 * Math.max(0, Math.sin(t * 2.4));
      waveSpeed = 2.3;
      phase = t * 26.0;
    } else if (t < T_TUNE) {
      // Act I: 400 Hz Off-Pitch — calm cyan rings miss natural frequency; crystal barely stirs!
      freqHz = 400;
      resonanceMix = 0.0;
      rimAmp = 0.012;
      waveSpeed = 1.65;
      phase = t * 18.0;
    } else if (t < T_SHATTER) {
      // Act II: Sweep 400 Hz -> 556 Hz; elliptical standing-wave amplitude doubles explosively!
      const sweepU = clamp((t - T_TUNE) / 1.1, 0, 1);
      freqHz = Math.round(400 + 156 * easeOutCubic(sweepU));
      resonanceMix = easeInOutCubic(sweepU);
      const growU = clamp((t - T_TUNE - 0.35) / Math.max(0.5, T_SHATTER - T_TUNE - 0.35), 0, 1);
      rimAmp = 0.015 + 0.245 * Math.pow(growU, 1.65);
      waveSpeed = 1.65 + 0.95 * sweepU;
      phase = t * 29.0;
    } else {
      // Act III & Loop: Shattered! 600 glass shards burst across chamber
      freqHz = 556;
      resonanceMix = 1.0;
      rimAmp = 0;
      waveSpeed = 2.6;
    }

    const isShattered = t >= T_SHATTER;
    glassMesh.visible = !isShattered;
    rimOutline.visible = !isShattered;
    stumpMesh.visible = isShattered;
    shardInst.visible = isShattered;

    // Dial needle angle & cone axial oscillation
    const dialNorm = clamp((freqHz - 350) / 250, 0, 1);
    dialNeedle.rotation.z = 1.1 - dialNorm * 2.2;
    coneMesh.position.x = 0.16 + Math.sin(phase) * (0.025 + 0.025 * resonanceMix);

    // Expanding Toroidal Soundwave Rings traveling from speaker horn (+X) across wine glass
    const waveCol = cCyan.clone().lerp(cAmber, resonanceMix);
    for (let i = 0; i < RING_COUNT; i++) {
      const u = ((t * waveSpeed * 0.42 + i / RING_COUNT) % 1.0);
      const rx = -1.10 + u * 2.95; // Horn mouth (-1.10) across glass (+0.80) to +1.85
      const rad = 0.34 + u * 0.72;
      const fade = Math.sin(u * Math.PI) * (0.38 + 0.50 * resonanceMix);
      soundRings[i].mesh.position.set(rx, SPEAKER_Y + 0.02, 0);
      soundRings[i].mesh.scale.setScalar(rad);
      soundRings[i].mat.color.copy(waveCol);
      soundRings[i].mat.opacity = clamp(fade, 0.05, 0.88);
    }
    waveLight.color.copy(waveCol);
    waveLight.intensity = 4.0 + 4.5 * resonanceMix;

    if (!isShattered) {
      deformWineGlass(rimAmp, phase);
      glassMat.emissive.copy(cCyan).lerp(cHot, clamp((rimAmp - 0.04) * 4.2, 0, 1));
      glassMat.emissiveIntensity = 0.10 + clamp(rimAmp * 1.6, 0, 0.42);
      rimLoopMat.color.copy(cCyan).lerp(cHot, clamp((rimAmp - 0.04) * 4.2, 0, 1));
      shatterFlash.intensity = 0;
    } else {
      const dt = t - T_SHATTER;
      shatterFlash.intensity = Math.max(0, 18 * (1 - dt / 0.35));
      const grav = 6.4;
      for (let i = 0; i < SHARD_COUNT; i++) {
        const s = shards[i];
        let x = s.sx + s.vx * dt;
        let y = s.sy + s.vy * dt - 0.5 * grav * dt * dt;
        let z = s.sz + s.vz * dt;
        // Single elastic bench bounce at BENCH_Y + 0.03
        const floorY = BENCH_Y + 0.03;
        if (y < floorY) {
          const under = floorY - y;
          y = floorY + under * 0.28;
          // Damp horizontal slide on bench
          x = s.sx + s.vx * (dt - under * 0.08);
          z = s.sz + s.vz * (dt - under * 0.08);
          if (y > floorY + 0.02 && dt > 0.8) y = floorY;
        }
        const damp = y <= floorY + 0.01 ? 0.12 : 1.0;
        sDummy.position.set(x, y, z);
        sDummy.rotation.set(s.rx0 + s.wx * dt * damp, s.ry0 + s.wy * dt * damp, s.rz0 + s.wz * dt * damp);
        sDummy.scale.setScalar(s.sc);
        sDummy.updateMatrix();
        shardInst.setMatrixAt(i, sDummy.matrix);
      }
      shardInst.instanceMatrix.needsUpdate = true;
    }

    // ---------------- 9:16 CINEMA CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const shake = (isShattered && t - T_SHATTER < 0.45)
      ? Math.sin((t - T_SHATTER) * 60) * 0.10 * (1 - (t - T_SHATTER) / 0.45)
      : 0;

    if (t < T_OFF_PITCH) {
      const u = easeInOutCubic(t / T_OFF_PITCH);
      camPos.set(-0.25 + u * 0.20, 1.35 - u * 0.15, 11.4 - u * 0.4);
      camLook.set(-0.20, 0.25, 0);
    } else if (t < T_TUNE) {
      // Wide clean shot showing brass horn + calm 400 Hz cyan rings + still glass
      const u = easeInOutCubic((t - T_OFF_PITCH) / (T_TUNE - T_OFF_PITCH));
      camPos.set(-0.05 + u * 0.25, 1.2 - u * 0.15, 11.0 - u * 0.6);
      camLook.set(-0.15 + u * 0.35, 0.25, 0);
    } else if (t < T_SHATTER - 0.6) {
      // Macro push-in onto the violently flexing elliptical glass rim!
      const u = easeInOutCubic((t - T_TUNE) / (T_SHATTER - 0.6 - T_TUNE));
      camPos.set(0.20 + u * 0.55, 1.05 + u * 1.15, 10.4 - u * 4.4);
      camLook.set(0.20 + u * 0.55, 0.25 + u * 0.55, 0);
    } else if (t < T_LOOP) {
      // Pull back smoothly right at shatter so all 600 flying glass shards + horn stay cleanly in 9:16!
      const u = easeOutCubic((t - (T_SHATTER - 0.6)) / 0.85);
      camPos.set(0.75 - u * 0.85 + shake, 2.20 - u * 0.75 + shake * 0.7, 6.0 + u * 5.1);
      camLook.set(0.75 - u * 0.75, 0.80 - u * 0.55, 0);
    } else {
      const u = clamp((t - T_LOOP) / (TOTAL_DUR - T_LOOP), 0, 1);
      camPos.set(-0.10 - Math.sin(u * Math.PI) * 1.1, 1.45 + u * 0.25, 11.1 + u * 0.4);
      camLook.set(0.0, 0.15, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE BLOOM + MINIMALIST HUD ----------------
    stage.beginFrame(0.30);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'PITCH vs LOUDNESS',
      line2: 'WHY 556 Hz SHATTERS?',
      accent: '#F59E0B',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'DRIVE FREQUENCY';
      let val = `${freqHz} Hz`;
      let col = freqHz >= 530 ? '#F59E0B' : '#38BDF8';
      if (isShattered) {
        title = 'RESONANCE LOCK';
        val = '556 Hz SHATTER!';
        col = '#EF4444';
      } else if (t >= T_TUNE) {
        const mult = (1 + rimAmp * 26).toFixed(1);
        title = '556 Hz RESONANCE';
        val = `FLEX ${mult}x`;
        col = '#F59E0B';
      } else if (t >= T_OFF_PITCH) {
        title = 'OFF-RESONANCE';
        val = '400 Hz (CALM)';
        col = '#38BDF8';
      }
      V3Hud.drawCornerReadout(stage, 'freq-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_TUNE && !isShattered) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(GLASS_X, GLASS_BASE_Y + RIM_Y, 0), {
        id: 'pin-rim',
        label: 'ELLIPTICAL RIM FLEX',
        accent: '#F59E0B',
        ox: -15,
        oy: -95,
        minY: 340,
      });
    } else if (isShattered) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(GLASS_X + 0.25, GLASS_BASE_Y + 0.65, 0), {
        id: 'pin-shatter',
        label: '600 CRYSTAL SHARDS!',
        accent: '#EF4444',
        ox: 0,
        oy: -115,
        minY: 340,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
