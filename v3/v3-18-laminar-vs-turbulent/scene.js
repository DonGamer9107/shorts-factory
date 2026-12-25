/* v3-18-laminar-vs-turbulent — Studio Tank Lab + Frozen Glass Laminar Stream (Re < 2100) -> Probe Tap -> Turbulent Chaos */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 22.5;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_LAMINAR = B.laminar ? B.laminar.start : 4.5;
  const T_LAYERS  = B.layers ? B.layers.start : 9.0;
  const T_FLICK   = B.flick ? B.flick.start + 0.65 : 14.15;
  const T_LOOP    = B.loop ? B.loop.start : 18.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08101e);
  scene.fog = new THREE.FogExp2(0x08101e, 0.018);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.22,
    bloomRadius: 0.34,
    bloomThreshold: 0.87,
    envIntensity: 0.82,
    exposure: 1.04,
  });

  // ---------------- OPTICAL TANK STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xf8fafc, 2.35);
  key.position.set(4, 11, 8.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  scene.add(key);

  const cyanBack = new THREE.DirectionalLight(0x38bdf8, 1.9);
  cyanBack.position.set(-6, 5, -6);
  scene.add(cyanBack);

  const warmRim = new THREE.DirectionalLight(0xfef3c7, 1.15);
  warmRim.position.set(6, 3, -5);
  scene.add(warmRim);

  const streamLight = new THREE.PointLight(0x38bdf8, 4.5, 6.0, 1.6);
  streamLight.position.set(0.2, 0.4, 1.2);
  scene.add(streamLight);

  // ---------------- STAINLESS OPTICAL LAB BENCH & CATCH BASIN TANK ----------------
  const BENCH_Y = -1.25;
  function makeLabGridTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#152033';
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
    new THREE.BoxGeometry(14, 0.36, 8),
    new THREE.MeshStandardMaterial({ color: 0x26354d, map: makeLabGridTex(), roughness: 0.36, metalness: 0.56 })
  );
  bench.position.set(0, BENCH_Y - 0.18, 0);
  bench.receiveShadow = true;
  scene.add(bench);

  // Stainless Ring Stand & Cradle on Left holding Balloon
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.24, metalness: 0.88 });
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.95), steelMat);
  standBase.position.set(-1.35, BENCH_Y + 0.04, 0);
  standBase.receiveShadow = true;
  scene.add(standBase);

  const standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.68, 16), steelMat);
  standRod.position.set(-1.72, BENCH_Y + 0.86, -0.32);
  standRod.castShadow = true;
  scene.add(standRod);

  const cradleRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 10, 36), steelMat);
  cradleRing.rotation.x = Math.PI * 0.5;
  cradleRing.position.set(-1.32, 0.45, 0);
  scene.add(cradleRing);

  const armLink = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.05), steelMat);
  armLink.position.set(-1.55, 0.45, -0.18);
  armLink.rotation.y = -0.45;
  scene.add(armLink);

  // Frosted Glass Catch Tank Basin on Right (x = +1.30)
  const TANK_X = 1.25;
  const TANK_W = 1.55;
  const TANK_H = 0.68;
  const TANK_D = 1.15;
  const tankWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.04,
    transmission: 0.72,
    thickness: 0.15,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const tankShell = new THREE.Mesh(new THREE.BoxGeometry(TANK_W, TANK_H, TANK_D), tankWallMat);
  tankShell.position.set(TANK_X, BENCH_Y + TANK_H * 0.5, 0);
  scene.add(tankShell);

  const tankRim = new THREE.Mesh(
    new THREE.BoxGeometry(TANK_W + 0.04, 0.04, TANK_D + 0.04),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.75 })
  );
  tankRim.position.set(TANK_X, BENCH_Y + TANK_H, 0);
  scene.add(tankRim);

  // Water pool inside catch tank with dynamic surface ripples
  const POOL_Y = BENCH_Y + 0.44;
  const poolMesh = new THREE.Mesh(
    new THREE.BoxGeometry(TANK_W - 0.06, 0.42, TANK_D - 0.06),
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.76,
    })
  );
  poolMesh.position.set(TANK_X, BENCH_Y + 0.23, 0);
  scene.add(poolMesh);

  // Expanding ripples in tank proving water really IS flowing even when jet above looks frozen!
  const poolRipples = [];
  const ripGeo = new THREE.RingGeometry(0.06, 0.09, 28);
  ripGeo.rotateX(-Math.PI * 0.5);
  for (let r = 0; r < 3; r++) {
    const rMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    const rm = new THREE.Mesh(ripGeo, rMat);
    rm.position.set(TANK_X + 0.05, POOL_Y + 0.015, 0);
    scene.add(rm);
    poolRipples.push({ mesh: rm, mat: rMat });
  }

  // ---------------- PUNCTURED WATER BALLOON + # DUCT TAPE SQUARE ----------------
  const balloonGroup = new THREE.Group();
  balloonGroup.position.set(-1.32, 0.96, 0);

  const balloonMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    emissive: 0x0b2560,
    emissiveIntensity: 0.22,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
  });
  const balloonBody = new THREE.Mesh(new THREE.SphereGeometry(0.66, 36, 28), balloonMat);
  balloonBody.scale.set(1.08, 0.96, 0.96);
  balloonBody.castShadow = true;
  balloonGroup.add(balloonBody);

  // Balloon tie knot on left (-X)
  const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 0.14, 14), balloonMat);
  knot.rotation.z = Math.PI * 0.5;
  knot.position.set(-0.74, 0.04, 0);
  balloonGroup.add(knot);

  // Criss-Crossed # Square Duct Tape Patch proud on +X face around puncture port!
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, metalness: 0.18 });
  const tapeBars = [
    [0.71, 0.125, 0.0, 0.032, 0.048, 0.38],
    [0.71, -0.125, 0.0, 0.032, 0.048, 0.38],
    [0.71, 0.0, 0.125, 0.032, 0.38, 0.048],
    [0.71, 0.0, -0.125, 0.032, 0.38, 0.048],
  ];
  for (const [tx, ty, tz, sx, sy, sz] of tapeBars) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), tapeMat);
    strip.position.set(tx, ty, tz);
    balloonGroup.add(strip);
  }

  // Puncture nozzle collar at exit (x = -0.60, y = 0.96 in world)
  const portCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.018, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.78 })
  );
  portCollar.rotation.y = Math.PI * 0.5;
  portCollar.position.set(0.715, 0.0, 0);
  balloonGroup.add(portCollar);

  scene.add(balloonGroup);

  // ---------------- PARABOLIC LAMINAR CRYSTAL STREAM + INTERNAL STREAMLINES ----------------
  const PORT_X = -0.62;
  const PORT_Y = 0.96;

  function jetPoint(u) {
    const x = PORT_X + 1.92 * u;
    const y = PORT_Y - 0.12 * u - 1.62 * u * u;
    return new THREE.Vector3(x, y, 0);
  }

  // Smooth parabolic crystal tube built as deformable custom mesh so it can clip cleanly during flick!
  const JET_SEGS = 44;
  const JET_RAD_SEGS = 18;
  const lamVertN = (JET_SEGS + 1) * (JET_RAD_SEGS + 1);
  const lamPos = new Float32Array(lamVertN * 3);
  const lamUv = new Float32Array(lamVertN * 2);
  const lamIdx = [];
  for (let i = 0; i <= JET_SEGS; i++) {
    for (let j = 0; j <= JET_RAD_SEGS; j++) {
      const idx = i * (JET_RAD_SEGS + 1) + j;
      lamUv[idx * 2 + 0] = i / JET_SEGS;
      lamUv[idx * 2 + 1] = j / JET_RAD_SEGS;
    }
  }
  for (let i = 0; i < JET_SEGS; i++) {
    for (let j = 0; j < JET_RAD_SEGS; j++) {
      const a = i * (JET_RAD_SEGS + 1) + j;
      const b = (i + 1) * (JET_RAD_SEGS + 1) + j;
      const c = (i + 1) * (JET_RAD_SEGS + 1) + (j + 1);
      const d = i * (JET_RAD_SEGS + 1) + (j + 1);
      lamIdx.push(a, b, d, b, c, d);
    }
  }
  const lamGeo = new THREE.BufferGeometry();
  lamGeo.setAttribute('position', new THREE.BufferAttribute(lamPos, 3));
  lamGeo.setAttribute('uv', new THREE.BufferAttribute(lamUv, 2));
  lamGeo.setIndex(lamIdx);

  const lamMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    emissive: 0x0284c7,
    emissiveIntensity: 0.08,
    roughness: 0.02,
    metalness: 0.04,
    transmission: 0.88,
    thickness: 0.32,
    ior: 1.333,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.54,
  });
  const lamMesh = new THREE.Mesh(lamGeo, lamMat);
  lamMesh.castShadow = true;
  scene.add(lamMesh);

  // Subtle static longitudinal specular ribs inside the frozen glass rod so it reads unmistakably as solid glass!
  const specCurves = [];
  for (let k = 0; k < 4; k++) {
    const pts = [];
    const ang = (k / 4) * Math.PI * 2 + 0.4;
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const p = jetPoint(u);
      const r = 0.084 * (1 - 0.30 * u);
      pts.push(new THREE.Vector3(p.x, p.y + Math.sin(ang) * r, Math.cos(ang) * r));
    }
    const sg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.006, 6, false);
    const sm = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 }));
    scene.add(sm);
    specCurves.push(sm);
  }

  // Parallel Laminar Sheet Filaments revealed during `layers` beat (Re < 2100)!
  const layerCurves = [];
  const layerMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uAlpha;
      varying vec2 vUv;
      void main() {
        float streak = smoothstep(0.2, 0.95, 0.5 + 0.5 * sin(vUv.x * 22.0 - uTime * 14.0));
        gl_FragColor = vec4(vec3(0.25, 0.86, 1.0), streak * uAlpha);
      }
    `,
  });
  for (let k = 0; k < 5; k++) {
    const pts = [];
    const ang = (k / 5) * Math.PI * 2;
    const radRatio = k === 0 ? 0.0 : 0.52;
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const p = jetPoint(u);
      const r = 0.080 * (1 - 0.30 * u) * radRatio;
      pts.push(new THREE.Vector3(p.x, p.y + Math.sin(ang) * r, Math.cos(ang) * r));
    }
    const lg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.0085, 6, false);
    const lm = new THREE.Mesh(lg, layerMat);
    scene.add(lm);
    layerCurves.push(lm);
  }

  // ---------------- LAB PROBE ROD (NUDGES NOZZLE AT T_FLICK) ----------------
  const probeGroup = new THREE.Group();
  const probeShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.042, 1.25, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 })
  );
  probeShaft.position.y = 0.625;
  probeShaft.castShadow = true;
  const probeTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.1 })
  );
  probeGroup.add(probeShaft, probeTip);
  probeGroup.visible = false;
  scene.add(probeGroup);

  // ---------------- TURBULENT CHURNING CORE + 550 SPRAY DROPLETS ----------------
  const turbMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0369a1,
    emissiveIntensity: 0.08,
    roughness: 0.28,
    metalness: 0.12,
    transparent: true,
    opacity: 0.76,
  });
  const turbMesh = new THREE.Mesh(lamGeo.clone(), turbMat);
  turbMesh.visible = false;
  scene.add(turbMesh);

  const DROP_N = 550;
  const dropGeo = new THREE.IcosahedronGeometry(0.036, 0);
  const dropMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x0284c7,
    emissiveIntensity: 0.08,
    roughness: 0.16,
    metalness: 0.15,
    transparent: true,
    opacity: 0.82,
  });
  const dropInst = new THREE.InstancedMesh(dropGeo, dropMat, DROP_N);
  dropInst.visible = false;
  scene.add(dropInst);
  const dDummy = new THREE.Object3D();

  function hash01(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function updateTubeGeometry(geo, maxU, turbulence, t) {
    const pos = geo.attributes.position.array;
    const pCur = new THREE.Vector3();
    const pNext = new THREE.Vector3();
    const tang = new THREE.Vector3();
    const nrm = new THREE.Vector3();
    const bin = new THREE.Vector3();
    const zAx = new THREE.Vector3(0, 0, 1);

    for (let i = 0; i <= JET_SEGS; i++) {
      const u = (i / JET_SEGS) * maxU;
      pCur.copy(jetPoint(u));
      pNext.copy(jetPoint(Math.min(1.0, u + 0.02)));
      tang.subVectors(pNext, pCur).normalize();
      nrm.crossVectors(tang, zAx).normalize();
      bin.crossVectors(tang, nrm).normalize();

      const wobble = turbulence * Math.pow(u, 1.25);
      const cxOff = wobble * 0.11 * Math.sin(u * 26.0 - t * 32.0);
      const czOff = wobble * 0.11 * Math.cos(u * 21.0 - t * 28.0);
      const rBase = 0.086 * (1 - 0.30 * u) * (1 + wobble * 0.55);

      for (let j = 0; j <= JET_RAD_SEGS; j++) {
        const ang = (j / JET_RAD_SEGS) * Math.PI * 2;
        const ripple = 1.0 + wobble * 0.42 * Math.sin(ang * 3.0 + u * 24.0 - t * 36.0);
        const r = rBase * ripple;
        const idx = i * (JET_RAD_SEGS + 1) + j;
        pos[idx * 3 + 0] = pCur.x + nrm.x * (Math.cos(ang) * r + cxOff) + bin.x * (Math.sin(ang) * r + czOff);
        pos[idx * 3 + 1] = pCur.y + nrm.y * (Math.cos(ang) * r + cxOff) + bin.y * (Math.sin(ang) * r + czOff);
        pos[idx * 3 + 2] = pCur.z + nrm.z * (Math.cos(ang) * r + cxOff) + bin.z * (Math.sin(ang) * r + czOff);
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  }

  // Build static frozen glass geometry once at t=0
  updateTubeGeometry(lamGeo, 1.0, 0.0, 0.0);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    layerMat.uniforms.uTime.value = t;

    // Subtle slow pool ripples proving continuous flow even when stream above looks solid frozen glass!
    for (let r = 0; r < 3; r++) {
      const u = ((t * 0.65 + r / 3) % 1.0);
      poolRipples[r].mesh.scale.setScalar(0.5 + u * 4.8);
      poolRipples[r].mat.opacity = (1 - u) * (t >= T_FLICK ? 0.85 : 0.48);
    }

    // 1. Laminar Parallel Streamline Layer Visualizer (during `layers` beat)
    const layerAlpha = t >= T_LAYERS && t < T_FLICK
      ? easeOutCubic((t - T_LAYERS) / 0.5) * (1 - clamp((t - (T_FLICK - 0.35)) / 0.35, 0, 1))
      : 0;
    layerMat.uniforms.uAlpha.value = layerAlpha * 0.92;
    layerCurves.forEach((lm) => { lm.visible = layerAlpha > 0.02; });

    // 2. Probe Rod enters cleanly just before T_FLICK and nudges the balloon nozzle!
    const probeWin = t >= T_FLICK - 0.85 && t <= T_FLICK + 0.95;
    probeGroup.visible = probeWin;
    if (probeWin) {
      const dt = t - T_FLICK;
      if (dt < 0) {
        const u = easeInOutCubic((dt + 0.85) / 0.85);
        probeGroup.position.set(PORT_X + 0.55 * (1 - u), PORT_Y + 0.95 * (1 - u), 0.35 * (1 - u));
        probeGroup.rotation.set(0.15, 0, -0.45 + 0.15 * u);
      } else {
        const u = easeOutCubic(dt / 0.95);
        probeGroup.position.set(PORT_X + 0.75 * u, PORT_Y + 1.15 * u, 0.45 * u);
        probeGroup.rotation.set(0.15, 0, -0.30 - 0.25 * u);
      }
    }

    // 3. Balloon elastic wobble & Laminar -> Turbulent transition right at T_FLICK!
    const isTurb = t >= T_FLICK;
    if (!isTurb) {
      balloonGroup.position.set(-1.32, 0.96, 0);
      balloonGroup.rotation.set(0, 0, 0);
      lamMesh.visible = true;
      specCurves.forEach((sm) => { sm.visible = true; });
      turbMesh.visible = false;
      dropInst.visible = false;
    } else {
      const dt = t - T_FLICK;
      const wobble = Math.sin(dt * 28.0) * Math.exp(-dt * 3.8) * 0.065;
      balloonGroup.position.set(-1.32 + wobble * 0.6, 0.96 - Math.abs(wobble) * 0.4, 0);
      balloonGroup.rotation.set(0, 0, wobble * 1.4);

      // Break crystalline glass tube back to nozzle stub & unleash chaotic turbulent spray!
      const turbGrowth = clamp(dt / 0.35, 0, 1);
      lamMesh.visible = dt < 0.22;
      specCurves.forEach((sm) => { sm.visible = false; });

      turbMesh.visible = true;
      updateTubeGeometry(turbMesh.geometry, 0.98, 0.65 + 0.55 * turbGrowth, t);

      dropInst.visible = true;
      for (let k = 0; k < DROP_N; k++) {
        const phase = (t * (1.35 + hash01(k * 3 + 1) * 0.85) + hash01(k * 3 + 2)) % 1.0;
        const p = jetPoint(phase);
        const spread = (0.04 + phase * 0.42) * turbGrowth;
        const ang = hash01(k * 5 + 3) * Math.PI * 2 + t * 9.0 * (k % 2 === 0 ? 1 : -1);
        const rOff = (0.25 + hash01(k * 7 + 1) * 0.85) * spread;
        // Upward tank splash when phase nears bottom pool (phase > 0.88)
        const splashY = phase > 0.88 ? Math.sin(((phase - 0.88) / 0.12) * Math.PI) * (0.18 + hash01(k * 11) * 0.32) : 0;

        dDummy.position.set(
          p.x + Math.cos(ang) * rOff * 0.55,
          p.y + Math.sin(ang) * rOff * 0.55 + splashY,
          Math.sin(ang + k) * rOff
        );
        dDummy.rotation.set(t * 10 + k, t * 8, k);
        const sc = (0.45 + hash01(k * 13) * 1.15) * (0.65 + 0.45 * phase);
        dDummy.scale.set(sc * 1.3, sc * 0.75, sc * 0.85);
        dDummy.updateMatrix();
        dropInst.setMatrixAt(k, dDummy.matrix);
      }
      dropInst.instanceMatrix.needsUpdate = true;
    }

    // ---------------- 9:16 CINEMA CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_LAMINAR) {
      // Frame 0: slight 3/4 view so # duct tape square & frozen glass water arc pop immediately!
      const u = easeInOutCubic(t / T_LAMINAR);
      camPos.set(1.25 - u * 0.25, 1.25 - u * 0.1, 10.9 - u * 0.4);
      camLook.set(-0.08, 0.25, 0);
    } else if (t < T_FLICK - 0.5) {
      // Glide closer along the glass stream showing parallel laminar layers while keeping balloon cleanly inside frame!
      const u = easeInOutCubic((t - T_LAMINAR) / (T_FLICK - 0.5 - T_LAMINAR));
      camPos.set(1.00 - u * 0.40, 1.15 - u * 0.1, 10.5 - u * 0.6);
      camLook.set(-0.08 + u * 0.08, 0.28, 0);
    } else if (t < T_LOOP) {
      // Pull slightly back right before probe flick so roaring 550-droplet turbulent plume fills frame cleanly!
      const u = easeOutCubic((t - (T_FLICK - 0.5)) / 0.8);
      camPos.set(0.60 - u * 0.50, 1.05 + u * 0.15, 9.9 + u * 0.9);
      camLook.set(0.0, 0.25, 0);
    } else {
      const u = clamp((t - T_LOOP) / (TOTAL_DUR - T_LOOP), 0, 1);
      camPos.set(0.10 + Math.sin(u * Math.PI) * 1.15, 1.20 + u * 0.15, 10.8 + u * 0.3);
      camLook.set(0.0, 0.25, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE BLOOM + MINIMALIST HUD ----------------
    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'FROZEN SOLID GLASS?',
      line2: 'NO — WATER IS FLOWING!',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      const reText = isTurb ? 'Re = 6,800 (CHAOS!)' : 'Re = 1,450 (< 2,100)';
      const title = isTurb ? 'TURBULENT FLOW' : 'LAMINAR FLOW';
      const col = isTurb ? '#F59E0B' : '#38BDF8';
      V3Hud.drawCornerReadout(stage, 're-hud', title, reText, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_LAMINAR && t < T_FLICK - 0.4) {
      V3Hud.drawCleanPin(stage, camera, jetPoint(0.45), {
        id: 'pin-laminar',
        label: t >= T_LAYERS ? 'PARALLEL SHEETS (0 MIX)' : 'LOOKS FROZEN SOLID!',
        accent: '#38BDF8',
        ox: 15,
        oy: -105,
        minY: 340,
      });
    } else if (isTurb) {
      V3Hud.drawCleanPin(stage, camera, jetPoint(0.42), {
        id: 'pin-turb',
        label: 'SHATTERED INTO CHAOS!',
        accent: '#F59E0B',
        ox: 15,
        oy: -115,
        minY: 340,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
