/* v2-01-fastest-ramp-race — Full 3D Three.js Brachistochrone + Tautochrone Simulation */
window.V2Scene = function (DATA) {
  const stage = V2Hud.createStage();
  const { ctx, claim, beginFrame, clamp, easeOutCubic } = {
    ...stage,
    ...V2Hud,
  };

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.0;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V2Hud.buildCaptionPhrases(DATA.words || [], 0.55);

  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_GATE = B.launch ? B.launch.start + 0.04 : 4.65;
  const T_TWIST = B.twist ? B.twist.start : 11.92;
  const T_TIE_RELEASE = B.twist ? B.twist.start + 1.55 : 13.47;
  const T_PAYOFF = B.payoff ? B.payoff.start + 0.08 : 15.66;
  const TIE_DUR = Math.max(1.8, T_PAYOFF - T_TIE_RELEASE);

  // ---------------- THREE.JS 3D LAB STAGE ----------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x132038);
  scene.fog = new THREE.FogExp2(0x132038, 0.017);

  const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 120);

  const hemi = new THREE.HemisphereLight(0xaad8ff, 0x1e2c48, 1.55);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
  keyLight.position.set(4, 15, 11);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -11;
  keyLight.shadow.camera.right = 11;
  keyLight.shadow.camera.top = 11;
  keyLight.shadow.camera.bottom = -11;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.65);
  rimLight.position.set(-10, 9, -7);
  scene.add(rimLight);

  const finishGlowLight = new THREE.PointLight(0x22d3ee, 16, 22, 1.5);
  finishGlowLight.position.set(5.0, 2.0, 2.0);
  scene.add(finishGlowLight);

  // Subtle architectural studio bay columns in back plane for depth separation
  const colMat = new THREE.MeshStandardMaterial({ color: 0x1e2e4d, roughness: 0.55, metalness: 0.5 });
  for (let cx of [-8, -4, 0, 4, 8]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 14, 0.5), colMat);
    col.position.set(cx, 5.2, -7.2);
    scene.add(col);
  }

  function makeFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#172642';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    g.strokeStyle = 'rgba(56, 189, 248, 0.44)';
    g.lineWidth = 4;
    g.strokeRect(2, 2, 508, 508);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = 1000;
    tex.repeat.set(16, 16);
    return tex;
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0x26395c, map: makeFloorTex(), roughness: 0.38, metalness: 0.32 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.65;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------------- EXACT MATHEMATICAL TRACK CURVES & GRAVITY PHYSICS ----------------
  const X0 = -3.8, Y0 = 5.1;
  const X1 = 3.8, Y1 = 0.35;
  const DX = X1 - X0; // 7.6
  const H = Y0 - Y1;  // 4.75

  let phiLo = 2.2, phiHi = 4.6;
  for (let it = 0; it < 40; it++) {
    const mid = 0.5 * (phiLo + phiHi);
    const ratio = (mid - Math.sin(mid)) / (1 - Math.cos(mid));
    if (ratio < DX / H) phiLo = mid; else phiHi = mid;
  }
  const PHI_MAX = 0.5 * (phiLo + phiHi);
  const CYC_R = H / (1 - Math.cos(PHI_MAX));

  function pointStraight(u) {
    return new THREE.Vector3(X0 + DX * u, Y0 - H * u, 0);
  }
  function pointCycloid(u) {
    const ph = u * PHI_MAX;
    return new THREE.Vector3(
      X0 + CYC_R * (ph - Math.sin(ph)),
      Y0 - CYC_R * (1 - Math.cos(ph)),
      0
    );
  }
  function pointDeep(u) {
    const x = X0 + DX * u;
    const base = Y0 - H * u;
    const dip = Math.sin(Math.PI * u) * (1 - u * 0.35) * 4.3;
    return new THREE.Vector3(x, base - dip, 0);
  }

  function bakeTrackPhysics(fn, nSamples, startU = 0.0) {
    const pts = [];
    const sCum = [0];
    for (let i = 0; i <= nSamples; i++) {
      const u = i / nSamples;
      const p = fn(u);
      pts.push(p);
      if (i > 0) sCum.push(sCum[i - 1] + p.distanceTo(pts[i - 1]));
    }
    const totalLen = sCum[nSamples];

    function sampleAtU(u) {
      const clamped = clamp(u, 0, 1);
      const fi = clamped * nSamples;
      const i0 = Math.min(nSamples - 1, Math.floor(fi));
      const f = fi - i0;
      const p = pts[i0].clone().lerp(pts[i0 + 1], f);
      const dir = pts[i0 + 1].clone().sub(pts[i0]).normalize();
      return { p, dir };
    }

    const startIdx = Math.round(startU * nSamples);
    let s = sCum[startIdx];
    const startY = pts[startIdx].y;
    let v = 0.001;
    const dt = 0.002;
    const G = 14.0;
    const history = [{ t: 0, s, u: startU, v: 0 }];
    let t = 0;
    while (s < totalLen && t < 8.0) {
      let idx = 0;
      while (idx < nSamples && sCum[idx + 1] < s) idx++;
      const dsSeg = Math.max(1e-5, sCum[idx + 1] - sCum[idx]);
      const segFrac = clamp((s - sCum[idx]) / dsSeg, 0, 1);
      const yCur = pts[idx].y * (1 - segFrac) + pts[idx + 1].y * segFrac;
      const dyDs = (pts[idx + 1].y - pts[idx].y) / dsSeg;
      const a = G * (-dyDs) - 0.04 * v;
      v = Math.max(0.28, v + a * dt);
      const vCap = Math.sqrt(Math.max(0.08, 2 * G * Math.max(0.02, startY - yCur))) + 0.25;
      if (v > vCap) v = vCap;
      s += v * dt;
      t += dt;
      const uApprox = clamp((idx + segFrac) / nSamples, startU, 1);
      history.push({ t, s, u: uApprox, v });
    }
    const finishT = history[history.length - 1].t;

    function stateAtRealTime(tSec) {
      if (tSec <= 0) return { u: startU, v: 0, done: false };
      if (tSec >= finishT) return { u: 1.0, v: history[history.length - 1].v, done: true };
      const k = Math.min(history.length - 2, Math.floor(tSec / dt));
      const f = (tSec - k * dt) / dt;
      return {
        u: history[k].u * (1 - f) + history[k + 1].u * f,
        v: history[k].v * (1 - f) + history[k + 1].v * f,
        done: false,
      };
    }

    return { pts, sampleAtU, stateAtRealTime, finishT };
  }

  const physStraight = bakeTrackPhysics(pointStraight, 300, 0.0);
  const physCycloid = bakeTrackPhysics(pointCycloid, 300, 0.0);
  const physDeep = bakeTrackPhysics(pointDeep, 300, 0.0);
  const physCycloidHalf = bakeTrackPhysics(pointCycloid, 300, 0.46);

  const Z_RED = -1.75, Z_CYAN = 0.0, Z_VIOLET = 1.75;
  function buildTrackMesh(pts, zOffset, hexColor) {
    const group = new THREE.Group();
    group.position.z = zOffset;

    const railMat = new THREE.MeshStandardMaterial({
      color: hexColor,
      emissive: hexColor,
      emissiveIntensity: 0.48,
      roughness: 0.2,
      metalness: 0.78,
    });
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: hexColor,
      emissive: hexColor,
      emissiveIntensity: 0.18,
      roughness: 0.18,
      metalness: 0.15,
      transparent: true,
      opacity: 0.52,
    });

    [-0.23, 0.23].forEach((dz) => {
      const rPts = pts.map((p) => new THREE.Vector3(p.x, p.y - 0.12, dz));
      const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), 120, 0.052, 8, false), railMat);
      rail.castShadow = true;
      group.add(rail);
    });

    const corePts = pts.map((p) => new THREE.Vector3(p.x, p.y - 0.16, 0));
    const core = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(corePts), 96, 0.14, 10, false), coreMat);
    group.add(core);

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x263a5e, roughness: 0.45, metalness: 0.65 });
    for (let u of [0.05, 0.34, 0.66, 0.94]) {
      const i = Math.round(u * (pts.length - 1));
      const p = pts[i];
      const h = Math.max(0.2, p.y - (-1.65) - 0.18);
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, h, 10), pillarMat);
      pil.position.set(p.x, -1.65 + h * 0.5, 0);
      pil.castShadow = true;
      pil.receiveShadow = true;
      group.add(pil);
    }

    const pulseOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 14, 14),
      new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.85 })
    );
    group.add(pulseOrb);

    scene.add(group);
    return { group, railMat, coreMat, pulseOrb, pts };
  }

  const meshRed = buildTrackMesh(physStraight.pts, Z_RED, 0xf87171);
  const meshCyan = buildTrackMesh(physCycloid.pts, Z_CYAN, 0x22d3ee);
  const meshViolet = buildTrackMesh(physDeep.pts, Z_VIOLET, 0xa855f7);

  // Starting Plasma Gate
  const gateBarMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.95,
    transparent: true,
    opacity: 0.88,
  });
  const gateBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 4.9), gateBarMat);
  gateBar.position.set(X0 + 0.36, Y0 + 0.15, 0);
  scene.add(gateBar);

  // Sleek Open Finish Archway (wider Z spacing so spheres remain unobstructed from side-front camera!)
  const finishGroup = new THREE.Group();
  finishGroup.position.set(X1, Y1, 0);
  const archMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.28, metalness: 0.85 });
  const pillarBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.3, 0.24), archMat);
  pillarBack.position.set(0, 0.2, -2.8);
  const pillarFront = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.4, 0.20), archMat);
  pillarFront.position.set(0, -0.75, 2.8); // Low translucent front post so it never blocks racing spheres!
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 5.8), archMat);
  topBeam.position.set(0, 1.85, 0);
  const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 5.4, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  laserBeam.rotation.x = Math.PI / 2;
  laserBeam.position.set(0, 0.24, 0);
  finishGroup.add(pillarBack, pillarFront, topBeam, laserBeam);
  scene.add(finishGroup);

  const shockRing = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.52, 48),
    new THREE.MeshBasicMaterial({ color: 0xf2d450, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
  );
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(X1, Y1 + 0.08, 0);
  scene.add(shockRing);

  function makeSphere(colorHex, emissiveHex) {
    const g = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 28, 28),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: emissiveHex,
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.88,
      })
    );
    sphere.castShadow = true;
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.36, 0.48, 24),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = -0.26;
    g.add(sphere, halo);
    scene.add(g);
    return { g, sphere, halo };
  }

  const ballRed = makeSphere(0xf87171, 0xdc2626);
  const ballCyan = makeSphere(0x38bdf8, 0x0284c7);
  const ballViolet = makeSphere(0xc084fc, 0x7e22ce);
  const ballGold = makeSphere(0xf59e0b, 0xd97706);

  const TIME_SCALE_RACE = physCycloid.finishT / 2.85;
  const TIME_SCALE_TIE = physCycloid.finishT / TIE_DUR;

  function placeBall(ball, sample, zOff) {
    ball.g.position.set(sample.p.x, sample.p.y + 0.20, zOff);
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    const twistDim = clamp((t - T_TWIST) / 0.55, 0, 1);
    const sideOpacity = 0.52 * (1 - 0.82 * twistDim);
    const sideRailOpacity = 1.0 - 0.78 * twistDim;

    meshRed.coreMat.opacity = sideOpacity;
    meshViolet.coreMat.opacity = sideOpacity;
    meshRed.railMat.transparent = true;
    meshViolet.railMat.transparent = true;
    meshRed.railMat.opacity = sideRailOpacity;
    meshViolet.railMat.opacity = sideRailOpacity;
    ballRed.g.visible = twistDim < 0.96;
    ballViolet.g.visible = twistDim < 0.96;

    const showPreviewPulse = t < T_GATE;
    [meshRed, meshCyan, meshViolet].forEach((m, idx) => {
      m.pulseOrb.visible = showPreviewPulse;
      if (showPreviewPulse) {
        const pu = ((t * 0.68 + idx * 0.12) % 1.0);
        const i = Math.min(m.pts.length - 1, Math.floor(pu * (m.pts.length - 1)));
        m.pulseOrb.position.copy(m.pts[i]);
      }
    });

    if (t < T_GATE) {
      gateBar.position.y = Y0 + 0.15 + Math.sin(t * 9) * 0.025;
      gateBarMat.opacity = 0.88;
    } else if (t < T_TWIST) {
      const openU = easeOutCubic((t - T_GATE) / 0.25);
      gateBar.position.y = Y0 + 0.15 - openU * 2.1;
      gateBarMat.opacity = 0.88 * (1 - openU);
    } else {
      gateBar.position.y = Y0 + 0.15;
      gateBarMat.opacity = 0.35;
    }

    let stRed = { u: 0.02, v: 0, done: false };
    let stCyan = { u: 0.02, v: 0, done: false };
    let stViolet = { u: 0.02, v: 0, done: false };
    let stGold = { u: 0.46, v: 0, done: false };
    let goldVisible = false;
    let deltaTieStr = null;

    if (t >= T_GATE && t < T_TWIST) {
      const raceElapsed = (t - T_GATE) * TIME_SCALE_RACE;
      stRed = physStraight.stateAtRealTime(raceElapsed);
      stCyan = physCycloid.stateAtRealTime(raceElapsed);
      stViolet = physDeep.stateAtRealTime(raceElapsed);
    } else if (t >= T_TWIST) {
      goldVisible = true;
      if (t < T_TIE_RELEASE) {
        const dropPop = easeOutCubic((t - T_TWIST) / 0.55);
        stCyan = { u: 0.02, v: 0, done: false };
        stGold = { u: 0.46, v: 0, done: false };
        ballGold.g.scale.setScalar(0.01 + 0.99 * dropPop);
      } else {
        const tieElapsed = (t - T_TIE_RELEASE) * TIME_SCALE_TIE;
        stCyan = physCycloid.stateAtRealTime(tieElapsed);
        stGold = physCycloidHalf.stateAtRealTime(tieElapsed * (physCycloidHalf.finishT / physCycloid.finishT));
        ballGold.g.scale.setScalar(1.0);
        if (t >= T_PAYOFF) {
          deltaTieStr = '0.000s TIE!';
        }
      }
    }

    ballGold.g.visible = goldVisible;
    placeBall(ballRed, physStraight.sampleAtU(stRed.u), Z_RED);
    placeBall(ballCyan, physCycloid.sampleAtU(stCyan.u), Z_CYAN);
    placeBall(ballViolet, physDeep.sampleAtU(stViolet.u), Z_VIOLET);
    if (goldVisible) {
      // Clear side-by-side separation in depth so BOTH spheres stay unmistakable on impact!
      placeBall(ballGold, physCycloid.sampleAtU(stGold.u), 0.36);
      placeBall(ballCyan, physCycloid.sampleAtU(stCyan.u), -0.36);
    }

    const postPayoff = t - T_PAYOFF;
    if (postPayoff >= 0 && postPayoff < 2.2) {
      const ru = postPayoff / 1.4;
      shockRing.scale.setScalar(1 + ru * 7.5);
      shockRing.material.opacity = Math.max(0, 0.85 * (1 - ru));
      laserBeam.material.color.setHex(0xf2d450);
    } else if (stCyan.done && t < T_TWIST) {
      shockRing.material.opacity = 0.0;
      laserBeam.material.color.setHex(0x22d3ee);
    } else {
      shockRing.material.opacity = 0.0;
      laserBeam.material.color.setHex(0x38bdf8);
    }

    // 4. Ball-Centered 3D Camera Rig (zero cropped balls at t=0 or mid-race!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_GATE) {
      // Wide crisp three-quarter overview keeping ALL 3 balls, start gate & full curves cleanly inside 14%..86% width!
      const u = easeOutCubic(t / T_GATE);
      camPos.set(-1.4 + u * 0.6, 5.5 - u * 0.3, 19.8 - u * 1.4);
      camLook.set(-0.1 + u * 0.1, 2.0, 0.0);
    } else if (t < T_TWIST) {
      // Chase Cyan's exact live X/Y smoothly while pulling inward toward the finish arch!
      const u = clamp((t - T_GATE) / 3.4, 0, 1);
      const trackX = ballCyan.g.position.x * 0.62;
      const trackY = ballCyan.g.position.y * 0.4 + 1.2;
      camPos.set(trackX + 0.4, 4.6 - u * 1.5, 16.5 - u * 4.8);
      camLook.set(trackX + 0.5, trackY - 0.3, 0.0);
    } else if (t < T_PAYOFF) {
      // Dual-sphere follow along the glowing cycloid rail into the laser gate!
      const midX = 0.5 * (ballCyan.g.position.x + ballGold.g.position.x);
      const u = clamp((t - T_TWIST) / (T_PAYOFF - T_TWIST), 0, 1);
      camPos.set(midX + 0.8, 3.8 - u * 1.1, 12.6 - u * 2.4);
      camLook.set(midX + 0.5, 1.3 - u * 0.6, 0.0);
    } else {
      // Smooth pull-wide reveal resetting toward full-track view!
      const u = easeOutCubic((t - T_PAYOFF) / (TOTAL_DUR - T_PAYOFF));
      camPos.set(2.6 - u * 4.0, 2.7 + u * 2.8, 10.2 + u * 9.0);
      camLook.set(2.2 - u * 2.3, 0.7 + u * 1.3, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE WEBGL2 + 2D HUD & CAPTIONS ----------------
    beginFrame(scene, camera, 0.30);

    V2Hud.drawMutedHookBanner(stage, t, {
      tag: '3D GRAVITY BET',
      line1: 'CURVE vs STRAIGHT',
      line2: 'WHICH HITS FIRST?',
      accent: '#38BDF8',
      y: 192,
      fadeOutStart: 2.35,
      fadeOutEnd: 2.85,
    });

    if (t < T_TWIST - 0.1) {
      const alphaSide = 1 - clamp((t - (T_TWIST - 0.5)) / 0.4, 0, 1);
      if (alphaSide > 0.05) {
        const minBannerSafeY = t < 2.95 ? 430 : 190;
        V2Hud.drawWorldPill(stage, camera, ballRed.g.position.clone(), {
          id: 'tag-red',
          title: 'STRAIGHT',
          sub: stRed.done ? '3RD (+0.74s)' : t >= T_GATE ? `${stRed.v.toFixed(1)} m/s` : 'SHORTEST',
          accent: '#F87171',
          ox: 75,
          oy: -90,
          minY: minBannerSafeY,
          alpha: alphaSide,
        });
        V2Hud.drawWorldPill(stage, camera, ballCyan.g.position.clone(), {
          id: 'tag-cyan',
          title: 'CYCLOID',
          sub: stCyan.done ? 'WIN #1' : t >= T_GATE ? `${stCyan.v.toFixed(1)} m/s` : 'CURVE',
          accent: '#38BDF8',
          ox: -75,
          oy: 15,
          minY: minBannerSafeY,
          alpha: alphaSide,
        });
        V2Hud.drawWorldPill(stage, camera, ballViolet.g.position.clone(), {
          id: 'tag-violet',
          title: 'DEEP DROP',
          sub: stViolet.done ? '2ND (+0.32s)' : t >= T_GATE ? `${stViolet.v.toFixed(1)} m/s` : 'FASTEST?',
          accent: '#C084FC',
          ox: 90,
          oy: 130,
          minY: minBannerSafeY,
          alpha: alphaSide,
        });
      }
    } else {
      V2Hud.drawWorldPill(stage, camera, ballCyan.g.position.clone(), {
        id: 'tag-top',
        title: 'TOP START',
        sub: deltaTieStr || (t >= T_TIE_RELEASE ? `${stCyan.v.toFixed(1)} m/s` : 'RELEASE: TOP'),
        accent: '#38BDF8',
        ox: -55,
        oy: -115,
      });
      V2Hud.drawWorldPill(stage, camera, ballGold.g.position.clone(), {
        id: 'tag-half',
        title: 'HALFWAY',
        sub: deltaTieStr || (t >= T_TIE_RELEASE ? `${stGold.v.toFixed(1)} m/s` : '50% LOWER'),
        accent: '#F59E0B',
        ox: 55,
        oy: 110,
      });
    }

    if (t >= T_PAYOFF && t < B.loop.start + 0.5) {
      const pop = Math.min(1, (t - T_PAYOFF) / 0.25);
      ctx.save();
      ctx.globalAlpha = pop;
      ctx.font = `900 72px ${V2Hud.FONT_MAIN}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      V2Hud.drawStrokedText(ctx, '0.000s TIE!', 495, 520, '#F2D450', '#050810', 20);
      claim('tie-badge', 'text', 250, 470, 490, 96);
      ctx.restore();
    }

    V2Hud.drawKineticCaptions(stage, t, phrases);
  };
};
