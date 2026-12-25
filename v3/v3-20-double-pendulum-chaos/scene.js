/* v3-20-double-pendulum-chaos — RK4 Lagrange Double Steel-Rod Pendulums (0.001 deg Apart) + Twin Chaos Ribbons */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 22.0;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SYNC = beatStart('sync_start', 6.64);
  const T_RELEASE = T_SYNC + 0.95;
  const T_DIV = beatStart('diverge', 11.78);
  const T_CHAOS = beatStart('chaos', 17.11);
  const T_LOOP = beatStart('loop', 22.85);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a13);
  scene.fog = new THREE.FogExp2(0x060a13, 0.018);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.28,
    bloomRadius: 0.38,
    bloomThreshold: 0.84,
    envIntensity: 0.76,
  });

  // ---------------- LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
  key.position.set(5, 11, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.85);
  cyanRim.position.set(-7, 6, -5);
  scene.add(cyanRim);

  const cyanLight = new THREE.PointLight(0x38bdf8, 6.0, 5.5, 1.6);
  const goldLight = new THREE.PointLight(0xfbbf24, 6.0, 5.5, 1.6);
  scene.add(cyanLight, goldLight);

  // Gridded Physics Lab Floor
  function makeGridTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0d1424';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(16, 16);
    return t;
  }
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({ color: 0x152033, map: makeGridTex(), roughness: 0.42, metalness: 0.48 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.55;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------- REAL 4TH-ORDER RUNGE-KUTTA LAGRANGE SOLVER ----------------
  const G_ACC = 24.0;
  const L1 = 0.92;
  const L2 = 0.84;
  const M1 = 1.0;
  const M2 = 1.0;
  const PIVOT_Y = 1.85;

  function lagrangeDeriv(s) {
    const t1 = s[0], w1 = s[1], t2 = s[2], w2 = s[3];
    const d = t1 - t2;
    const cd = Math.cos(d);
    const sd = Math.sin(d);
    const den = 2 * M1 + M2 - M2 * Math.cos(2 * d);
    const a1 = (-G_ACC * (2 * M1 + M2) * Math.sin(t1) - M2 * G_ACC * Math.sin(t1 - 2 * t2) - 2 * sd * M2 * (w2 * w2 * L2 + w1 * w1 * L1 * cd)) / (L1 * den);
    const a2 = (2 * sd * (w1 * w1 * L1 * (M1 + M2) + G_ACC * (M1 + M2) * Math.cos(t1) + w2 * w2 * L2 * M2 * cd)) / (L2 * den);
    return [w1, a1, w2, a2];
  }

  function rk4Step(s, dt) {
    const k1 = lagrangeDeriv(s);
    const s2 = [s[0] + 0.5 * dt * k1[0], s[1] + 0.5 * dt * k1[1], s[2] + 0.5 * dt * k1[2], s[3] + 0.5 * dt * k1[3]];
    const k2 = lagrangeDeriv(s2);
    const s3 = [s[0] + 0.5 * dt * k2[0], s[1] + 0.5 * dt * k2[1], s[2] + 0.5 * dt * k2[2], s[3] + 0.5 * dt * k2[3]];
    const k3 = lagrangeDeriv(s3);
    const s4 = [s[0] + dt * k3[0], s[1] + dt * k3[1], s[2] + dt * k3[2], s[3] + dt * k3[3]];
    const k4 = lagrangeDeriv(s4);
    return [
      s[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      s[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      s[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
      s[3] + (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
    ];
  }

  // Exact 0.001 deg initial offset between Cyan and Gold!
  const EPS = (0.001 * Math.PI) / 180;
  const REC_HZ = 120;
  const SUB_STEPS = 3; // 360 Hz physics integration
  const DT_PHYS = 1 / (REC_HZ * SUB_STEPS);
  const MAX_SIM_S = 24.0;
  const REC_COUNT = Math.ceil(MAX_SIM_S * REC_HZ) + 2;

  const statesA = new Array(REC_COUNT); // Cyan
  const statesB = new Array(REC_COUNT); // Gold

  let curA = [2.65, 0.0, 2.95, 0.0];
  let curB = [2.65 + EPS, 0.0, 2.95 - EPS, 0.0];

  function toCartesian(s) {
    const x1 = L1 * Math.sin(s[0]);
    const y1 = PIVOT_Y - L1 * Math.cos(s[0]);
    const x2 = x1 + L2 * Math.sin(s[2]);
    const y2 = y1 - L2 * Math.cos(s[2]);
    return { t1: s[0], t2: s[2], x1, y1, x2, y2 };
  }

  statesA[0] = toCartesian(curA);
  statesB[0] = toCartesian(curB);
  for (let i = 1; i < REC_COUNT; i++) {
    for (let k = 0; k < SUB_STEPS; k++) {
      curA = rk4Step(curA, DT_PHYS);
      curB = rk4Step(curB, DT_PHYS);
    }
    statesA[i] = toCartesian(curA);
    statesB[i] = toCartesian(curB);
  }

  function sampleRec(arr, simT) {
    const f = clamp(simT, 0, MAX_SIM_S) * REC_HZ;
    const i0 = Math.min(REC_COUNT - 2, Math.floor(f));
    const u = f - i0;
    const p = arr[i0], q = arr[i0 + 1];
    return {
      t1: p.t1 + (q.t1 - p.t1) * u,
      t2: p.t2 + (q.t2 - p.t2) * u,
      x1: p.x1 + (q.x1 - p.x1) * u,
      y1: p.y1 + (q.y1 - p.y1) * u,
      x2: p.x2 + (q.x2 - p.x2) * u,
      y2: p.y2 + (q.y2 - p.y2) * u,
    };
  }

  // ---------------- PRECISION STEEL GANTRY MOUNT ----------------
  const steelDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.34, metalness: 0.84 });
  const steelBrightMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.24, metalness: 0.88 });

  const gantry = new THREE.Group();
  scene.add(gantry);

  // Twin swept rear A-frame legs behind swing plane (z = -0.25 .. -0.75)
  const legGeo = new THREE.CylinderGeometry(0.055, 0.085, 2.55, 14);
  const legL = new THREE.Mesh(legGeo, steelDarkMat);
  legL.position.set(-0.78, 0.65, -0.48);
  legL.rotation.z = -0.32;
  legL.rotation.x = 0.14;
  legL.castShadow = true;

  const legR = new THREE.Mesh(legGeo, steelDarkMat);
  legR.position.set(0.78, 0.65, -0.48);
  legR.rotation.z = 0.32;
  legR.rotation.x = 0.14;
  legR.castShadow = true;

  const baseBar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 0.62), steelDarkMat);
  baseBar.position.set(0, -0.48, -0.62);
  baseBar.receiveShadow = true;
  baseBar.castShadow = true;

  // Bearing hub protruding forward cleanly to z=0
  const bearingSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.56, 20), steelBrightMat);
  bearingSleeve.rotation.x = Math.PI / 2;
  bearingSleeve.position.set(0, PIVOT_Y, -0.18);
  bearingSleeve.castShadow = true;

  const bearingCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 18), brassMat);
  bearingCap.rotation.x = Math.PI / 2;
  bearingCap.position.set(0, PIVOT_Y, 0.02);

  // Subtle translucent calibrated protractor ring around pivot
  const dialRing = new THREE.Mesh(
    new THREE.RingGeometry(0.54, 0.565, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  dialRing.position.set(0, PIVOT_Y, -0.12);

  gantry.add(legL, legR, baseBar, bearingSleeve, bearingCap, dialRing);

  // ---------------- DOUBLE STEEL-ROD PENDULUM BUILDER ----------------
  function buildPendulumRig(accentHex, zOffset) {
    const group = new THREE.Group();
    group.position.z = zOffset;
    scene.add(group);

    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.72,
      roughness: 0.20,
      metalness: 0.78,
    });

    // Rod 1 (pivot -> elbow)
    const rod1Geo = new THREE.CylinderGeometry(0.028, 0.028, L1, 14);
    rod1Geo.translate(0, -L1 * 0.5, 0);
    const rod1 = new THREE.Mesh(rod1Geo, steelBrightMat);
    rod1.castShadow = true;

    // Elbow clevis joint
    const elbowGroup = new THREE.Group();
    const elbowPin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.08, 18), brassMat);
    elbowPin.rotation.x = Math.PI / 2;
    const elbowRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 10, 22), accentMat);
    elbowGroup.add(elbowPin, elbowRing);

    // Rod 2 (elbow -> bob)
    const rod2Geo = new THREE.CylinderGeometry(0.024, 0.024, L2, 14);
    rod2Geo.translate(0, -L2 * 0.5, 0);
    const rod2 = new THREE.Mesh(rod2Geo, steelBrightMat);
    rod2.castShadow = true;

    // Bob 2 (heavy glowing tungsten sphere + halo collar)
    const bobGroup = new THREE.Group();
    const bobCore = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 18), accentMat);
    bobCore.castShadow = true;
    const bobCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 10, 24), steelBrightMat);
    bobGroup.add(bobCore, bobCollar);

    group.add(rod1, elbowGroup, rod2, bobGroup);
    return { group, rod1, elbowGroup, rod2, bobGroup };
  }

  const rigCyan = buildPendulumRig(0x38bdf8, 0.036);
  const rigGold = buildPendulumRig(0xfbbf24, -0.036);

  function poseRig(rig, st) {
    rig.rod1.position.set(0, PIVOT_Y, 0);
    rig.rod1.rotation.z = st.t1;
    rig.elbowGroup.position.set(st.x1, st.y1, 0);
    rig.rod2.position.set(st.x1, st.y1, 0);
    rig.rod2.rotation.z = st.t2;
    rig.bobGroup.position.set(st.x2, st.y2, 0);
  }

  // ---------------- GLOWING CHAOTIC RIBBON TRAILS (NO FWIDTH) ----------------
  const TRAIL_SAMPLES = 280; // ~2.33 seconds of 120Hz smooth ribbon history
  function createRibbon(colorVec, zPlane) {
    const vertCount = TRAIL_SAMPLES * 2;
    const positions = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = [];

    for (let i = 0; i < TRAIL_SAMPLES; i++) {
      const u = i / (TRAIL_SAMPLES - 1);
      uvs[i * 4 + 0] = u;
      uvs[i * 4 + 1] = 0;
      uvs[i * 4 + 2] = u;
      uvs[i * 4 + 3] = 1;
      if (i < TRAIL_SAMPLES - 1) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    const uniforms = {
      uColor: { value: colorVec },
      uOpacity: { value: 1.0 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float crossDist = abs(vUv.y - 0.5) * 2.0;
          float core = exp(-crossDist * crossDist * 3.8);
          float tail = pow(clamp(vUv.x, 0.0, 1.0), 1.35);
          float alpha = core * tail * uOpacity;
          vec3 col = mix(uColor, vec3(1.0), core * 0.45) * (1.25 + 0.55 * tail);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = zPlane;
    scene.add(mesh);
    return { mesh, geo, positions, uniforms };
  }

  const ribbonCyan = createRibbon(new THREE.Color(0x38bdf8), 0.042);
  const ribbonGold = createRibbon(new THREE.Color(0xfbbf24), -0.042);

  function updateRibbon(rib, recArr, simT, minSimT, opacity) {
    rib.uniforms.uOpacity.value = opacity;
    const pos = rib.positions;
    const dtStep = 1 / REC_HZ;
    const span = Math.max(0.01, simT - minSimT);
    const maxHist = Math.min(span, (TRAIL_SAMPLES - 1) * dtStep);

    for (let i = 0; i < TRAIL_SAMPLES; i++) {
      const u = i / (TRAIL_SAMPLES - 1);
      const tSample = simT - (1 - u) * maxHist;
      const tNext = Math.min(simT, tSample + dtStep * 0.6);
      const p0 = sampleRec(recArr, tSample);
      const p1 = sampleRec(recArr, tNext);
      let dx = p1.x2 - p0.x2;
      let dy = p1.y2 - p0.y2;
      const len = Math.hypot(dx, dy);
      if (len > 1e-5) {
        dx /= len;
        dy /= len;
      } else {
        dx = 1;
        dy = 0;
      }
      const nx = -dy;
      const ny = dx;
      const hw = (0.012 + 0.082 * Math.pow(u, 0.7)) * (opacity > 0.01 ? 1 : 0);
      const idx = i * 6;
      pos[idx + 0] = p0.x2 + nx * hw;
      pos[idx + 1] = p0.y2 + ny * hw;
      pos[idx + 2] = 0;
      pos[idx + 3] = p0.x2 - nx * hw;
      pos[idx + 4] = p0.y2 - ny * hw;
      pos[idx + 5] = 0;
    }
    rib.geo.attributes.position.needsUpdate = true;
    rib.geo.computeBoundingSphere();
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // Two-phase timeline:
    // 0 .. 2.85s: Hook Chaos Preview (starts right near t_sim=3.1s so Frame 0 already shows active chaotic split!)
    // 2.85 .. T_SYNC: Smoothly winds back to crisp 0.001 deg starting posture
    // >= T_SYNC: Real-time 0.001 deg synchronized release -> 3.5s overlap -> violent divergence -> opposite chaos!
    let stA, stB;
    let trailMin = 0, trailCur = 0, trailOp = 1.0;

    if (t < 2.85) {
      const simT = 3.12 + t * 1.15;
      stA = sampleRec(statesA, simT);
      stB = sampleRec(statesB, simT);
      trailCur = simT;
      trailMin = 1.2;
      trailOp = t < 2.45 ? 0.95 : 0.95 * (1 - (t - 2.45) / 0.40);
    } else if (t < T_RELEASE) {
      const u = easeInOutCubic(clamp((t - 2.85) / Math.max(0.4, T_SYNC - 2.85), 0, 1));
      const fromA = sampleRec(statesA, 3.12 + 2.85 * 1.15);
      const fromB = sampleRec(statesB, 3.12 + 2.85 * 1.15);
      const rest = statesA[0];
      const interp = (p, q) => {
        const t1 = p.t1 + (q.t1 - p.t1) * u;
        const t2 = p.t2 + (q.t2 - p.t2) * u;
        const x1 = L1 * Math.sin(t1), y1 = PIVOT_Y - L1 * Math.cos(t1);
        const x2 = x1 + L2 * Math.sin(t2), y2 = y1 - L2 * Math.cos(t2);
        return { t1, t2, x1, y1, x2, y2 };
      };
      stA = interp(fromA, rest);
      stB = interp(fromB, statesB[0]);
      trailCur = 0;
      trailMin = 0;
      trailOp = 0.0;
    } else {
      const simT = t - T_RELEASE;
      stA = sampleRec(statesA, simT);
      stB = sampleRec(statesB, simT);
      trailCur = simT;
      trailMin = 0.0;
      trailOp = clamp(simT / 0.25, 0, 0.96);
    }

    poseRig(rigCyan, stA);
    poseRig(rigGold, stB);
    ribbonCyan.mesh.visible = trailOp > 0.02;
    ribbonGold.mesh.visible = trailOp > 0.02;
    updateRibbon(ribbonCyan, statesA, trailCur, trailMin, trailOp);
    updateRibbon(ribbonGold, statesB, trailCur, trailMin, trailOp);

    cyanLight.position.set(stA.x2, stA.y2, 0.5);
    goldLight.position.set(stB.x2, stB.y2, -0.5);

    const bobDist = Math.hypot(stA.x2 - stB.x2, stA.y2 - stB.y2);

    // ---------------- 9:16 CINEMA CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < 2.85) {
      const u = easeInOutCubic(t / 2.85);
      camPos.set(-0.3 + u * 0.6, 2.05 - u * 0.15, 10.6 - u * 0.4);
      camLook.set(0, 1.55, 0);
    } else if (t < T_RELEASE) {
      // Push up slightly toward the twin top release posture (0.001 deg offset)
      const u = easeInOutCubic(clamp((t - 2.85) / Math.max(0.4, T_SYNC - 2.85), 0, 1));
      camPos.set(0.3 - u * 0.3, 1.9 + u * 1.15, 10.2 - u * 3.0);
      camLook.set(0, 1.55 + u * 1.25, 0);
    } else if (t < T_DIV) {
      // Pull back smoothly as both overlapping arms whip through first 3 synchronized loops
      const u = easeOutCubic((t - T_RELEASE) / 1.4);
      camPos.set(0.0, 3.05 - u * 1.15, 7.2 + u * 3.4);
      camLook.set(0, 2.80 - u * 1.25, 0);
    } else if (t < T_LOOP) {
      // Full chaotic arena framing both opposite glowing ribbon trails cleanly
      const u = easeInOutCubic((t - T_DIV) / (T_LOOP - T_DIV));
      camPos.set(-0.45 + Math.sin(u * Math.PI) * 0.9, 1.90 + u * 0.25, 10.6 + u * 0.4);
      camLook.set(0, 1.55, 0);
    } else {
      const u = easeOutCubic((t - T_LOOP) / Math.max(1.0, TOTAL_DUR - T_LOOP));
      camPos.set(-0.45 + u * 0.45, 2.15 - u * 0.25, 11.0 - u * 0.4);
      camLook.set(0, 1.55, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '0.001° APART',
      line2: 'TOTAL CHAOS IN 3.5s',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.85) {
      const a = clamp((t - 2.85) / 0.35, 0, 1);
      const isSync = t >= T_RELEASE && bobDist < 0.22;
      const valText = t < T_RELEASE
        ? '0.001° OFFSET'
        : isSync
        ? 'OVERLAP (0.001°)'
        : `${bobDist.toFixed(2)}m DIVERGED`;
      const hudCol = isSync || t < T_RELEASE ? '#38BDF8' : '#FBBF24';
      V3Hud.drawCornerReadout(stage, 'chaos-hud', 'CYAN vs GOLD', valText, hudCol, 72, 205, a);
    }

    // Minimalist focal callout pins (guaranteed non-overlapping!)
    if (t >= T_RELEASE && t < T_RELEASE + 3.1) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(stA.x2, stA.y2, 0), {
        id: 'pin-sync',
        label: 'SYNC PATH (0.001°)',
        accent: '#38BDF8',
        ox: 0,
        oy: -85,
        minY: 360,
      });
    } else if (t >= T_DIV && bobDist >= 0.45) {
      const ptA = V3Hud.projectToScreen(new THREE.Vector3(stA.x2, stA.y2, 0), camera);
      const ptB = V3Hud.projectToScreen(new THREE.Vector3(stB.x2, stB.y2, 0), camera);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(stA.x2, stA.y2, 0), {
        id: 'pin-cyan',
        label: 'CYAN',
        accent: '#38BDF8',
        ox: stA.x2 < 0 ? -45 : 45,
        oy: -75,
        minY: 360,
      });
      if (ptA && ptB && (Math.abs(ptA.x - ptB.x) > 210 || Math.abs(ptA.y - ptB.y) > 105)) {
        V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(stB.x2, stB.y2, 0), {
          id: 'pin-gold',
          label: 'GOLD',
          accent: '#FBBF24',
          ox: stB.x2 < 0 ? -45 : 45,
          oy: 75,
          minY: 360,
        });
      }
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
