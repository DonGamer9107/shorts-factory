/* v4-08-spin-spinner-sweeper-cheat — 60 RPM Hexagon Sweeper: Rim Racers Flung (v = w*r) vs Center Noob Lazy Hop */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;
  const { makeStudTexture, createBlockAvatar, makeSkyDome, makeBlockyClouds } = V4Roblox;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.07;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_TWIST = B.twist ? B.twist.start : 9.822;
  const T_PAYOFF = B.payoff ? B.payoff.start : 14.197;
  const T_LOOP = B.loop ? B.loop.start : 18.343;

  const T_CUT_SETUP = 4.10;
  const T_ARM_LOCK = 8.40;
  const T_SPIN_START = 9.95;
  const T_CENTER_HOP_CLIMAX = 16.95;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0038);

  const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 220);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight Roblox sky — crisp colors with zero glare blowout
    envIntensity: 0.50,
    exposure: 0.92,
  });

  // ---------------- DAYLIGHT SKY & CLOUDS ----------------
  scene.add(makeSkyDome(0x1e3a8a, 0x0284c7, 0x7dd3fc));
  const clouds = makeBlockyClouds(10, 15, 48);
  clouds.traverse((obj) => {
    if (obj.isMesh && obj.material) obj.material.color.setHex(0xdce6f2);
  });
  scene.add(clouds);

  const hemi = new THREE.HemisphereLight(0xbae6fd, 0x334155, 0.72);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4de, 1.30);
  sun.position.set(14, 26, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
  scene.add(sun);

  const rimLight = new THREE.DirectionalLight(0xf43f5e, 0.60);
  rimLight.position.set(-12, 10, -10);
  scene.add(rimLight);

  // ---------------- ROBLOX SURVIVAL HEXAGON DISC ----------------
  const R_DISC = 9.2;
  const discGroup = new THREE.Group();
  scene.add(discGroup);

  function makeHazardRimTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#eab308';
    g.fillRect(0, 0, 512, 64);
    g.fillStyle = '#1e293b';
    for (let x = -64; x < 576; x += 64) {
      g.beginPath();
      g.moveTo(x, 64);
      g.lineTo(x + 32, 0);
      g.lineTo(x + 56, 0);
      g.lineTo(x + 24, 64);
      g.closePath();
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 1);
    return t;
  }

  const hexTopMat = new THREE.MeshStandardMaterial({
    map: makeStudTexture('#334155', 6, 6, { cells: 2 }),
    roughness: 0.54,
    metalness: 0.14,
  });
  const hexSideMat = new THREE.MeshStandardMaterial({
    map: makeHazardRimTex(),
    roughness: 0.48,
    metalness: 0.22,
  });
  const hexDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(R_DISC, R_DISC + 0.35, 0.96, 6),
    [hexSideMat, hexTopMat, hexSideMat]
  );
  hexDisc.position.y = -0.48;
  hexDisc.receiveShadow = true;
  hexDisc.castShadow = true;
  discGroup.add(hexDisc);

  // Concentric Zone Rings on Disc Top (0.5m Center Safe Ring + 3.0m Danger Rim Ring)
  const safeRing = new THREE.Mesh(
    new THREE.RingGeometry(1.75, 2.08, 36),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  safeRing.rotation.x = -Math.PI / 2;
  safeRing.position.y = 0.03;
  discGroup.add(safeRing);

  const dangerRing = new THREE.Mesh(
    new THREE.RingGeometry(7.25, 7.65, 6),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  dangerRing.rotation.x = -Math.PI / 2;
  dangerRing.position.y = 0.03;
  discGroup.add(dangerRing);

  // Center Axle Pedestal
  const hubMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.68 });
  const hubBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.85, 1.28, 16), hubMat);
  hubBase.position.y = 0.64;
  hubBase.castShadow = true;
  discGroup.add(hubBase);

  const hubCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.55 })
  );
  hubCap.position.y = 1.32;
  discGroup.add(hubCap);

  // ---------------- HUGE GLOWING RED LASER SWEEPER ARM (60 RPM) ----------------
  const armPivot = new THREE.Group();
  armPivot.position.set(0, 0.56, 0);
  scene.add(armPivot);

  const emitterCollar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.44, 0.48), hubMat);
  emitterCollar.position.set(0.15, 0, 0);
  emitterCollar.castShadow = true;
  armPivot.add(emitterCollar);

  const laserCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 8.65, 16),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.78, roughness: 0.2 })
  );
  laserCore.rotation.z = Math.PI / 2;
  laserCore.position.set(4.82, 0, 0);
  laserCore.castShadow = true;
  armPivot.add(laserCore);

  const laserSheath = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 8.65, 16),
    new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.34 })
  );
  laserSheath.rotation.z = Math.PI / 2;
  laserSheath.position.set(4.82, 0, 0);
  armPivot.add(laserSheath);

  const tipCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.30, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfca5a5 })
  );
  tipCap.position.set(9.15, 0, 0);
  armPivot.add(tipCap);

  // ---------------- 6 BLOCKY PLAYERS: 1 CENTER NOOB (0.5m) + 5 RIM RACERS (3.0m) ----------------
  const centerNoob = createBlockAvatar({
    headColor: '#e5b822',
    torsoColor: '#0d69ac',
    legColor: '#6d913a',
    accentColor: '#10b981',
    badge: '0.5m',
    scale: 1.0,
    mood: 'smile',
  });
  scene.add(centerNoob.root);

  const EDGE_SPECS = [
    { ang: 0.55, r: 7.5, torso: '#dc2626', leg: '#1e293b', cap: '#ef4444', badge: 'RIM' },
    { ang: 1.75, r: 7.6, torso: '#ea580c', leg: '#334155', cap: '#f97316', badge: 'RIM' },
    { ang: 2.95, r: 7.4, torso: '#7c3aed', leg: '#1e293b', cap: '#8b5cf6', badge: 'RIM' },
    { ang: 4.15, r: 7.7, torso: '#db2777', leg: '#334155', cap: '#ec4899', badge: 'RIM' },
    { ang: 5.35, r: 7.5, torso: '#16a34a', leg: '#1e293b', cap: '#22c55e', badge: 'RIM' },
  ];
  const edgePlayers = EDGE_SPECS.map((s) => {
    const av = createBlockAvatar({
      headColor: '#eab308',
      torsoColor: s.torso,
      legColor: s.leg,
      accentColor: '#f43f5e',
      capColor: s.cap,
      badge: s.badge,
      scale: 1.0,
      mood: 'determined',
    });
    scene.add(av.root);
    return { av, ang: s.ang, r: s.r };
  });

  const CENTER_ANG = 1.05;
  const CENTER_R = 1.62; // Clean radial clearance outside 0.68 hub, inside 2.08 safe green ring!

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

  function wrapDiff(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function evalArmAngle(t) {
    if (t < T_CUT_SETUP) {
      return 0.25 + t * Math.PI * 2.0;
    }
    if (t < T_ARM_LOCK) {
      return -0.35;
    }
    if (t < T_SPIN_START) {
      const u = (t - T_ARM_LOCK) / (T_SPIN_START - T_ARM_LOCK);
      return -0.35 + 0.5 * (Math.PI * 2.0) * u * u * (T_SPIN_START - T_ARM_LOCK);
    }
    const baseAtSpin = -0.35 + 0.5 * (Math.PI * 2.0) * (T_SPIN_START - T_ARM_LOCK);
    return baseAtSpin + (t - T_SPIN_START) * Math.PI * 2.0;
  }

  const edgeHitTimes = EDGE_SPECS.map((ep, idx) => {
    const baseAtSpin = -0.35 + 0.5 * (Math.PI * 2.0) * (T_SPIN_START - T_ARM_LOCK);
    const omega = Math.PI * 2.0;
    const tMin = T_SPIN_START + 0.35 + idx * 0.62;
    const minTheta = baseAtSpin + omega * (tMin - T_SPIN_START);
    const k = Math.ceil((minTheta - ep.ang) / (Math.PI * 2));
    const targetTheta = ep.ang + k * Math.PI * 2;
    return T_SPIN_START + (targetTheta - baseAtSpin) / omega;
  });

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    clouds.rotation.y = t * 0.012;

    const armTheta = evalArmAngle(t);
    armPivot.rotation.y = armTheta;

    resetAvatar(centerNoob);
    const cx0 = Math.cos(CENTER_ANG) * CENTER_R;
    const cz0 = -Math.sin(CENTER_ANG) * CENTER_R;

    // Wide, generous hop arc so Center Noob ALWAYS clears the y=0.56 (top 0.84) laser beam with zero clipping!
    let centerY = 0;
    const isSpinning = t < T_CUT_SETUP || t >= T_ARM_LOCK + 0.3;
    if (isSpinning) {
      const dAng = Math.abs(wrapDiff(armTheta, CENTER_ANG));
      if (dAng < 1.05) {
        const hopU = 1 - dAng / 1.05;
        centerY = 1.72 * Math.pow(Math.sin(hopU * Math.PI * 0.5), 0.55);
        centerNoob.leftArm.rotation.x = -1.6 * hopU;
        centerNoob.rightArm.rotation.x = -1.6 * hopU;
        centerNoob.leftLeg.rotation.x = 0.48 * hopU;
        centerNoob.rightLeg.rotation.x = -0.38 * hopU;
      } else {
        centerNoob.torso.position.y = 1.5 + Math.abs(Math.sin(t * 6)) * 0.05;
      }
    }
    centerNoob.root.position.set(cx0, centerY, cz0);
    centerNoob.root.rotation.y = CENTER_ANG + Math.PI * 0.5;
    centerNoob.setMood(t >= T_PAYOFF ? 'smile' : 'determined');

    // 5 Edge Racers
    for (let i = 0; i < edgePlayers.length; i++) {
      const ep = edgePlayers[i];
      resetAvatar(ep.av);
      const bx = Math.cos(ep.ang) * ep.r;
      const bz = -Math.sin(ep.ang) * ep.r;
      const txDir = -Math.sin(ep.ang);
      const tzDir = -Math.cos(ep.ang);

      if (t < T_CUT_SETUP) {
        const hookHit = i === 0 ? 0.35 : i === 1 ? 0.95 : i === 2 ? 1.55 : i === 3 ? 2.15 : 2.85;
        if (t >= hookHit) {
          const dt = t - hookHit;
          if (dt > 2.0) {
            ep.av.root.visible = false;
          } else {
            const speed = 13.5;
            ep.av.root.position.set(
              bx + txDir * speed * dt,
              dt * 5.2 - 0.5 * 14.0 * dt * dt,
              bz + tzDir * speed * dt
            );
            ep.av.root.rotation.set(dt * 8.5, dt * 6.0, dt * 7.2);
            ep.av.animateFlail(t);
            ep.av.setMood('oof');
          }
        } else {
          ep.av.root.position.set(bx, 0, bz);
          ep.av.root.rotation.y = Math.atan2(-bx, -bz);
          ep.av.setMood('shocked');
        }
      } else {
        const thit = edgeHitTimes[i];
        if (t < thit) {
          ep.av.root.position.set(bx, 0, bz);
          ep.av.root.rotation.y = Math.atan2(-bx, -bz);
          ep.av.setMood(t >= T_ARM_LOCK ? 'shocked' : 'determined');
          if (t >= T_ARM_LOCK) {
            ep.av.torso.position.y = 1.5 + Math.abs(Math.sin(t * 14 + i)) * 0.06;
          }
        } else {
          const dt = t - thit;
          if (dt > 2.2) {
            ep.av.root.visible = false;
          } else {
            const speed = 14.2;
            ep.av.root.position.set(
              bx + txDir * speed * dt,
              dt * 5.5 - 0.5 * 14.5 * dt * dt,
              bz + tzDir * speed * dt
            );
            ep.av.root.rotation.set(dt * 9.0, dt * 6.5, dt * 8.0);
            ep.av.animateFlail(t);
            ep.av.setMood('oof');
          }
        }
      }
    }

    // ---------------- 6-SHOT CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT_SETUP) {
      // Shot 1 Hook: Elevated 3/4 view framing all 6 players as edge racers get knocked spinning off rim!
      const u = t / T_CUT_SETUP;
      camPos.set(11.2 - u * 1.4, 9.8 - u * 0.6, 15.6 - u * 0.8);
      camLook.set(0.0, 0.8, 0.0);
    } else if (t < 7.20) {
      // Shot 2 Setup pt 1: High establishing framing all 6 players across Hexagon Disc
      const u = easeInOutCubic((t - T_CUT_SETUP) / (7.20 - T_CUT_SETUP));
      camPos.set(-10.8 + u * 2.2, 10.6 - u * 0.6, 15.0 - u * 0.6);
      camLook.set(0.0, 0.6, 0.0);
    } else if (t < T_TWIST) {
      // Shot 3 Setup pt 2: Closer low angle as Red Laser Beam locks in and revs up!
      const u = clamp((t - 7.20) / (T_TWIST - 7.20), 0, 1);
      camPos.set(7.8 - u * 1.5, 4.8 + u * 0.6, 11.4 - u * 0.6);
      camLook.set(0.5, 0.8, -0.2);
    } else if (t < T_PAYOFF) {
      // Shot 3 B.twist: Wide sweeping action angle tracking 60 RPM beam blasting all 5 edge racers off rim!
      const u = easeInOutCubic((t - T_TWIST) / (T_PAYOFF - T_TWIST));
      const ang = 0.45 + u * 0.65;
      camPos.set(Math.sin(ang) * 18.2, 11.6, Math.cos(ang) * 18.2);
      camLook.set(0.0, 0.8, 0.0);
    } else if (t < T_LOOP) {
      // Shot 4 B.payoff: Clean medium-close angle beside Center Hub watching Noob hop lazily over slow inner beam!
      const u = easeOutCubic((t - T_PAYOFF) / (T_LOOP - T_PAYOFF));
      const ang = 0.85 - u * 0.45;
      camPos.set(Math.sin(ang) * 8.6, 3.6 + u * 0.4, Math.cos(ang) * 8.6);
      camLook.set(cx0 * 0.5, 1.2, cz0 * 0.5);
    } else {
      // Shot 5 B.loop: Majestic overhead 3/4 orbit of lone surviving Center Noob inside safe target circle!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      const ang = 0.35 - u * 0.75;
      camPos.set(Math.sin(ang) * 10.2, 6.8 + u * 0.8, Math.cos(ang) * 10.2);
      camLook.set(0.0, 0.9, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.18);

    // 1. Hook Banner (concise 2nd line fits comfortably inside 1080px!)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '60-RPM LASER SPINNER',
      line2: 'WHY DOES RIM LOSE?',
      accent: '#F43F5E',
      y: 195,
      fadeOutStart: 2.30,
      fadeOutEnd: 2.75,
    });

    // 2. Corner Readout
    if (t >= 2.85) {
      let title = 'TANGENTIAL SPEED v = ωr';
      let val = '60 RPM SWEEPER';
      let accent = '#F43F5E';
      if (t >= T_CUT_SETUP && t < T_ARM_LOCK) {
        title = '6 PLAYERS ON DISC';
        val = 'CENTER vs RIM (6x r)';
        accent = '#F2D450';
      } else if (t >= T_ARM_LOCK && t < T_PAYOFF) {
        title = 'AT 3.0m OUTER RIM';
        val = '6x FASTER WHIP (FAIL!)';
        accent = '#F43F5E';
      } else if (t >= T_PAYOFF) {
        title = 'AT 0.5m CENTER HUB';
        val = '1x SPEED — EASY HOP!';
        accent = '#10B981';
      }
      V3Hud.drawCornerReadout(stage, 'spin-hud', title, val, accent, 68, 200, clamp((t - 2.85) / 0.3, 0, 1));
    }

    // 3. Clean Pins during Setup (well separated!)
    if (t >= 5.20 && t < T_ARM_LOCK - 0.15) {
      const aPin = clamp((t - 5.20) / 0.3, 0, 1) * clamp((T_ARM_LOCK - 0.15 - t) / 0.25, 0, 1);
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(cx0, 2.7, cz0), {
        id: 'pin-center', label: '0.5m CENTER (1x SPEED)', accent: '#10B981', ox: -180, oy: -125, minY: 365, alpha: aPin,
      });
      const e0 = edgePlayers[0];
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(Math.cos(e0.ang) * e0.r, 2.7, -Math.sin(e0.ang) * e0.r), {
        id: 'pin-rim', label: '3.0m RIM (6x SPEED)', accent: '#F43F5E', ox: 90, oy: 130, minY: 365, alpha: aPin,
      });
    }

    // 4. Target Reticle during B.twist
    if (t >= T_TWIST + 0.25 && t <= T_PAYOFF - 0.10) {
      const pt = V3Hud.projectToScreen(new THREE.Vector3(cx0, 1.3, cz0), camera);
      const rx = pt ? clamp(pt.x, 240, 740) : 490;
      const ry = pt ? clamp(pt.y, 415, 1060) : 780;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: T_TWIST + 0.25,
        end: T_PAYOFF - 0.10,
        x: rx,
        y: ry,
        radius: 62,
        accent: '#10B981',
        label: 'SAFE 0.5m CENTER!',
      });
    }

    // 5. Impact Ring on Center Noob payoff hop
    const ptNoob = V3Hud.projectToScreen(new THREE.Vector3(cx0, centerY + 1.2, cz0), camera) || { x: 500, y: 800 };
    V3Hud.drawImpactRing(stage, t, T_CENTER_HOP_CLIMAX, {
      x: clamp(ptNoob.x, 220, 800),
      y: clamp(ptNoob.y, 380, 1080),
      r0: 36,
      rMax: 360,
      color: '#10B981',
    });

    // 6. End Ask Pill during B.loop
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.10,
      end: TOTAL_DUR,
      cx: 485,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT CENTER / RIM',
      subText: 'SUBSCRIBE',
    });

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
