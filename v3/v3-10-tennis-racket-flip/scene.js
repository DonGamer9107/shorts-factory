/* v3-10-tennis-racket-flip — Deep Space ISS Orbital Grid + Exact Euler RK4 Dzhanibekov Titanium T-Handle */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 26.63;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_AXES = B.spin_axes ? B.spin_axes.start : 6.6;
  const T_MID = B.middle_axis ? B.middle_axis.start : 11.7;
  const T_SNAP = B.snap_flip ? B.snap_flip.start : 17.25;
  const T_LOOP = B.loop ? B.loop.start : 22.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040812);
  scene.fog = new THREE.FogExp2(0x040812, 0.015);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 160);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.18,
    bloomRadius: 0.32,
    bloomThreshold: 0.92,
    envIntensity: 0.80,
    exposure: 1.00,
  });

  // ---------------- SPACE & ISS ORBITAL LIGHTING ----------------
  const sunKey = new THREE.DirectionalLight(0xfff4e0, 2.5);
  sunKey.position.set(7, 10, 8);
  scene.add(sunKey);

  const earthFill = new THREE.DirectionalLight(0x38bdf8, 1.55);
  earthFill.position.set(-5, -8, 4);
  scene.add(earthFill);

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.4);
  rimLight.position.set(-8, 5, -7);
  scene.add(rimLight);

  // ---------------- EARTH ATMOSPHERE ARC + STARFIELD + ISS ORBITAL GRID ----------------
  const starN = 900;
  const starPos = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const r2 = (Math.sin(i * 78.233) * 19341.13) % 1;
    const r3 = (Math.sin(i * 37.719) * 9134.2) % 1;
    starPos[i * 3 + 0] = (r1 - Math.floor(r1) - 0.5) * 56;
    starPos[i * 3 + 1] = (r2 - Math.floor(r2) - 0.45) * 42;
    starPos[i * 3 + 2] = -10 - Math.abs(r3 - Math.floor(r3)) * 36;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xcbeafe, size: 0.085, transparent: true, opacity: 0.72 })));

  // Curved Earth Horizon Glow far below orbital frame (GLSL without fwidth!)
  const earthMat = new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalView), V)), 5.0);
        vec3 deepSpace = vec3(0.015, 0.045, 0.11);
        vec3 limbGlow = vec3(0.14, 0.56, 0.92);
        vec3 col = mix(deepSpace, limbGlow, clamp(fresnel * 1.15, 0.0, 1.0));
        gl_FragColor = vec4(col, 0.95);
      }
    `,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(22, 48, 36), earthMat);
  earth.position.set(0, -25.8, -12);
  scene.add(earth);

  // ISS Orbital Reference Grid Plane (GLSL, no fwidth)
  const gridUniforms = { uTime: { value: 0 } };
  const gridMat = new THREE.ShaderMaterial({
    uniforms: gridUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vWorld = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec2 cell = abs(fract(vWorld.xz * 0.75 - 0.5) - 0.5);
        float gx = smoothstep(0.048, 0.0, cell.x);
        float gz = smoothstep(0.048, 0.0, cell.y);
        float line = max(gx, gz);
        float radial = length(vWorld.xz);
        float fade = smoothstep(14.0, 1.5, radial);
        float pulse = 0.85 + 0.15 * sin(uTime * 1.6 - radial * 0.5);
        gl_FragColor = vec4(vec3(0.22, 0.74, 0.98), line * fade * 0.52 * pulse);
      }
    `,
  });
  const orbitalGrid = new THREE.Mesh(new THREE.PlaneGeometry(30, 30, 24, 24), gridMat);
  orbitalGrid.rotation.x = -Math.PI / 2;
  orbitalGrid.position.set(0, -1.65, 0);
  scene.add(orbitalGrid);

  // ---------------- BRUSHED TITANIUM TEXTURE + T-HANDLE WRENCH ----------------
  function makeTitaniumTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#9aa6b8';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const lum = 135 + Math.round(Math.sin(y * 0.7) * 18 + (Math.sin(y * 19.3) * 10));
      g.fillStyle = `rgb(${lum}, ${lum + 6}, ${lum + 14})`;
      g.fillRect(0, y, 256, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  const matTitanium = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    map: makeTitaniumTex(),
    metalness: 0.92,
    roughness: 0.22,
  });
  const matDarkSteel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.88,
    roughness: 0.32,
  });
  const matOrangeBand = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xc2410c,
    emissiveIntensity: 0.16,
    metalness: 0.45,
    roughness: 0.34,
  });
  const matCyanBand = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0e7490,
    emissiveIntensity: 0.16,
    metalness: 0.45,
    roughness: 0.34,
  });
  const matTipBeacon = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.32,
    metalness: 0.4,
    roughness: 0.25,
  });

  // Build T-Handle centered at CoM (0, 0, 0):
  // Body X = stem axis (intermediate I2), Body Y = crossbar axis (smallest I1), Body Z = normal (largest I3)
  const tHandle = new THREE.Group();
  const CENTER_X = -0.22;

  // Crossbar along Y
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 1.48, 24), matTitanium);
  crossbar.position.set(CENTER_X, 0, 0);
  tHandle.add(crossbar);

  // Heavy machined caps + color bands on crossbar ends so flips read vividly
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.13, 0.20, 20), matOrangeBand);
  capTop.position.set(CENTER_X, 0.68, 0);
  const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.145, 0.20, 20), matCyanBand);
  capBot.position.set(CENTER_X, -0.68, 0);
  tHandle.add(capTop, capBot);

  // Hex hub collar at intersection
  const hexHub = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.26, 6), matDarkSteel);
  hexHub.rotation.z = Math.PI / 2;
  hexHub.position.set(CENTER_X, 0, 0);
  tHandle.add(hexHub);

  // Stem extending along +X
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.12, 24), matTitanium);
  stem.rotation.z = -Math.PI / 2;
  stem.position.set(CENTER_X + 0.56, 0, 0);
  tHandle.add(stem);

  // Machined thread rings along stem
  for (let k = 0; k < 7; k++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.04, 18), matDarkSteel);
    ring.rotation.z = -Math.PI / 2;
    ring.position.set(CENTER_X + 0.30 + k * 0.11, 0, 0);
    tHandle.add(ring);
  }

  // Glowing amber tip cap at +X end of stem
  const stemTip = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 18), matTipBeacon);
  stemTip.position.set(CENTER_X + 1.14, 0, 0);
  tHandle.add(stemTip);

  // Local body axis indicator shafts (toggled by act)
  function makeAxisRod(dirVec, colorHex, len) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 10), mat);
    const tipA = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.048, 0.12, 10), mat);
    tipA.position.y = len * 0.5 + 0.05;
    const tipB = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.048, 0.12, 10), mat);
    tipB.rotation.x = Math.PI;
    tipB.position.y = -len * 0.5 - 0.05;
    g.add(shaft, tipA, tipB);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec.clone().normalize());
    g.quaternion.copy(q);
    return g;
  }
  const axisShortRod = makeAxisRod(new THREE.Vector3(0, 1, 0), 0x10b981, 2.2);
  const axisLongRod = makeAxisRod(new THREE.Vector3(0, 0, 1), 0x38bdf8, 1.8);
  const axisMidRod = makeAxisRod(new THREE.Vector3(1, 0, 0), 0xf59e0b, 2.5);
  tHandle.add(axisShortRod, axisLongRod, axisMidRod);

  scene.add(tHandle);

  // ---------------- GLOWING CYAN ANGULAR MOMENTUM RING (INVARIANT IN SPACE) ----------------
  const momentumRingGroup = new THREE.Group();
  const lRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.26, 0.016, 12, 72),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
  );
  lRing.rotation.y = Math.PI / 2; // Ring plane is YZ, normal along +X!
  momentumRingGroup.add(lRing);

  const lRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(1.33, 0.008, 8, 72),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35 })
  );
  lRingOuter.rotation.y = Math.PI / 2;
  momentumRingGroup.add(lRingOuter);

  // Angular momentum vector L arrow pointing cleanly along +X
  const lVecShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.52, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  lVecShaft.rotation.z = -Math.PI / 2;
  lVecShaft.position.set(1.42, 0, 0);
  const lVecHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0, 0.055, 0.14, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  lVecHead.rotation.z = -Math.PI / 2;
  lVecHead.position.set(1.72, 0, 0);
  momentumRingGroup.add(lVecShaft, lVecHead);
  scene.add(momentumRingGroup);

  // ---------------- SLEEK TITANIUM SMARTPHONE FOR LOOP BEAT COMPARISON ----------------
  const phoneGroup = new THREE.Group();
  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.92, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.88, roughness: 0.25 })
  );
  const phoneScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.41, 0.86, 0.066),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.2 })
  );
  const phoneCam = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.14, 0.08),
    matDarkSteel
  );
  phoneCam.position.set(-0.11, 0.31, -0.01);
  phoneGroup.add(phoneBody, phoneScreen, phoneCam);
  phoneGroup.visible = false;
  scene.add(phoneGroup);

  // ---------------- EXACT EULER RK4 TRAJECTORY SOLVER (DETERMINISTIC) ----------------
  const Ix = 1.40; // intermediate (stem X)
  const Iy = 0.72; // smallest (crossbar Y)
  const Iz = 2.05; // largest (normal Z)

  function precomputeDzhanibekov(w0, duration, hz) {
    const dt = 1 / hz;
    const steps = Math.ceil(duration * hz) + 2;
    const quats = new Array(steps);
    const stemSigns = new Float32Array(steps);

    let wx = w0[0], wy = w0[1], wz = w0[2];
    // Align initial angular momentum L0_world strictly along +X!
    const L0 = new THREE.Vector3(Ix * wx, Iy * wy, Iz * wz).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(L0, new THREE.Vector3(1, 0, 0));

    function eulerDeriv(ax, ay, az) {
      return [
        ((Iy - Iz) / Ix) * ay * az,
        ((Iz - Ix) / Iy) * az * ax,
        ((Ix - Iy) / Iz) * ax * ay,
      ];
    }

    function stepQuat(qq, ax, ay, az) {
      return [
        0.5 * (qq.w * ax + qq.y * az - qq.z * ay),
        0.5 * (qq.w * ay + qq.z * ax - qq.x * az),
        0.5 * (qq.w * az + qq.x * ay - qq.y * ax),
        0.5 * (-qq.x * ax - qq.y * ay - qq.z * az),
      ];
    }

    const stemLocal = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < steps; i++) {
      quats[i] = q.clone();
      const sw = stemLocal.clone().applyQuaternion(q);
      stemSigns[i] = sw.x;

      // RK4 coupled (omega, q)
      const k1w = eulerDeriv(wx, wy, wz);
      const k1q = stepQuat(q, wx, wy, wz);

      const wx2 = wx + 0.5 * dt * k1w[0], wy2 = wy + 0.5 * dt * k1w[1], wz2 = wz + 0.5 * dt * k1w[2];
      const q2 = new THREE.Quaternion(q.x + 0.5 * dt * k1q[0], q.y + 0.5 * dt * k1q[1], q.z + 0.5 * dt * k1q[2], q.w + 0.5 * dt * k1q[3]).normalize();
      const k2w = eulerDeriv(wx2, wy2, wz2);
      const k2q = stepQuat(q2, wx2, wy2, wz2);

      const wx3 = wx + 0.5 * dt * k2w[0], wy3 = wy + 0.5 * dt * k2w[1], wz3 = wz + 0.5 * dt * k2w[2];
      const q3 = new THREE.Quaternion(q.x + 0.5 * dt * k2q[0], q.y + 0.5 * dt * k2q[1], q.z + 0.5 * dt * k2q[2], q.w + 0.5 * dt * k2q[3]).normalize();
      const k3w = eulerDeriv(wx3, wy3, wz3);
      const k3q = stepQuat(q3, wx3, wy3, wz3);

      const wx4 = wx + dt * k3w[0], wy4 = wy + dt * k3w[1], wz4 = wz + dt * k3w[2];
      const q4 = new THREE.Quaternion(q.x + dt * k3q[0], q.y + dt * k3q[1], q.z + dt * k3q[2], q.w + dt * k3q[3]).normalize();
      const k4w = eulerDeriv(wx4, wy4, wz4);
      const k4q = stepQuat(q4, wx4, wy4, wz4);

      wx += (dt / 6) * (k1w[0] + 2 * k2w[0] + 2 * k3w[0] + k4w[0]);
      wy += (dt / 6) * (k1w[1] + 2 * k2w[1] + 2 * k3w[1] + k4w[1]);
      wz += (dt / 6) * (k1w[2] + 2 * k2w[2] + 2 * k3w[2] + k4w[2]);

      q.x += (dt / 6) * (k1q[0] + 2 * k2q[0] + 2 * k3q[0] + k4q[0]);
      q.y += (dt / 6) * (k1q[1] + 2 * k2q[1] + 2 * k3q[1] + k4q[1]);
      q.z += (dt / 6) * (k1q[2] + 2 * k2q[2] + 2 * k3q[2] + k4q[2]);
      q.w += (dt / 6) * (k1q[3] + 2 * k2q[3] + 2 * k3q[3] + k4q[3]);
      q.normalize();
    }
    return { quats, stemSigns, hz };
  }

  // Trajectory A: fast crisp flips every ~1.55s (first flip right at t=0.69s!)
  const simFast = precomputeDzhanibekov([15.0, 0.14, 0.06], 30.0, 240);
  // Trajectory B: starts nearly pure on intermediate axis (w0=[14.0, 0.035, 0.015]), visibly builds wobble then flips!
  const simGrow = precomputeDzhanibekov([14.0, 0.035, 0.015], 18.0, 240);

  function sampleSim(sim, tSec) {
    const idxF = clamp(tSec * sim.hz, 0, sim.quats.length - 2);
    const i0 = Math.floor(idxF);
    const frac = idxF - i0;
    const qOut = sim.quats[i0].clone().slerp(sim.quats[i0 + 1], frac);
    const dir = sim.stemSigns[i0] * (1 - frac) + sim.stemSigns[i0 + 1] * frac;
    return { q: qOut, stemDir: dir };
  }

  // ---------------- GLOWING 3D TIP TRAIL RIBBON (INSTANCED DOTS ALONG PAST 1.4s) ----------------
  const TRAIL_N = 52;
  const trailMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.036, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.82 }),
    TRAIL_N
  );
  scene.add(trailMesh);
  const dummy = new THREE.Object3D();
  const tipLocal = new THREE.Vector3(CENTER_X + 1.14, 0, 0);

  function getTHandleState(t) {
    const T_SPLIT = T_AXES + (T_MID - T_AXES) * 0.50;
    if (t < T_AXES) {
      return { ...sampleSim(simFast, t), mode: 'flip_hook' };
    } else if (t < T_SPLIT) {
      // Stable short axis (I1, Y-axis) aligned along +X world momentum axis
      const qAlign = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2);
      const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (t - T_AXES) * 14.0);
      return { q: qAlign.multiply(qSpin), stemDir: 0, mode: 'short_axis' };
    } else if (t < T_MID) {
      // Stable long axis (I3, Z-axis) aligned along +X world momentum axis
      const qAlign = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
      const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (t - T_SPLIT) * 13.0);
      return { q: qAlign.multiply(qSpin), stemDir: 0, mode: 'long_axis' };
    } else if (t < T_SNAP) {
      return { ...sampleSim(simGrow, t - T_MID), mode: 'middle_grow' };
    } else {
      return { ...sampleSim(simFast, t - T_SNAP + 0.15), mode: 'flip_main' };
    }
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    gridUniforms.uTime.value = t;
    earth.rotation.y = t * 0.03;

    const st = getTHandleState(t);
    tHandle.quaternion.copy(st.q);

    // Axis highlight visibility
    axisShortRod.visible = st.mode === 'short_axis';
    axisLongRod.visible = st.mode === 'long_axis';
    axisMidRod.visible = st.mode === 'middle_grow' || st.mode === 'flip_main';

    // Loop beat smartphone side-by-side comparison
    const inLoop = t >= T_LOOP;
    const loopU = inLoop ? easeOutCubic((t - T_LOOP) / 0.85) : 0;
    const handleX = -0.78 * loopU;
    tHandle.position.set(handleX, 0.25, 0);
    momentumRingGroup.position.set(handleX, 0.25, 0);
    momentumRingGroup.scale.setScalar(1.0 - 0.18 * loopU);

    if (inLoop) {
      phoneGroup.visible = true;
      phoneGroup.position.set(0.95 * loopU + (1 - loopU) * 2.2, 0.25, 0);
      // Flat phone spinning stably around its screen normal (Z, largest I3)!
      const qBase = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.35);
      const qSpin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), t * 9.5);
      phoneGroup.quaternion.copy(qBase.multiply(qSpin));
      phoneGroup.scale.setScalar(loopU);
    } else {
      phoneGroup.visible = false;
    }

    // Update 3D stem tip trail (shows the signature 180-deg flip figure-eight arcs!)
    for (let i = 0; i < TRAIL_N; i++) {
      const age = (i / TRAIL_N) * 1.15;
      const tPast = t - age;
      if (tPast < 0 || (st.mode === 'short_axis' && tPast < T_AXES)) {
        dummy.scale.setScalar(0.0001);
      } else {
        const pastSt = getTHandleState(tPast);
        if (pastSt.mode !== st.mode && !(st.mode === 'flip_main' && pastSt.mode === 'flip_main')) {
          dummy.scale.setScalar(0.0001);
        } else {
          const wp = tipLocal.clone().applyQuaternion(pastSt.q);
          dummy.position.set(wp.x + handleX, wp.y + 0.25, wp.z);
          const fade = 1 - i / TRAIL_N;
          dummy.scale.setScalar(Math.max(0.01, fade * 1.15));
        }
      }
      dummy.updateMatrix();
      trailMesh.setMatrixAt(i, dummy.matrix);
    }
    trailMesh.instanceMatrix.needsUpdate = true;

    // Cinema Camera Choreography (9:16 safe!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 0.15, 0);

    if (t < T_AXES) {
      const u = easeInOutCubic(t / T_AXES);
      camPos.set(3.2 - u * 0.6, 2.25 - u * 0.3, 7.6 - u * 0.4);
      camLook.set(0, 0.20, 0);
    } else if (t < T_MID) {
      const u = easeInOutCubic((t - T_AXES) / (T_MID - T_AXES));
      camPos.set(2.6 + u * 0.8, 1.95 + u * 0.3, 7.2);
      camLook.set(0, 0.20, 0);
    } else if (t < T_SNAP) {
      const u = easeInOutCubic((t - T_MID) / (T_SNAP - T_MID));
      camPos.set(3.4 - u * 0.6, 2.25 - u * 0.2, 7.2 - u * 0.4);
      camLook.set(0, 0.20, 0);
    } else if (t < T_LOOP) {
      const u = clamp((t - T_SNAP) / (T_LOOP - T_SNAP), 0, 1);
      const orbit = 0.42 + u * 0.55;
      camPos.set(Math.sin(orbit) * 7.6, 2.0 + Math.cos(orbit) * 0.4, Math.cos(orbit) * 7.2);
      camLook.set(0, 0.20, 0);
    } else {
      const u = easeOutCubic((t - T_LOOP) / 1.4);
      camPos.set(2.4 * (1 - u) + 1.2 * u, 2.0 + 0.3 * u, 7.6 + 2.8 * u);
      camLook.set(0.05 * u, 0.20, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'ZERO-G 180° FLIP',
      line2: 'NO TORQUE APPLIED!',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let axisLabel = 'INTERMEDIATE AXIS (I2)';
      let stateVal = st.stemDir >= 0 ? '+180° LOCK (+X)' : '-180° FLIP (-X)';
      let accent = st.stemDir >= 0 ? '#38BDF8' : '#F59E0B';
      if (st.mode === 'short_axis') {
        axisLabel = 'SHORTEST AXIS (I1)';
        stateVal = 'STABLE SPIN';
        accent = '#10B981';
      } else if (st.mode === 'long_axis') {
        axisLabel = 'LARGEST AXIS (I3)';
        stateVal = 'STABLE SPIN';
        accent = '#38BDF8';
      } else if (inLoop) {
        axisLabel = 'PHONE SCREEN AXIS (I3)';
        stateVal = 'NEVER FLIPS';
        accent = '#38BDF8';
      }
      V3Hud.drawCornerReadout(stage, 'axis-hud', axisLabel, stateVal, accent, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_MID && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(handleX, 1.52, 0), {
        id: 'pin-momentum',
        label: 'CONSTANT L RING',
        accent: '#38BDF8',
        ox: 0,
        oy: -65,
        minY: 360,
      });
    } else if (inLoop) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0.95, 0.85, 0), {
        id: 'pin-phone',
        label: 'MAX INERTIA = STABLE',
        accent: '#38BDF8',
        ox: -10,
        oy: -80,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
