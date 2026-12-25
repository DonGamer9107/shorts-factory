/* v3-12-prince-ruperts-drop — Molten Quench + X-Ray Compression/Tension + Sledgehammer Bounce + 800-Shard Explosion */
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
  // Note: beat id 'hammer' in beats.json is the molten glass pour into icy water; 'smash' is sledgehammer hit!
  const T_POUR = B.hammer ? B.hammer.start : 4.6;
  const T_SMASH = B.smash ? B.smash.start : 9.2;
  const T_NIP = B.tail_nip ? B.tail_nip.start : 13.8;
  const T_LOOP = B.loop ? B.loop.start : 18.5;

  const T_SMASH_HIT = T_SMASH + 1.35;
  const T_NIP_CUT = T_NIP + 1.15;
  const T_BURST = T_NIP_CUT + 0.14;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x070b14, 0.020);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 100);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.18,
    bloomRadius: 0.30,
    bloomThreshold: 0.92,
    envIntensity: 0.78,
    exposure: 0.98,
  });

  // ---------------- IMPACT BENCH STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xf8fafc, 1.85);
  key.position.set(5, 11, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.6);
  cyanRim.position.set(-7, 6, -5);
  scene.add(cyanRim);

  const coreLight = new THREE.PointLight(0xf97316, 1.6, 8, 1.8);
  coreLight.position.set(-0.5, 1.1, 1.0);
  scene.add(coreLight);

  const flashLight = new THREE.PointLight(0x7dd3fc, 0.0, 12, 1.4);
  flashLight.position.set(0.0, 1.0, 1.0);
  scene.add(flashLight);

  // ---------------- INDUSTRIAL STEEL BENCH & CALIBRATION GRID ----------------
  function makeBenchTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#141c2c';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 14);
    return t;
  }

  const bench = new THREE.Mesh(
    new THREE.PlaneGeometry(52, 52),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, map: makeBenchTex(), roughness: 0.36, metalness: 0.62 })
  );
  bench.rotation.x = -Math.PI / 2;
  bench.position.y = -0.60;
  bench.receiveShadow = true;
  scene.add(bench);

  // ---------------- CUSTOM REVOLVED PRINCE RUPERT'S DROP GEOMETRY ----------------
  function makeRupertDropGeo(radScale, lenScale, bendAmp) {
    const SLICES = 76;
    const RADS = 24;
    const vertCount = (SLICES + 1) * (RADS + 1);
    const pos = new Float32Array(vertCount * 3);
    const uv = new Float32Array(vertCount * 2);
    const idx = [];

    function profile(u) {
      // u in [0 .. 1]: 0 = nose tip of bulb (-0.82), 1 = paper-thin curved tail tip (+1.38)
      const x = (-0.82 + u * 2.20) * lenScale;
      let r = 0;
      if (u < 0.18) {
        const f = u / 0.18;
        r = 0.42 * Math.sin(f * Math.PI * 0.5);
      } else if (u < 0.45) {
        const f = (u - 0.18) / 0.27;
        r = 0.42 * (1 - 0.45 * Math.pow(f, 1.3));
      } else {
        const f = (u - 0.45) / 0.55;
        r = 0.231 * Math.pow(1 - f * 0.90, 2.1) + 0.014 * (1 - f);
      }
      r *= radScale;
      if (u <= 0.001 || u >= 0.999) r = 0.002;
      // Graceful S-curve tail sweep
      const tTail = Math.max(0, (u - 0.48) / 0.52);
      const cy = bendAmp * Math.pow(tTail, 2.1) * Math.sin(tTail * 2.2);
      const cz = bendAmp * 0.25 * Math.sin(tTail * 3.4) * tTail;
      return { x, cy, cz, r };
    }

    for (let i = 0; i <= SLICES; i++) {
      const u = i / SLICES;
      const p = profile(u);
      for (let j = 0; j <= RADS; j++) {
        const a = (j / RADS) * Math.PI * 2;
        const vi = (i * (RADS + 1) + j);
        pos[vi * 3 + 0] = p.x;
        pos[vi * 3 + 1] = p.cy + Math.cos(a) * p.r;
        pos[vi * 3 + 2] = p.cz + Math.sin(a) * p.r;
        uv[vi * 2 + 0] = u;
        uv[vi * 2 + 1] = j / RADS;
      }
    }
    for (let i = 0; i < SLICES; i++) {
      for (let j = 0; j < RADS; j++) {
        const a = i * (RADS + 1) + j;
        const b = (i + 1) * (RADS + 1) + j;
        const c = (i + 1) * (RADS + 1) + (j + 1);
        const d = i * (RADS + 1) + (j + 1);
        idx.push(a, d, b, b, d, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  const dropGroup = new THREE.Group();
  const outerDropMat = new THREE.MeshPhysicalMaterial({
    color: 0x10b981,
    emissive: 0x047857,
    emissiveIntensity: 0.16,
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.30,
    depthWrite: false,
  });
  const outerDropMesh = new THREE.Mesh(makeRupertDropGeo(1.0, 1.0, 0.28), outerDropMat);
  dropGroup.add(outerDropMesh);

  const innerCoreMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: 0xef4444,
    emissiveIntensity: 0.62,
    roughness: 0.68,
    metalness: 0.0,
    transparent: true,
    opacity: 0.94,
  });
  const innerCoreMesh = new THREE.Mesh(makeRupertDropGeo(0.56, 0.96, 0.27), innerCoreMat);
  innerCoreMesh.position.x = 0.02;
  dropGroup.add(innerCoreMesh);

  // Subtle green compression ring indicators wrapping bulb head
  const compRings = [];
  for (const rx of [-0.62, -0.44, -0.25]) {
    const rr = rx < -0.5 ? 0.44 : rx < -0.35 ? 0.41 : 0.34;
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(rr, 0.014, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.58 })
    );
    rMesh.rotation.y = Math.PI / 2;
    rMesh.position.x = rx;
    dropGroup.add(rMesh);
    compRings.push(rMesh);
  }
  scene.add(dropGroup);

  // ---------------- STEEL BALLISTIC ANVIL CLAMP + COOL WATER QUENCH TANK ----------------
  const matAnvil = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.86, roughness: 0.28 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.14 });

  const anvilGroup = new THREE.Group();
  const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.80, 0.85), matAnvil);
  anvilBase.position.set(-0.55, -0.20, 0);
  anvilBase.castShadow = true;
  anvilBase.receiveShadow = true;
  // Curved cradle saddle holding bulb belly at y = 0.82 - 0.42 = 0.40
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.72), matChrome);
  saddle.position.set(-0.55, 0.29, 0);
  // Rear tail clamp post at x = +0.55
  const clampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.38, 16), matAnvil);
  clampPost.position.set(0.55, 0.09, 0);
  const clampCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 24), matChrome);
  clampCollar.rotation.y = Math.PI / 2;
  clampCollar.position.set(0.55, 0.83, 0);
  anvilGroup.add(anvilBase, saddle, clampPost, clampCollar);
  scene.add(anvilGroup);

  // Cool Water Quench Tank (shown during T_POUR beat)
  const quenchGroup = new THREE.Group();
  const tankGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 1.65, 1.25),
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    })
  );
  tankGlass.position.set(0, 0.225, 0);
  const tankWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 1.28, 1.16),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.18,
      roughness: 0.14,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    })
  );
  tankWater.position.set(0, 0.05, 0);
  const tankTrim = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.75, 1.65, 1.25)),
    new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 })
  );
  tankTrim.position.set(0, 0.225, 0);
  quenchGroup.add(tankGlass, tankWater, tankTrim);
  quenchGroup.visible = false;
  scene.add(quenchGroup);

  // Quench steam/cooling bubbles inside tank
  const QUENCH_N = 48;
  const quenchBubbles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.036, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.8 }),
    QUENCH_N
  );
  quenchBubbles.visible = false;
  scene.add(quenchBubbles);

  // ---------------- HEAVY CHROME SLEDGEHAMMER ----------------
  // Pivot at (0.65, 1.44, 0) so at rotation.z = 0 arm extends -1.30m left and head lands squarely on bulb (-0.65, 1.24, 0)!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.65, 1.46, 0);

  const handleMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.2 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.1 });
  const hShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 1.32, 16), handleMat);
  hShaft.rotation.z = Math.PI / 2;
  hShaft.position.set(-0.62, 0, 0);
  const hGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.054, 0.42, 16), gripMat);
  hGrip.rotation.z = Math.PI / 2;
  hGrip.position.set(-0.18, 0, 0);

  // Heavy beveled octagonal chrome hammer head
  const hHead = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.56, 8), matChrome);
  hHead.position.set(-1.26, 0.02, 0);
  hHead.castShadow = true;
  const hFace = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.08, 8), matAnvil);
  hFace.position.set(-1.26, -0.24, 0);
  hammerPivot.add(hShaft, hGrip, hHead, hFace);
  scene.add(hammerPivot);

  // Radial Impact Deflection Shockwave Ring + Sparks
  const shockRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 36), shockRingMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(-0.61, 1.24, 0);
  scene.add(shockRing);

  const SPARK_N = 40;
  const impactSparks = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.028, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.9 }),
    SPARK_N
  );
  scene.add(impactSparks);

  // ---------------- ARTICULATED STEEL PLIERS (NIP TAIL) ----------------
  const pliersGroup = new THREE.Group();
  const jawTop = new THREE.Group();
  const jawBot = new THREE.Group();
  const jawGeo = new THREE.BoxGeometry(0.46, 0.07, 0.14);
  const handleGeo = new THREE.BoxGeometry(0.75, 0.08, 0.10);
  const j1 = new THREE.Mesh(jawGeo, matChrome);
  j1.position.set(-0.22, 0.04, 0);
  const pH1 = new THREE.Mesh(handleGeo, new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
  pH1.position.set(0.38, 0.07, 0);
  jawTop.add(j1, pH1);

  const j2 = new THREE.Mesh(jawGeo, matChrome);
  j2.position.set(-0.22, -0.04, 0);
  const pH2 = new THREE.Mesh(handleGeo, new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
  pH2.position.set(0.38, -0.07, 0);
  jawBot.add(j2, pH2);

  const hingeBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 14), matAnvil);
  hingeBolt.rotation.x = Math.PI / 2;
  pliersGroup.add(jawTop, jawBot, hingeBolt);
  pliersGroup.visible = false;
  scene.add(pliersGroup);

  // ---------------- 1,600 m/s CRACK FLASH + 800-PARTICLE EXPLOSIVE GLASS BURST ----------------
  const crackWaveMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.0 });
  const crackWave = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), crackWaveMat);
  scene.add(crackWave);

  const SHARD_N = 800;
  const shardGeo = new THREE.OctahedronGeometry(0.048, 0);
  const shardMat = new THREE.MeshPhysicalMaterial({
    color: 0xd1fae5,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.32,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.92,
  });
  const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, SHARD_N);
  shardMesh.visible = false;
  scene.add(shardMesh);

  // Deterministic precomputed shard kinematics
  const shardData = [];
  function hash(i, salt) {
    const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }
  for (let i = 0; i < SHARD_N; i++) {
    const u = hash(i, 1);
    const x0 = -0.78 + u * 2.15;
    const radHere = u < 0.45 ? 0.36 : 0.18 * Math.pow(1 - (u - 0.45) / 0.55, 1.4);
    const ang = hash(i, 2) * Math.PI * 2;
    const rr = hash(i, 3) * radHere;
    const py = 0.82 + Math.cos(ang) * rr + (u > 0.48 ? 0.12 * (u - 0.48) : 0);
    const pz = Math.sin(ang) * rr;

    const speed = 1.4 + hash(i, 4) * 3.1;
    const theta = hash(i, 5) * Math.PI * 2;
    const phi = Math.acos(2 * hash(i, 6) - 1);
    const vx = Math.sin(phi) * Math.cos(theta) * speed + (u < 0.4 ? -0.4 : 0.25);
    const vy = Math.cos(phi) * speed * 0.85 + 1.05;
    const vz = Math.sin(phi) * Math.sin(theta) * speed * 0.8;

    shardData.push({
      x0, y0: py, z0: pz,
      vx, vy, vz,
      rx0: hash(i, 7) * 6.28, ry0: hash(i, 8) * 6.28,
      wx: (hash(i, 9) - 0.5) * 18, wy: (hash(i, 10) - 0.5) * 18,
      sx: 0.45 + hash(i, 11) * 1.15,
      sy: 0.35 + hash(i, 12) * 0.9,
      sz: 0.40 + hash(i, 13) * 1.0,
    });
  }

  const dummy = new THREE.Object3D();

  function evalHammerSwing(t, tHit) {
    // Wind up over 0.65s before tHit, slam down fast, then rebound bounce violently back up!
    const dt = t - tHit;
    if (dt < -0.75) return 0.95; // poised overhead
    if (dt < -0.18) {
      const u = easeInOutCubic((dt + 0.75) / 0.57);
      return 0.95 + u * 0.35; // cock back to 1.30 rad
    }
    if (dt < 0) {
      const u = (dt + 0.18) / 0.18;
      return 1.30 * (1 - u * u); // accelerating slam to 0.0!
    }
    if (dt < 0.75) {
      // Deflected elastic bounce off bulb head!
      const u = dt / 0.75;
      return Math.sin(u * Math.PI * 0.65) * 0.72 + (1 - Math.exp(-dt * 6)) * 0.42;
    }
    return 0.72;
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    const inQuench = t >= T_POUR && t < T_SMASH;
    const isShattered = t >= T_BURST;

    // 1. Toggle Anvil vs Quench Water Tank
    anvilGroup.visible = !inQuench;
    quenchGroup.visible = inQuench;
    quenchBubbles.visible = inQuench;

    // 2. Drop orientation, thermal -> X-ray cooling state, and explosion visibility
    if (inQuench) {
      // Vertical plunge of molten orange drop into icy water tank!
      const uPour = clamp((t - T_POUR) / 2.2, 0, 1);
      const plungeY = 2.45 - easeOutCubic(clamp((t - T_POUR) / 1.35, 0, 1)) * 1.95;
      dropGroup.visible = true;
      dropGroup.position.set(0, plungeY, 0);
      dropGroup.rotation.set(0, 0, Math.PI / 2); // bulb head pointing DOWN into water!

      const coolU = clamp((t - (T_POUR + 0.95)) / 1.8, 0, 1);
      const cMolten = new THREE.Color(0xf97316);
      const cGreenShell = new THREE.Color(0x10b981);
      outerDropMat.color.copy(new THREE.Color(0xfdba74)).lerp(new THREE.Color(0x34d399), coolU);
      outerDropMat.emissive.copy(cMolten).lerp(cGreenShell, coolU);
      outerDropMat.emissiveIntensity = 0.85 * (1 - coolU) + 0.18 * coolU;
      outerDropMat.opacity = 0.88 - 0.50 * coolU;

      innerCoreMat.opacity = 0.3 + 0.64 * coolU;
      innerCoreMat.emissiveIntensity = 0.52;
      compRings.forEach((r) => { r.material.opacity = coolU * 0.65; });
      coreLight.color.copy(cMolten).lerp(cGreenShell, coolU);
      coreLight.intensity = 2.4 * (1 - coolU) + 1.2 * coolU;

      // Update quench bubbles erupting around plunging hot glass
      for (let i = 0; i < QUENCH_N; i++) {
        if (coolU > 0.05) {
          const cyc = ((t * 1.6 + i / QUENCH_N) % 1.0);
          const ang = i * 2.399;
          const rad = 0.16 + 0.36 * cyc;
          dummy.position.set(Math.cos(ang) * rad, 0.1 + cyc * 0.85, Math.sin(ang) * rad);
          dummy.scale.setScalar(coolU * Math.sin(cyc * Math.PI) * 1.15);
        } else {
          dummy.scale.setScalar(0.0001);
        }
        dummy.updateMatrix();
        quenchBubbles.setMatrixAt(i, dummy.matrix);
      }
      quenchBubbles.instanceMatrix.needsUpdate = true;
    } else if (!isShattered) {
      // Horizontal on Steel Impact Anvil (hook teaser, smash test, tail nip)
      dropGroup.visible = true;
      dropGroup.position.set(0.0, 0.82, 0);
      dropGroup.rotation.set(0, 0, 0);

      const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
      outerDropMat.color.setHex(0x10b981);
      outerDropMat.emissive.setHex(0x047857);
      outerDropMat.emissiveIntensity = 0.14 + 0.08 * pulse;
      outerDropMat.opacity = 0.30;
      innerCoreMat.opacity = 0.94;
      innerCoreMat.emissiveIntensity = 0.58 + 0.18 * pulse;
      compRings.forEach((r) => { r.material.opacity = 0.62; });
      coreLight.color.setHex(0xdc2626);
      coreLight.intensity = 1.0;
    } else {
      // Shattered into 800 shards; during loop beat fade in subtle X-ray ghost reconstruction!
      const ghostU = t >= T_LOOP ? clamp((t - T_LOOP - 0.4) / 1.2, 0, 1) * 0.35 : 0;
      dropGroup.visible = ghostU > 0.01;
      dropGroup.position.set(0.0, 0.82, 0);
      dropGroup.rotation.set(0, 0, 0);
      outerDropMat.opacity = ghostU * 0.6;
      innerCoreMat.opacity = ghostU;
      compRings.forEach((r) => { r.material.opacity = ghostU; });
      coreLight.intensity = 0.8;
    }

    // 3. Heavy Chrome Sledgehammer Swing & Rebound Bounce (hook teaser at 0.85s + main smash at T_SMASH_HIT)
    let activeHit = -999;
    let showHammer = false;
    if (t < T_POUR) {
      showHammer = true;
      activeHit = 0.88;
      hammerPivot.rotation.z = -evalHammerSwing(t, activeHit);
    } else if (t >= T_SMASH && t < T_NIP) {
      showHammer = true;
      activeHit = T_SMASH_HIT;
      hammerPivot.rotation.z = -evalHammerSwing(t, activeHit);
    }
    hammerPivot.visible = showHammer;

    // Impact Deflection Shockwave + Sparks
    const hitAge = t - activeHit;
    if (showHammer && hitAge >= 0 && hitAge < 0.75) {
      const su = hitAge / 0.75;
      shockRing.visible = true;
      shockRing.scale.setScalar(1.0 + su * 5.2);
      shockRingMat.opacity = (1 - su) * 0.85;
      for (let i = 0; i < SPARK_N; i++) {
        const a = i * 2.399;
        const spd = 2.0 + (i % 5) * 0.7;
        dummy.position.set(
          -0.61 + Math.cos(a) * spd * hitAge * 0.7,
          1.24 + Math.abs(Math.sin(a * 1.7)) * spd * hitAge - 3.5 * hitAge * hitAge,
          Math.sin(a) * spd * hitAge * 0.7
        );
        dummy.scale.setScalar(Math.max(0.001, 1 - su));
        dummy.updateMatrix();
        impactSparks.setMatrixAt(i, dummy.matrix);
      }
      impactSparks.visible = true;
      impactSparks.instanceMatrix.needsUpdate = true;
    } else {
      shockRing.visible = false;
      impactSparks.visible = false;
    }

    // 4. Steel Pliers sliding in & clamping thin tail at T_NIP
    if (t >= T_NIP - 0.25 && t < T_BURST + 0.65) {
      pliersGroup.visible = true;
      const slideU = easeOutCubic((t - (T_NIP - 0.25)) / 0.75);
      const clampU = clamp((t - (T_NIP_CUT - 0.16)) / 0.16, 0, 1);
      pliersGroup.position.set(1.22 + (1 - slideU) * 1.25, 1.00, 0.0);
      const jawOpen = 0.26 * (1 - clampU);
      jawTop.rotation.z = -jawOpen;
      jawBot.rotation.z = jawOpen;
    } else {
      pliersGroup.visible = false;
    }

    // 5. 1,600 m/s Crack Propagation Flash Wave (tail -> bulb over 0.14s)
    if (t >= T_NIP_CUT && t < T_BURST + 0.25) {
      crackWave.visible = true;
      const cwU = clamp((t - T_NIP_CUT) / 0.14, 0, 1);
      crackWave.position.set(1.22 - cwU * 2.0, 0.88, 0);
      crackWave.scale.setScalar(0.5 + cwU * 2.6);
      crackWaveMat.opacity = Math.sin(clamp((t - T_NIP_CUT) / 0.39, 0, 1) * Math.PI) * 0.95;
      flashLight.intensity = 18 * Math.max(0, 1 - (t - T_NIP_CUT) / 0.35);
    } else {
      crackWave.visible = false;
      flashLight.intensity = 0;
    }

    // 6. 800-Particle Explosive Glass Shard Cloud (air-dragged burst -> slow-mo bullet time!)
    if (isShattered) {
      shardMesh.visible = true;
      const rawDt = t - T_BURST;
      const slowStart = T_LOOP - T_BURST;
      const dragTime = rawDt < slowStart
        ? (1 - Math.exp(-rawDt * 0.85)) / 0.85
        : ((1 - Math.exp(-slowStart * 0.85)) / 0.85) + (rawDt - slowStart) * 0.12;
      for (let i = 0; i < SHARD_N; i++) {
        const s = shardData[i];
        const px = s.x0 + s.vx * dragTime;
        const py = Math.max(-0.56, s.y0 + s.vy * dragTime - 1.65 * dragTime * dragTime);
        const pz = s.z0 + s.vz * dragTime;
        dummy.position.set(px, py, pz);
        dummy.rotation.set(s.rx0 + s.wx * dragTime, s.ry0 + s.wy * dragTime, 0);
        dummy.scale.set(s.sx, s.sy, s.sz);
        dummy.updateMatrix();
        shardMesh.setMatrixAt(i, dummy.matrix);
      }
      shardMesh.instanceMatrix.needsUpdate = true;
    } else {
      shardMesh.visible = false;
    }

    // 7. Cinema Camera Choreography (9:16 Safe + Impact Shake!)
    const hitShake = (showHammer && hitAge >= 0 && hitAge < 0.45)
      ? Math.sin(hitAge * 58) * 0.08 * (1 - hitAge / 0.45)
      : (isShattered && t - T_BURST < 0.55)
      ? Math.sin((t - T_BURST) * 62) * 0.14 * (1 - (t - T_BURST) / 0.55)
      : 0;

    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0.05, 0.85, 0);

    if (t < T_POUR) {
      const u = easeInOutCubic(t / T_POUR);
      camPos.set(-0.2 + u * 0.3 + hitShake, 2.05 - u * 0.2 + hitShake * 0.6, 7.6 - u * 0.5);
      camLook.set(0.05, 0.90, 0);
    } else if (t < T_SMASH) {
      // Frame the cool water quench tank cleanly
      const u = easeInOutCubic((t - T_POUR) / (T_SMASH - T_POUR));
      camPos.set(0.35 - u * 0.3, 1.95 - u * 0.35, 7.2 - u * 0.4);
      camLook.set(0.0, 0.65, 0);
    } else if (t < T_NIP) {
      // Tight dramatic framing on sledgehammer striking glass bulb head!
      const u = easeInOutCubic((t - T_SMASH) / (T_NIP - T_SMASH));
      camPos.set(-0.35 + u * 0.15 + hitShake, 1.85 + hitShake * 0.6, 7.4 - u * 0.6);
      camLook.set(-0.15, 0.95, 0);
    } else if (t < T_LOOP) {
      // Shift cleanly right onto delicate tail & pliers -> pull slightly out on explosive burst!
      const pull = isShattered ? easeOutCubic((t - T_BURST) / 0.6) : 0;
      camPos.set(0.85 - pull * 0.75 + hitShake, 1.55 + pull * 0.3, 5.4 + pull * 2.4);
      camLook.set(0.75 - pull * 0.65, 0.92, 0);
    } else {
      // Bullet-time orbital sweep around frozen 800-shard cloud + ghost X-ray drop!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = u * 0.55;
      camPos.set(Math.sin(ang) * 7.6, 1.85 + u * 0.25, Math.cos(ang) * 7.6);
      camLook.set(0.0, 0.88, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'HAMMER vs 2cm GLASS',
      line2: '1 PINCH SHATTERS ALL!',
      accent: '#10B981',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'SHELL COMPRESSION';
      let val = '4,000 MPa LOCK';
      let accent = '#10B981';
      if (inQuench) {
        title = 'WATER QUENCH';
        val = t > T_POUR + 1.0 ? 'CORE TRAPPED IN TENSION' : '1,000°C MOLTEN DROP';
        accent = t > T_POUR + 1.0 ? '#EF4444' : '#F97316';
      } else if (isShattered) {
        title = 'CHAIN CRACK SPEED';
        val = '1,600 m/s SHATTER!';
        accent = '#38BDF8';
      } else if (t >= T_SMASH_HIT && t < T_NIP) {
        title = 'BULB IMPACT';
        val = 'HAMMER DEFLECTED!';
        accent = '#10B981';
      }
      V3Hud.drawCornerReadout(stage, 'drop-hud', title, val, accent, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (inQuench && t > T_POUR + 1.2) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0.0, 0.35, 0.25), {
        id: 'pin-core',
        label: 'RED TENSION CORE',
        accent: '#EF4444',
        ox: 10,
        oy: -110,
        minY: 360,
      });
    } else if (t >= T_SMASH_HIT && t < T_NIP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-0.62, 1.15, 0), {
        id: 'pin-shell',
        label: '4,000 MPa SURFACE',
        accent: '#10B981',
        ox: -10,
        oy: -100,
        minY: 360,
      });
    } else if (t >= T_NIP && !isShattered) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(1.18, 1.04, 0), {
        id: 'pin-tail',
        label: 'NIP WEAK TAIL',
        accent: '#F59E0B',
        ox: -40,
        oy: -95,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
