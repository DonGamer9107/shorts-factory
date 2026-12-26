/* v3-26-bicycle-countersteer-left-turn-right — Daylight Proving Ground + Brushed Alloy Bike + Tire Contact Forces */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 27.44;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_CUT_SETUP = 3.85;
  const T_TWIST = B.twist ? B.twist.start : 11.456;
  const T_PAYOFF = B.payoff ? B.payoff.start : 16.181;
  const T_LOOP = B.loop ? B.loop.start : 21.788;

  const T_CRASH_HIT = 15.35;
  const T_COUNTER_FLICK = T_PAYOFF + 1.10; // ~17.28s
  const T_CLEAN_PASS = 19.85;              // clears brick wall cleanly into right lane!

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x9bc9ed, 0.0055);

  const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 240);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false,
    envIntensity: 0.85,
    exposure: 0.94,
  });

  // ---------------- GLSL DAYLIGHT SKY DOME (tracks camera.position, fog:false, NO fwidth) ----------------
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        void main() {
          vec3 dir = normalize(vPos);
          float h = clamp(dir.y, -0.2, 1.0);
          vec3 zenith = vec3(0.12, 0.36, 0.72);
          vec3 horizon = vec3(0.68, 0.84, 0.96);
          vec3 ground = vec3(0.45, 0.54, 0.62);
          vec3 col = h >= 0.0 ? mix(horizon, zenith, pow(h, 0.52)) : mix(horizon, ground, clamp(-h * 4.0, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  scene.add(skyDome);

  // ---------------- DAYLIGHT LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x475569, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5e4, 2.05);
  sun.position.set(10, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  scene.add(sun);

  // ---------------- PROVING GROUND ASPHALT TRACK & TEXTURES ----------------
  function makeAsphaltTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#262b33';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4200; i++) {
      const x = (i * 197) % 512;
      const y = (i * 313) % 512;
      const v = 30 + (i % 24);
      g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      g.fillRect(x, y, 2, 2);
    }
    g.fillStyle = '#eab308';
    g.fillRect(24, 0, 10, 512);
    g.fillStyle = '#e2e8f0';
    g.fillRect(478, 0, 10, 512);
    g.fillStyle = '#f8fafc';
    for (let y = 16; y < 512; y += 96) {
      g.fillRect(250, y, 12, 52);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 34);
    return t;
  }

  function makeBrickTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#cbd5e1';
    g.fillRect(0, 0, 512, 256);
    const rows = 8;
    const cols = 8;
    const rh = 256 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const shade = ((r * 7 + col * 13) % 3);
        g.fillStyle = shade === 0 ? '#991b1b' : shade === 1 ? '#b91c1c' : '#7f1d1d';
        g.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const ROAD_W = 8.4;
  const ROAD_LEN = 260;
  const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(ROAD_W, ROAD_LEN),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: makeAsphaltTex(), roughness: 0.78, metalness: 0.06 })
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0.6, 0, -100);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  const grassMat = new THREE.MeshStandardMaterial({ color: 0x3b6345, roughness: 0.92, metalness: 0.02 });
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(260, 320), grassMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.04, -100);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  const matPost = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.25 });
  const matPostTip = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });
  for (let z = 5; z >= -210; z -= 8) {
    for (const px of [-3.9, 5.1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 10), matPost);
      post.position.set(px, 0.42, z);
      post.castShadow = true;
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.16, 10), matPostTip);
      tip.position.set(px, 0.78, z);
      scene.add(post, tip);
    }
  }

  const matEscapeChevron = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.75 });
  for (let z = -8; z >= -180; z -= 6) {
    const chL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.85), matEscapeChevron);
    chL.position.set(2.25, 0.012, z);
    chL.rotation.y = 0.55;
    const chR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.85), matEscapeChevron);
    chR.position.set(2.75, 0.012, z);
    chR.rotation.y = -0.55;
    scene.add(chL, chR);
  }

  function createBrickBarrier(zPos) {
    const grp = new THREE.Group();
    grp.position.set(-1.35, 0, zPos);
    const brickWall = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.55, 0.65),
      new THREE.MeshStandardMaterial({ map: makeBrickTex(), roughness: 0.72, metalness: 0.05 })
    );
    brickWall.position.y = 0.775;
    brickWall.castShadow = true;
    brickWall.receiveShadow = true;
    grp.add(brickWall);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 0.18, 0.72),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
    );
    cap.position.y = 1.62;
    grp.add(cap);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(3.95, 0.16, 0.82),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 })
    );
    base.position.y = 0.08;
    grp.add(base);

    scene.add(grp);
    return grp;
  }

  const barrierHook = createBrickBarrier(-24.0);
  const barrierRun1 = createBrickBarrier(-52.0);
  const barrierRun2 = createBrickBarrier(-102.0);

  // ---------------- BRUSHED ALLOY 3D ROAD BICYCLE + CYCLIST RIG ----------------
  const bikeRoot = new THREE.Group();
  scene.add(bikeRoot);

  const bikeLean = new THREE.Group();
  bikeRoot.add(bikeLean);

  const matAlloy = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.90, roughness: 0.18 });
  const matCarbon = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.42 });
  const matTire = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.82, metalness: 0.06 });
  const matRider = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.25 });
  const matHelmet = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.22, metalness: 0.55 });
  const matAccentCyan = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.25 });

  function addFrameTube(parent, p1, p2, radius, mat) {
    const dir = p2.clone().sub(p1);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 12), mat);
    m.position.copy(p1).add(p2).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    m.castShadow = true;
    parent.add(m);
    return m;
  }

  function createSpokedWheel(radius) {
    const wGrp = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.036, 12, 36), matTire);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.03, 0.018, 8, 36), matAlloy);
    rim.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.09, 12), matCarbon);
    hub.rotation.z = Math.PI / 2;
    wGrp.add(tire, rim, hub);
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, (radius - 0.04) * 2, 6), matAlloy);
      sp.rotation.x = (i * Math.PI) / 10;
      wGrp.add(sp);
    }
    return wGrp;
  }

  const WHEEL_R = 0.35;
  const REAR_Z = 0.56;
  const FRONT_Z = -0.56;

  const rearWheel = createSpokedWheel(WHEEL_R);
  rearWheel.position.set(0, WHEEL_R, REAR_Z);
  bikeLean.add(rearWheel);

  const ptRearHub = new THREE.Vector3(0, WHEEL_R, REAR_Z);
  const ptBB = new THREE.Vector3(0, 0.32, 0.08);
  const ptSeatTop = new THREE.Vector3(0, 0.86, 0.22);
  const ptHeadTop = new THREE.Vector3(0, 0.90, -0.36);
  const ptHeadBot = new THREE.Vector3(0, 0.72, -0.41);

  addFrameTube(bikeLean, ptBB, ptSeatTop, 0.025, matAlloy);
  addFrameTube(bikeLean, ptBB, ptHeadBot, 0.030, matAlloy);
  addFrameTube(bikeLean, ptSeatTop, ptHeadTop, 0.024, matAlloy);
  addFrameTube(bikeLean, ptHeadTop, ptHeadBot, 0.028, matAlloy);
  for (const sx of [-0.042, 0.042]) {
    addFrameTube(bikeLean, ptBB.clone().add(new THREE.Vector3(sx * 0.4, 0, 0)), ptRearHub.clone().add(new THREE.Vector3(sx, 0, 0)), 0.014, matAlloy);
    addFrameTube(bikeLean, ptSeatTop.clone().add(new THREE.Vector3(sx * 0.4, -0.05, 0)), ptRearHub.clone().add(new THREE.Vector3(sx, 0, 0)), 0.012, matAlloy);
  }

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.26), matCarbon);
  saddle.position.set(0, 0.95, 0.25);
  bikeLean.add(saddle);

  const steerPivot = new THREE.Group();
  steerPivot.position.set(0, 0.80, -0.385);
  bikeLean.add(steerPivot);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.22, 10), matCarbon);
  stem.position.set(0, 0.14, 0.01);
  steerPivot.add(stem);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 12), matCarbon);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.23, -0.04);
  steerPivot.add(handlebar);
  for (const sx of [-0.27, 0.27]) {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.15), matAccentCyan);
    grip.position.set(sx, 0.22, -0.09);
    steerPivot.add(grip);
  }

  const ptFrontHubLocal = new THREE.Vector3(0, WHEEL_R - 0.80, FRONT_Z - (-0.385));
  for (const sx of [-0.045, 0.045]) {
    addFrameTube(steerPivot, new THREE.Vector3(sx * 0.5, -0.04, -0.01), ptFrontHubLocal.clone().add(new THREE.Vector3(sx, 0, 0)), 0.015, matAlloy);
  }
  const frontWheel = createSpokedWheel(WHEEL_R);
  frontWheel.position.copy(ptFrontHubLocal);
  steerPivot.add(frontWheel);

  // Cyclist with smooth shoulder & neck spheres
  const riderPelvis = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), matRider);
  riderPelvis.position.set(0, 1.03, 0.26);
  bikeLean.add(riderPelvis);

  addFrameTube(bikeLean, new THREE.Vector3(0, 1.06, 0.24), new THREE.Vector3(0, 1.38, -0.08), 0.135, matRider);
  const chestTopSphere = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), matRider);
  chestTopSphere.position.set(0, 1.38, -0.08);
  bikeLean.add(chestTopSphere);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), matHelmet);
  helmet.scale.set(0.92, 0.95, 1.32);
  helmet.position.set(0, 1.54, -0.18);
  helmet.castShadow = true;
  bikeLean.add(helmet);

  for (const sx of [-0.15, 0.15]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), matRider);
    sh.position.set(sx, 1.34, -0.06);
    bikeLean.add(sh);
    addFrameTube(bikeLean, new THREE.Vector3(sx, 1.34, -0.06), new THREE.Vector3(sx * 1.45, 1.03, -0.44), 0.042, matRider);
    addFrameTube(bikeLean, new THREE.Vector3(sx * 0.65, 1.00, 0.25), new THREE.Vector3(sx * 0.75, 0.65, 0.10), 0.055, matRider);
    addFrameTube(bikeLean, new THREE.Vector3(sx * 0.75, 0.65, 0.10), new THREE.Vector3(sx * 0.72, 0.32, 0.08), 0.042, matRider);
  }

  // ---------------- GLOWING 3D FORCE VECTORS (NO ConeGeometry -> CylinderGeometry tip!) ----------------
  function createArrow3D(colorHex) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.65, 12), mat);
    shaft.rotation.z = -Math.PI / 2;
    shaft.position.x = 0.325;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.095, 0.26, 14), mat);
    head.rotation.z = -Math.PI / 2;
    head.position.x = 0.76;
    grp.add(shaft, head);
    scene.add(grp);
    return grp;
  }

  const arrowTireContact = createArrow3D(0xf43f5e);
  const arrowBodyLean = createArrow3D(0x06b6d4);

  const TRACK_PTS = 48;
  const trackGeo = new THREE.BufferGeometry();
  const trackPos = new Float32Array(TRACK_PTS * 3);
  trackGeo.setAttribute('position', new THREE.BufferAttribute(trackPos, 3));
  const trackMat = new THREE.LineBasicMaterial({ color: 0xfacc15 });
  const trackLine = new THREE.Line(trackGeo, trackMat);
  scene.add(trackLine);

  function evalBikeState(t) {
    if (t < T_CUT_SETUP) {
      const z = -10.0 - (t / T_CUT_SETUP) * 10.5;
      const uFlick = clamp((t - 1.2) / 0.5, 0, 1);
      const steer = t < 1.8 ? 0.36 * Math.sin(uFlick * Math.PI) : -0.22;
      const lean = t < 1.6 ? 0.05 : -0.38 * easeOutCubic((t - 1.6) / 1.2);
      const x = lean < 0 ? Math.pow(Math.max(0, t - 1.6), 1.6) * 0.65 : 0;
      return { x, z, heading: -x * 0.09, steer, lean, tireDir: -1, leanDir: 1, showArrows: t >= 1.1 };
    }
    if (t < T_PAYOFF) {
      const uRun = clamp((t - T_CUT_SETUP) / (T_CRASH_HIT - T_CUT_SETUP), 0, 1);
      const z = -28.0 - uRun * 23.2;
      let steer = 0;
      let lean = 0;
      let x = 0.0;
      if (t >= 9.0) {
        steer = -0.34 * easeOutCubic((t - 9.0) / 0.65);
      }
      if (t >= T_TWIST) {
        const uTip = clamp((t - T_TWIST) / (T_CRASH_HIT - T_TWIST), 0, 1);
        lean = 0.58 * easeOutCubic(uTip);
        x = -1.65 * Math.pow(uTip, 1.5);
      }
      const crashShake = t >= T_CRASH_HIT ? Math.sin((t - T_CRASH_HIT) * 45) * 0.04 * Math.exp(-(t - T_CRASH_HIT) * 5) : 0;
      return {
        x: x + crashShake,
        z,
        heading: -x * 0.14,
        steer,
        lean,
        tireDir: t >= 9.2 ? 1 : 0,
        leanDir: t >= T_TWIST ? -1 : 0,
        showArrows: t >= 9.2,
      };
    }
    const dt2 = t - T_PAYOFF;
    const z2 = -76.0 - dt2 * 7.10;
    let steer = 0;
    let lean = 0;
    let x = 0.0;
    if (dt2 >= 1.1 && dt2 < 1.55) {
      steer = 0.42 * Math.sin(clamp((dt2 - 1.1) / 0.45, 0, 1) * Math.PI);
    } else if (dt2 >= 1.55) {
      steer = -0.22 * clamp((dt2 - 1.55) / 0.8, 0, 1);
    }
    if (dt2 >= 1.25) {
      const uBank = clamp((dt2 - 1.25) / 1.4, 0, 1);
      lean = -0.45 * easeOutCubic(uBank) * (dt2 > 6.5 ? 1 - 0.55 * clamp((dt2 - 6.5) / 2.0, 0, 1) : 1);
      const uArc = Math.max(0, dt2 - 1.35);
      x = Math.min(2.85, 0.42 * Math.pow(uArc, 1.55));
    }
    return {
      x,
      z: z2,
      heading: x > 0.05 && dt2 < 7.0 ? -0.18 * Math.sin(clamp(x / 2.85, 0, 1) * Math.PI * 0.85) : 0,
      steer,
      lean,
      tireDir: (dt2 >= 1.0 && dt2 < 2.3) ? -1 : 0,
      leanDir: (dt2 >= 1.25 && dt2 < 5.5) ? 1 : 0,
      showArrows: dt2 >= 1.0 && dt2 < 5.5,
    };
  }

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const st = evalBikeState(t);

    // Show ONLY the active barrier for the current run!
    barrierHook.visible = t < T_CUT_SETUP;
    barrierRun1.visible = t >= T_CUT_SETUP && t < T_PAYOFF;
    barrierRun2.visible = t >= T_PAYOFF;

    bikeRoot.position.set(st.x, 0, st.z);
    bikeRoot.rotation.y = st.heading;
    bikeLean.rotation.z = st.lean;
    steerPivot.rotation.y = st.steer;

    const wheelSpin = t * 18.0;
    rearWheel.rotation.x = -wheelSpin;
    frontWheel.rotation.x = -wheelSpin;

    if (st.showArrows && st.tireDir !== 0) {
      arrowTireContact.visible = true;
      arrowTireContact.position.set(st.x, 0.14, st.z - 0.58);
      arrowTireContact.rotation.y = st.tireDir > 0 ? 0 : Math.PI;
    } else {
      arrowTireContact.visible = false;
    }

    if (st.showArrows && st.leanDir !== 0) {
      arrowBodyLean.visible = true;
      arrowBodyLean.position.set(st.x - Math.sin(st.lean) * 1.15, 1.52, st.z);
      arrowBodyLean.rotation.y = st.leanDir > 0 ? 0 : Math.PI;
    } else {
      arrowBodyLean.visible = false;
    }

    for (let i = 0; i < TRACK_PTS; i++) {
      const tb = Math.max(0, t - i * 0.045);
      const sb = evalBikeState(tb);
      trackPos[i * 3] = sb.x;
      trackPos[i * 3 + 1] = 0.03;
      trackPos[i * 3 + 2] = sb.z + 0.5;
    }
    trackGeo.attributes.position.needsUpdate = true;

    // ---------------- 5-SHOT MULTI-CUT CHOREOGRAPHY (CONSISTENT LEFT/RIGHT!) ----------------
    // Always view from overhead or behind (-Z forward = UP/INWARD, -X = LEFT, +X = RIGHT!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT_SETUP) {
      // Shot 1: Hook Mid-Climax — centered rear-3/4 chase framing FULL bike + brick wall ahead!
      camera.up.set(0, 1, 0);
      camPos.set(st.x + 0.85, 1.65, st.z + 4.45);
      camLook.set(st.x + 0.10, 0.80, st.z - 4.8);
    } else if (t < T_TWIST) {
      // Shot 2: CLOSE DIRECTLY OVERHEAD — bike fills upper-center screen, brick wall enters top-left!
      camera.up.set(0, 0, -1);
      const u = easeInOutCubic((t - T_CUT_SETUP) / (T_TWIST - T_CUT_SETUP));
      camPos.set(0.25, 6.2 - u * 0.9, st.z - 1.5);
      camLook.set(0.25, 0.5, st.z - 1.5);
    } else if (t < T_PAYOFF) {
      // Shot 3: B.twist Close Rear-Right 3/4 — full bike framed cleanly without clipping rear wheel!
      camera.up.set(0, 1, 0);
      const u = clamp((t - T_TWIST) / (T_PAYOFF - T_TWIST), 0, 1);
      camPos.set(st.x + 2.15 - u * 0.25, 1.75, st.z + 4.35);
      camLook.set(st.x - 0.15, 0.85, st.z - 2.4);
    } else if (t < T_LOOP) {
      // Shot 4: B.payoff Elevated Rear-Left Chase — 0.2s countersteer LEFT (-X) tips bike RIGHT (+X) past wall!
      camera.up.set(0, 1, 0);
      const u = easeInOutCubic((t - T_PAYOFF) / (T_LOOP - T_PAYOFF));
      camPos.set(st.x - 1.15 + u * 1.6, 3.25 - u * 1.0, st.z + 4.4);
      camLook.set(st.x + 0.45, 0.72, st.z - 4.5);
    } else {
      // Shot 5: B.loop Clean Rear-3/4 Victory Sweep keeping rider centered away from right Shorts icons!
      camera.up.set(0, 1, 0);
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(st.x - 1.45 + u * 0.4, 1.65 + u * 0.25, st.z + 4.6);
      camLook.set(st.x + 0.35, 0.85, st.z - 3.6);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);
    // Keep skyDome centered around camera so bike never exits sky sphere!
    skyDome.position.copy(camPos);

    stage.beginFrame(0.16);

    // 1. Hook Banner
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'STEER RIGHT = CRASH LEFT!',
      line2: 'WHY FLICK LEFT FIRST?',
      accent: '#F43F5E',
      y: 195,
      fadeOutStart: 2.35,
      fadeOutEnd: 2.80,
    });

    // 2. Corner Readout
    if (t >= 2.85) {
      let title = 'SPEED & STEER';
      let val = '40 KM/H CHARGE';
      let accent = '#F2D450';
      if (t >= T_CUT_SETUP && t < T_TWIST) {
        title = 'ATTEMPT 1: BARS RIGHT';
        val = 'TIRES SWEEP RIGHT ->';
        accent = '#F43F5E';
      } else if (t >= T_TWIST && t < T_PAYOFF) {
        title = 'RESULT: BODY TIPS LEFT';
        val = t >= T_CRASH_HIT ? 'BARRIER IMPACT!' : 'LEANING INTO WALL!';
        accent = '#EF4444';
      } else if (t >= T_PAYOFF && t < T_CLEAN_PASS) {
        title = 'COUNTERSTEER 0.2s';
        val = t < T_COUNTER_FLICK + 0.5 ? '<- FLICK BARS LEFT' : 'TIPPING RIGHT ->';
        accent = '#22D3EE';
      } else if (t >= T_CLEAN_PASS) {
        title = 'ESCAPE LANE CLEAR';
        val = 'SAFE RIGHT BANK!';
        accent = '#10B981';
      }
      V3Hud.drawCornerReadout(stage, 'bike-hud', title, val, accent, 72, 205, clamp((t - 2.85) / 0.3, 0, 1));
    }

    // 3. Clean Pins during Setup
    if (t >= 6.4 && t < 11.2) {
      const aPin = clamp((t - 6.4) / 0.3, 0, 1) * clamp((11.2 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-1.35, 1.5, -52.0), {
        id: 'pin-wall', label: 'BRICK WALL', accent: '#EF4444', ox: -60, oy: -60, minY: 360, alpha: aPin,
      });
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(2.4, 0.2, -46.0), {
        id: 'pin-lane', label: 'CLEAR RIGHT LANE', accent: '#10B981', ox: 60, oy: -60, minY: 360, alpha: aPin,
      });
    }

    // 4. Target Reticle on Tire Contact Sweep during B.twist
    if (t >= T_TWIST + 0.3 && t <= T_PAYOFF - 0.15) {
      const pt = V3Hud.projectToScreen(new THREE.Vector3(st.x, 0.25, st.z - 0.56), camera);
      const rx = pt ? clamp(pt.x, 240, 760) : 500;
      const ry = pt ? clamp(pt.y, 440, 1060) : 880;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.3,
        end: T_PAYOFF - 0.15,
        x: rx,
        y: ry,
        radius: 62,
        accent: '#F43F5E',
        label: 'CONTACT SWEEPS RIGHT!',
      });
    }

    // 5. Climax Impact Ring on clean right-bank escape
    const ptPass = V3Hud.projectToScreen(new THREE.Vector3(st.x, 0.9, st.z), camera) || { x: 520, y: 860 };
    V3Hud.drawImpactRing(stage, t, T_CLEAN_PASS, {
      x: clamp(ptPass.x, 220, 820),
      y: clamp(ptPass.y, 400, 1100),
      r0: 36,
      rMax: 380,
      color: '#10B981',
    });

    // 6. Explicit End Ask Pill
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.1,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT L / R',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
