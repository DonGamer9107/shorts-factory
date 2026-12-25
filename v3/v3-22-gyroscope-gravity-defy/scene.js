/* v3-22-gyroscope-gravity-defy — Studio Workshop Pedestal + Sharp Steel Cone Pivot + 3,000 RPM Gyroscopic Precession */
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
  const T_DROP = beatStart('drop_dead', 4.5);
  const T_SPIN = beatStart('spin_up', 9.0);
  const T_PRECESS = beatStart('precess', 13.5);
  const T_LOOP = beatStart('loop', 18.0);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f18);
  scene.fog = new THREE.FogExp2(0x0b0f18, 0.020);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 100);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.24,
    bloomRadius: 0.34,
    bloomThreshold: 0.86,
    envIntensity: 0.82,
  });

  // ---------------- WORKSHOP STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xffe9c8, 2.35);
  key.position.set(4, 10, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4; key.shadow.camera.right = 4;
  key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.75);
  cyanRim.position.set(-6, 5, -5);
  scene.add(cyanRim);

  const rotorGlowLight = new THREE.PointLight(0x38bdf8, 0.0, 6.0, 1.6);
  scene.add(rotorGlowLight);

  // ---------------- WORKSHOP BENCH TOP & PRECISION CONE PIVOT ----------------
  const Y_TABLE = -0.35;
  const Y_PIVOT = 0.73; // 1.08m above tabletop so unspun rim slams cleanly onto table at ~37 deg!

  function makeWoodTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#241b15';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 4) {
      const shade = 28 + Math.round(10 * Math.sin(y * 0.09) + 6 * Math.cos(y * 0.27));
      g.fillStyle = `rgb(${shade + 14}, ${shade + 4}, ${shade - 4})`;
      g.fillRect(0, y, 512, 3);
    }
    // Crisp engraved circular degree mat lines around pedestal center
    g.strokeStyle = 'rgba(251, 191, 36, 0.16)';
    g.lineWidth = 2;
    for (const r of [90, 165, 235]) {
      g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const workshopTable = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.36, 10),
    new THREE.MeshStandardMaterial({ color: 0xb89678, map: makeWoodTex(), roughness: 0.62, metalness: 0.12 })
  );
  workshopTable.position.set(0, Y_TABLE - 0.18, 0);
  workshopTable.receiveShadow = true;
  scene.add(workshopTable);

  const darkFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(45, 45),
    new THREE.MeshStandardMaterial({ color: 0x0b101b, roughness: 0.85, metalness: 0.1 })
  );
  darkFloor.rotation.x = -Math.PI / 2;
  darkFloor.position.y = -2.2;
  scene.add(darkFloor);

  const matSteelDark = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.30, metalness: 0.88 });
  const matSteelBright = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.16, metalness: 0.94 });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xe0a229, roughness: 0.22, metalness: 0.90 });

  // Heavy machined pedestal + sharp steel cone pivot (NO ConeGeometry -> CylinderGeometry(topR, botR, h))
  const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 32), matSteelDark);
  pedBase.position.set(0, Y_TABLE + 0.07, 0);
  pedBase.castShadow = true;
  pedBase.receiveShadow = true;

  const pedCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.10, 28), matBrass);
  pedCollar.position.set(0, Y_TABLE + 0.19, 0);
  pedCollar.castShadow = true;

  const coneH = Y_PIVOT - (Y_TABLE + 0.24); // 0.84m sharp steel cone
  const steelCone = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.17, coneH, 32), matSteelBright);
  steelCone.position.set(0, Y_TABLE + 0.24 + coneH * 0.5, 0);
  steelCone.castShadow = true;

  // Tiny glowing pinpoint contact jewel at apex
  const apexSpark = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 14, 14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
  );
  apexSpark.position.set(0, Y_PIVOT, 0);
  scene.add(pedBase, pedCollar, steelCone, apexSpark);

  // ---------------- PRECISION BRASS GYROSCOPE RIG (ANCHORED AT NEEDLE TIP) ----------------
  const gyroOrbit = new THREE.Group(); // Y rotation = horizontal precession yaw
  gyroOrbit.position.set(0, Y_PIVOT, 0);
  scene.add(gyroOrbit);

  const gyroPitch = new THREE.Group(); // Z rotation = gravity tip angle (-phi tips down!)
  gyroOrbit.add(gyroPitch);

  // Socket cup at tail (x = 0) resting directly on needle tip
  const tailCup = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 14), matSteelDark);
  gyroPitch.add(tailCup);

  // Main stainless axle extending along +X from 0 -> 1.46
  const axleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 1.46, 18), matSteelBright);
  axleMesh.rotation.z = -Math.PI / 2;
  axleMesh.position.x = 0.73;
  axleMesh.castShadow = true;
  gyroPitch.add(axleMesh);

  // Counterweight brass sleeve near tail
  const counterCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.14, 18), matBrass);
  counterCollar.rotation.z = -Math.PI / 2;
  counterCollar.position.x = 0.18;
  gyroPitch.add(counterCollar);

  // Outer stationary gimbal guard ring around flywheel at x = 0.96
  const FLYWHEEL_X = 0.96;
  const gimbalRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.024, 14, 48), matSteelDark);
  gimbalRing.rotation.y = Math.PI / 2;
  gimbalRing.position.x = FLYWHEEL_X;
  gimbalRing.castShadow = true;
  gyroPitch.add(gimbalRing);

  // Gimbal strut arms connecting axle to outer guard ring
  const strutGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.32, 12);
  const strut1 = new THREE.Mesh(strutGeo, matSteelDark);
  strut1.position.x = FLYWHEEL_X;
  const strut2 = new THREE.Mesh(strutGeo, matSteelDark);
  strut2.position.x = FLYWHEEL_X;
  strut2.rotation.x = Math.PI / 2;
  gyroPitch.add(strut1, strut2);

  // Spinning Brass Flywheel Rotor (high-contrast spokes + etched rim bands so RPM pops!)
  const rotorGroup = new THREE.Group();
  rotorGroup.position.x = FLYWHEEL_X;
  gyroPitch.add(rotorGroup);

  const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.088, 20, 48), matBrass);
  brassRim.rotation.y = Math.PI / 2;
  brassRim.castShadow = true;
  rotorGroup.add(brassRim);

  // Etched radial disc with alternating dark/gold segments so rotation is clearly legible
  function makeRotorTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#c88c1e';
    g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 6; k++) {
      g.fillStyle = k % 2 === 0 ? '#1e293b' : '#facc15';
      g.beginPath();
      g.moveTo(128, 128);
      g.arc(128, 128, 120, (k / 6) * Math.PI * 2, ((k + 0.45) / 6) * Math.PI * 2);
      g.closePath();
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const webDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.49, 0.048, 36),
    new THREE.MeshStandardMaterial({ map: makeRotorTex(), roughness: 0.28, metalness: 0.80 })
  );
  webDisc.rotation.z = Math.PI / 2;
  rotorGroup.add(webDisc);

  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 20), matSteelBright);
  centerHub.rotation.z = Math.PI / 2;
  rotorGroup.add(centerHub);

  // 3,000 RPM Motion Glow Ring + Streak Disc (flares bright during spin-up & horizontal precession!)
  const glowRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
  });
  const motionGlowRing = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.036, 14, 48), glowRingMat);
  motionGlowRing.rotation.y = Math.PI / 2;
  motionGlowRing.position.x = FLYWHEEL_X;
  gyroPitch.add(motionGlowRing);

  const blurDiscMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const blurDisc = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.56, 48), blurDiscMat);
  blurDisc.rotation.y = Math.PI / 2;
  blurDisc.position.x = FLYWHEEL_X + 0.055;
  gyroPitch.add(blurDisc);

  // ---------------- 3D FORCE & ANGULAR MOMENTUM ARROWS ----------------
  function makeArrow(colorHex, length) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.4,
      transparent: true,
      opacity: 0.95,
    });
    const shaftLen = Math.max(0.1, length - 0.18);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, shaftLen, 12), mat);
    shaft.position.y = shaftLen * 0.5;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.068, 0.18, 14), mat);
    head.position.y = shaftLen + 0.09;
    g.add(shaft, head);
    return { g, mat };
  }

  // Gravity arrow pointing straight down from flywheel COM
  const gravArrow = makeArrow(0xef4444, 0.66);
  gravArrow.g.rotation.z = Math.PI;
  scene.add(gravArrow.g);

  // Angular momentum vector L pointing axially outward along +X of gyroPitch
  const momArrow = makeArrow(0x38bdf8, 0.54);
  momArrow.g.rotation.z = -Math.PI / 2;
  momArrow.g.position.set(1.44, 0, 0);
  gyroPitch.add(momArrow.g);

  // 90-deg sideways Precession Torque arrow tangential to orbit (-Z matches tau = r x F and yaw > 0!)
  const precArrow = makeArrow(0xfbbf24, 0.62);
  precArrow.g.rotation.x = -Math.PI / 2;
  precArrow.g.position.set(FLYWHEEL_X, 0.24, -0.18);
  gyroOrbit.add(precArrow.g);

  // Faint circular orbit path ring at flywheel height so horizontal orbit is unmistakable
  const orbitGuideMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const orbitGuide = new THREE.Mesh(new THREE.RingGeometry(FLYWHEEL_X - 0.02, FLYWHEEL_X + 0.02, 64), orbitGuideMat);
  orbitGuide.rotation.x = Math.PI / 2;
  orbitGuide.position.y = Y_PIVOT;
  scene.add(orbitGuide);

  // Exact table impact contact pitch: 0.96*sin(phi) + 0.64*cos(phi) = 1.08 => phi_hit = 0.646 rad (37.0 deg)
  const PHI_HIT = 0.646;

  function dropProfile(dt) {
    // Realistic angular fall under gravity + crisp elastic table clang bounce
    if (dt <= 0) return 0;
    const tHit = 0.56;
    if (dt < tHit) {
      const u = dt / tHit;
      return PHI_HIT * (u * u);
    }
    const after = dt - tHit;
    if (after < 0.55) {
      const b = Math.abs(Math.sin(after * Math.PI * 5.0)) * Math.exp(-after * 6.5) * 0.14;
      return Math.max(0, PHI_HIT - b);
    }
    return PHI_HIT;
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  let spinAngleAccum = 0;

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. State Machine:
    // 0 .. 1.65s: Hook Unspun Drop -> slams table before 1.0s!
    // 1.65 .. T_DROP: Lifts back onto pinpoint
    // T_DROP .. T_SPIN: Act I Unspun Drop Demo
    // T_SPIN .. T_PRECESS: Cranked up to 3,000 RPM!
    // T_PRECESS .. T_LOOP: Balanced horizontally, orbiting smoothly on needle tip!
    // >= T_LOOP: Slows slightly from friction as teaser loop
    let phi = 0;
    let yaw = 0;
    let rpm = 0;
    let showGrav = 0;
    let showMom = 0;
    let showPrec = 0;
    let impactShake = 0;

    if (t < 1.65) {
      // Frame 0 teaser: motionless wheel already tipping & slamming table at t=0.68s!
      phi = dropProfile(t + 0.12);
      showGrav = 0.9;
      if (t > 0.44 && t < 0.95) {
        const dtS = t - 0.44;
        impactShake = Math.sin(dtS * 55) * 0.06 * Math.exp(-dtS * 6);
      }
    } else if (t < T_DROP) {
      const u = easeInOutCubic(clamp((t - 2.25) / Math.max(0.4, T_DROP - 2.45), 0, 1));
      phi = PHI_HIT * (1 - u);
      showGrav = 0.5 * u;
    } else if (t < T_SPIN) {
      const dtD = t - T_DROP;
      if (dtD < 0.55) {
        phi = 0;
      } else {
        phi = dropProfile(dtD - 0.55);
        if (dtD > 1.11 && dtD < 1.65) {
          const dtS = dtD - 1.11;
          impactShake = Math.sin(dtS * 55) * 0.065 * Math.exp(-dtS * 6);
        }
      }
      showGrav = 1.0;
    } else if (t < T_PRECESS) {
      // Act II Spin-Up to 3,000 RPM!
      const uLift = easeOutCubic((t - T_SPIN) / 0.9);
      phi = PHI_HIT * (1 - uLift);
      const uSpin = easeInOutCubic((t - (T_SPIN + 0.5)) / Math.max(0.8, T_PRECESS - T_SPIN - 0.5));
      rpm = 3000 * uSpin;
      showMom = uSpin;
    } else if (t < T_LOOP) {
      const dtP = t - T_PRECESS;
      rpm = 3000;
      // Subtle realistic nutation ripple on release settling into flat horizontal hover!
      const nutation = dtP < 1.2 ? Math.sin(dtP * 14) * 0.035 * Math.exp(-dtP * 3.0) : 0;
      phi = nutation;
      yaw = dtP * 1.05;
      showGrav = 1.0;
      showMom = 1.0;
      showPrec = easeOutCubic((dtP - 0.3) / 0.8);
    } else {
      const dtL = t - T_LOOP;
      rpm = 3000 - 750 * clamp(dtL / Math.max(1.0, TOTAL_DUR - T_LOOP), 0, 1);
      const dip = 0.095 * easeInOutCubic(dtL / Math.max(1.0, TOTAL_DUR - T_LOOP));
      phi = dip + Math.sin(dtL * 10) * 0.015 * dip * 10;
      yaw = (T_LOOP - T_PRECESS) * 1.05 + dtL * (1.05 + 0.45 * (dtL / 4.0));
      showGrav = 1.0;
      showMom = 1.0;
      showPrec = 1.0;
    }

    // Deterministic analytic rotor angle integral (avoids mutable global drift on random seeks!)
    let spinRad = 0;
    if (t >= T_SPIN + 0.5) {
      const tSpinElapsed = t - (T_SPIN + 0.5);
      spinRad = tSpinElapsed * (rpm / 3000) * 44.0;
    }

    gyroOrbit.rotation.y = yaw;
    gyroPitch.rotation.z = -phi;
    rotorGroup.rotation.x = spinRad;

    const rpmFrac = clamp(rpm / 3000, 0, 1);
    glowRingMat.opacity = rpmFrac * 0.88;
    blurDiscMat.opacity = rpmFrac * 0.32;
    apexSpark.scale.setScalar(0.8 + 0.6 * rpmFrac);

    // World position of flywheel COM for Gravity arrow & point light
    const comWorld = new THREE.Vector3(FLYWHEEL_X, 0, 0).applyMatrix4(gyroPitch.matrixWorld);
    // Recompute clean analytic COM so it never lags 1 frame behind matrixWorld!
    const ax = FLYWHEEL_X * Math.cos(phi);
    const ay = Y_PIVOT - FLYWHEEL_X * Math.sin(phi);
    const wx = ax * Math.cos(yaw);
    const wz = -ax * Math.sin(yaw);
    gravArrow.g.position.set(wx, ay - 0.05, wz);
    gravArrow.mat.opacity = showGrav * 0.95;
    gravArrow.g.visible = showGrav > 0.05;

    momArrow.mat.opacity = showMom * 0.95;
    momArrow.g.visible = showMom > 0.05;

    precArrow.mat.opacity = showPrec * 0.95;
    precArrow.g.visible = showPrec > 0.05;

    orbitGuideMat.opacity = showPrec * 0.34;
    rotorGlowLight.position.set(wx, ay + 0.25, wz);
    rotorGlowLight.intensity = rpmFrac * 8.0;

    // ---------------- 9:16 CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0.25, 0.52, 0);

    if (t < T_DROP) {
      const u = easeInOutCubic(t / T_DROP);
      camPos.set(0.35 - u * 0.15 + impactShake, 1.85 + impactShake * 0.6, 7.8 - u * 0.4);
      camLook.set(0.35, 0.45, 0);
    } else if (t < T_SPIN) {
      const u = easeOutCubic((t - T_DROP) / 1.5);
      camPos.set(0.20 + u * 0.3 + impactShake, 1.85 - u * 0.2 + impactShake * 0.6, 7.4 - u * 0.3);
      camLook.set(0.38, 0.42, 0);
    } else if (t < T_PRECESS) {
      // Macro spin-up focus on brass flywheel
      const u = easeInOutCubic((t - T_SPIN) / (T_PRECESS - T_SPIN));
      camPos.set(0.50 - u * 0.6, 1.65 + u * 0.45, 7.1 + u * 1.1);
      camLook.set(0.38 - u * 0.38, 0.42 + u * 0.25, 0);
    } else {
      // Elevated 3/4 view showcasing full 360 horizontal orbital precession cleanly inside 9:16!
      const u = easeOutCubic((t - T_PRECESS) / 1.5);
      camPos.set(-0.10 + Math.sin(u * 0.8) * 0.45, 2.55 + u * 0.75, 9.6 + u * 0.6);
      camLook.set(0.0, 0.60, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.26);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '0 RPM FALLS IN 0.8s',
      line2: '3,000 RPM FLOATS FLAT!',
      accent: '#FBBF24',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.85) {
      const a = clamp((t - 2.85) / 0.35, 0, 1);
      const dispRpm = Math.round(rpm).toLocaleString();
      const col = rpm < 200 ? '#EF4444' : '#38BDF8';
      V3Hud.drawCornerReadout(stage, 'rpm-hud', 'FLYWHEEL SPEED', `${dispRpm} RPM`, col, 72, 205, a);
    }

    if (t >= T_DROP && t < T_SPIN) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(wx, ay - 0.35, wz), {
        id: 'pin-grav',
        label: 'GRAVITY TIPS IT DOWN',
        accent: '#EF4444',
        ox: 0,
        oy: -105,
        minY: 360,
      });
    } else if (t >= T_PRECESS) {
      const tipPos = new THREE.Vector3(1.45 * Math.cos(phi) * Math.cos(yaw), Y_PIVOT - 1.45 * Math.sin(phi), -1.45 * Math.cos(phi) * Math.sin(yaw));
      const gravPos = new THREE.Vector3(wx, ay - 0.55, wz);
      const ptMom = V3Hud.projectToScreen(tipPos, camera);
      const ptGrav = V3Hud.projectToScreen(gravPos, camera);

      V3Hud.drawCleanPin(stage, camera, tipPos, {
        id: 'pin-mom',
        label: '90° PRECESSION (L)',
        accent: '#38BDF8',
        ox: 0,
        oy: -95,
        minY: 360,
      });
      if (ptMom && ptGrav && (Math.abs(ptMom.x - ptGrav.x) > 220 || Math.abs(ptMom.y - ptGrav.y) > 130)) {
        V3Hud.drawCleanPin(stage, camera, gravPos, {
          id: 'pin-gravity',
          label: 'GRAVITY (mg)',
          accent: '#EF4444',
          ox: 0,
          oy: 85,
          minY: 360,
        });
      }
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
