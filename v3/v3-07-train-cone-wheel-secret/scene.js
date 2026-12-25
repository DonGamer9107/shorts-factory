/* v3-07-train-cone-wheel-secret — Daylight GLSL Valley Sky (useBloom:false) + Curved Steel Rails + Flat Derail vs 3-Deg Cone Steering */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.0;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_FLAT = B.flat_fail ? B.flat_fail.start : 4.6;
  const T_CONE = B.cone_shift ? B.cone_shift.start : 9.6;
  const T_PAYOFF = B.payoff ? B.payoff.start : 14.2;
  const T_LOOP = B.loop ? B.loop.start : 19.0;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x9fc8e6, 0.009);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 160);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight sunlit steel & valley terrain with zero glare halo!
    envIntensity: 0.62,
    exposure: 0.90,
  });

  // ---------------- GLSL DAYLIGHT VALLEY SKY DOME (fog:false, no fwidth) ----------------
  const skyGeo = new THREE.SphereGeometry(95, 32, 24);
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
        vec3 zenith = vec3(0.14, 0.41, 0.78);
        vec3 horizon = vec3(0.60, 0.79, 0.93);
        vec3 col = mix(horizon, zenith, pow(max(0.0, h), 0.50));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // ---------------- SUNLIT VALLEY LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0xa5d8ff, 0x3e5938, 1.2);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffeed6, 2.0);
  sun.position.set(10, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
  scene.add(sun);

  // ---------------- VALLEY MEADOW & MOUNTAIN RIDGES ----------------
  function makeMeadowTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#4a6b41';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(62, 92, 54, 0.35)' : 'rgba(92, 124, 78, 0.25)';
      g.fillRect((i * 73) % 506, (i * 47) % 506, 18, 12);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 14);
    return t;
  }

  const valleyFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 130),
    new THREE.MeshStandardMaterial({ color: 0x527347, map: makeMeadowTex(), roughness: 0.94, metalness: 0.02 })
  );
  valleyFloor.rotation.x = -Math.PI / 2;
  valleyFloor.position.y = -0.15;
  valleyFloor.receiveShadow = true;
  scene.add(valleyFloor);

  // Distant alpine mountain ridges kept low on flanks so rich blue GLSL sky fills top 35% of frame!
  const mtnMat = new THREE.MeshStandardMaterial({ color: 0x526373, roughness: 0.92, metalness: 0.04 });
  for (let [mx, my, mz, mr, mh] of [
    [-28, 3.8, -46, 13, 9],
    [22, 3.5, -44, 14, 8.5],
    [-38, 3.2, -22, 12, 8],
    [32, 3.0, -26, 13, 7.5],
  ]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, mr, mh, 7), mtnMat);
    m.position.set(mx, my - 0.5, mz);
    scene.add(m);
  }

  // ---------------- CURVED TWIN STEEL RAIL TRACK ----------------
  // Track starts straight along +Z from (0, 0, -16) to (0, 0, -3), then sweeps smoothly LEFT (-X) at radius R=9.0
  const STRAIGHT_LEN = 13.0;
  const R_CURVE = 9.0;
  const MAX_THETA = 1.45; // ~83 deg sweeping curve
  const ARC_LEN = R_CURVE * MAX_THETA;
  const EXIT_LEN = 10.0;
  const TOTAL_TRACK = STRAIGHT_LEN + ARC_LEN + EXIT_LEN;
  const GAUGE = 1.64;

  function sampleTrack(dist) {
    const d = clamp(dist, 0, TOTAL_TRACK);
    if (d <= STRAIGHT_LEN) {
      return {
        x: 0,
        z: -16 + d,
        tx: 0,
        tz: 1,
        nx: 1, // +X is outward (right rail)
        nz: 0,
        inCurve: false,
      };
    } else if (d <= STRAIGHT_LEN + ARC_LEN) {
      const th = (d - STRAIGHT_LEN) / R_CURVE;
      return {
        x: -R_CURVE * (1 - Math.cos(th)),
        z: -3 + R_CURVE * Math.sin(th),
        tx: -Math.sin(th),
        tz: Math.cos(th),
        nx: Math.cos(th), // Points radially outward from curve center (-R_CURVE, 0, -3)!
        nz: Math.sin(th),
        inCurve: true,
      };
    } else {
      const ex = d - (STRAIGHT_LEN + ARC_LEN);
      const tx = -Math.sin(MAX_THETA);
      const tz = Math.cos(MAX_THETA);
      const bx = -R_CURVE * (1 - Math.cos(MAX_THETA));
      const bz = -3 + R_CURVE * Math.sin(MAX_THETA);
      return {
        x: bx + tx * ex,
        z: bz + tz * ex,
        tx,
        tz,
        nx: Math.cos(MAX_THETA),
        nz: Math.sin(MAX_THETA),
        inCurve: false,
      };
    }
  }

  // Build gravel ballast bed + wooden sleepers + twin brushed steel rails
  const N_SAMPLES = 96;
  const outerPts = [];
  const innerPts = [];
  const tieGeo = new THREE.BoxGeometry(2.55, 0.14, 0.28);
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.88, metalness: 0.05 });
  const ballastGeo = new THREE.BoxGeometry(3.2, 0.14, 0.72);
  const ballastMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.94, metalness: 0.04 });

  for (let i = 0; i <= N_SAMPLES; i++) {
    const d = (i / N_SAMPLES) * TOTAL_TRACK;
    const s = sampleTrack(d);
    const yaw = Math.atan2(s.tx, s.tz);
    outerPts.push(new THREE.Vector3(s.x + s.nx * (GAUGE * 0.5), 0.22, s.z + s.nz * (GAUGE * 0.5)));
    innerPts.push(new THREE.Vector3(s.x - s.nx * (GAUGE * 0.5), 0.22, s.z - s.nz * (GAUGE * 0.5)));

    if (i % 2 === 0) {
      const tie = new THREE.Mesh(tieGeo, tieMat);
      tie.position.set(s.x, 0.08, s.z);
      tie.rotation.y = yaw;
      tie.castShadow = true;
      tie.receiveShadow = true;
      scene.add(tie);
    }
    const bal = new THREE.Mesh(ballastGeo, ballastMat);
    bal.position.set(s.x, -0.06, s.z);
    bal.rotation.y = yaw;
    bal.receiveShadow = true;
    scene.add(bal);
  }

  const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.24, metalness: 0.88 });
  const outerRail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerPts), 96, 0.075, 8, false), railMat);
  outerRail.castShadow = true;
  const innerRail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerPts), 96, 0.075, 8, false), railMat);
  innerRail.castShadow = true;
  scene.add(outerRail, innerRail);

  // ---------------- STEEL TRAIN WHEELSET BUILDER (FLAT CYLINDER vs 3-DEG BEVEL CONE) ----------------
  function makeWheelTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#64748b';
    g.fillRect(0, 0, 256, 256);
    // Machined spoke/rivet notches around wheel face so spin is super crisp!
    g.fillStyle = '#334155';
    for (let k = 0; k < 8; k++) {
      g.fillRect(k * 32 + 4, 24, 14, 208);
    }
    g.fillStyle = '#cbd5e1';
    g.fillRect(0, 0, 256, 20);
    g.fillRect(0, 236, 256, 20);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const wheelTex = makeWheelTex();
  const steelWheelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, map: wheelTex, roughness: 0.26, metalness: 0.88 });
  const flangeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.32, metalness: 0.86 });
  const axleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.86 });

  const wheelsetRoot = new THREE.Group();
  scene.add(wheelsetRoot);

  // Rolling axle group (rotates around X as train travels)
  const rollingAxle = new THREE.Group();
  wheelsetRoot.add(rollingAxle);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 2.38, 20), axleMat);
  shaft.rotation.z = Math.PI / 2;
  shaft.castShadow = true;
  rollingAxle.add(shaft);

  // Open steel bogie crossbeam yoke above axle (non-rolling, shows heavy train mass!)
  const yoke = new THREE.Mesh(
    new THREE.BoxGeometry(2.34, 0.16, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.72 })
  );
  yoke.position.set(0, 0.74, 0);
  yoke.castShadow = true;
  wheelsetRoot.add(yoke);

  [-1.08, 1.08].forEach((bx) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.76, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.72 })
    );
    leg.position.set(bx, 0.38, 0);
    wheelsetRoot.add(leg);
  });

  // Flat Cylinder Wheels Group (constant radius 0.50 across tread)
  const flatWheels = new THREE.Group();
  const R_BASE = 0.50;
  [-1, 1].forEach((side) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(R_BASE, R_BASE, 0.30, 32), steelWheelMat);
    w.rotation.z = -Math.PI / 2;
    w.position.x = side * (GAUGE * 0.5);
    w.castShadow = true;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.60, 0.045, 32), flangeMat);
    fl.rotation.z = -Math.PI / 2;
    fl.position.x = side * (GAUGE * 0.5 - 0.16);
    flatWheels.add(w, fl);
  });
  rollingAxle.add(flatWheels);

  // 3-Degree Bevel Cone Wheels Group (LARGER radius toward inside flange, SMALLER toward outside edge!)
  const coneWheels = new THREE.Group();
  const R_INNER = 0.58;
  const R_OUTER = 0.40;
  // Right wheel (side=+1): rotateZ(-PI/2) puts cylinder +Y at +X (outside) and -Y at -X (inside flange)
  const coneR = new THREE.Mesh(new THREE.CylinderGeometry(R_OUTER, R_INNER, 0.34, 32), steelWheelMat);
  coneR.rotation.z = -Math.PI / 2;
  coneR.position.x = GAUGE * 0.5;
  coneR.castShadow = true;
  const flR = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.045, 32), flangeMat);
  flR.rotation.z = -Math.PI / 2;
  flR.position.x = GAUGE * 0.5 - 0.18;

  // Left wheel (side=-1): rotateZ(-PI/2) puts cylinder +Y at +X (inside flange) and -Y at -X (outside)
  const coneL = new THREE.Mesh(new THREE.CylinderGeometry(R_INNER, R_OUTER, 0.34, 32), steelWheelMat);
  coneL.rotation.z = -Math.PI / 2;
  coneL.position.x = -GAUGE * 0.5;
  coneL.castShadow = true;
  const flL = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.045, 32), flangeMat);
  flL.rotation.z = -Math.PI / 2;
  flL.position.x = -GAUGE * 0.5 + 0.18;

  // Highlighting glowing contact rings on cone wheels (flush on tapered treads!)
  const ringOuterMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.92 });
  const ringInnerMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.92 });
  const contactRingR = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.024, 10, 32), ringOuterMat);
  contactRingR.rotation.y = Math.PI / 2;
  contactRingR.position.x = GAUGE * 0.5 - 0.09;
  const contactRingL = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.024, 10, 32), ringInnerMat);
  contactRingL.rotation.y = Math.PI / 2;
  contactRingL.position.x = -GAUGE * 0.5 - 0.08;

  coneWheels.add(coneR, flR, coneL, flL, contactRingR, contactRingL);
  rollingAxle.add(coneWheels);

  // ---------------- DERAILMENT FRICTION SPARKS ----------------
  const SPARK_N = 40;
  const spPos = new Float32Array(SPARK_N * 3);
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const sparks = new THREE.Points(
    spGeo,
    new THREE.PointsMaterial({ color: 0xf97316, size: 0.14, transparent: true, opacity: 0.0 })
  );
  scene.add(sparks);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    let mode = 'flat'; // 'flat' | 'cone'
    let trackDist = 6.0;
    let derailU = 0;
    let lateralShift = 0;

    if (t < T_FLAT) {
      // Frame 0 dynamic teaser: Wheelset actively curving around the sweeping bend!
      const u = (t % 3.5) / 3.5;
      trackDist = 11.2 + u * 8.5;
      mode = 'flat';
    } else if (t < T_CONE) {
      // Flat wheelset enters curve at dist=13.0, binds against outer rail, and DERAILS outward!
      mode = 'flat';
      const el = t - T_FLAT;
      const runDur = Math.max(2.6, (T_CONE - T_FLAT) * 0.85);
      const u = clamp(el / runDur, 0, 1);
      trackDist = 8.0 + u * 12.0; // Passes dist=13.0 around u=0.42!
      if (trackDist > 13.8) {
        derailU = easeOutCubic((trackDist - 13.8) / 4.5);
      }
    } else {
      // Cone wheelset enters exact same curve, slides slightly outward onto larger outer bevel, and glides smoothly!
      mode = 'cone';
      const el = t - T_CONE;
      const coneDur = Math.max(6.0, TOTAL_DUR - T_CONE);
      const u = clamp(el / coneDur, 0, 1);
      trackDist = 8.0 + u * 23.0; // Rides all the way cleanly through curve and onto exit!
      if (trackDist > 12.8) {
        const curveProgress = clamp((trackDist - 12.8) / 2.2, 0, 1) * clamp(1 - (trackDist - (STRAIGHT_LEN + ARC_LEN)) / 2.5, 0, 1);
        lateralShift = 0.14 * curveProgress;
      }
    }

    flatWheels.visible = mode === 'flat';
    coneWheels.visible = mode === 'cone';

    const s = sampleTrack(trackDist);
    const yaw = Math.atan2(s.tx, s.tz);

    // Compute world position (with outward derailment jump when flat wheelset binds!)
    const posX = s.x + s.nx * (lateralShift + derailU * 1.15);
    const posZ = s.z + s.nz * (lateralShift + derailU * 1.15);
    const jumpY = derailU > 0 ? Math.sin(Math.min(1, derailU * 1.4) * Math.PI) * 0.38 - derailU * 0.22 : 0;
    const baseY = 0.26 + R_BASE + jumpY;

    wheelsetRoot.position.set(posX, baseY, posZ);
    wheelsetRoot.rotation.set(
      derailU * 0.18,
      yaw - derailU * 0.42, // Twisted off-track heading!
      derailU * -0.32       // Tilted off the outer rail onto ballast!
    );
    rollingAxle.rotation.x = trackDist / R_BASE;

    // Sparks burst when flat wheelset grinds & derails on outer rail!
    const sparkA = mode === 'flat' && derailU > 0.02 && derailU < 0.92 ? (1 - derailU) * 0.95 : 0;
    sparks.material.opacity = sparkA;
    if (sparkA > 0.02) {
      const arr = spGeo.attributes.position.array;
      for (let k = 0; k < SPARK_N; k++) {
        const a = k * 2.1 + t * 14;
        const r = derailU * (0.4 + (k % 5) * 0.32);
        arr[k * 3 + 0] = posX + s.nx * (GAUGE * 0.5) + Math.cos(a) * r;
        arr[k * 3 + 1] = 0.35 + Math.abs(Math.sin(a * 1.4)) * r * 1.2;
        arr[k * 3 + 2] = posZ + s.nz * (GAUGE * 0.5) + Math.sin(a) * r;
      }
      spGeo.attributes.position.needsUpdate = true;
    }

    // 3. Cinema Chase Camera Rig (keeps full 2.38m wheelset + rails inside 10%..90% 9:16 bounds!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(posX, 0.72, posZ);

    if (t < T_CONE) {
      // Front 3/4 tracking shot looking right down the curving steel rails at the incoming wheelset!
      const ahead = 7.4;
      camPos.set(
        posX + s.tx * ahead + s.nx * 2.1,
        2.55,
        posZ + s.tz * ahead + s.nz * 2.1
      );
      camLook.set(posX + s.nx * (derailU * 0.35), 0.72, posZ + s.nz * (derailU * 0.35));
    } else if (t < T_PAYOFF) {
      // Close-up on the 3-deg bevel cone wheelset sliding outward on the rails!
      const u = easeOutCubic((t - T_CONE) / 1.4);
      const ahead = 6.2 - u * 1.0;
      camPos.set(
        posX + s.tx * ahead + s.nx * (1.8 - u * 0.6),
        2.05 - u * 0.45,
        posZ + s.tz * ahead + s.nz * (1.8 - u * 0.6)
      );
      camLook.set(posX, 0.70, posZ);
    } else {
      // Smooth wide-angle sweeping curve ride showing outer wheel (large radius) vs inner wheel (small radius)!
      const u = easeOutCubic((t - T_PAYOFF) / 1.4);
      const ahead = 5.2 + u * 2.2;
      camPos.set(
        posX + s.tx * ahead + s.nx * (1.2 + u * 1.6),
        1.6 + u * 1.4,
        posZ + s.tz * ahead + s.nz * (1.2 + u * 1.6)
      );
      camLook.set(posX, 0.68, posZ);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.14);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '100-TON STEEL TRAIN',
      line2: 'TURNS WITH ZERO GEARS!',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'SOLID RIGID AXLE';
      let val = 'FLAT CYLINDER';
      let col = '#EF4444';
      if (mode === 'flat' && derailU > 0.15) {
        title = 'CURVE BINDING';
        val = 'DERAILED!';
        col = '#EF4444';
      } else if (mode === 'cone') {
        title = '3° BEVEL CONE WHEEL';
        val = trackDist > 13.0 ? 'SELF-STEERING OK' : 'OUTWARD SHIFT';
        col = '#0284C7';
      }
      V3Hud.drawCornerReadout(stage, 'train-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (mode === 'flat' && derailU > 0.15) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(posX, 0.9, posZ), {
        id: 'pin-derail',
        label: 'EQUAL RADIUS SKIDS!',
        accent: '#EF4444',
        ox: 0,
        oy: -115,
        minY: 360,
      });
    } else if (mode === 'cone' && t >= T_CONE + 0.8) {
      const outerWorld = new THREE.Vector3(posX + s.nx * (GAUGE * 0.5), 0.78, posZ + s.nz * (GAUGE * 0.5));
      V3Hud.drawCleanPin(stage, camera, outerWorld, {
        id: 'pin-cone',
        label: 'WIDER OUTER CONE R+',
        accent: '#0284C7',
        ox: 0,
        oy: -120,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
