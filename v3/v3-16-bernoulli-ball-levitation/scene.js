/* v3-16-bernoulli-ball-levitation — Bright Wind-Tunnel Lab + 45-Deg Gimbaled Nozzle + Coanda Curved Streamline Ribbons */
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
  const T_VERT   = B.vertical ? B.vertical.start : 4.5;
  const T_TILT   = B.tilt_45 ? B.tilt_45.start : 9.0;
  const T_COANDA = B.coanda_lock ? B.coanda_lock.start : 13.5;
  const T_LOOP   = B.loop ? B.loop.start : 18.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c1526);
  scene.fog = new THREE.FogExp2(0x0c1526, 0.016);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.16,
    bloomRadius: 0.30,
    bloomThreshold: 0.92,
    envIntensity: 0.76,
    exposure: 1.00,
  });

  // ---------------- BRIGHT AEROSPACE WIND-TUNNEL LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xf8fafc, 2.15);
  key.position.set(4.5, 11, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  scene.add(key);

  const cyanFill = new THREE.DirectionalLight(0x38bdf8, 1.45);
  cyanFill.position.set(-7, 6, 4);
  scene.add(cyanFill);

  const warmRim = new THREE.DirectionalLight(0xfb923c, 1.35);
  warmRim.position.set(6, 3, -6);
  scene.add(warmRim);

  const jetGlow = new THREE.PointLight(0x38bdf8, 2.6, 5.5, 1.6);
  scene.add(jetGlow);

  // ---------------- WIND-TUNNEL OPTICAL BENCH & STUDIO BACKDROP ----------------
  const BENCH_Y = -1.25;
  function makeTunnelBenchTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#253247';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    // Machined optical bench bolt holes
    g.fillStyle = '#0f172a';
    for (let y = 32; y < 512; y += 64) {
      for (let x = 32; x < 512; x += 64) {
        g.beginPath();
        g.arc(x, y, 5, 0, Math.PI * 2);
        g.fill();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 3);
    return t;
  }

  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.36, 7.5),
    new THREE.MeshStandardMaterial({ color: 0x64748b, map: makeTunnelBenchTex(), roughness: 0.34, metalness: 0.62 })
  );
  bench.position.set(0, BENCH_Y - 0.18, 0);
  bench.receiveShadow = true;
  scene.add(bench);

  // Clean Wind-Tunnel Glass Chamber Frame Pillars in background
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.78 });
  for (const fx of [-2.45, 2.45]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.14), frameMat);
    col.position.set(fx, BENCH_Y + 2.6, -2.1);
    scene.add(col);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(5.05, 0.14, 0.14), frameMat);
  topRail.position.set(0, BENCH_Y + 5.2, -2.1);
  scene.add(topRail);

  const cyanStripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
  const benchStrip = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.03, 0.05), cyanStripMat);
  benchStrip.position.set(0, BENCH_Y + 0.015, -1.9);
  scene.add(benchStrip);

  // ---------------- CUSTOM REVOLVED GEOMETRY HELPER ----------------
  function buildRevolvedGeo(profilePts, radialSegs) {
    const segs = radialSegs || 40;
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

  // ---------------- GIMBAL MOUNT & SLEEK AERODYNAMIC BLOWER NOZZLE ----------------
  const PIVOT_X = -1.05;
  const PIVOT_Y = -0.58;

  // Heavy machined base & U-yoke arms bolted to bench
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.52, 0.14, 28),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.85 })
  );
  basePlate.position.set(PIVOT_X, BENCH_Y + 0.07, 0);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  scene.add(basePlate);

  const yokeH = PIVOT_Y - BENCH_Y;
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, yokeH, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.82 })
    );
    arm.position.set(PIVOT_X, BENCH_Y + yokeH * 0.5 + 0.04, side * 0.34);
    arm.castShadow = true;
    scene.add(arm);
  }

  // Translucent Luminous Protractor Arc (0° .. 45° .. 60°) mounted behind pivot
  function makeProtractorTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 512);
    const cx = 256, cy = 256;
    g.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, 210, -Math.PI * 0.5, 0);
    g.stroke();

    // Tick marks from 0 deg (top = -PI/2) to 90 deg (right = 0)
    for (let deg = 0; deg <= 75; deg += 5) {
      const a = -Math.PI * 0.5 + (deg * Math.PI) / 180;
      const major = deg % 15 === 0;
      const r0 = major ? 172 : 192;
      const r1 = 212;
      g.strokeStyle = deg === 45 ? '#fbbf24' : (major ? '#e0f2fe' : 'rgba(148, 163, 184, 0.6)');
      g.lineWidth = deg === 45 ? 6 : (major ? 4 : 2);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const protractor = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.6),
    new THREE.MeshBasicMaterial({ map: makeProtractorTex(), transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide })
  );
  protractor.position.set(PIVOT_X, PIVOT_Y, -0.45);
  scene.add(protractor);

  // Sleek Nozzle Gun Group rotating around (PIVOT_X, PIVOT_Y, 0)
  const nozzlePivot = new THREE.Group();
  nozzlePivot.position.set(PIVOT_X, PIVOT_Y, 0);

  const gunProfile = [
    [0.01, -0.58],
    [0.24, -0.58],
    [0.28, -0.50],
    [0.29, -0.18],
    [0.24, 0.08],
    [0.18, 0.34],
    [0.14, 0.64],
    [0.155, 0.72], // Nozzle lip flare
    [0.125, 0.72],
    [0.115, 0.56],
    [0.01, 0.50],
  ];
  const gunMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.20, metalness: 0.88 });
  const gunMesh = new THREE.Mesh(buildRevolvedGeo(gunProfile, 40), gunMat);
  gunMesh.castShadow = true;
  nozzlePivot.add(gunMesh);

  // Cyan turbine collar ring & intake glow ring
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 0.75, roughness: 0.2, metalness: 0.6 });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.024, 12, 32), collarMat);
  collar.rotation.x = Math.PI * 0.5;
  collar.position.y = 0.36;
  nozzlePivot.add(collar);

  const tipRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 10, 32), collarMat);
  tipRing.rotation.x = Math.PI * 0.5;
  tipRing.position.y = 0.71;
  nozzlePivot.add(tipRing);

  // Gimbal pivot axle pin
  const axlePin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.78, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 })
  );
  axlePin.rotation.x = Math.PI * 0.5;
  nozzlePivot.add(axlePin);

  scene.add(nozzlePivot);

  // ---------------- NEON ORANGE SPHERE ----------------
  const BALL_R = 0.38;
  function makeBallTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#ff4b0a';
    g.fillRect(0, 0, 512, 256);
    // Crisp white & navy aerodynamic spin band so rotation/stability reads cleanly!
    g.fillStyle = '#fff7ed';
    g.fillRect(0, 120, 512, 16);
    g.fillStyle = '#0f172a';
    for (let x = 0; x < 512; x += 64) {
      g.fillRect(x, 123, 22, 10);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_R, 40, 32),
    new THREE.MeshStandardMaterial({
      map: makeBallTex(),
      emissive: 0xd93800,
      emissiveIntensity: 0.14,
      roughness: 0.30,
      metalness: 0.05,
    })
  );
  ballMesh.castShadow = true;
  scene.add(ballMesh);

  // ---------------- ANIMATED GLOWING CYAN COANDA STREAMLINE RIBBONS ----------------
  const STREAM_COUNT = 12;
  const STREAM_SEGS = 40;
  const RING_SEGS = 6;
  const RIBBON_RAD = 0.015;

  const streamUniforms = {
    uTime: { value: 0 },
    uCoanda: { value: 0 },
  };
  const streamMat = new THREE.ShaderMaterial({
    uniforms: streamUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uCoanda;
      varying vec2 vUv;
      void main() {
        float pulse = 0.5 + 0.5 * sin(vUv.x * 28.0 - uTime * 22.0);
        float streak = smoothstep(0.22, 0.96, pulse);
        float endFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
        vec3 cyan = vec3(0.06, 0.62, 0.94);
        vec3 core = vec3(0.65, 0.94, 1.0);
        vec3 col = mix(cyan, core, streak * 0.75);
        float alpha = (0.28 + 0.52 * streak) * endFade;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  // Pre-allocate 12 deformable tube meshes (updated smoothly in-place!)
  const streams = [];
  for (let s = 0; s < STREAM_COUNT; s++) {
    const vertCount = (STREAM_SEGS + 1) * (RING_SEGS + 1);
    const posArr = new Float32Array(vertCount * 3);
    const uvArr = new Float32Array(vertCount * 2);
    const indices = [];
    for (let i = 0; i <= STREAM_SEGS; i++) {
      const u = i / STREAM_SEGS;
      for (let j = 0; j <= RING_SEGS; j++) {
        const idx = i * (RING_SEGS + 1) + j;
        uvArr[idx * 2 + 0] = u;
        uvArr[idx * 2 + 1] = j / RING_SEGS;
      }
    }
    for (let i = 0; i < STREAM_SEGS; i++) {
      for (let j = 0; j < RING_SEGS; j++) {
        const a = i * (RING_SEGS + 1) + j;
        const b = (i + 1) * (RING_SEGS + 1) + j;
        const c = (i + 1) * (RING_SEGS + 1) + (j + 1);
        const d = i * (RING_SEGS + 1) + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, streamMat);
    scene.add(mesh);

    // Arrange streamlines in two concentric rings (inner 4 + outer 8)
    const ringTier = s < 4 ? 0 : 1;
    const phi = ringTier === 0 ? (s / 4) * Math.PI * 2 + 0.35 : ((s - 4) / 8) * Math.PI * 2;
    const rBase = ringTier === 0 ? 0.055 : 0.115;
    streams.push({ geo, posArr, phi, rBase, pts: new Array(STREAM_SEGS + 1) });
    for (let i = 0; i <= STREAM_SEGS; i++) streams[s].pts[i] = new THREE.Vector3();
  }

  // Fast glowing airflow tracer droplets flowing along those same Coanda curves!
  const PARTICLE_N = 96;
  const pGeo = new THREE.SphereGeometry(0.026, 8, 8);
  const pMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.88 });
  const pInst = new THREE.InstancedMesh(pGeo, pMat, PARTICLE_N);
  scene.add(pInst);
  const pDummy = new THREE.Object3D();

  const _dir = new THREE.Vector3();
  const _perpXY = new THREE.Vector3();
  const _zAxis = new THREE.Vector3(0, 0, 1);
  const _tang = new THREE.Vector3();
  const _nrm = new THREE.Vector3();
  const _bin = new THREE.Vector3();

  function updateCoandaFlow(tiltRad, ballPos, t) {
    const dirX = Math.sin(tiltRad);
    const dirY = Math.cos(tiltRad);
    _dir.set(dirX, dirY, 0).normalize();
    _perpXY.set(dirY, -dirX, 0).normalize(); // Perpendicular downward-right to jet axis!

    const nozzleTip = new THREE.Vector3(PIVOT_X + dirX * 0.72, PIVOT_Y + dirY * 0.72, 0);
    const jetLen = 3.05;
    const tiltFactor = tiltRad / (Math.PI * 0.25); // 0 when vertical -> 1 at 45 deg!

    for (let s = 0; s < STREAM_COUNT; s++) {
      const st = streams[s];
      const offX0 = Math.cos(st.phi) * st.rBase;
      const offZ0 = Math.sin(st.phi) * st.rBase;

      for (let i = 0; i <= STREAM_SEGS; i++) {
        const u = i / STREAM_SEGS;
        const dist = u * jetLen;
        // Slight jet expansion along length
        const spread = 1.0 + u * 1.45;
        const px = nozzleTip.x + dirX * dist + _perpXY.x * offX0 * spread;
        const py = nozzleTip.y + dirY * dist + _perpXY.y * offX0 * spread;
        const pz = offZ0 * spread;
        const p = st.pts[i];
        p.set(px, py, pz);

        // Deflect streamlines smoothly around sphere boundary layer (Coanda Hug!)
        const dx = p.x - ballPos.x;
        const dy = p.y - ballPos.y;
        const dz = p.z - ballPos.z;
        const dBall = Math.hypot(dx, dy, dz);
        const minShell = BALL_R + 0.065 + st.rBase * 0.45;
        if (dBall < minShell + 0.28) {
          const push = Math.max(0, minShell - dBall);
          const nx = dBall > 0.001 ? dx / dBall : _perpXY.x;
          const ny = dBall > 0.001 ? dy / dBall : _perpXY.y;
          const nz = dBall > 0.001 ? dz / dBall : 0;
          const blend = smooth01((minShell + 0.28 - dBall) / 0.28);
          p.x += nx * (push + 0.03 * blend);
          p.y += ny * (push + 0.03 * blend);
          p.z += nz * (push + 0.03 * blend);
        }

        // Coanda downward wake deflection PAST the tilted sphere -> visual reaction lift!
        const alongBall = (p.x - ballPos.x) * dirX + (p.y - ballPos.y) * dirY;
        if (alongBall > -0.1) {
          const wakeU = Math.max(0, (alongBall + 0.1) / 1.15);
          const bendDown = 0.72 * tiltFactor * wakeU * Math.min(1.6, 0.65 + wakeU * 0.45);
          p.y -= bendDown;
          p.z += Math.sin(u * 14.0 - t * 18.0 + st.phi) * 0.025 * Math.min(1, wakeU);
        }
      }

      // Sweep clean tubular cross-section around st.pts
      for (let i = 0; i <= STREAM_SEGS; i++) {
        const pCur = st.pts[i];
        const pPrev = st.pts[Math.max(0, i - 1)];
        const pNext = st.pts[Math.min(STREAM_SEGS, i + 1)];
        _tang.subVectors(pNext, pPrev).normalize();
        _nrm.crossVectors(_tang, _zAxis);
        if (_nrm.lengthSq() < 0.001) _nrm.set(1, 0, 0);
        else _nrm.normalize();
        _bin.crossVectors(_tang, _nrm).normalize();

        const rTube = RIBBON_RAD * (0.65 + 0.55 * Math.sin((i / STREAM_SEGS) * Math.PI));
        for (let j = 0; j <= RING_SEGS; j++) {
          const ang = (j / RING_SEGS) * Math.PI * 2;
          const ca = Math.cos(ang) * rTube;
          const sa = Math.sin(ang) * rTube;
          const idx = i * (RING_SEGS + 1) + j;
          st.posArr[idx * 3 + 0] = pCur.x + _nrm.x * ca + _bin.x * sa;
          st.posArr[idx * 3 + 1] = pCur.y + _nrm.y * ca + _bin.y * sa;
          st.posArr[idx * 3 + 2] = pCur.z + _nrm.z * ca + _bin.z * sa;
        }
      }
      st.geo.attributes.position.needsUpdate = true;
    }

    // Place 96 fast tracer beads interpolated along the 12 streamlines
    for (let k = 0; k < PARTICLE_N; k++) {
      const st = streams[k % STREAM_COUNT];
      const u = ((t * 1.45 + (k / PARTICLE_N) * 3.7) % 1.0);
      const f = u * STREAM_SEGS;
      const i0 = Math.min(STREAM_SEGS - 1, Math.floor(f));
      const frac = f - i0;
      const p0 = st.pts[i0], p1 = st.pts[i0 + 1];
      pDummy.position.set(
        p0.x + (p1.x - p0.x) * frac,
        p0.y + (p1.y - p0.y) * frac,
        p0.z + (p1.z - p0.z) * frac
      );
      _tang.subVectors(p1, p0).normalize();
      pDummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _tang);
      pDummy.scale.set(0.7, 2.2, 0.7);
      pDummy.updateMatrix();
      pInst.setMatrixAt(k, pDummy.matrix);
    }
    pInst.instanceMatrix.needsUpdate = true;
  }

  function smooth01(x) {
    const c = clamp(x, 0, 1);
    return c * c * (3 - 2 * c);
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    streamUniforms.uTime.value = t;

    // 1. Nozzle Tilt Angle Schedule:
    // Hook (0..T_VERT): Starts upright 0°, gently teases tilted hover up to 34° then settles at 0° before vertical beat,
    // OR cleanly starts vertical 0° -> tilts smoothly 0° -> 45° at T_TILT -> locks firmly at 45°!
    // Wait: teasing 28° -> 0° during hook gives Frame 0 upright/active look, or let's start at 0° with dramatic hover!
    let tiltDeg = 0;
    if (t < T_VERT) {
      // At t=0.00s vertical hover with slight dynamic breeze flutter, teasing 0 -> 26 -> 0 around t=1.0..3.6
      const teaser = Math.sin(clamp((t - 0.6) / 3.0, 0, 1) * Math.PI);
      tiltDeg = 28 * Math.pow(teaser, 1.3);
    } else if (t < T_TILT) {
      tiltDeg = 0;
    } else {
      const tiltU = easeInOutCubic((t - T_TILT) / 2.2);
      tiltDeg = 45.0 * tiltU;
    }

    const tiltRad = (tiltDeg * Math.PI) / 180;
    nozzlePivot.rotation.z = -tiltRad;
    streamUniforms.uCoanda.value = tiltDeg / 45.0;

    // 2. Sphere Equilibrium Position inside Coanda Cushion
    // Notice gravity pulls ball slightly BELOW the jet axis when tilted (~0.24m sag at 45°),
    // which puts the ball into the upper-jet boundary where Coanda deflects airflow downward!
    const dirX = Math.sin(tiltRad);
    const dirY = Math.cos(tiltRad);
    const standOff = 2.25;
    const hoverBob = Math.sin(t * 4.2) * 0.045 + Math.cos(t * 7.1) * 0.015;
    const sagDown = 0.24 * Math.sin(tiltRad);
    const ballPos = new THREE.Vector3(
      PIVOT_X + dirX * (standOff + hoverBob),
      PIVOT_Y + dirY * (standOff + hoverBob) - sagDown,
      0
    );

    ballMesh.position.copy(ballPos);
    ballMesh.rotation.y = t * 1.9;
    ballMesh.rotation.z = -t * 1.35 * (0.4 + tiltDeg / 45.0);
    jetGlow.position.set(ballPos.x - dirX * 0.6, ballPos.y - dirY * 0.6, 0.8);

    updateCoandaFlow(tiltRad, ballPos, t);

    // ---------------- 9:16 CINEMA CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_VERT) {
      const u = easeInOutCubic(t / T_VERT);
      camPos.set(-0.35 + u * 0.25, 1.35 - u * 0.15, 11.2 - u * 0.4);
      camLook.set(-0.25, 0.65, 0);
    } else if (t < T_TILT) {
      const u = easeInOutCubic((t - T_VERT) / (T_TILT - T_VERT));
      camPos.set(-0.10 + u * 0.35, 1.20 + u * 0.10, 10.8);
      camLook.set(-0.25 + u * 0.30, 0.65, 0);
    } else if (t < T_COANDA) {
      // Smoothly pan slightly right as the jet sweeps 0° -> 45° and ball moves toward +X!
      const u = easeInOutCubic((t - T_TILT) / (T_COANDA - T_TILT));
      camPos.set(0.25 + u * 0.20, 1.30 - u * 0.10, 10.8 + u * 0.4);
      camLook.set(0.05 + u * 0.20, 0.65 - u * 0.10, 0);
    } else {
      // Macro-accent subtle arc showing 45° locked sphere + downward-bent Coanda wake!
      const u = clamp((t - T_COANDA) / (TOTAL_DUR - T_COANDA), 0, 1);
      camPos.set(0.45 - Math.sin(u * Math.PI) * 1.1, 1.20 + Math.sin(u * Math.PI) * 0.35, 11.2 - u * 0.5);
      camLook.set(0.25, 0.55, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE BLOOM + MINIMALIST HUD ----------------
    stage.beginFrame(0.26);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '45° TILTED AIR JET',
      line2: 'WHY WON’T IT DROP?',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      const degInt = Math.round(tiltDeg);
      let title = 'NOZZLE TILT ANGLE';
      let val = `${degInt}° VERTICAL`;
      let col = '#38BDF8';
      if (degInt >= 43) {
        title = 'COANDA LIFT LOCK';
        val = '45° HOVERING!';
        col = '#F59E0B';
      } else if (degInt >= 5) {
        title = 'TILTING AIR JET';
        val = `${degInt}° SIDEWAYS`;
        col = '#F2D450';
      }
      V3Hud.drawCornerReadout(stage, 'tilt-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_TILT + 1.2 && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(ballPos.x + 0.35, ballPos.y - 0.15, 0), {
        id: 'pin-coanda',
        label: 'AIR BENDS DOWN -> LIFT UP',
        accent: '#38BDF8',
        ox: -10,
        oy: 155,
        minY: 340,
      });
    } else if (t >= T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(ballPos.x, ballPos.y + 0.42, 0), {
        id: 'pin-lock45',
        label: 'TRAPPED AT 45°!',
        accent: '#F59E0B',
        ox: 0,
        oy: -95,
        minY: 340,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
