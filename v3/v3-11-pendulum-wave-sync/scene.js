/* v3-11-pendulum-wave-sync — Sleek Dark Studio + Stepped Brass Support + 15 Harmonic Emerald/Cyan/Gold Pendulums */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 26.2;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_RELEASE = B.release ? B.release.start : 5.14;
  const T_SNAKE = B.snake ? B.snake.start : 10.58;
  const T_HELICES = B.helices ? B.helices.start : 15.64;
  const T_LOOP = B.loop ? B.loop.start : 20.66;

  // Main harmonic drop starts right at snake beat, snapping aligned right at end of helices beat!
  const T_DROP = T_SNAKE + 0.12;
  const T_SNAP = Math.max(T_DROP + 6.0, T_LOOP - 0.30);
  const T_CYCLE_MAIN = T_SNAP - T_DROP;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a13);
  scene.fog = new THREE.FogExp2(0x060a13, 0.020);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.25,
    bloomRadius: 0.38,
    bloomThreshold: 0.86,
    envIntensity: 0.78,
    exposure: 1.02,
  });

  // ---------------- STUDIO LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff4e0, 1.75);
  key.position.set(5, 11, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const emeraldRim = new THREE.DirectionalLight(0x10b981, 1.5);
  emeraldRim.position.set(-7, 6, -4);
  scene.add(emeraldRim);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.5);
  cyanRim.position.set(6, 5, -7);
  scene.add(cyanRim);

  const centerLight = new THREE.PointLight(0x38bdf8, 3.8, 10, 1.6);
  centerLight.position.set(0, 1.6, 2.2);
  scene.add(centerLight);

  // ---------------- DARK STUDIO FLOOR & REFLECTIVE GRID ----------------
  function makeStudioTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0c1220';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(16, 185, 129, 0.14)';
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
    new THREE.MeshStandardMaterial({ color: 0x0b1220, map: makeStudioTex(), roughness: 0.24, metalness: 0.70 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------- EXACT HARMONIC PENDULUM LENGTHS & STEPPED BRASS BAR ----------------
  const COUNT = 15;
  const N_BASE = 12;
  const G_ACCEL = 9.81;
  const T_CYCLE_PHYS = 15.0; // physical reference cycle seconds
  // Normalize scale so L_0 = 2.65m and L_14 = 2.65 * (12/26)^2 = 0.564m!
  const L0_RAW = G_ACCEL * Math.pow(T_CYCLE_PHYS / (2 * Math.PI * N_BASE), 2);
  const L_SCALE = 2.65 / L0_RAW;

  const Y_REST = 0.45;
  const Z_STEP = 0.28;
  const Z_START = -((COUNT - 1) * 0.5) * Z_STEP; // -1.96 .. +1.96
  const THETA_MAX = 0.54; // ~31 degrees crisp swing inside 9:16 width

  const matBrass = new THREE.MeshStandardMaterial({ color: 0xd99b26, metalness: 0.90, roughness: 0.20 });
  const matAnodized = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.84, roughness: 0.34 });
  const matWire = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.24 });

  const pivotPts = [];
  const pendulums = [];

  const cEmerald = new THREE.Color(0x10b981);
  const cCyan = new THREE.Color(0x06b6d4);
  const cGold = new THREE.Color(0xf59e0b);

  const sphereGeo = new THREE.SphereGeometry(0.145, 28, 28);
  const collarGeo = new THREE.CylinderGeometry(0.048, 0.058, 0.075, 16);
  const pivotCapGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.08, 14);
  const wireUnitGeo = new THREE.CylinderGeometry(0.011, 0.011, 1.0, 8);

  for (let k = 0; k < COUNT; k++) {
    const Lk = L_SCALE * G_ACCEL * Math.pow(T_CYCLE_PHYS / (2 * Math.PI * (N_BASE + k)), 2);
    const zk = Z_START + k * Z_STEP;
    const yPivot = Y_REST + Lk;
    pivotPts.push(new THREE.Vector3(0, yPivot, zk));

    // Emerald -> Cyan -> Gold gradient along k = 0..14
    const f = k / (COUNT - 1);
    const col = f < 0.5
      ? cEmerald.clone().lerp(cCyan, f * 2.0)
      : cCyan.clone().lerp(cGold, (f - 0.5) * 2.0);

    const bobMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.42,
      roughness: 0.16,
      metalness: 0.52,
    });

    const pivotGroup = new THREE.Group();
    pivotGroup.position.set(0, yPivot, zk);

    // Brass mount collar on stepped beam
    const pCap = new THREE.Mesh(pivotCapGeo, matBrass);
    pivotGroup.add(pCap);

    // Thin steel wire from (0,0,0) down to (0, -Lk, 0)
    const wire = new THREE.Mesh(wireUnitGeo, matWire);
    wire.scale.y = Lk;
    wire.position.y = -Lk * 0.5;
    pivotGroup.add(wire);

    // Glowing sphere bob + machined brass cap
    const bobGroup = new THREE.Group();
    bobGroup.position.y = -Lk;
    const sphere = new THREE.Mesh(sphereGeo, bobMat);
    sphere.castShadow = true;
    const bobCollar = new THREE.Mesh(collarGeo, matBrass);
    bobCollar.position.y = 0.145;
    bobGroup.add(sphere, bobCollar);
    pivotGroup.add(bobGroup);

    scene.add(pivotGroup);
    pendulums.push({ k, L: Lk, z: zk, yPivot, pivotGroup, bobGroup, color: col, nOsc: N_BASE + k });
  }

  // Stepped Brass Support Bar Curve connecting every exact pivot point + Vertical Drop Stems
  const steppedCurve = new THREE.CatmullRomCurve3(pivotPts);
  const steppedBeam = new THREE.Mesh(
    new THREE.TubeGeometry(steppedCurve, 64, 0.052, 14, false),
    matBrass
  );
  steppedBeam.castShadow = true;
  scene.add(steppedBeam);

  // Dark Studio Open-Portal Frame: High overhead backbone above y=3.30 so ZERO bars cross in front of spheres!
  const zBack = Z_START - 0.38;
  const zFront = -Z_START + 0.38;
  const yPortal = Y_REST + pendulums[0].L + 0.28; // ~3.38m, above ALL pendulums!

  // Rear tall A-frame legs (behind all spheres!)
  for (const sx of [-1.58, 1.58]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, yPortal + 0.35, 14), matAnodized);
    leg.position.set(sx * 0.90, (yPortal - 0.35) * 0.5, zBack);
    leg.rotation.z = sx > 0 ? 0.10 : -0.10;
    scene.add(leg);
  }
  const backHeader = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.11, 0.15), matAnodized);
  backHeader.position.set(0, yPortal - 0.05, zBack);
  scene.add(backHeader);

  // Side floor-to-portal cantilevered arch columns at zFront, connected high overhead at yPortal!
  for (const sx of [-1.58, 1.58]) {
    const fLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, yPortal + 0.35, 14), matAnodized);
    fLeg.position.set(sx * 0.92, (yPortal - 0.35) * 0.5, zFront);
    fLeg.rotation.z = sx > 0 ? 0.08 : -0.08;
    scene.add(fLeg);

    // Upper side longitudinal beam at yPortal
    const sideTop = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, zFront - zBack + 0.20), matAnodized);
    sideTop.position.set(sx * 0.85, yPortal - 0.05, 0);
    scene.add(sideTop);

    // Base longitudinal steel rail
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, zFront - zBack + 0.24), matAnodized);
    rail.position.set(sx, -0.30, 0);
    scene.add(rail);
  }
  // Overhead Front Header sits high at yPortal (completely above camera view of spheres!)
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(2.90, 0.11, 0.15), matAnodized);
  frontHeader.position.set(0, yPortal - 0.05, zFront);
  scene.add(frontHeader);

  // Center overhead spine + vertical brass drop-hangers descending to stepped brass bar
  const centerSpine = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, zFront - zBack + 0.16), matAnodized);
  centerSpine.position.set(0, yPortal - 0.05, 0);
  scene.add(centerSpine);
  for (let k = 0; k < COUNT; k += 2) {
    const p = pendulums[k];
    const dropLen = Math.max(0.08, (yPortal - 0.05) - p.yPivot);
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, dropLen, 10), matBrass);
    hanger.position.set(0, p.yPivot + dropLen * 0.5, p.z);
    scene.add(hanger);
  }

  // ---------------- GLOWING LASER RELEASE BAR ----------------
  const laserMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.92 });
  const laserBar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 1.0, 12), laserMat);
  scene.add(laserBar);

  function positionLaserBar(thetaHold, dropOffsetY, visible) {
    laserBar.visible = visible;
    if (!visible) return;
    const p0 = new THREE.Vector3(
      pendulums[0].L * Math.sin(thetaHold),
      pendulums[0].yPivot - pendulums[0].L * Math.cos(thetaHold) + dropOffsetY,
      pendulums[0].z
    );
    const p1 = new THREE.Vector3(
      pendulums[COUNT - 1].L * Math.sin(thetaHold),
      pendulums[COUNT - 1].yPivot - pendulums[COUNT - 1].L * Math.cos(thetaHold) + dropOffsetY,
      pendulums[COUNT - 1].z
    );
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const dir = p1.clone().sub(p0);
    const len = dir.length() + 0.55;
    laserBar.position.copy(mid);
    laserBar.scale.set(1, len, 1);
    laserBar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  }

  // ---------------- PERSISTENT HARMONIC TRAIL RIBBON & RAZOR ALIGNMENT BEAM ----------------
  const TRAIL_STEPS = 7;
  const TRAIL_TOTAL = COUNT * TRAIL_STEPS;
  const trailMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }),
    TRAIL_TOTAL
  );
  scene.add(trailMesh);
  const dummy = new THREE.Object3D();

  const alignFlashLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 4.3, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 })
  );
  alignFlashLine.rotation.x = Math.PI / 2;
  scene.add(alignFlashLine);

  // Compute deterministic angle theta_k(t)
  function evalTheta(k, t) {
    const nOsc = N_BASE + k;
    if (t < T_RELEASE) {
      // Teaser hook: runs final 2.8s of a wave cycle -> SNAPS into razor alignment at t=1.65s -> smoothly locks to +THETA_MAX!
      const tSnapTease = 1.65;
      if (t <= tSnapTease + 0.55) {
        const u = 0.72 + (t / tSnapTease) * 0.28; // reaches 1.00 right at t = 1.65s!
        return THETA_MAX * Math.cos(2 * Math.PI * nOsc * u);
      } else {
        const uHold = easeInOutCubic((t - (tSnapTease + 0.55)) / Math.max(0.8, T_RELEASE - (tSnapTease + 0.55)));
        const angleAtSnap = THETA_MAX * Math.cos(2 * Math.PI * nOsc * (1.0 + 0.55 * 0.28 / tSnapTease));
        return angleAtSnap + (THETA_MAX - angleAtSnap) * uHold;
      }
    } else if (t < T_DROP) {
      // Held cleanly behind glowing laser release bar at +THETA_MAX
      return THETA_MAX;
    } else {
      // Exact harmonic oscillation! u = 0 at release, u = 0.5 -> 2-helix, u = 1.0 -> RAZOR LINE SNAP!
      const u = (t - T_DROP) / T_CYCLE_MAIN;
      return THETA_MAX * Math.cos(2 * Math.PI * nOsc * u);
    }
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // Position all 15 pendulums
    for (let k = 0; k < COUNT; k++) {
      const p = pendulums[k];
      const th = evalTheta(k, t);
      p.pivotGroup.rotation.z = th;
    }

    // Laser release bar during release beat
    if (t >= T_RELEASE - 0.5 && t < T_DROP + 0.75) {
      const dropU = t >= T_DROP ? easeOutCubic((t - T_DROP) / 0.55) : 0;
      const enterU = t < T_RELEASE ? easeOutCubic((t - (T_RELEASE - 0.5)) / 0.5) : 1;
      laserMat.opacity = 0.92 * enterU * (1 - dropU);
      positionLaserBar(THETA_MAX, -dropU * 0.95 - (1 - enterU) * 0.45, true);
    } else {
      laserBar.visible = false;
    }

    // Glowing trail dots behind each sphere during active motion
    let tIdx = 0;
    for (let k = 0; k < COUNT; k++) {
      const p = pendulums[k];
      for (let s = 0; s < TRAIL_STEPS; s++) {
        const dtPast = (s + 1) * 0.042;
        const tPast = t - dtPast;
        if (tPast < 0 || (t >= T_RELEASE && t < T_DROP)) {
          dummy.scale.setScalar(0.0001);
        } else {
          const th = evalTheta(k, tPast);
          dummy.position.set(
            p.L * Math.sin(th),
            p.yPivot - p.L * Math.cos(th),
            p.z
          );
          dummy.scale.setScalar(Math.max(0.01, (1 - s / TRAIL_STEPS) * 1.1));
        }
        dummy.updateMatrix();
        trailMesh.setMatrixAt(tIdx, dummy.matrix);
        trailMesh.setColorAt(tIdx, p.color);
        tIdx++;
      }
    }
    trailMesh.instanceMatrix.needsUpdate = true;
    if (trailMesh.instanceColor) trailMesh.instanceColor.needsUpdate = true;

    // Alignment flash line at hook snap (1.65s) and main climax snap (T_SNAP)!
    const flashHook = Math.exp(-Math.pow((t - 1.65) / 0.25, 2));
    const flashMain = Math.exp(-Math.pow((t - T_SNAP) / 0.32, 2));
    const flash = Math.max(flashHook, flashMain);
    alignFlashLine.material.opacity = flash * 0.85;
    alignFlashLine.position.set(THETA_MAX * 1.25, 0.72, 0);

    // Cinema Camera Choreography (all 15 spheres & stepped bar 100% framed in 9:16!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 1.15, 0);

    if (t < T_RELEASE) {
      // Front-elevated view down the Z axis showing teaser helix snapping to razor straight line!
      const u = easeInOutCubic(t / T_RELEASE);
      camPos.set(0.35 + u * 2.2, 2.25 + u * 0.25, 8.2 - u * 0.4);
      camLook.set(0.0, 1.15, -0.1);
    } else if (t < T_SNAKE) {
      // Orbit smoothly to 3/4 side-profile so stepped brass support lengths L_k read clearly!
      const u = easeInOutCubic((t - T_RELEASE) / (T_SNAKE - T_RELEASE));
      const ang = 0.25 + Math.sin(u * Math.PI) * 0.78;
      const dist = 9.2 + Math.sin(u * Math.PI) * 1.2;
      camPos.set(Math.sin(ang) * dist, 2.35, Math.cos(ang) * dist);
      camLook.set(0.15, 1.25, 0.0);
    } else if (t < T_HELICES) {
      // Return smoothly down-the-barrel view so sine wave snakes pop cleanly!
      const u = easeInOutCubic((t - T_SNAKE) / (T_HELICES - T_SNAKE));
      const ang = 0.25 * (1 - u);
      camPos.set(Math.sin(ang) * 9.0, 2.35 - u * 0.15, Math.cos(ang) * 8.6 - u * 0.6);
      camLook.set(0, 1.15, -0.1);
    } else if (t < T_LOOP) {
      // High-drama down-axis angle rising slightly to showcase 3-helix -> 2-helix -> razor line snap!
      const u = easeInOutCubic((t - T_HELICES) / (T_LOOP - T_HELICES));
      camPos.set(Math.sin(u * Math.PI) * 0.65, 2.20 + u * 0.95, 8.0 - u * 0.4);
      camLook.set(0, 1.10, -0.15);
    } else {
      // Sweeping overhead/front orbit on loop beat showing zero motors, pure length math!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = u * 0.55;
      camPos.set(Math.sin(ang) * 8.8, 3.15 - u * 0.65, Math.cos(ang) * 8.2);
      camLook.set(0, 1.18, -0.1);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '15 PENDULUMS IN CHAOS',
      line2: 'SNAP BACK ALIGNED!',
      accent: '#10B981',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'CYCLE PROGRESS';
      let val = 'HELD AT +31°';
      let accent = '#F59E0B';
      if (t < T_RELEASE) {
        title = 'ALIGNMENT SNAP';
        val = t < 2.2 ? '15 / 15 SYNC!' : 'LOCKING BAR...';
        accent = '#10B981';
      } else if (t >= T_DROP) {
        const u = (t - T_DROP) / T_CYCLE_MAIN;
        const pct = Math.min(100, Math.round(u * 100));
        if (Math.abs(u - 0.5) < 0.08) {
          title = 'PHASE STATE';
          val = '2-HELIX SPLIT';
          accent = '#38BDF8';
        } else if (Math.abs(u - 0.333) < 0.07 || Math.abs(u - 0.667) < 0.07) {
          title = 'PHASE STATE';
          val = '3-HELIX BRAID';
          accent = '#10B981';
        } else if (u >= 0.94 && u <= 1.07) {
          title = 'CYCLE COMPLETE';
          val = 'RAZOR LINE SYNC!';
          accent = '#F2D450';
        } else {
          title = 'HARMONIC WAVE';
          val = `${pct}% OF CYCLE`;
          accent = '#10B981';
        }
      }
      V3Hud.drawCornerReadout(stage, 'wave-hud', title, val, accent, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_RELEASE && t < T_DROP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, Y_REST + 1.65, 0), {
        id: 'pin-step',
        label: 'L_k = g(T / 2π(N+k))²',
        accent: '#F59E0B',
        ox: 0,
        oy: -100,
        minY: 360,
      });
    } else if (t >= T_HELICES && t < T_LOOP) {
      const u = (t - T_DROP) / T_CYCLE_MAIN;
      const isSnap = u >= 0.93;
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(isSnap ? 1.0 : 0.75, 1.10, 0.2), {
        id: 'pin-phase',
        label: isSnap ? 'RAZOR STRAIGHT SNAP' : 'OPPOSING HELICES',
        accent: isSnap ? '#F2D450' : '#38BDF8',
        ox: 70,
        oy: -160,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
