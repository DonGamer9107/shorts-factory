/* v3-17-bridge-arch-vs-beam — Daylight Canyon Gorge (useBloom:false) + Straight Beam Collapse vs 10 Loose Stone Arch Wedges */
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
  const T_BEAM_FAIL = B.beam_fail ? B.beam_fail.start : 4.5;
  const T_SNAP      = B.beam_fail ? B.beam_fail.start + 3.1 : 7.6;
  const T_ARCH      = B.arch_stack ? B.arch_stack.start : 9.6;
  const T_COMP      = B.compression ? B.compression.start : 13.8;
  const T_LOOP      = B.loop ? B.loop.start : 18.0;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd8b89a, 0.011);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight canyon must remain razor-crisp with zero bloom haze!
    envIntensity: 0.65,
    exposure: 0.96,
  });

  // ---------------- GLSL DAYLIGHT CANYON SKY DOME (fog: false, NO fwidth!) ----------------
  const skyGeo = new THREE.SphereGeometry(72, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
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
        float h = clamp(normalize(vPos).y, -0.1, 1.0);
        vec3 zenith = vec3(0.14, 0.44, 0.86);
        vec3 horizon = vec3(0.78, 0.88, 0.96);
        vec3 warmMist = vec3(0.92, 0.82, 0.72);
        vec3 base = mix(warmMist, horizon, smoothstep(-0.08, 0.12, h));
        vec3 col = mix(base, zenith, pow(max(0.0, h), 0.50));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // ---------------- SUNLIT CANYON LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0xaad8ff, 0x9b643b, 1.32);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0d4, 2.25);
  sun.position.set(5.5, 13.5, 8.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -7; sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -7;
  scene.add(sun);

  // ---------------- PROCEDURAL SANDSTONE & GRANITE TEXTURES ----------------
  function makeSandstoneTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#b86238';
    g.fillRect(0, 0, 512, 512);
    const bands = ['#a3522c', '#cc784b', '#8d4322', '#c46f43', '#964a27'];
    for (let y = 0; y < 512; y += 26) {
      g.fillStyle = bands[(y / 26) % bands.length];
      g.fillRect(0, y, 512, 16 + ((y * 7) % 10));
    }
    for (let i = 0; i < 420; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(60, 26, 12, 0.16)' : 'rgba(255, 224, 190, 0.12)';
      g.fillRect((i * 79) % 500, (i * 43) % 500, 18 + (i % 24), 4);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }

  function makeStoneTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#949aa3';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 380; i++) {
      const s = 110 + ((i * 29) % 62);
      g.fillStyle = `rgb(${s},${s - 2},${s - 6})`;
      g.fillRect((i * 61) % 252, (i * 37) % 252, 3 + (i % 6), 3 + (i % 5));
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const cliffMat = new THREE.MeshStandardMaterial({ map: makeSandstoneTex(), roughness: 0.90, metalness: 0.04 });
  const stoneTex = makeStoneTex();

  // ---------------- CANYON GORGE CLIFF WALLS + ABUTMENTS ----------------
  const SPAN_HALF = 1.82; // Gorge opening x in [-1.82 .. +1.82]
  const LEDGE_Y = 0.20;
  const RIVER_Y = -2.35;

  function buildCliffSide(sign) {
    const g = new THREE.Group();
    // Main stepped canyon rock body
    const main = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 3.6), cliffMat);
    main.position.set(sign * (SPAN_HALF + 1.60), LEDGE_Y - 2.20, 0);
    main.castShadow = true;
    main.receiveShadow = true;
    g.add(main);

    // Lower rock talus slope tapering toward river
    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 4.2), cliffMat);
    lower.position.set(sign * (SPAN_HALF + 1.18), RIVER_Y + 0.72, 0);
    lower.castShadow = true;
    lower.receiveShadow = true;
    g.add(lower);

    // Upper canyon rim cap rock
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.95, 3.4), cliffMat);
    cap.position.set(sign * (SPAN_HALF + 1.95), LEDGE_Y + 0.48, -0.2);
    cap.castShadow = true;
    cap.receiveShadow = true;
    g.add(cap);

    // Carved stone abutment seat right at gorge edge for beam/arch locking
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.85, 1.48),
      new THREE.MeshStandardMaterial({ color: 0x7c838d, map: stoneTex, roughness: 0.85, metalness: 0.06 })
    );
    seat.position.set(sign * (SPAN_HALF + 0.10), LEDGE_Y - 0.42, 0);
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    scene.add(g);
  }
  buildCliffSide(-1);
  buildCliffSide(1);

  // Distant Background Canyon Mesa Ridges
  const bgRockMat = new THREE.MeshStandardMaterial({ color: 0xa45735, roughness: 0.92, metalness: 0.03 });
  for (const [mx, mw, mh, mz] of [[-4.2, 4.2, 4.2, -11.5], [0.2, 4.8, 2.8, -14.5], [4.5, 4.4, 4.6, -12.0]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(mw * 0.42, mw * 0.72, mh, 7), bgRockMat);
    m.position.set(mx, RIVER_Y + mh * 0.46, mz);
    scene.add(m);
  }

  // ---------------- GLSL CANYON RIVER BELOW (NO fwidth!) ----------------
  const riverUniforms = { uTime: { value: 0 } };
  const riverMat = new THREE.ShaderMaterial({
    uniforms: riverUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        float t = uTime * 1.4;
        float flow = vWorld.z * 0.9 - t * 1.8;
        float n1 = sin(vWorld.x * 2.7 + flow + sin(vWorld.z * 1.7 + t * 0.9) * 0.8);
        float n2 = sin(vWorld.x * 5.3 - flow * 1.2 + cos(vWorld.z * 3.1 - t * 1.1) * 0.6);
        float n3 = sin(vWorld.x * 1.1 + vWorld.z * 2.4 - t * 2.1);
        float wave = n1 * 0.45 + n2 * 0.35 + n3 * 0.20;
        float glint = smoothstep(0.82, 0.98, wave) * 0.28;
        vec3 deep = vec3(0.05, 0.34, 0.49);
        vec3 mid  = vec3(0.11, 0.56, 0.70);
        vec3 foam = vec3(0.86, 0.95, 0.98);
        float shore = smoothstep(1.25, 1.85, abs(vWorld.x));
        vec3 col = mix(deep, mid, wave * 0.35 + 0.5);
        col = mix(col, foam, glint + shore * 0.20);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(14, 34, 1, 1), riverMat);
  river.rotation.x = -Math.PI * 0.5;
  river.position.set(0, RIVER_Y, -6);
  scene.add(river);

  // Water Splash Ring & 80 Spray Droplets on Beam Collapse
  const splashRingMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
  const splashRing = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.65, 32), splashRingMat);
  splashRing.rotation.x = -Math.PI * 0.5;
  splashRing.position.set(0, RIVER_Y + 0.04, 0);
  scene.add(splashRing);

  const SPRAY_N = 80;
  const sprayGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const sprayMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.85 });
  const sprayInst = new THREE.InstancedMesh(sprayGeo, sprayMat, SPRAY_N);
  sprayInst.visible = false;
  scene.add(sprayInst);
  const spDummy = new THREE.Object3D();

  // ---------------- STYLIZED 3D DUMP TRUCKS / WEIGHTED LOAD BLOCKS ----------------
  function makeTruck(labelColor) {
    const g = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.11, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.55 })
    );
    chassis.position.y = 0.12;
    chassis.castShadow = true;
    g.add(chassis);

    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.38),
      new THREE.MeshStandardMaterial({ color: labelColor, roughness: 0.32, metalness: 0.25 })
    );
    cab.position.set(0.24, 0.27, 0);
    cab.castShadow = true;
    g.add(cab);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.12, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 })
    );
    windshield.position.set(0.35, 0.30, 0);
    g.add(windshield);

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.26, 0.40),
      new THREE.MeshStandardMaterial({ color: 0x64748b, map: stoneTex, roughness: 0.78, metalness: 0.15 })
    );
    cargo.position.set(-0.14, 0.29, 0);
    cargo.castShadow = true;
    g.add(cargo);

    const wGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.07, 14);
    wGeo.rotateX(Math.PI * 0.5);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.15 });
    for (const [wx, wz] of [[-0.22, 0.22], [0.22, 0.22], [-0.22, -0.22], [0.22, -0.22]]) {
      const w = new THREE.Mesh(wGeo, wMat);
      w.position.set(wx, 0.085, wz);
      w.castShadow = true;
      g.add(w);
    }
    return g;
  }

  const trucks = [makeTruck(0xf59e0b), makeTruck(0xef4444), makeTruck(0xeab308)];
  trucks.forEach((tr) => scene.add(tr));

  // ---------------- ACT I: STRAIGHT DEFORMABLE & COLLAPSING CONCRETE SLAB ----------------
  const BEAM_LEN_HALF = 2.02;
  const BEAM_H = 0.32;
  const BEAM_D = 1.08;
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    map: stoneTex,
    roughness: 0.82,
    metalness: 0.08,
  });

  // Left half spans x in [0 .. BEAM_LEN_HALF] relative to left hinge (-BEAM_LEN_HALF)
  const leftBeamGeo = new THREE.BoxGeometry(BEAM_LEN_HALF, BEAM_H, BEAM_D, 18, 2, 1);
  leftBeamGeo.translate(BEAM_LEN_HALF * 0.5, -BEAM_H * 0.5, 0);
  const leftBasePos = new Float32Array(leftBeamGeo.attributes.position.array);
  const leftBeam = new THREE.Mesh(leftBeamGeo, beamMat);
  leftBeam.castShadow = true;
  leftBeam.receiveShadow = true;
  scene.add(leftBeam);

  // Right half spans x in [-BEAM_LEN_HALF .. 0] relative to right hinge (+BEAM_LEN_HALF)
  const rightBeamGeo = new THREE.BoxGeometry(BEAM_LEN_HALF, BEAM_H, BEAM_D, 18, 2, 1);
  rightBeamGeo.translate(-BEAM_LEN_HALF * 0.5, -BEAM_H * 0.5, 0);
  const rightBasePos = new Float32Array(rightBeamGeo.attributes.position.array);
  const rightBeam = new THREE.Mesh(rightBeamGeo, beamMat);
  rightBeam.castShadow = true;
  rightBeam.receiveShadow = true;
  scene.add(rightBeam);

  // Glowing Crimson Tension Stress Strip & Center Fracture Seam on Beam Underside
  const crackMat = new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.0 });
  const crackMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, BEAM_H * 0.95, BEAM_D + 0.015), crackMat);
  scene.add(crackMesh);

  const tensionBarMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0 });
  const tensionBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.032, BEAM_D + 0.015), tensionBarMat);
  scene.add(tensionBar);

  // Falling concrete debris chunks at snap
  const DEBRIS_N = 20;
  const debrisGeo = new THREE.OctahedronGeometry(0.09, 0);
  const debrisInst = new THREE.InstancedMesh(debrisGeo, beamMat, DEBRIS_N);
  debrisInst.visible = false;
  scene.add(debrisInst);

  function deformBeamHalf(geo, basePos, sagAmt, isLeft) {
    const pos = geo.attributes.position.array;
    for (let i = 0; i < pos.length / 3; i++) {
      const bx = basePos[i * 3 + 0];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      // Distance from wall edge toward center (u = 0 at wall abutment, u = 1 at midspan)
      const u = clamp(isLeft ? bx / BEAM_LEN_HALF : -bx / BEAM_LEN_HALF, 0, 1);
      const bow = sagAmt * Math.sin(u * Math.PI * 0.5);
      pos[i * 3 + 0] = bx;
      pos[i * 3 + 1] = by - bow;
      pos[i * 3 + 2] = bz;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  }

  // ---------------- ACT II: 10 LOOSE UNGLUED STONE WEDGE VOUSSOIRS ----------------
  const WEDGE_N = 10;
  const ARCH_CY = -1.20;
  const ARCH_R_IN = 1.98;
  const ARCH_R_OUT = 2.48;
  const ARCH_MAX_ANG = 1.12; // ~64 deg half-span -> x at base = ±2.05 securely seated in rock notches!
  const WEDGE_D = 1.06;

  // Build trapezoidal wedge block in XY plane around angle 0 (pointing +Y), extruded in Z
  const dAng = (ARCH_MAX_ANG * 2) / WEDGE_N;
  const halfA = dAng * 0.472; // Visible unglued masonry joint gaps!
  const wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(Math.sin(-halfA) * ARCH_R_IN, Math.cos(-halfA) * ARCH_R_IN);
  wedgeShape.lineTo(Math.sin(-halfA) * ARCH_R_OUT, Math.cos(-halfA) * ARCH_R_OUT);
  wedgeShape.lineTo(Math.sin(halfA) * ARCH_R_OUT, Math.cos(halfA) * ARCH_R_OUT);
  wedgeShape.lineTo(Math.sin(halfA) * ARCH_R_IN, Math.cos(halfA) * ARCH_R_IN);
  wedgeShape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
    depth: WEDGE_D,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  wedgeGeo.translate(0, 0, -WEDGE_D * 0.5);

  const wedges = [];
  for (let i = 0; i < WEDGE_N; i++) {
    const isCenter = (i === 4 || i === 5);
    const mat = new THREE.MeshStandardMaterial({
      color: isCenter ? 0xd4be9e : (i % 2 === 0 ? 0xa3abb8 : 0x868f9c),
      map: stoneTex,
      roughness: 0.86,
      metalness: 0.06,
      emissive: 0x000000,
    });
    const m = new THREE.Mesh(wedgeGeo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.visible = false;
    scene.add(m);
    const ang = -ARCH_MAX_ANG + (i + 0.5) * dAng;
    m.rotation.z = -ang;
    wedges.push({ mesh: m, mat, ang, idx: i });
  }

  // Compact Masonry Crown Saddle Plate atop the top arch blocks so trucks load cleanly!
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, map: stoneTex, roughness: 0.82, metalness: 0.08 });
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.12, 1.06), saddleMat);
  saddle.position.set(0, ARCH_CY + ARCH_R_OUT + 0.06, 0);
  saddle.castShadow = true;
  saddle.receiveShadow = true;
  saddle.visible = false;
  scene.add(saddle);

  // Subtle Glowing Compression Joint Seams (narrow crisp lines inside joints!)
  const seamMarkers = [];
  const seamGeo = new THREE.BoxGeometry(0.024, ARCH_R_OUT - ARCH_R_IN - 0.04, WEDGE_D + 0.05);
  const seamMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.0 });
  for (let j = 1; j < WEDGE_N; j++) {
    const ang = -ARCH_MAX_ANG + j * dAng;
    const sm = new THREE.Mesh(seamGeo, seamMat);
    const rMid = (ARCH_R_IN + ARCH_R_OUT) * 0.5;
    sm.position.set(Math.sin(ang) * rMid, ARCH_CY + Math.cos(ang) * rMid, 0);
    sm.rotation.z = -ang;
    sm.visible = false;
    scene.add(sm);
    seamMarkers.push(sm);
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    riverUniforms.uTime.value = t;

    const actI = t < T_ARCH;
    leftBeam.visible = actI;
    rightBeam.visible = actI;
    crackMesh.visible = actI;
    tensionBar.visible = actI;

    wedges.forEach((w) => { w.mesh.visible = !actI; });
    saddle.visible = !actI && t >= T_ARCH + 1.1;

    if (actI) {
      // ACT I: Straight Concrete Beam bows under 10-ton truck load -> cracks & collapses into canyon river!
      debrisInst.visible = t >= T_SNAP;
      const preSnap = t < T_SNAP;

      let sag = 0;
      let tensionGlow = 0;
      let collapseDt = 0;

      if (t < T_BEAM_FAIL) {
        // Hook Act: Tease visible sag + pulsing red underside tension right at Frame 0!
        sag = 0.08 + 0.04 * Math.max(0, Math.sin(t * 2.6));
        tensionGlow = 0.45 + 0.40 * Math.max(0, Math.sin(t * 2.6));
      } else if (preSnap) {
        const u = clamp((t - T_BEAM_FAIL) / (T_SNAP - T_BEAM_FAIL), 0, 1);
        sag = 0.09 + 0.17 * easeInOutCubic(u);
        tensionGlow = 0.55 + 0.45 * u;
      } else {
        sag = 0.26;
        tensionGlow = 1.0;
        collapseDt = t - T_SNAP;
      }

      deformBeamHalf(leftBeamGeo, leftBasePos, sag, true);
      deformBeamHalf(rightBeamGeo, rightBasePos, sag, false);

      if (preSnap) {
        leftBeam.position.set(-BEAM_LEN_HALF, LEDGE_Y, 0);
        leftBeam.rotation.set(0, 0, 0);
        rightBeam.position.set(BEAM_LEN_HALF, LEDGE_Y, 0);
        rightBeam.rotation.set(0, 0, 0);

        crackMesh.position.set(0, LEDGE_Y - BEAM_H * 0.5 - sag, 0);
        crackMat.opacity = clamp((tensionGlow - 0.65) * 2.8, 0, 0.92);
        tensionBar.position.set(0, LEDGE_Y - BEAM_H - sag * 0.85, 0);
        tensionBarMat.opacity = tensionGlow * 0.78;

        // Truck 0 sits midspan, Truck 1 drives in during beam_fail!
        const tr1X = t < T_BEAM_FAIL ? -1.45 : -1.45 + 1.85 * easeOutCubic((t - T_BEAM_FAIL) / 1.4);
        trucks[0].visible = true;
        trucks[0].position.set(-0.22, LEDGE_Y - sag * 0.95, 0);
        trucks[0].rotation.set(0, 0, -sag * 0.12);

        trucks[1].visible = true;
        trucks[1].position.set(tr1X, LEDGE_Y - sag * Math.cos(clamp(tr1X / BEAM_LEN_HALF, -1, 1) * 1.4), 0);
        trucks[1].rotation.set(0, 0, 0);
        trucks[2].visible = false;

        splashRingMat.opacity = 0;
        sprayInst.visible = false;
      } else {
        // Broken halves hinge & fall down into river!
        const dropY = 4.9 * collapseDt * collapseDt;
        const rotAng = Math.min(1.18, collapseDt * 1.55);
        leftBeam.position.set(-BEAM_LEN_HALF + collapseDt * 0.18, Math.max(RIVER_Y - 0.4, LEDGE_Y - dropY * 0.75), 0);
        leftBeam.rotation.set(0, 0, -rotAng);
        rightBeam.position.set(BEAM_LEN_HALF - collapseDt * 0.18, Math.max(RIVER_Y - 0.4, LEDGE_Y - dropY * 0.75), 0);
        rightBeam.rotation.set(0, 0, rotAng);

        crackMat.opacity = Math.max(0, 0.9 - collapseDt * 1.5);
        tensionBarMat.opacity = 0;

        trucks[0].position.set(-0.28, Math.max(RIVER_Y - 0.3, LEDGE_Y - 0.25 - dropY), 0);
        trucks[0].rotation.set(0, 0, -rotAng * 0.85);
        trucks[1].position.set(0.42, Math.max(RIVER_Y - 0.3, LEDGE_Y - 0.25 - dropY * 1.05), 0);
        trucks[1].rotation.set(0, 0, rotAng * 0.92);
        trucks[2].visible = false;

        // Concrete debris tumbling
        for (let d = 0; d < DEBRIS_N; d++) {
          const vx = ((d % 5) - 2) * 0.35;
          const vy = 0.4 + (d % 4) * 0.45;
          const vz = ((d % 3) - 1) * 0.55;
          const py = Math.max(RIVER_Y - 0.15, LEDGE_Y - 0.2 + vy * collapseDt - 4.9 * collapseDt * collapseDt);
          spDummy.position.set(vx * collapseDt, py, vz * collapseDt);
          spDummy.rotation.set(collapseDt * 5 + d, collapseDt * 4, d);
          spDummy.scale.setScalar(0.7 + (d % 3) * 0.3);
          spDummy.updateMatrix();
          debrisInst.setMatrixAt(d, spDummy.matrix);
        }
        debrisInst.instanceMatrix.needsUpdate = true;

        // River impact splash at collapseDt ~ 0.72s!
        const splashDt = collapseDt - 0.70;
        if (splashDt > 0 && splashDt < 1.6) {
          splashRingMat.opacity = (1 - splashDt / 1.6) * 0.85;
          splashRing.scale.setScalar(1.0 + splashDt * 3.8);
          sprayInst.visible = true;
          for (let k = 0; k < SPRAY_N; k++) {
            const ang = (k / SPRAY_N) * Math.PI * 2 + (k % 3) * 0.3;
            const rSp = (0.4 + (k % 5) * 0.35) * splashDt * 1.9;
            const vUp = 2.8 + (k % 7) * 0.55;
            const py = RIVER_Y + Math.max(0, vUp * splashDt - 4.8 * splashDt * splashDt);
            spDummy.position.set(Math.cos(ang) * rSp, py, Math.sin(ang) * rSp * 0.7);
            spDummy.rotation.set(0, 0, 0);
            spDummy.scale.setScalar(Math.max(0.1, 1.0 - splashDt / 1.4));
            spDummy.updateMatrix();
            sprayInst.setMatrixAt(k, spDummy.matrix);
          }
          sprayInst.instanceMatrix.needsUpdate = true;
        } else {
          splashRingMat.opacity = 0;
          sprayInst.visible = false;
        }
      }
    } else {
      // ACT II: 10 Loose Unglued Stone Wedge Voussoirs Lock TIGHTER Under Heavy Trucks!
      debrisInst.visible = false;
      splashRingMat.opacity = 0;
      sprayInst.visible = false;

      const stackU = easeOutCubic((t - T_ARCH) / 1.35);
      const loadU = t >= T_COMP ? easeOutCubic((t - T_COMP) / 1.2) : 0;

      // Before heavy trucks arrive, wedges have a visible loose ~0.032m micro-clearance;
      // Under heavy load (loadU -> 1), they clamp TIGHTER inward (clearance -> 0, interlocking!)
      const radialPlay = 0.042 * (1 - loadU);
      const crownY = ARCH_CY + ARCH_R_OUT + radialPlay;

      for (let i = 0; i < WEDGE_N; i++) {
        const w = wedges[i];
        // Staggered fly-in from above cleanly into arch curve
        const delay = Math.abs(i - 4.5) * 0.06;
        const dropU = easeOutCubic((t - T_ARCH - delay) / 0.95);
        const liftY = (1 - dropU) * 2.2;
        w.mesh.position.set(0, ARCH_CY + radialPlay + liftY, 0);
        w.mesh.rotation.z = -w.ang;
        w.mesh.scale.setScalar(1.0 + 0.028 * loadU); // Tightens into rock-on-rock interlock under load!
        w.mat.emissive.setHex(0x0ea5e9);
        w.mat.emissiveIntensity = 0.06 * loadU;
      }

      // Compression joint seams glow bright cyan when trucks clamp the 10 stones tight!
      seamMat.opacity = loadU * 0.68;
      seamMarkers.forEach((sm) => { sm.visible = loadU > 0.08; });

      // Saddle & 3 Heavy Trucks loading cleanly atop the arch!
      const saddleDrop = (1 - easeOutCubic((t - (T_ARCH + 1.1)) / 0.5)) * 1.4;
      saddle.position.set(0, crownY + 0.07 + saddleDrop, 0);

      const loadDrop = (1 - loadU) * 2.8;
      if (t >= T_COMP) {
        trucks[0].visible = true;
        trucks[0].position.set(-0.78, crownY + 0.14 + loadDrop, 0);
        trucks[0].rotation.set(0, 0, 0);
        trucks[1].visible = true;
        trucks[1].position.set(0.05, crownY + 0.14 + loadDrop * 1.15, 0);
        trucks[1].rotation.set(0, 0, 0);
        trucks[2].visible = true;
        trucks[2].position.set(0.86, crownY + 0.14 + loadDrop * 1.3, 0);
        trucks[2].rotation.set(0, 0, 0);
      } else {
        trucks.forEach((tr) => { tr.visible = false; });
      }
    }

    // ---------------- 9:16 DAYLIGHT CINEMA CAMERA RIG ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const shake = (actI && t >= T_SNAP && t - T_SNAP < 0.5)
      ? Math.sin((t - T_SNAP) * 52) * 0.10 * (1 - (t - T_SNAP) / 0.5)
      : 0;

    if (t < T_ARCH) {
      const u = easeInOutCubic(t / T_ARCH);
      camPos.set(0.35 - u * 0.25 + shake, 2.05 - u * 0.2 + shake * 0.7, 11.4 - u * 0.5);
      camLook.set(0, -0.35, 0);
    } else if (t < T_COMP) {
      const u = easeOutCubic((t - T_ARCH) / 1.4);
      camPos.set(0.10 - u * 0.3, 1.85 - u * 0.1, 10.9 - u * 0.6);
      camLook.set(0, 0.25, 0);
    } else {
      const u = clamp((t - T_COMP) / (TOTAL_DUR - T_COMP), 0, 1);
      camPos.set(-0.20 + Math.sin(u * Math.PI) * 1.15, 1.75 + u * 0.35, 10.3 + u * 0.9);
      camLook.set(0, 0.30, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE NON-BLOOM DAYLIGHT + MINIMALIST HUD ----------------
    stage.beginFrame(0.16);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '10 LOOSE STONES',
      line2: 'BEAT A SOLID BEAM?',
      accent: '#F59E0B',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'STRAIGHT CONCRETE BEAM';
      let val = 'TENSION CRACKING!';
      let col = '#EF4444';
      if (actI && t >= T_SNAP) {
        title = 'BOTTOM TENSION FAIL';
        val = 'COLLAPSED!';
        col = '#EF4444';
      } else if (!actI && t < T_COMP) {
        title = '10 UNGLUED WEDGES';
        val = 'ZERO GLUE / REBAR';
        col = '#38BDF8';
      } else if (!actI) {
        title = 'ARCH UNDER 15 TONS';
        val = 'LOCKED TIGHTER!';
        col = '#22D3EE';
      }
      V3Hud.drawCornerReadout(stage, 'bridge-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (actI && t >= T_BEAM_FAIL + 0.5 && t < T_SNAP + 0.8) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, LEDGE_Y - 0.55, 0), {
        id: 'pin-tension',
        label: t < T_SNAP ? 'BOTTOM STRETCHES!' : 'SNAPS IN TENSION!',
        accent: '#EF4444',
        ox: 0,
        oy: 115,
        minY: 360,
      });
    } else if (!actI && t >= T_COMP + 0.8) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, ARCH_CY + ARCH_R_OUT + 0.05, 0.35), {
        id: 'pin-arch',
        label: 'PURE COMPRESSION LOCK',
        accent: '#22D3EE',
        ox: 0,
        oy: -120,
        minY: 350,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
