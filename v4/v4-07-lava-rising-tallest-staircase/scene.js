/* v4-07-lava-rising-tallest-staircase — Rising Neon Magma in Glass Obby Chimney: Straight Wall Crash vs Helical Spiral Tower */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic, easeOutBack } = V3Hud;
  const { makeStudTexture, createBlockAvatar } = V4Roblox;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.92;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_TWIST = B.twist ? B.twist.start : 10.308;
  const T_PAYOFF = B.payoff ? B.payoff.start : 14.209;
  const T_LOOP = B.loop ? B.loop.start : 19.395;

  const T_CUT_SETUP = 4.30;
  const T_RED_CRASH = 10.85;
  const T_RED_OOF = 13.35;
  const T_NOOB_FINISH = 18.55;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d18);
  scene.fog = new THREE.FogExp2(0x0b1020, 0.0085);

  const camera = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 180);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Zero bloom blowout on golden hatch & bright studs!
    envIntensity: 0.48,
    exposure: 0.92,
  });

  // ---------------- VOLCANIC GLASS CHIMNEY LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x451a03, 0.68);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff1dc, 1.25);
  key.position.set(10, 32, 16);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -10; key.shadow.camera.right = 10;
  key.shadow.camera.top = 28; key.shadow.camera.bottom = -4;
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 0.85);
  cyanRim.position.set(-10, 18, -8);
  scene.add(cyanRim);

  const lavaGlow = new THREE.PointLight(0xf97316, 1.5, 18, 1.5);
  lavaGlow.position.set(0, 4, 2);
  scene.add(lavaGlow);

  // ---------------- TALL STUDDED GLASS OBBY CHIMNEY (y = 0 .. 24) ----------------
  const SHAFT_R = 4.65;
  const SHAFT_H = 24.0;

  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.0, 0.8, 11.0),
    new THREE.MeshStandardMaterial({ map: makeStudTexture('#1e293b', 6, 6, { cells: 2 }), roughness: 0.6 })
  );
  floorMesh.position.y = -0.4;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  const outerBase = new THREE.Mesh(
    new THREE.BoxGeometry(42, 1.2, 42),
    new THREE.MeshStandardMaterial({ map: makeStudTexture('#0f172a', 14, 14, { cells: 2 }), roughness: 0.8 })
  );
  outerBase.position.y = -1.4;
  scene.add(outerBase);

  const colMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#334155', 1, 16, { cells: 2 }),
    roughness: 0.44,
    metalness: 0.55,
  });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, SHAFT_H + 0.8, 0.55), colMat);
      col.position.set(sx * SHAFT_R, SHAFT_H * 0.5, sz * SHAFT_R);
      col.castShadow = true;
      scene.add(col);
    }
  }

  // Ring Braces on side & back walls ONLY (front +Z kept open at mid-levels so avatars are never blocked by bars!)
  for (const ry of [0.25, 6.0, 12.0, 18.0, SHAFT_H]) {
    const beamBack = new THREE.Mesh(new THREE.BoxGeometry(SHAFT_R * 2 + 0.5, 0.36, 0.36), colMat);
    beamBack.position.set(0, ry, -SHAFT_R);
    scene.add(beamBack);
    if (ry === 0.25 || ry === SHAFT_H) {
      const beamFront = new THREE.Mesh(new THREE.BoxGeometry(SHAFT_R * 2 + 0.5, 0.36, 0.36), colMat);
      beamFront.position.set(0, ry, SHAFT_R);
      scene.add(beamFront);
    }
    for (const sx of [-SHAFT_R, SHAFT_R]) {
      const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, SHAFT_R * 2 + 0.5), colMat);
      beamZ.position.set(sx, ry, 0);
      scene.add(beamZ);
    }
  }

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.14,
    metalness: 0.08,
    transparent: true,
    opacity: 0.20,
    depthWrite: false,
  });
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.10, SHAFT_H, SHAFT_R * 2 - 0.5), glassMat);
  wallLeft.position.set(-SHAFT_R, SHAFT_H * 0.5, 0);
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.10, SHAFT_H, SHAFT_R * 2 - 0.5), glassMat);
  wallRight.position.set(SHAFT_R, SHAFT_H * 0.5, 0);
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(SHAFT_R * 2 - 0.5, SHAFT_H, 0.10), glassMat);
  wallBack.position.set(0, SHAFT_H * 0.5, -SHAFT_R);
  scene.add(wallLeft, wallRight, wallBack);

  const centerPillar = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, SHAFT_H + 0.2, 1.18),
    new THREE.MeshStandardMaterial({
      map: makeStudTexture('#475569', 1, 18, { cells: 2 }),
      roughness: 0.48,
      metalness: 0.35,
    })
  );
  centerPillar.position.set(0, SHAFT_H * 0.5, 0);
  centerPillar.castShadow = true;
  centerPillar.receiveShadow = true;
  scene.add(centerPillar);

  // Roof Deck + Golden Escape Hatch & Crown at y = 24.0
  const roofMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#334155', 4, 2, { cells: 2 }),
    roughness: 0.52,
    metalness: 0.26,
  });
  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(SHAFT_R * 2 + 0.8, 0.45, 5.2), roofMat);
  roofBack.position.set(0, SHAFT_H + 0.22, -2.2);
  roofBack.receiveShadow = true;
  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 4.4), roofMat);
  roofLeft.position.set(-3.15, SHAFT_H + 0.22, 2.6);
  roofLeft.receiveShadow = true;
  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 4.4), roofMat);
  roofRight.position.set(3.15, SHAFT_H + 0.22, 2.6);
  roofRight.receiveShadow = true;
  scene.add(roofBack, roofLeft, roofRight);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.45, roughness: 0.34 });
  const hatchPivot = new THREE.Group();
  hatchPivot.position.set(0, SHAFT_H + 0.50, 0.75);
  scene.add(hatchPivot);
  const hatchLid = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.20, 2.9),
    new THREE.MeshStandardMaterial({
      map: makeStudTexture('#ca8a04', 3, 3, { cells: 2 }),
      metalness: 0.22,
      roughness: 0.52,
    })
  );
  hatchLid.position.set(0, 0, 1.45);
  hatchLid.castShadow = true;
  hatchPivot.add(hatchLid);

  const hatchFrameMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.30 });
  for (const sx of [-1.5, 1.5]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 3.15), hatchFrameMat);
    bar.position.set(sx, SHAFT_H + 0.45, 2.2);
    scene.add(bar);
  }
  for (const sz of [0.70, 3.70]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.22, 0.18), hatchFrameMat);
    bar.position.set(0, SHAFT_H + 0.45, sz);
    scene.add(bar);
  }

  const crownGroup = new THREE.Group();
  crownGroup.position.set(1.65, SHAFT_H + 2.2, -0.4);
  scene.add(crownGroup);
  crownGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.50, 0.42, 8), goldMat));
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.16, 0.38, 6), goldMat);
    sp.position.set(Math.cos(a) * 0.42, 0.36, Math.sin(a) * 0.42);
    crownGroup.add(sp);
  }

  // ---------------- RISING GLSL NEON MOLTEN LAVA PLANE ----------------
  const lavaUniforms = { uTime: { value: 0 } };
  const lavaMat = new THREE.ShaderMaterial({
    uniforms: lavaUniforms,
    vertexShader: [
      'uniform float uTime;',
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  vec3 p = position;',
      '  p.z += 0.12 * sin(p.x * 1.4 + uTime * 3.2) + 0.10 * cos(p.y * 1.6 - uTime * 2.6);',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform float uTime;',
      'varying vec2 vUv;',
      'void main() {',
      '  vec2 p = vUv * 6.5;',
      '  float v1 = sin(p.x * 1.8 + uTime * 2.2) * cos(p.y * 1.7 - uTime * 1.8);',
      '  float v2 = sin((p.x + p.y) * 2.6 - uTime * 2.8);',
      '  float heat = clamp(0.55 + 0.40 * v1 + 0.30 * v2, 0.0, 1.0);',
      '  vec3 crust = vec3(0.32, 0.04, 0.02);',
      '  vec3 magma = vec3(0.86, 0.28, 0.04);',
      '  vec3 bright = vec3(0.92, 0.54, 0.08);',
      '  vec3 col = heat < 0.55 ? mix(crust, magma, heat / 0.55) : mix(magma, bright, (heat - 0.55) / 0.45);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  const lavaPlane = new THREE.Mesh(new THREE.PlaneGeometry(SHAFT_R * 2 - 0.2, SHAFT_R * 2 - 0.2, 24, 24), lavaMat);
  lavaPlane.rotation.x = -Math.PI / 2;
  scene.add(lavaPlane);

  const lavaBody = new THREE.Mesh(
    new THREE.BoxGeometry(SHAFT_R * 2 - 0.25, 25.0, SHAFT_R * 2 - 0.25),
    new THREE.MeshBasicMaterial({ color: 0x9a3412, transparent: true, opacity: 0.78 })
  );
  scene.add(lavaBody);

  // ---------------- STRAIGHT BRICKS (RED-CAP) VS HELICAL SPIRAL BRICKS (NOOB) ----------------
  const Z_STRAIGHT = 2.85;
  const N_STR = 13;
  const strBrickMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#ef4444', 1, 1, { cells: 2 }),
    roughness: 0.42,
    metalness: 0.12,
  });
  const straightBricks = [];
  for (let i = 0; i < N_STR; i++) {
    const bx = 3.7 - i * 0.64;
    const by = 0.65 + i * 0.78;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.90), strBrickMat);
    m.position.set(bx, by - 0.17, Z_STRAIGHT);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    straightBricks.push({ mesh: m, x: bx, y: by, z: Z_STRAIGHT });
  }

  const N_SPI = 28;
  const SPIRAL_R = 1.48;
  const spiBrickMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#22d3ee', 1, 1, { cells: 2 }),
    emissive: 0x0891b2,
    emissiveIntensity: 0.25,
    roughness: 0.38,
    metalness: 0.15,
  });
  const spiralBricks = [];
  for (let i = 0; i < N_SPI; i++) {
    const ang = -Math.PI * 0.5 + (i / (N_SPI - 1)) * (Math.PI * 6.0);
    const sx = Math.cos(ang) * SPIRAL_R;
    const sz = Math.sin(ang) * SPIRAL_R;
    const sy = 0.75 + i * 0.85;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.32, 0.92), spiBrickMat);
    m.position.set(sx, sy - 0.16, sz);
    m.rotation.y = -ang;
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    spiralBricks.push({ mesh: m, x: sx, y: sy, z: sz, ang });
  }

  // ---------------- TWO BLOCKY BUILDERS: RED-CAP vs NOOB ----------------
  const redBuilder = createBlockAvatar({
    headColor: '#eab308',
    torsoColor: '#dc2626',
    legColor: '#1e293b',
    accentColor: '#fbbf24',
    capColor: '#ef4444',
    badge: 'STR',
    scale: 0.88,
    mood: 'determined',
  });
  scene.add(redBuilder.root);

  const noobBuilder = createBlockAvatar({
    headColor: '#e5b822',
    torsoColor: '#0d69ac',
    legColor: '#6d913a',
    accentColor: '#22d3ee',
    badge: 'PRO',
    scale: 0.88,
    mood: 'smile',
  });
  scene.add(noobBuilder.root);

  function resetAvatar(av) {
    av.root.visible = true;
    av.leftArm.rotation.set(0, 0, 0);
    av.rightArm.rotation.set(0, 0, 0);
    av.leftLeg.rotation.set(0, 0, 0);
    av.rightLeg.rotation.set(0, 0, 0);
    av.torso.position.y = 1.5;
    av.head.position.y = 2.34;
    av.root.rotation.set(0, 0, 0);
    av.setPopTime(0);
  }

  function evalStraightPath(prog) {
    const f = clamp(prog, 0, 1) * (N_STR - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(N_STR - 1, i0 + 1);
    const frac = f - i0;
    const b0 = straightBricks[i0];
    const b1 = straightBricks[i1];
    return {
      x: b0.x + (b1.x - b0.x) * frac,
      y: b0.y + (b1.y - b0.y) * frac + Math.sin(frac * Math.PI) * 0.28,
      z: Z_STRAIGHT,
    };
  }

  function evalSpiralPath(prog) {
    const f = clamp(prog, 0, 1) * (N_SPI - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(N_SPI - 1, i0 + 1);
    const frac = f - i0;
    const b0 = spiralBricks[i0];
    const b1 = spiralBricks[i1];
    const ang = b0.ang + (b1.ang - b0.ang) * frac;
    return {
      x: Math.cos(ang) * SPIRAL_R,
      y: b0.y + (b1.y - b0.y) * frac + Math.sin(frac * Math.PI) * 0.25,
      z: Math.sin(ang) * SPIRAL_R,
      ang,
    };
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    lavaUniforms.uTime.value = t;
    crownGroup.rotation.y = t * 1.9;
    crownGroup.position.y = SHAFT_H + 2.45 + Math.sin(t * 2.8) * 0.18;

    resetAvatar(redBuilder);
    resetAvatar(noobBuilder);

    let yLava = 0.0;
    let redProg = 0.0;
    let spiProg = 0.0;
    let redPos = { x: 3.7, y: 0.65, z: Z_STRAIGHT };
    let noobPos = { x: 0, y: 0.75, z: -SPIRAL_R };
    let hatchOpenU = 0;

    if (t < T_CUT_SETUP) {
      // Shot 1 Hook: Open Frame 0 mid-climb with both straight red steps and spiral cyan steps clearly separated!
      const u = t / T_CUT_SETUP;
      yLava = 3.0 + u * 5.0;
      redProg = 0.58 + u * 0.40;
      spiProg = 0.38 + u * 0.32;
      redPos = evalStraightPath(redProg);
      noobPos = evalSpiralPath(spiProg);
      redBuilder.root.rotation.y = -Math.PI / 2;
      redBuilder.animateRun(t * 14, 0.75);
      redBuilder.setMood(u > 0.7 ? 'shocked' : 'determined');

      noobBuilder.root.rotation.y = Math.atan2(-Math.sin(noobPos.ang), Math.cos(noobPos.ang));
      noobBuilder.animateRun(t * 15, 0.78);
      noobBuilder.setMood('determined');
    } else if (t < T_TWIST) {
      const u = clamp((t - T_CUT_SETUP) / (T_TWIST - T_CUT_SETUP), 0, 1);
      yLava = -0.2 + u * 7.0;
      redProg = easeOutCubic(u * 0.94);
      spiProg = u * 0.44;
      redPos = evalStraightPath(redProg);
      noobPos = evalSpiralPath(spiProg);
      redBuilder.root.rotation.y = -Math.PI / 2;
      redBuilder.animateRun(t * 13, 0.72);
      redBuilder.setMood('determined');

      noobBuilder.root.rotation.y = Math.atan2(-Math.sin(noobPos.ang), Math.cos(noobPos.ang));
      noobBuilder.animateRun(t * 14, 0.75);
      noobBuilder.setMood('smile');
    } else if (t < T_PAYOFF) {
      const u = clamp((t - T_TWIST) / (T_PAYOFF - T_TWIST), 0, 1);
      yLava = 6.8 + u * 4.2;
      redProg = 1.0;
      spiProg = 0.44 + u * 0.24;
      redPos = evalStraightPath(1.0);
      noobPos = evalSpiralPath(spiProg);
      redBuilder.root.rotation.y = -Math.PI / 2;

      if (t < T_RED_CRASH + 0.5) {
        const cu = clamp((t - T_TWIST) / 0.6, 0, 1);
        redPos.x = -3.75 + Math.sin(cu * Math.PI) * 0.25;
        redBuilder.setMood('shocked');
        redBuilder.animateFlail(t);
      } else if (t < T_RED_OOF) {
        redPos.y = 10.01 + Math.abs(Math.sin(t * 11)) * 0.65;
        redBuilder.setMood('shocked');
        redBuilder.animateFlail(t);
      } else {
        redBuilder.setMood('oof');
        redBuilder.setPopTime(t - T_RED_OOF);
      }

      noobBuilder.root.rotation.y = Math.atan2(-Math.sin(noobPos.ang), Math.cos(noobPos.ang));
      noobBuilder.animateRun(t * 15, 0.78);
      noobBuilder.setMood('determined');
    } else if (t < T_LOOP) {
      const u = clamp((t - T_PAYOFF) / (T_LOOP - T_PAYOFF), 0, 1);
      yLava = 11.0 + u * 11.0;
      redPos = evalStraightPath(1.0);
      redBuilder.setPopTime(t - T_RED_OOF);

      if (t < T_NOOB_FINISH) {
        const su = clamp((t - T_PAYOFF) / (T_NOOB_FINISH - T_PAYOFF), 0, 1);
        spiProg = 0.68 + su * 0.32;
        noobPos = evalSpiralPath(spiProg);
        noobBuilder.root.rotation.y = Math.atan2(-Math.sin(noobPos.ang), Math.cos(noobPos.ang));
        noobBuilder.animateRun(t * 16, 0.80);
        noobBuilder.setMood('determined');
        hatchOpenU = easeOutBack(clamp((t - 17.6) / 0.8, 0, 1));
      } else {
        spiProg = 1.0;
        hatchOpenU = 1.0;
        const ju = clamp((t - T_NOOB_FINISH) / 0.75, 0, 1);
        noobPos = {
          x: 0,
          y: 23.70 + (SHAFT_H + 0.45 - 23.70) * ju + Math.sin(ju * Math.PI) * 1.15,
          z: 1.48 - ju * 2.1,
        };
        noobBuilder.root.rotation.y = 0;
        noobBuilder.leftArm.rotation.x = -2.7;
        noobBuilder.rightArm.rotation.x = -2.7;
        noobBuilder.setMood('smile');
      }
    } else {
      yLava = 22.8 + Math.sin((t - T_LOOP) * 2.2) * 0.25;
      redPos = evalStraightPath(1.0);
      redBuilder.root.visible = false;
      spiProg = 1.0;
      hatchOpenU = 1.0;
      const cu = t - T_LOOP;
      noobPos = {
        x: 0,
        y: SHAFT_H + 0.45 + Math.abs(Math.sin(cu * 5.6)) * 0.55,
        z: -0.5,
      };
      noobBuilder.root.rotation.y = 0.25 * Math.sin(cu * 2.2);
      noobBuilder.leftArm.rotation.x = -2.8 + Math.sin(cu * 9) * 0.3;
      noobBuilder.rightArm.rotation.x = -2.8 - Math.sin(cu * 9) * 0.3;
      noobBuilder.setMood('smile');
    }

    for (let i = 0; i < N_STR; i++) {
      const th = i / (N_STR - 1);
      const vis = th <= redProg + 0.04;
      straightBricks[i].mesh.visible = vis;
      if (vis) {
        const s = clamp((redProg + 0.04 - th) / 0.06, 0.05, 1);
        straightBricks[i].mesh.scale.setScalar(easeOutBack(s));
      }
    }
    for (let i = 0; i < N_SPI; i++) {
      const th = i / (N_SPI - 1);
      const vis = th <= spiProg + 0.04;
      spiralBricks[i].mesh.visible = vis;
      if (vis) {
        const s = clamp((spiProg + 0.04 - th) / 0.05, 0.05, 1);
        spiralBricks[i].mesh.scale.setScalar(easeOutBack(s));
      }
    }

    redBuilder.root.position.set(redPos.x, redPos.y, redPos.z);
    noobBuilder.root.position.set(noobPos.x, noobPos.y, noobPos.z);

    hatchPivot.rotation.x = -hatchOpenU * 2.15;
    lavaPlane.position.y = yLava;
    lavaBody.position.y = yLava - 12.55;
    lavaGlow.position.set(0, yLava + 1.2, 2.0);

    // ---------------- 6-SHOT CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT_SETUP) {
      // Shot 1 Hook: Angled side-front view separating Straight red stairs (foreground) & Spiral tower (mid)!
      const u = t / T_CUT_SETUP;
      camPos.set(5.4 - u * 1.2, yLava + 4.4 + u * 2.4, 15.2 - u * 0.8);
      camLook.set(-0.2, yLava + 4.6, 0.6);
    } else if (t < 7.45) {
      // Shot 2 Setup pt 1: Wide chimney elevation showing Straight vs Spiral race & rising magma floor
      const u = easeInOutCubic((t - T_CUT_SETUP) / (7.45 - T_CUT_SETUP));
      camPos.set(5.8 - u * 1.6, 5.0 + u * 2.2, 16.0 - u * 0.8);
      camLook.set(-0.2, 4.8 + u * 1.8, 0.6);
    } else if (t < T_TWIST) {
      // Shot 3 Setup pt 2: Low dramatic shaft angle looking up from just above the glowing rising lava!
      const u = clamp((t - 7.45) / (T_TWIST - 7.45), 0, 1);
      camPos.set(-4.2 + u * 2.0, yLava + 2.8, 13.8);
      camLook.set(-0.6, yLava + 5.2, 0.5);
    } else if (t < T_PAYOFF) {
      // Shot 3 B.twist: Punch-in on Red-Cap slammed against -X glass wall as magma reaches y=10.01!
      const u = easeInOutCubic((t - T_TWIST) / (T_PAYOFF - T_TWIST));
      camPos.set(2.4 - u * 1.6, 10.6 + u * 0.8, 11.8 - u * 0.6);
      camLook.set(-2.4, 9.6, 1.8);
    } else if (t < 17.85) {
      // Shot 4 B.payoff pt 1: High-speed upward tracking around Noob spiraling all the way to the top!
      const u = clamp((t - T_PAYOFF) / (17.85 - T_PAYOFF), 0, 1);
      camPos.set(-5.2 + u * 8.4, noobPos.y + 1.8, 12.2);
      camLook.set(0, noobPos.y + 0.5, 0);
    } else if (t < T_LOOP) {
      // Shot 5 B.payoff pt 2: Roof hatch opens and Noob leaps out right onto the roof!
      const u = easeOutCubic((t - 17.85) / (T_LOOP - 17.85));
      camPos.set(6.2 - u * 1.2, SHAFT_H + 3.4 + u * 1.0, 11.6 - u * 0.8);
      camLook.set(0, SHAFT_H + 0.6, 0.4);
    } else {
      // Shot 6 B.loop: Clean front-right hero orbit around Golden Crown, open Hatch & celebrating Noob!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = 0.62 - u * 0.45;
      camPos.set(Math.sin(ang) * 10.4, SHAFT_H + 4.8 + u * 0.4, Math.cos(ang) * 10.4);
      camLook.set(0, SHAFT_H + 1.1, 0.2);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.20);

    // 1. Hook Banner
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '5m/s LAVA BURNS STRAIGHT',
      line2: 'WHY DOES SPIRAL WIN?',
      accent: '#F97316',
      y: 195,
      fadeOutStart: 2.30,
      fadeOutEnd: 2.75,
    });

    // 2. Corner Readout
    if (t >= 2.85) {
      const lavaM = Math.max(0, yLava).toFixed(1);
      let title = 'RISING MAGMA SHAFT';
      let val = `LAVA ${lavaM}m / 24m`;
      let accent = '#F97316';
      if (t >= T_CUT_SETUP && t < T_TWIST) {
        title = 'STAIR CLIMB RACE';
        val = `LAVA AT ${lavaM}m`;
        accent = '#F97316';
      } else if (t >= T_TWIST && t < T_PAYOFF) {
        title = 'STRAIGHT STAIRS';
        val = 'WALL CRASH @ 10m!';
        accent = '#F43F5E';
      } else if (t >= T_PAYOFF && t < T_NOOB_FINISH) {
        title = 'SPIRAL TOWER';
        val = '3x HIGHER PER BRICK!';
        accent = '#22D3EE';
      } else if (t >= T_NOOB_FINISH) {
        title = 'ESCAPE COMPLETE';
        val = 'SPIRAL CLEARED 24m!';
        accent = '#FACC15';
      }
      V3Hud.drawCornerReadout(stage, 'lava-hud', title, val, accent, 68, 200, clamp((t - 2.85) / 0.3, 0, 1));
    }

    // 3. Clean Pins during Setup (pushed gently clear of avatars!)
    if (t >= 5.50 && t < T_TWIST - 0.15) {
      const aPin = clamp((t - 5.50) / 0.3, 0, 1) * clamp((T_TWIST - 0.15 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(redPos.x, redPos.y + 1.8, redPos.z), {
        id: 'pin-straight', label: 'STRAIGHT: HITS WALL', accent: '#F43F5E', ox: -130, oy: -105, minY: 365, alpha: aPin,
      });
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(noobPos.x, noobPos.y + 1.8, noobPos.z), {
        id: 'pin-spiral', label: 'SPIRAL: HUGS PILLAR', accent: '#22D3EE', ox: 120, oy: -115, minY: 365, alpha: aPin,
      });
    }

    // 4. Target Reticle during B.twist
    if (t >= T_TWIST + 0.20 && t <= T_PAYOFF - 0.10) {
      const pt = V3Hud.projectToScreen(new THREE.Vector3(-3.8, 10.6, Z_STRAIGHT), camera);
      const rx = pt ? clamp(pt.x, 240, 740) : 440;
      const ry = pt ? clamp(pt.y, 415, 1060) : 780;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.20,
        end: T_PAYOFF - 0.10,
        x: rx,
        y: ry,
        radius: 60,
        accent: '#F43F5E',
        label: 'WALL DEAD END!',
      });
    }

    // 5. Impact Ring on Golden Hatch Escape
    const ptHatch = V3Hud.projectToScreen(new THREE.Vector3(0, SHAFT_H + 0.8, 1.4), camera) || { x: 500, y: 760 };
    V3Hud.drawImpactRing(stage, t, T_NOOB_FINISH, {
      x: clamp(ptHatch.x, 200, 820),
      y: clamp(ptHatch.y, 380, 1080),
      r0: 36,
      rMax: 380,
      color: '#FACC15',
    });

    // 6. End Ask Pill during B.loop
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.10,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT STRAIGHT / SPIRAL',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
