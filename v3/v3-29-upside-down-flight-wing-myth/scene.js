/* v3-29-upside-down-flight-wing-myth — Laser Wind Tunnel + Inverted Aerobatic Jet + +8 Deg AoA Downwash & Barn-Door Proof */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.73;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 5.20);
  const T_TWIST = beatStart('twist', 10.37);
  const T_PAYOFF = beatStart('payoff', 14.87);
  const T_LOOP = beatStart('loop', 19.22);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d19);
  scene.fog = new THREE.FogExp2(0x070d19, 0.017);

  const camera = new THREE.PerspectiveCamera(48, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.20,
    bloomRadius: 0.32,
    bloomThreshold: 0.89,
    envIntensity: 0.78,
    exposure: 1.00,
  });

  // ---------------- WIND-TUNNEL LABORATORY LIGHTING ----------------
  const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.72);
  keyLight.position.set(4.5, 10.5, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -6; keyLight.shadow.camera.right = 6;
  keyLight.shadow.camera.top = 6; keyLight.shadow.camera.bottom = -6;
  scene.add(keyLight);

  const cyanFill = new THREE.DirectionalLight(0x38bdf8, 1.45);
  cyanFill.position.set(-7, 4, 5);
  scene.add(cyanFill);

  const rimOrange = new THREE.DirectionalLight(0xf97316, 1.15);
  rimOrange.position.set(5, -3, -6);
  scene.add(rimOrange);

  const tunnelGlow = new THREE.PointLight(0x06b6d4, 2.4, 9.0, 1.5);
  tunnelGlow.position.set(0, 1.2, 1.8);
  scene.add(tunnelGlow);

  // ---------------- LASER WIND-TUNNEL STRUCTURE ----------------
  function makeTunnelFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0c1526';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 10);
    return t;
  }

  const floorTex = makeTunnelFloorTex();
  const tunnelFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 26),
    new THREE.MeshStandardMaterial({ color: 0x162238, map: floorTex, roughness: 0.30, metalness: 0.68 })
  );
  tunnelFloor.rotation.x = -Math.PI / 2;
  tunnelFloor.position.y = -2.25;
  tunnelFloor.receiveShadow = true;
  scene.add(tunnelFloor);

  // Structural anodized open-front wind-tunnel portal frames strictly behind jet (z = -2.6, ZERO front obstruction!)
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 });
  for (let rx = -5.5; rx <= 5.5; rx += 2.75) {
    const rearPost = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 5.1, 14), ribMat);
    rearPost.position.set(rx, 0.35, -2.65);
    scene.add(rearPost);

    const floorRib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 4.2), ribMat);
    floorRib.position.set(rx, -2.21, -0.55);
    scene.add(floorRib);

    const ceilingRib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 2.2), ribMat);
    ceilingRib.position.set(rx, 2.86, -1.65);
    scene.add(ceilingRib);
  }
  // Upper/lower longitudinal tunnel rails strictly behind jet (z = -2.65)
  for (const sy of [-2.20, 2.85]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 0.14), ribMat);
    rail.position.set(0, sy, -2.65);
    scene.add(rail);
  }

  // ---------------- CAMBERED AIRFOIL SHAPE HELPER ----------------
  function makeCamberedAirfoilShape(chord, thick) {
    // Nose/Leading edge at -chord/2, Trailing edge at +chord/2
    // Upright: curved upper camber (+Y), nearly flat lower surface (-Y)
    const s = new THREE.Shape();
    const n = 28;
    const x0 = -chord * 0.5;
    s.moveTo(x0, 0);
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      const x = x0 + u * chord;
      const yt = 5 * thick * (0.2969 * Math.sqrt(u) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1015 * u * u * u * u);
      const yc = 0.075 * chord * (u < 0.4 ? (2 * 0.4 * u - u * u) / 0.16 : ((1 - 2 * 0.4) + 2 * 0.4 * u - u * u) / 0.36);
      s.lineTo(x, yc + yt);
    }
    for (let i = n - 1; i >= 0; i--) {
      const u = i / n;
      const x = x0 + u * chord;
      const yt = 5 * thick * (0.2969 * Math.sqrt(u) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1015 * u * u * u * u);
      const yc = 0.075 * chord * (u < 0.4 ? (2 * 0.4 * u - u * u) / 0.16 : ((1 - 2 * 0.4) + 2 * 0.4 * u - u * u) / 0.36);
      s.lineTo(x, yc - yt * 0.42);
    }
    s.closePath();
    return s;
  }

  // ---------------- SLEEK 3D STUNT JET + CAMBERED WING ----------------
  // Hierarchy: pitchGroup (z rotation = -aoaRad, lifts nose at -X!) -> rollGroup (x rotation = rollRad, 0=upright, PI=inverted)
  const pitchGroup = new THREE.Group();
  pitchGroup.position.set(0, 0.25, 0);
  scene.add(pitchGroup);

  const rollGroup = new THREE.Group();
  pitchGroup.add(rollGroup);

  const matRed = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.28, metalness: 0.45 });
  const matSilver = new THREE.MeshStandardMaterial({ color: 0xbac7d8, roughness: 0.32, metalness: 0.72 });
  const matCarbon = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.72 });
  const matCanopy = new THREE.MeshStandardMaterial({ color: 0x0c2442, roughness: 0.08, metalness: 0.35 });
  const matGlowEdge = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.20 });

  // Fuselage along X: nose at -X = -1.35, tail at +X = +1.35
  const fuseMain = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 1.35, 24), matRed);
  fuseMain.rotation.z = Math.PI / 2;
  fuseMain.position.set(-0.20, 0, 0);
  fuseMain.castShadow = true;
  rollGroup.add(fuseMain);

  const fuseTail = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.07, 1.15, 24), matSilver);
  fuseTail.rotation.z = Math.PI / 2;
  fuseTail.position.set(0.88, 0, 0);
  fuseTail.castShadow = true;
  rollGroup.add(fuseTail);

  // Tapered spinner nose (CylinderGeometry, NO ConeGeometry!)
  const spinner = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.16, 0.48, 24), matSilver);
  spinner.rotation.z = Math.PI / 2;
  spinner.position.set(-1.12, 0, 0);
  rollGroup.add(spinner);

  // Spinning 3-blade propeller
  const propHub = new THREE.Group();
  propHub.position.set(-0.96, 0, 0);
  const bladeGeo = new THREE.BoxGeometry(0.025, 0.56, 0.07);
  for (let b = 0; b < 3; b++) {
    const bg = new THREE.Group();
    bg.rotation.x = (b * Math.PI * 2) / 3;
    const bl = new THREE.Mesh(bladeGeo, matCarbon);
    bl.position.y = 0.28;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.08, 0.072), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    tip.position.y = 0.54;
    bg.add(bl, tip);
    propHub.add(bg);
  }
  rollGroup.add(propHub);

  // Bubble canopy (+Y upright, flips to -Y when inverted!)
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), matCanopy);
  canopy.scale.set(2.3, 0.85, 0.72);
  canopy.position.set(-0.08, 0.16, 0);
  rollGroup.add(canopy);

  // Main Cambered Airfoil Wing (ExtrudeGeometry spanning along Z!)
  const wingShape = makeCamberedAirfoilShape(1.06, 0.20);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 3.10,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.010,
    bevelSegments: 2,
  });
  wingGeo.translate(0, 0, -1.55);
  const camberedWing = new THREE.Mesh(wingGeo, matSilver);
  camberedWing.position.set(-0.18, -0.02, 0);
  camberedWing.castShadow = true;
  rollGroup.add(camberedWing);

  // Glowing wingtip airfoil cross-section outline so curved camber vs flat side reads immediately!
  const edgePts = wingShape.getPoints(48).map((p) => new THREE.Vector3(p.x - 0.18, p.y - 0.02, 1.56));
  edgePts.push(edgePts[0].clone());
  const camberedOutlinePos = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts), 64, 0.018, 8, false),
    matGlowEdge
  );
  rollGroup.add(camberedOutlinePos);
  const camberedOutlineNeg = camberedOutlinePos.clone();
  camberedOutlineNeg.position.z = -3.12;
  rollGroup.add(camberedOutlineNeg);

  // Flat "Barn Door" Comparison Slab (fades in during Payoff beat to show flat plate also makes lift!)
  const barnDoorMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.38,
    metalness: 0.45,
    transparent: true,
    opacity: 0.0,
  });
  const barnDoorWing = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.065, 3.14), barnDoorMat);
  barnDoorWing.position.set(-0.18, 0.02, 0);
  rollGroup.add(barnDoorWing);

  // Tail fin & horizontal stabilizer
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.045), matRed);
  vTail.position.set(1.20, 0.24, 0);
  vTail.rotation.z = -0.22;
  rollGroup.add(vTail);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 1.05), matRed);
  hStab.position.set(1.20, 0.03, 0);
  rollGroup.add(hStab);

  // ---------------- LIFT & DEFLECTION 3D FORCE ARROWS ----------------
  function buildArrow(colorHex) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.45,
      roughness: 0.24,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.76, 14), mat);
    shaft.position.y = 0.38;
    // Tapered CylinderGeometry arrowhead (NO ConeGeometry!)
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.135, 0.28, 16), mat);
    head.position.y = 0.88;
    grp.add(shaft, head);
    scene.add(grp);
    return { grp, mat };
  }

  const liftArrow = buildArrow(0x10b981);   // Upward Emerald Lift Arrow
  const downArrow = buildArrow(0xf43f5e);   // Downward Red Anti-Lift (at 0 deg inverted)
  const deflectArrow = buildArrow(0x0ea5e9);// Downwash Air Deflection Arrow

  // ---------------- DYNAMIC CYAN WIND-TUNNEL STREAMLINES (TUBE RIBBONS + CAPSULES) ----------------
  const STREAM_ROWS = [
    { y0: -0.95, z0: 0.90 },
    { y0: -0.45, z0: 0.90 },
    { y0: 0.05,  z0: 0.90 },
    { y0: 0.55,  z0: 0.90 },
    { y0: 1.05,  z0: 0.90 },
    { y0: -0.35, z0: -0.90 },
    { y0: 0.15,  z0: -0.90 },
    { y0: 0.65,  z0: -0.90 },
  ];
  const STREAM_SEGS = 28;
  const streamlines = [];

  function evalStreamY(x, y0, aoaDeg, invMix) {
    // Wing sits around x in [-0.75, +0.45], y ~ 0.25
    const yRel = y0 - 0.25;
    const distY = Math.abs(yRel);
    const prox = Math.exp(-distY * 0.85);
    const wake = 1 / (1 + Math.exp(-(x + 0.2) * 2.6));
    const camberPush = invMix * 0.24 * Math.exp(-Math.pow((x + 0.15) / 0.65, 2));
    const downwash = -(aoaDeg / 8.0) * 0.96 * wake * prox;
    const bowPush = -0.14 * Math.exp(-Math.pow((x + 0.72) / 0.40, 2)) * Math.sign(yRel || 1);
    return y0 + (camberPush * prox) + downwash + bowPush * prox;
  }

  // Use oriented glowing cylinder segments so streamlines are crisp 3D ribbons in WebGL (not 1px GL_LINES!)
  const TOTAL_RIBBON_SEGS = STREAM_ROWS.length * STREAM_SEGS;
  const ribbonMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.014, 0.014, 1.0, 6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62 }),
    TOTAL_RIBBON_SEGS
  );
  scene.add(ribbonMesh);
  for (let s = 0; s < STREAM_ROWS.length; s++) {
    streamlines.push({ y0: STREAM_ROWS[s].y0, z0: STREAM_ROWS[s].z0 });
  }

  // Flowing glowing cyan tracer capsules along the streamlines
  const DOTS_PER_LINE = 4;
  const TOTAL_DOTS = STREAM_ROWS.length * DOTS_PER_LINE;
  const streamDots = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.042, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.92 }),
    TOTAL_DOTS
  );
  scene.add(streamDots);
  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const segDir = new THREE.Vector3();

  // ---------------- FLIGHT STATE EVALUATION ----------------
  function evalFlightState(t) {
    // Returns { rollRad, aoaDeg, barnMix }
    if (t < T_SETUP) {
      // Frame 0 Climax! Inverted upside down +8 deg AoA flying strongly!
      return { rollRad: Math.PI, aoaDeg: 8.0, barnMix: 0.0 };
    } else if (t < T_SETUP + 1.6) {
      // Flip upright -> inverted at 0 deg AoA
      const u = easeInOutCubic((t - T_SETUP) / 1.6);
      return { rollRad: u * Math.PI, aoaDeg: 0.0, barnMix: 0.0 };
    } else if (t < T_TWIST) {
      // Hold inverted at 0 deg showing downward camber push
      return { rollRad: Math.PI, aoaDeg: 0.0, barnMix: 0.0 };
    } else if (t < T_TWIST + 1.4) {
      // Pitch nose UP +8 degrees!
      const u = easeOutCubic((t - T_TWIST) / 1.4);
      return { rollRad: Math.PI, aoaDeg: u * 8.0, barnMix: 0.0 };
    } else if (t < T_PAYOFF) {
      return { rollRad: Math.PI, aoaDeg: 8.0, barnMix: 0.0 };
    } else if (t < T_LOOP) {
      // Payoff: reveal flat barn-door plate overlay peaking around middle of beat!
      const u = (t - T_PAYOFF) / (T_LOOP - T_PAYOFF);
      const bm = Math.sin(clamp(u * 1.2, 0, 1) * Math.PI);
      return { rollRad: Math.PI, aoaDeg: 8.0, barnMix: bm };
    } else {
      return { rollRad: Math.PI, aoaDeg: 8.0, barnMix: 0.0 };
    }
  }

  // ---------------- MULTI-SHOT CAMERA CUTS (6 SHOTS / 5 CUTS) ----------------
  const T_SHOT1 = T_SETUP - 0.05; // ~5.15s
  const T_SHOT2 = 8.85;
  const T_SHOT3 = 12.65;
  const T_SHOT4 = T_PAYOFF + 1.50;// ~16.37s
  const T_SHOT5 = T_LOOP + 0.35;  // ~19.57s

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const st = evalFlightState(t);

    // Subtle aerodynamic flight float
    const hoverY = 0.25 + Math.sin(t * 2.4) * 0.04;
    pitchGroup.position.y = hoverY;
    pitchGroup.rotation.z = -(st.aoaDeg * Math.PI) / 180; // -Z raises -X nose UP!
    rollGroup.rotation.x = st.rollRad;
    propHub.rotation.x = t * 26.0;

    // Scroll wind-tunnel floor texture to match high-speed wind left-to-right
    floorTex.offset.x = -(t * 1.45) % 1.0;

    // Barn-door flat slab morph overlay during Payoff
    barnDoorMat.opacity = st.barnMix * 0.78;
    camberedWing.material.opacity = 1.0 - st.barnMix * 0.45;
    camberedWing.material.transparent = st.barnMix > 0.05;

    // Update 3D ribbon streamlines & tracer particles
    const invMix = st.rollRad > 1.5 ? 1.0 : 0.0;
    let rIdx = 0;
    let dIdx = 0;
    for (let s = 0; s < streamlines.length; s++) {
      const sl = streamlines[s];
      for (let i = 0; i < STREAM_SEGS; i++) {
        const x1 = -3.8 + (i / STREAM_SEGS) * 7.6;
        const x2 = -3.8 + ((i + 1) / STREAM_SEGS) * 7.6;
        pA.set(x1, evalStreamY(x1, sl.y0, st.aoaDeg, invMix), sl.z0);
        pB.set(x2, evalStreamY(x2, sl.y0, st.aoaDeg, invMix), sl.z0);
        segDir.subVectors(pB, pA);
        const len = segDir.length();
        dummy.position.addVectors(pA, pB).multiplyScalar(0.5);
        dummy.scale.set(1, len, 1);
        dummy.quaternion.setFromUnitVectors(upVec, segDir.normalize());
        dummy.updateMatrix();
        ribbonMesh.setMatrixAt(rIdx++, dummy.matrix);
      }

      for (let d = 0; d < DOTS_PER_LINE; d++) {
        const phase = ((t * 0.65 + s * 0.13 + d / DOTS_PER_LINE) % 1.0);
        const x = -3.6 + phase * 7.2;
        const y = evalStreamY(x, sl.y0, st.aoaDeg, invMix);
        dummy.position.set(x, y, sl.z0);
        dummy.quaternion.identity();
        dummy.scale.set(1.6, 0.75, 0.75);
        dummy.updateMatrix();
        streamDots.setMatrixAt(dIdx++, dummy.matrix);
      }
    }
    ribbonMesh.instanceMatrix.needsUpdate = true;
    streamDots.instanceMatrix.needsUpdate = true;

    // Lift & Downwash Arrows
    const hasPositiveLift = st.aoaDeg >= 2.5 || st.rollRad < 0.8;
    const isInvertedZero = st.rollRad > 2.0 && st.aoaDeg < 2.0;

    if (hasPositiveLift) {
      const liftMag = st.rollRad > 2.0 ? clamp(st.aoaDeg / 8.0, 0.3, 1.05) : 0.85;
      liftArrow.grp.visible = true;
      liftArrow.grp.position.set(-0.15, hoverY + 0.38, 0);
      liftArrow.grp.rotation.z = 0;
      liftArrow.grp.scale.set(1, liftMag, 1);

      deflectArrow.grp.visible = st.aoaDeg > 3.5;
      deflectArrow.grp.position.set(0.65, hoverY - 0.10, 0.85);
      deflectArrow.grp.rotation.z = Math.PI - 0.35; // Points downward-back!
      deflectArrow.grp.scale.setScalar(0.75);
    } else {
      liftArrow.grp.visible = false;
      deflectArrow.grp.visible = false;
    }

    if (isInvertedZero) {
      downArrow.grp.visible = true;
      downArrow.grp.position.set(-0.15, hoverY - 0.35, 0);
      downArrow.grp.rotation.z = Math.PI;
      downArrow.grp.scale.setScalar(0.82);
    } else {
      downArrow.grp.visible = false;
    }

    // Multi-shot Camera Choreography
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 0.25, 0);

    if (t < T_SHOT1) {
      // Shot 0 (Frame 0 Climax!): Full inverted stunt jet + lift arrow well below hook banner!
      const u = easeOutCubic(t / T_SHOT1);
      camPos.set(-2.55 + u * 0.45, 0.95 + u * 0.18, 5.95 - u * 0.25);
      camLook.set(0.0, 0.50, 0);
    } else if (t < T_SHOT2) {
      // Shot 1 (Cut): Clean Side Profile highlighting full wing + tail & inverted camber
      const u = easeOutCubic((t - T_SHOT1) / (T_SHOT2 - T_SHOT1));
      camPos.set(-0.05 + u * 0.25, 0.20, 6.25 - u * 0.20);
      camLook.set(0.0, 0.22, 0);
    } else if (t < T_SHOT3) {
      // Shot 2 (Cut): Front-3/4 Nose Pitch Shot watching +8 deg pitch-up!
      const u = easeOutCubic((t - T_SHOT2) / (T_SHOT3 - T_SHOT2));
      camPos.set(-4.05 + u * 0.55, 0.55 + u * 0.35, 4.65 + u * 0.35);
      camLook.set(-0.10, 0.25, 0);
    } else if (t < T_SHOT4) {
      // Shot 3 (Cut): Tight Under-Wing Deflection Macro
      const u = easeOutCubic((t - T_SHOT3) / (T_SHOT4 - T_SHOT3));
      camPos.set(0.35 + u * 0.40, -0.50 + u * 0.20, 4.65);
      camLook.set(0.05, 0.08, 0);
    } else if (t < T_SHOT5) {
      // Shot 4 (Cut): Barn-Door Comparison Payoff Angle
      const u = easeOutCubic((t - T_SHOT4) / (T_SHOT5 - T_SHOT4));
      camPos.set(-2.25 + u * 1.15, 1.35 - u * 0.25, 5.85);
      camLook.set(0.0, 0.38, 0);
    } else {
      // Shot 5 (Cut): Dynamic Inverted Chase Orbit + End Ask Pill
      const u = easeOutCubic((t - T_SHOT5) / Math.max(0.5, TOTAL_DUR - T_SHOT5));
      const ang = -0.38 + u * 0.76;
      camPos.set(Math.sin(ang) * 5.85, 1.05 + u * 0.20, Math.cos(ang) * 5.85);
      camLook.set(0, 0.35, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.24);

    // 1. Muted Hook Banner (0..2.70s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '180° INVERTED WING',
      line2: 'WHY DOES IT STILL FLY?!',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.20,
      fadeOutEnd: 2.70,
    });

    // 2. Corner HUD Readout (after hook fades)
    if (t >= 2.78) {
      const aoaTxt = `+${st.aoaDeg.toFixed(1)}° NOSE PITCH`;
      const liftTxt = hasPositiveLift ? 'LIFT: UPWARD ↑' : 'CAMBER: DOWN ↓';
      V3Hud.drawCornerReadout(
        stage,
        'wing-hud',
        `INVERTED AOA: ${aoaTxt}`,
        liftTxt,
        hasPositiveLift ? '#10B981' : '#F43F5E',
        68,
        198,
        clamp((t - 2.78) / 0.30, 0, 1)
      );
    }

    // 3. Target Reticle on underside air deflection during Twist beat
    if (t >= 11.10 && t <= 14.70) {
      const ptWing = V3Hud.projectToScreen(new THREE.Vector3(0.25, hoverY - 0.15, 0.8), camera);
      const rx = ptWing ? clamp(ptWing.x, 260, 800) : 520;
      const ry = ptWing ? clamp(ptWing.y, 460, 1080) : 840;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: 11.10,
        end: 14.70,
        x: rx,
        y: ry,
        radius: 56,
        accent: '#38BDF8',
        label: 'AIR DEFLECTED DOWN',
      });
    }

    // 4. World Pins
    if (t >= T_SETUP + 1.4 && t < T_TWIST - 0.25) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-0.18, hoverY - 0.30, 1.5), {
        id: 'pin-camber',
        label: 'INVERTED CAMBER',
        accent: '#F43F5E',
        ox: -70,
        oy: 95,
        minY: 360,
      });
    } else if (t >= T_PAYOFF + 0.35 && t < T_LOOP - 0.25) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-0.15, hoverY + 1.35, 0), {
        id: 'pin-lift',
        label: 'DOWNWASH = UPWARD LIFT',
        accent: '#10B981',
        ox: 110,
        oy: -45,
        minY: 360,
      });
    }

    // 5. Climax Impact Ring synced with cinema_boom / impact_lock at 16.65s
    const ptLift = V3Hud.projectToScreen(new THREE.Vector3(-0.15, hoverY + 0.35, 0), camera);
    V3Hud.drawImpactRing(stage, t, 16.65, {
      x: ptLift ? clamp(ptLift.x, 240, 840) : 540,
      y: ptLift ? clamp(ptLift.y, 380, 1060) : 820,
      r0: 38,
      rMax: 390,
      color: '#10B981',
    });

    // 6. Captions + End Ask Pill
    V3Hud.drawKineticCaptions(stage, t, phrases);
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP,
      end: TOTAL_DUR + 1,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT SCHOOL MYTH',
      subText: 'SUBSCRIBE',
    });
  };
};
