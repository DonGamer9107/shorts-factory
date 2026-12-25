/* v3-14-braking-chain-reaction — Elevated Circular Viaduct + 24-Car Delayed Car-Following Shockwave */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 25.73;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_CRUISE = B.cruise ? B.cruise.start : 4.5;
  const T_TAP    = B.one_tap ? B.one_tap.start + 0.30 : 9.2;
  const T_WAVE   = B.wave_back ? B.wave_back.start : 13.8;
  const T_LOOP   = B.loop ? B.loop.start : 18.2;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b16);
  scene.fog = new THREE.FogExp2(0x060b16, 0.017);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.28,
    bloomRadius: 0.38,
    bloomThreshold: 0.84,
    envIntensity: 0.72,
    exposure: 1.02,
  });

  // ---------------- STUDIO NIGHT EXPRESSWAY LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xe0f2fe, 2.0);
  key.position.set(5, 14, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -6; key.shadow.camera.right = 6;
  key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
  scene.add(key);

  const warmRim = new THREE.DirectionalLight(0xf59e0b, 1.35);
  warmRim.position.set(-8, 6, -7);
  scene.add(warmRim);

  const shockLight = new THREE.PointLight(0xff1e2d, 0, 4.2, 1.6);
  scene.add(shockLight);

  // ---------------- CITY GRID FLOOR (GLSL WITHOUT fwidth) ----------------
  const floorGeo = new THREE.PlaneGeometry(52, 52, 1, 1);
  floorGeo.rotateX(-Math.PI / 2);
  const floorUniforms = { uTime: { value: 0 } };
  const floorMat = new THREE.ShaderMaterial({
    uniforms: floorUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec2 cell = abs(fract(vWorld.xz * 0.75 - 0.5) - 0.5);
        float gx = smoothstep(0.032, 0.0, cell.x);
        float gz = smoothstep(0.032, 0.0, cell.y);
        float grid = max(gx, gz);
        float r = length(vWorld.xz);
        float fade = smoothstep(22.0, 3.2, r);
        float pulse = 0.75 + 0.25 * sin(r * 0.6 - uTime * 1.4);
        vec3 col = mix(vec3(0.05, 0.14, 0.28), vec3(0.14, 0.48, 0.78), grid);
        gl_FragColor = vec4(col * pulse, (0.14 + grid * 0.36) * fade);
      }
    `,
  });
  const cityFloor = new THREE.Mesh(floorGeo, floorMat);
  cityFloor.position.y = -2.15;
  scene.add(cityFloor);

  // Distant subtle city light columns in deep background for depth
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x0d1628, roughness: 0.75, metalness: 0.2 });
  const bldgGeo = new THREE.BoxGeometry(0.9, 1.0, 0.9);
  for (let k = 0; k < 22; k++) {
    const ang = (k / 22) * Math.PI * 2;
    const rad = 8.2 + (k % 3) * 2.2;
    if (Math.sin(ang) > 0.35 && rad < 11) continue; // Keep camera foreground clear!
    const bh = 1.4 + ((k * 37) % 10) * 0.36;
    const b = new THREE.Mesh(bldgGeo, bldgMat);
    b.scale.set(1 + (k % 2) * 0.5, bh, 1 + ((k + 1) % 2) * 0.4);
    b.position.set(Math.sin(ang) * rad, -2.15 + bh * 0.5, Math.cos(ang) * rad);
    scene.add(b);
  }

  // ---------------- ELEVATED CIRCULAR VIADUCT RING ----------------
  const RING_R = 2.45;
  const DECK_Y = 0.18;
  const ROAD_W = 0.66;

  function makeAsphaltTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#1b2230';
    g.fillRect(0, 0, 512, 128);
    // Subtle asphalt speckle
    for (let i = 0; i < 650; i++) {
      const v = 24 + (i * 19) % 22;
      g.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
      g.fillRect((i * 73) % 512, (i * 41) % 128, 3, 2);
    }
    // Outer solid glowing edge lines + center dashed lane divider
    g.fillStyle = 'rgba(56, 189, 248, 0.55)';
    g.fillRect(0, 8, 512, 4);
    g.fillRect(0, 116, 512, 4);
    g.fillStyle = 'rgba(248, 250, 252, 0.72)';
    for (let x = 10; x < 512; x += 48) {
      g.fillRect(x, 62, 26, 4);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 1);
    return t;
  }

  // Build custom annulus ribbon with radial UVs (U around circle, V across road width)
  function buildTrackRibbon(rInner, rOuter, segs) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = u * Math.PI * 2;
      const sa = Math.sin(a), ca = Math.cos(a);
      positions.push(rInner * sa, 0, rInner * ca);
      positions.push(rOuter * sa, 0, rOuter * ca);
      normals.push(0, 1, 0, 0, 1, 0);
      uvs.push(u, 0, u, 1);
      if (i < segs) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  const roadMesh = new THREE.Mesh(
    buildTrackRibbon(RING_R - ROAD_W * 0.5, RING_R + ROAD_W * 0.5, 128),
    new THREE.MeshStandardMaterial({
      map: makeAsphaltTex(),
      roughness: 0.42,
      metalness: 0.25,
      side: THREE.DoubleSide,
    })
  );
  roadMesh.position.y = DECK_Y;
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  // Structural Concrete Box Girder Underside + Inner/Outer Parapets
  const girderMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 });
  const girderGeo = new THREE.TorusGeometry(RING_R, 0.21, 10, 96);
  girderGeo.rotateX(Math.PI / 2);
  girderGeo.scale(1, 0.52, 1);
  const girder = new THREE.Mesh(girderGeo, girderMat);
  girder.position.y = DECK_Y - 0.12;
  girder.castShadow = true;
  girder.receiveShadow = true;
  scene.add(girder);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.55 });
  const outerRail = new THREE.Mesh(new THREE.TorusGeometry(RING_R + ROAD_W * 0.5 + 0.03, 0.035, 8, 96), railMat);
  outerRail.rotation.x = Math.PI / 2;
  outerRail.position.y = DECK_Y + 0.035;
  scene.add(outerRail);

  const innerRail = new THREE.Mesh(new THREE.TorusGeometry(RING_R - ROAD_W * 0.5 - 0.03, 0.035, 8, 96), railMat);
  innerRail.rotation.x = Math.PI / 2;
  innerRail.position.y = DECK_Y + 0.035;
  scene.add(innerRail);

  // Glowing cyan guide strip embedded around inner & outer edge
  const edgeGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
  const outerEdgeGlow = new THREE.Mesh(new THREE.TorusGeometry(RING_R + ROAD_W * 0.5 + 0.04, 0.014, 6, 96), edgeGlowMat);
  outerEdgeGlow.rotation.x = Math.PI / 2;
  outerEdgeGlow.position.y = DECK_Y + 0.068;
  scene.add(outerEdgeGlow);

  // 10 Support Piers + Sleek Streetlights around outer perimeter
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.72, metalness: 0.2 });
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  for (let p = 0; p < 10; p++) {
    const a = (p / 10) * Math.PI * 2 + 0.16;
    const px = Math.sin(a) * RING_R;
    const pz = Math.cos(a) * RING_R;
    const colH = DECK_Y + 2.02;
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, colH, 10), pierMat);
    pier.position.set(px, -2.15 + colH * 0.5, pz);
    pier.castShadow = true;
    scene.add(pier);

    // Streetlight pole on outer edge
    const lx = Math.sin(a) * (RING_R + ROAD_W * 0.5 + 0.06);
    const lz = Math.cos(a) * (RING_R + ROAD_W * 0.5 + 0.06);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.52, 6), railMat);
    pole.position.set(lx, DECK_Y + 0.26, lz);
    scene.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.18), railMat);
    arm.position.set(Math.sin(a) * (RING_R + ROAD_W * 0.5 - 0.02), DECK_Y + 0.52, Math.cos(a) * (RING_R + ROAD_W * 0.5 - 0.02));
    arm.rotation.y = a;
    scene.add(arm);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), lampBulbMat);
    bulb.position.set(Math.sin(a) * (RING_R + ROAD_W * 0.5 - 0.10), DECK_Y + 0.50, Math.cos(a) * (RING_R + ROAD_W * 0.5 - 0.10));
    scene.add(bulb);
  }

  // ---------------- 24 SLEEK AERODYNAMIC 3D CARS ----------------
  const CAR_COUNT = 24;
  // Sculpted aerodynamic coupe side profile extruded along X, rotated so nose points +Z
  const carShape = new THREE.Shape();
  carShape.moveTo(-0.165, 0.02);
  carShape.lineTo(0.165, 0.02);
  carShape.lineTo(0.17, 0.055);
  carShape.lineTo(0.095, 0.072);
  carShape.lineTo(0.035, 0.112);
  carShape.lineTo(-0.075, 0.112);
  carShape.lineTo(-0.145, 0.074);
  carShape.lineTo(-0.17, 0.064);
  carShape.closePath();

  const carBodyGeo = new THREE.ExtrudeGeometry(carShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  carBodyGeo.translate(0, 0, -0.07);
  carBodyGeo.rotateY(-Math.PI / 2); // Nose now points +Z!

  const cabinGeo = new THREE.BoxGeometry(0.125, 0.036, 0.135);
  const wheelGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.026, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.15 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b162a, roughness: 0.12, metalness: 0.9 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const tailBarGeo = new THREE.BoxGeometry(0.135, 0.022, 0.02);
  const haloGeo = new THREE.SphereGeometry(0.115, 12, 12);
  const headGeo = new THREE.BoxGeometry(0.034, 0.016, 0.015);

  // Distinct sleek automotive colors (avoiding bright red bodies so crimson brake lights pop!)
  const CAR_PALETTE = [
    0xf59e0b, // Car #1 Hero Gold/Amber!
    0x38bdf8, 0x94a3b8, 0x2dd4bf, 0x60a5fa, 0xe2e8f0,
    0x818cf8, 0x34d399, 0xfbbf24, 0x7dd3fc, 0xcbd5e1,
    0x22d3ee, 0xa78bfa, 0x4ade80, 0x93c5fd, 0xfde047,
    0x64748b, 0x38bdf8, 0xa3e635, 0xc4b5fd, 0xe2e8f0,
    0x2dd4bf, 0x60a5fa, 0x94a3b8,
  ];

  const cars = [];
  for (let i = 0; i < CAR_COUNT; i++) {
    const g = new THREE.Group();
    const isHero = (i === 0);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: CAR_PALETTE[i % CAR_PALETTE.length],
      roughness: isHero ? 0.18 : 0.24,
      metalness: isHero ? 0.78 : 0.68,
      emissive: isHero ? 0x92400e : 0x000000,
      emissiveIntensity: isHero ? 0.35 : 0.0,
    });
    const body = new THREE.Mesh(carBodyGeo, bodyMat);
    body.castShadow = true;
    g.add(body);

    const cabin = new THREE.Mesh(cabinGeo, glassMat);
    cabin.position.set(0, 0.095, -0.018);
    g.add(cabin);

    for (const [wx, wz] of [[-0.072, 0.105], [0.072, 0.105], [-0.072, -0.102], [0.072, -0.102]]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.028, wz);
      g.add(w);
    }

    const hL = new THREE.Mesh(headGeo, headMat);
    hL.position.set(-0.048, 0.045, 0.172);
    const hR = new THREE.Mesh(headGeo, headMat);
    hR.position.set(0.048, 0.045, 0.172);
    g.add(hL, hR);

    const tailMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });
    const tailBar = new THREE.Mesh(tailBarGeo, tailMat);
    tailBar.position.set(0, 0.056, -0.175);
    g.add(tailBar);

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xff1e2d,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, 0.06, -0.19);
    halo.scale.set(1.2, 0.65, 0.8);
    g.add(halo);

    // Subtle cyan beacon crown above Hero Car #1 so audience tracks it instantly as it drives away
    let beacon = null;
    if (isHero) {
      beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.065, 0),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      beacon.position.set(0, 0.24, 0);
      g.add(beacon);
    }

    scene.add(g);
    cars.push({ group: g, tailMat, haloMat, beacon });
  }

  // Shockwave glowing arc indicator hovering just over the braking cluster on the asphalt
  const waveArcGeo = new THREE.TorusGeometry(RING_R, 0.045, 8, 24, 0.85);
  waveArcGeo.rotateX(Math.PI / 2);
  const waveArcMat = new THREE.MeshBasicMaterial({
    color: 0xff1e2d,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const waveArc = new THREE.Mesh(waveArcGeo, waveArcMat);
  waveArc.position.y = DECK_Y + 0.05;
  scene.add(waveArc);

  // ---------------- DETERMINISTIC DELAYED RING CAR-FOLLOWING ODE ----------------
  const SIM_HZ = 60;
  const DT = 1 / SIM_HZ;
  const D_THETA = (Math.PI * 2) / CAR_COUNT;
  const OMEGA_0 = 0.56; // Uniform cruise speed (~1 lap per 11.2s)
  const DELAY_STEPS = Math.round(0.42 * SIM_HZ); // Human reaction delay ~0.42s!
  const MIN_GAP = 0.165; // > car angular length 0.145 -> zero collisions!
  const TOTAL_SIM_SECS = Math.max(TOTAL_DUR + 4.0, 30.0);
  const SIM_STEPS = Math.ceil(TOTAL_SIM_SECS * SIM_HZ);

  // Run one clean ODE trajectory starting from uniform cruise at s = 0, tap at s = 0..1.05s
  const simAng = new Array(SIM_STEPS);
  const simSpd = new Array(SIM_STEPS);
  const simBrk = new Array(SIM_STEPS);

  const curAng = new Float64Array(CAR_COUNT);
  const curSpd = new Float64Array(CAR_COUNT);
  const curBrk = new Float64Array(CAR_COUNT);
  const startOffset = -0.32; // Car #0 begins tap right near front-center!

  for (let i = 0; i < CAR_COUNT; i++) {
    curAng[i] = startOffset - i * D_THETA;
    curSpd[i] = OMEGA_0;
    curBrk[i] = 0;
  }

  function wrapPos(a) {
    let r = a % (Math.PI * 2);
    if (r < 0) r += Math.PI * 2;
    return r;
  }

  function optVel(h) {
    // Classic Bando S-curve optimal velocity in rad/s (string unstable around D_THETA!)
    const hc = 0.218;
    const k = 19.0;
    const vMax = OMEGA_0 * 1.18;
    const num = Math.tanh(k * (h - hc)) + Math.tanh(k * hc);
    const den = 1.0 + Math.tanh(k * hc);
    return clamp(vMax * (num / den), 0.04, vMax);
  }

  for (let step = 0; step < SIM_STEPS; step++) {
    simAng[step] = Float64Array.from(curAng);
    simSpd[step] = Float64Array.from(curSpd);
    simBrk[step] = Float64Array.from(curBrk);

    const ts = step * DT;
    const dStep = Math.max(0, step - DELAY_STEPS);
    const delAng = simAng[dStep];
    const delSpd = simSpd[dStep];

    const nextSpd = new Float64Array(CAR_COUNT);
    const nextAng = new Float64Array(CAR_COUNT);

    for (let i = 0; i < CAR_COUNT; i++) {
      const lead = (i - 1 + CAR_COUNT) % CAR_COUNT;
      const gapNow = wrapPos(curAng[lead] - curAng[i]);
      const gapDel = wrapPos(delAng[lead] - delAng[i]);
      let acc = 0;
      let brkTarget = 0;

      if (i === 0 && ts < 1.05) {
        // Car #1 taps brakes for 1.05 seconds
        const target = 0.14;
        acc = (target - curSpd[i]) * 2.8;
        brkTarget = 1.0;
      } else if (i === 0 && ts < 3.4) {
        // Car #1 quickly speeds away into open road ahead!
        const target = OMEGA_0 * 1.12;
        acc = (target - curSpd[i]) * 2.2;
        brkTarget = 0.0;
      } else {
        // Delayed human reaction car-following law
        const vOpt = optVel(gapDel);
        acc = 2.05 * (vOpt - curSpd[i]) + 0.78 * (delSpd[lead] - curSpd[i]);
        brkTarget = clamp((-acc / 0.24) + (curSpd[i] < 0.34 ? 0.65 : 0.0), 0, 1);
      }

      let wNext = clamp(curSpd[i] + acc * DT, 0.05, OMEGA_0 * 1.24);
      // Hard physical safety spacing guard (zero collisions)
      if (gapNow < MIN_GAP + 0.025) {
        const cap = curSpd[lead] * (gapNow < MIN_GAP ? 0.55 : 0.85);
        if (wNext > cap) {
          wNext = Math.max(0.05, cap);
          brkTarget = 1.0;
        }
      }

      nextSpd[i] = wNext;
      nextAng[i] = curAng[i] + wNext * DT;
      curBrk[i] = curBrk[i] + (brkTarget - curBrk[i]) * 0.25;
    }

    for (let i = 0; i < CAR_COUNT; i++) {
      curSpd[i] = nextSpd[i];
      curAng[i] = nextAng[i];
    }
  }

  function sampleSim(simTime, outAng, outBrk) {
    const f = clamp(simTime * SIM_HZ, 0, SIM_STEPS - 1.001);
    const s0 = Math.floor(f);
    const s1 = s0 + 1;
    const u = f - s0;
    for (let i = 0; i < CAR_COUNT; i++) {
      outAng[i] = simAng[s0][i] * (1 - u) + simAng[s1][i] * u;
      outBrk[i] = simBrk[s0][i] * (1 - u) + simBrk[s1][i] * u;
    }
  }

  const tmpAng = new Float64Array(CAR_COUNT);
  const tmpBrk = new Float64Array(CAR_COUNT);
  const hookAng = new Float64Array(CAR_COUNT);
  const hookBrk = new Float64Array(CAR_COUNT);

  const cTailOff = new THREE.Color(0x450a0a);
  const cTailOn = new THREE.Color(0xff1e2d);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    floorUniforms.uTime.value = t;

    let maxBrake = 0;
    let brakeSumSin = 0;
    let brakeSumCos = 0;
    let brakeWeight = 0;
    let brakingCount = 0;

    if (t < T_CRUISE) {
      // Hook Act: live pre-existing shockwave propagating backward right from Frame 0,
      // then smoothly spacing back into uniform cruise as T_CRUISE arrives!
      sampleSim(7.2 + t, hookAng, hookBrk);
      const resetU = easeInOutCubic((t - (T_CRUISE - 1.45)) / 1.15);
      // Anchor uniform phase to match exactly at T_TAP
      const baseZero = startOffset - OMEGA_0 * (T_TAP - t);
      for (let i = 0; i < CAR_COUNT; i++) {
        // Align hook angle modulo 2*PI close to uniform angle for smooth blend
        let targetA = baseZero - i * D_THETA;
        let diff = ((hookAng[i] - targetA + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        tmpAng[i] = targetA + diff * (1 - resetU);
        tmpBrk[i] = hookBrk[i] * (1 - resetU);
      }
    } else if (t < T_TAP) {
      // Uniform Cruise Phase: 24 cars evenly spaced around circular ring at identical speed
      const baseZero = startOffset - OMEGA_0 * (T_TAP - t);
      for (let i = 0; i < CAR_COUNT; i++) {
        tmpAng[i] = baseZero - i * D_THETA;
        tmpBrk[i] = 0;
      }
    } else {
      // Post-Tap Phase: 1s brake tap -> backward propagating crimson shockwave!
      sampleSim(t - T_TAP, tmpAng, tmpBrk);
    }

    // Update all 24 car meshes + compute shockwave centroid
    for (let i = 0; i < CAR_COUNT; i++) {
      const a = tmpAng[i];
      const brk = tmpBrk[i];
      const car = cars[i];

      const x = Math.sin(a) * RING_R;
      const z = Math.cos(a) * RING_R;
      car.group.position.set(x, DECK_Y + 0.005, z);
      car.group.rotation.y = a + Math.PI * 0.5;

      if (car.beacon) {
        car.beacon.rotation.y = t * 2.6;
        car.beacon.position.y = 0.24 + Math.sin(t * 4.5) * 0.025;
      }

      car.tailMat.color.copy(cTailOff).lerp(cTailOn, brk);
      car.haloMat.opacity = brk * 0.88;
      const hs = 0.7 + brk * 0.85;
      car.haloMat.needsUpdate = false;
      car.group.children[car.group.children.length - (car.beacon ? 2 : 1)].scale.set(1.2 * hs, 0.7 * hs, 0.9 * hs);

      if (brk > 0.28) {
        brakingCount++;
        brakeSumSin += Math.sin(a) * brk;
        brakeSumCos += Math.cos(a) * brk;
        brakeWeight += brk;
        if (brk > maxBrake) maxBrake = brk;
      }
    }

    // Glowing Crimson Shockwave Arc + PointLight tracking the jam center
    let waveAngle = 0;
    if (brakeWeight > 0.35) {
      waveAngle = Math.atan2(brakeSumSin, brakeSumCos);
      waveArcMat.opacity = clamp(brakeWeight * 0.22, 0, 0.65);
      // Center torus arc around waveAngle (Torus arc lies in +X..+Z after rotateX(PI/2))
      waveArc.rotation.y = -waveAngle + Math.PI * 0.5 - 0.425;
      shockLight.position.set(Math.sin(waveAngle) * RING_R, DECK_Y + 0.45, Math.cos(waveAngle) * RING_R);
      shockLight.intensity = 6.0 * clamp(brakeWeight * 0.35, 0, 1);
    } else {
      waveArcMat.opacity = 0;
      shockLight.intensity = 0;
    }

    // ---------------- OBLIQUE 9:16 CINEMA CAMERA RIG ----------------
    // Radius = 2.45, outer rim = 2.82 -> at distance ~14.4, half-width = 3.27 > 2.82 (zero clipping!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, -0.25, 0);

    if (t < T_CRUISE) {
      const u = easeInOutCubic(t / T_CRUISE);
      camPos.set(-0.5 + u * 0.6, 8.2 - u * 0.3, 12.6 - u * 0.4);
      camLook.set(0.0, -0.22, 0.05);
    } else if (t < T_TAP) {
      const u = easeInOutCubic((t - T_CRUISE) / (T_TAP - T_CRUISE));
      camPos.set(0.1 - u * 0.4, 7.9 - u * 1.1, 12.2 - u * 1.0);
      camLook.set(0.0, -0.10, 0.45 * u);
    } else if (t < T_WAVE) {
      // Smoothly lean in slightly toward Car #1's tap and first followers reacting
      const u = easeOutCubic((t - T_TAP) / 2.2);
      camPos.set(-0.3 + u * 0.5, 6.8 + u * 0.9, 11.2 + u * 1.0);
      camLook.set(0.0, -0.15, 0.35 * (1 - u * 0.5));
    } else {
      // Elevated full-ring oblique orbit showing backward shockwave chasing around the entire ring!
      const u = clamp((t - T_WAVE) / (TOTAL_DUR - T_WAVE), 0, 1);
      const orbitA = Math.sin(u * Math.PI) * 0.22;
      camPos.set(Math.sin(orbitA) * 12.4, 8.1 + Math.sin(u * Math.PI) * 0.4, Math.cos(orbitA) * 12.4);
      camLook.set(0.0, -0.22, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE BLOOM + MINIMALIST HUD ----------------
    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '1-SEC BRAKE TAP',
      line2: 'TRAPS 24 CARS!',
      accent: '#EF4444',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'RING FLOW (24 CARS)';
      let val = '60 MPH EVEN';
      let col = '#38BDF8';
      if (t < T_CRUISE) {
        title = 'SHOCKWAVE SPEED';
        val = '-12 MPH BACKWARD';
        col = '#EF4444';
      } else if (t >= T_TAP && t < T_TAP + 1.5) {
        title = 'CAR #1 BRAKE TAP';
        val = '1.0 SEC ONLY';
        col = '#F2D450';
      } else if (t >= T_TAP + 1.5) {
        title = 'BRAKE WAVE DIR';
        val = `${brakingCount} CARS JAMMED`;
        col = '#EF4444';
      }
      V3Hud.drawCornerReadout(stage, 'jam-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_TAP && t < T_WAVE - 0.5) {
      const heroPos = cars[0].group.position.clone().add(new THREE.Vector3(0, 0.28, 0));
      V3Hud.drawCleanPin(stage, camera, heroPos, {
        id: 'pin-car1',
        label: t < T_TAP + 1.2 ? 'CAR #1 TAPS 1s' : 'CAR #1 ESCAPES!',
        accent: '#F2D450',
        ox: 35,
        oy: -85,
        minY: 360,
      });
    } else if (t >= T_WAVE - 0.5 && brakeWeight > 0.4) {
      const wavePos = new THREE.Vector3(Math.sin(waveAngle) * RING_R, DECK_Y + 0.25, Math.cos(waveAngle) * RING_R);
      V3Hud.drawCleanPin(stage, camera, wavePos, {
        id: 'pin-wave',
        label: 'WAVE MOVES BACK <-',
        accent: '#EF4444',
        ox: 0,
        oy: -95,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
