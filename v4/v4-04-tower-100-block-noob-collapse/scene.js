/* v4-04-tower-100-block-noob-collapse — Classic Green Roblox Studded Baseplate + 102-Block Jenga Skyscraper + 1 Pulled Corner Brick -> 0.4s Shear Pause -> Massive Cascading Avalanche */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 23.84;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 4.631);
  const T_TWIST = beatStart('twist', 9.133);
  const T_PAYOFF = beatStart('payoff', 13.536);
  const T_LOOP = beatStart('loop', 18.525);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x38bdf8);
  scene.fog = new THREE.FogExp2(0x7dd3fc, 0.007);

  const camera = new THREE.PerspectiveCamera(48, 1080 / 1920, 0.1, 240);
  // Daylight sky scene: disable bloom & keep exposure 0.92 so clouds & yellow Noob NEVER blow out (YHIGH < 245)
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false,
    envIntensity: 0.42,
    exposure: 0.92,
  });

  // ---------------- CLASSIC ROBLOX DAYLIGHT SKY & CLOUDS ----------------
  scene.add(V4Roblox.makeSkyDome(0x1d4ed8, 0x38bdf8, 0x93c5fd));

  const clouds = V4Roblox.makeBlockyClouds(10, 22, 42);
  clouds.traverse((o) => {
    if (o.isMesh && o.material) {
      o.material.color.setHex(0xd6e2f0);
      o.material.roughness = 0.92;
    }
  });
  scene.add(clouds);

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x166534, 0.65));

  const sunKey = new THREE.DirectionalLight(0xfff4e0, 1.32);
  sunKey.position.set(16, 28, 18);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(1024, 1024);
  sunKey.shadow.camera.left = -18; sunKey.shadow.camera.right = 18;
  sunKey.shadow.camera.top = 22; sunKey.shadow.camera.bottom = -14;
  sunKey.shadow.camera.near = 2; sunKey.shadow.camera.far = 85;
  sunKey.shadow.bias = -0.0008;
  scene.add(sunKey);

  const skyFill = new THREE.DirectionalLight(0x38bdf8, 0.52);
  skyFill.position.set(-14, 10, -14);
  scene.add(skyFill);

  // ---------------- CLASSIC BRIGHT GREEN ROBLOX STUDDED BASEPLATE ----------------
  const baseTex = V4Roblox.makeStudTexture('#22a84b', 28, 28);
  const baseplate = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 110),
    new THREE.MeshStandardMaterial({ map: baseTex, roughness: 0.58, metalness: 0.05 })
  );
  baseplate.rotation.x = -Math.PI / 2;
  baseplate.receiveShadow = true;
  scene.add(baseplate);

  // Classic gray studded concrete foundation pad beneath tower
  const padTex = V4Roblox.makeStudTexture('#64748b', 6, 6);
  const towerPad = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.16, 7.2),
    new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.55, metalness: 0.10 })
  );
  towerPad.position.set(0, 0.08, 0);
  towerPad.receiveShadow = true;
  scene.add(towerPad);

  // ---------------- 102-BLOCK GIANT STUDDED JENGA SKYSCRAPER (34 FLOORS x 3 BRICKS) ----------------
  // Story 0..33, brick dims: L=3.36, H=0.38, W=1.08 -> total height ~ 12.92 units!
  const STORIES = 34;
  const PER_STORY = 3;
  const BLK_L = 3.36;
  const BLK_H = 0.38;
  const BLK_W = 1.08;
  const Y0 = 0.16;

  // Neutral studded texture multiplied by crisp Roblox wood & rainbow brick colors!
  const brickTex = V4Roblox.makeStudTexture('#dce3ec', 3, 1);
  const brickMat = new THREE.MeshStandardMaterial({
    map: brickTex,
    roughness: 0.44,
    metalness: 0.08,
  });
  const brickGeo = new THREE.BoxGeometry(BLK_L, BLK_H, BLK_W);

  // Separate Hero Pulled Brick at Story 1 (y=0.73), Slot 2 (outer corner z = +1.12)
  const PULLED_STORY = 1;
  const PULLED_SLOT = 2;

  const towerCount = STORIES * PER_STORY - 1; // 101 instanced bricks
  const towerMesh = new THREE.InstancedMesh(brickGeo, brickMat, towerCount);
  towerMesh.castShadow = true;
  towerMesh.receiveShadow = true;
  scene.add(towerMesh);

  // Pulsing red/gold highlight on the 1 pulled bottom-corner brick!
  const pulledMat = new THREE.MeshStandardMaterial({
    map: brickTex,
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 0.45,
    roughness: 0.32,
  });
  const pulledBrick = new THREE.Mesh(brickGeo, pulledMat);
  pulledBrick.castShadow = true;
  scene.add(pulledBrick);

  // Palette alternating warm wood & vibrant Roblox rainbow colors across stories
  const PALETTE = [
    0xb45309, // Roblox oak wood
    0xca8a04, // Gold wood
    0x0891b2, // Bright cyan
    0x16a34a, // Classic lime/green
    0x2563eb, // Roblox blue
    0x7c3aed, // Neon violet
    0xd97706, // Amber wood
    0xe11d48, // Bright red
  ];

  const blocks = [];
  let instIdx = 0;
  for (let s = 0; s < STORIES; s++) {
    const isEven = s % 2 === 0; // Even stories span along X (slot offsets along Z); Odd span along Z (offsets along X)
    const y = Y0 + (s + 0.5) * BLK_H;
    const colHex = PALETTE[s % PALETTE.length];

    for (let k = 0; k < PER_STORY; k++) {
      const slotOffset = (k - 1) * 1.12; // -1.12, 0, +1.12
      const bx = isEven ? 0 : slotOffset;
      const bz = isEven ? slotOffset : 0;
      const rotY = isEven ? 0 : Math.PI * 0.5;

      if (s === PULLED_STORY && k === PULLED_SLOT) {
        // Pulled brick sits at Story 1 (odd: spans along Z, offset x = +1.12, front-right corner!)
        continue;
      }

      // Deterministic explosion/avalanche physics parameters per brick
      const ang = ((s * 3 + k) * 2.39996) % (Math.PI * 2);
      const layerFrac = s / STORIES;
      const outSpeed = 2.2 + (1 - layerFrac) * 2.6 + (k === 2 ? 1.4 : 0);
      // Shear direction biases toward +X (the unsupported missing corner side!)
      const vx = Math.cos(ang) * outSpeed * 0.75 + 2.6 + layerFrac * 2.8;
      const vz = Math.sin(ang) * outSpeed * 0.85 + 0.6;
      const vy = 0.8 + layerFrac * 2.4 + ((s + k) % 3) * 0.5;

      towerMesh.setColorAt(instIdx, new THREE.Color(colHex));
      blocks.push({
        instIdx,
        story: s,
        slot: k,
        x0: bx,
        y0: y,
        z0: bz,
        rotY0: rotY,
        vx,
        vy,
        vz,
        rx: ((s + k) % 2 === 0 ? 1 : -1) * (2.6 + (k % 3) * 1.4),
        rz: ((s * 2 + k) % 2 === 0 ? 1 : -1) * (2.9 + (s % 4) * 0.8),
        delay: Math.max(0, (s - 1) * 0.016),
      });
      instIdx++;
    }
  }
  if (towerMesh.instanceColor) towerMesh.instanceColor.needsUpdate = true;

  // Vertical Center-Of-Mass Overhang Laser Plumb Line (reveals overhang past zero support during Twist!)
  const comLineMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.0 });
  const comLine = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 8.5, 10), comLineMat);
  scene.add(comLine);

  // ---------------- ROBLOX NOOB SPECTATOR ----------------
  const noob = V4Roblox.createBlockAvatar({
    headColor: '#f5cd30',
    torsoColor: '#0d69ac',
    legColor: '#70953c',
    accentColor: '#f5cd30',
    badge: 'NOOB',
    mood: 'shocked',
    scale: 1.0,
  });
  scene.add(noob.root);

  const dummy = new THREE.Object3D();
  const pivot = new THREE.Vector3(0.0, Y0 + BLK_H * 1.2, 0.0); // pivot hinge near remaining Story 1 middle brick edge!

  // ---------------- TIMELINE EVENTS ----------------
  const T_CUT1 = 3.55;              // Hook tension -> Clean intact swaying 100-block tower
  const T_CUT2 = T_TWIST;           // 9.133s: Zoom to bottom corner & pull glowing brick out!
  const T_PULL_START = 9.45;
  const T_PULL_END = 11.40;
  const T_SHEAR_START = T_PAYOFF;   // 13.536s: 0.40s shear pause!
  const T_AVALANCHE = 13.94;        // 13.94s (exact +0.40s shear pause!): CASCADING COLLAPSE!
  const T_CUT3 = 13.40;             // Dramatic wide angle for shear pause + avalanche!
  const T_CUT4 = T_LOOP;            // 18.525s: Loop rewind/challenge view!

  function applyTilt(x, y, z, tiltZ) {
    // Rotate point (x, y, z) around Z-axis centered at pivot (0.0, pivot.y) -> tilts toward +X when tiltZ < 0!
    const dx = x - pivot.x;
    const dy = y - pivot.y;
    const c = Math.cos(tiltZ);
    const s = Math.sin(tiltZ);
    return {
      x: pivot.x + dx * c - dy * s,
      y: pivot.y + dx * s + dy * c,
      z,
    };
  }

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Determine Pulled Brick Slide & Tower Tilt / Avalanche State
    let pullFrac = 0;       // 0 = seated inside tower, 1 = pulled completely out along +Z
    let towerTilt = 0;      // negative Z rotation leans top toward +X (missing corner!)
    let shearSlipX = 0;     // horizontal shear slip during 0.4s pause!
    let avDt = -1;          // seconds into cascading block avalanche

    if (t < T_CUT1) {
      // HOOK (Frame 0 MID-ACTION!): Bottom-corner brick ALREADY pulled 65% out, tower visibly leaning in tension!
      pullFrac = 0.68 + 0.08 * Math.sin(t * 4.5);
      towerTilt = -0.055 - 0.012 * Math.sin(t * 4.5);
    } else if (t < T_CUT2) {
      // Setup: Intact 100-block tower swaying gently in crosswind!
      pullFrac = 0.0;
      towerTilt = Math.sin(t * 2.1) * 0.018;
    } else if (t < T_SHEAR_START) {
      // Twist: Pull 1 glowing bottom-corner brick smoothly out! Upper tower tilts past zero support!
      pullFrac = easeInOutCubic(clamp((t - T_PULL_START) / (T_PULL_END - T_PULL_START), 0, 1));
      const leanU = easeOutCubic(clamp((t - 10.6) / (T_SHEAR_START - 10.6), 0, 1));
      towerTilt = -leanU * 0.095;
    } else if (t < T_AVALANCHE) {
      // Exact 0.40s SHEAR PAUSE! Upper stories pause & slip horizontally before explosion!
      pullFrac = 1.0;
      const pauseU = (t - T_SHEAR_START) / (T_AVALANCHE - T_SHEAR_START);
      towerTilt = -0.105 - pauseU * 0.03;
      shearSlipX = pauseU * 0.42;
    } else if (t < T_CUT4) {
      // Payoff: MASSIVE CASCADING BLOCK AVALANCHE across baseplate!
      pullFrac = 1.0;
      towerTilt = -0.135;
      shearSlipX = 0.42;
      avDt = t - T_AVALANCHE;
    } else {
      // Loop: Rewind clean suspense tease back onto intact base with glowing weak corner stud!
      const loopU = easeOutCubic(clamp((t - T_CUT4) / 1.4, 0, 1));
      if (loopU < 1) {
        pullFrac = 0.35 * loopU;
        towerTilt = -0.025 * loopU;
      } else {
        pullFrac = 0.35 + 0.08 * Math.sin((t - T_CUT4) * 4);
        towerTilt = -0.025 - 0.01 * Math.sin((t - T_CUT4) * 4);
      }
    }

    // Position the 1 glowing pulled bottom-corner brick (at Story 1: x0=+1.12, y0=Y0+1.5*BLK_H, z0=0, rotY=PI/2)
    pulledBrick.visible = avDt < 2.5;
    pulledBrick.position.set(1.12, Y0 + 1.5 * BLK_H, pullFrac * 4.6);
    pulledBrick.rotation.set(0, Math.PI * 0.5, 0);
    pulledMat.emissiveIntensity = 0.35 + 0.35 * Math.sin(t * 9);

    // Update all 101 instanced tower bricks
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (avDt >= 0) {
        const dt = Math.max(0, avDt - b.delay);
        // Compute starting tilted + sheared pose at moment of collapse!
        const shearOff = b.story >= 2 ? shearSlipX : 0;
        const p0 = b.story >= 2 ? applyTilt(b.x0 + shearOff, b.y0, b.z0, towerTilt) : { x: b.x0, y: b.y0, z: b.z0 };
        if (dt <= 0) {
          dummy.position.set(p0.x, p0.y, p0.z);
          dummy.rotation.set(0, b.rotY0, b.story >= 2 ? towerTilt : 0);
        } else {
          // Ballistic avalanche + ground bounce at y = 0.19!
          const g = 18.5;
          let py = p0.y + b.vy * dt - 0.5 * g * dt * dt;
          let px = p0.x + b.vx * dt;
          let pz = p0.z + b.vz * dt;
          let rotScale = dt;
          if (py < 0.20) {
            // Settle & slide smoothly across green studded baseplate
            const hitT = Math.max(0.05, (b.vy + Math.sqrt(b.vy * b.vy + 2 * g * Math.max(0, p0.y - 0.20))) / g);
            const post = Math.max(0, dt - hitT);
            const slide = 1 - Math.exp(-post * 2.2);
            px = p0.x + b.vx * hitT + b.vx * 0.42 * slide;
            pz = p0.z + b.vz * hitT + b.vz * 0.42 * slide;
            py = 0.20 + Math.abs(Math.sin(post * 6.0)) * Math.exp(-post * 3.8) * 0.45;
            rotScale = hitT + slide * 0.5;
          }
          dummy.position.set(px, py, pz);
          dummy.rotation.set(b.rx * rotScale, b.rotY0, b.rz * rotScale);
        }
      } else {
        const shearOff = b.story >= 2 ? shearSlipX : 0;
        const p = b.story >= 2 ? applyTilt(b.x0 + shearOff, b.y0, b.z0, towerTilt) : { x: b.x0, y: b.y0, z: b.z0 };
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, b.rotY0, b.story >= 2 ? towerTilt : 0);
      }
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      towerMesh.setMatrixAt(b.instIdx, dummy.matrix);
    }
    towerMesh.instanceMatrix.needsUpdate = true;

    // Center-of-Mass overhang laser plumb line during Hook & Twist
    const showCom = (t < 2.5) || (t >= 10.6 && t < T_AVALANCHE);
    comLine.visible = showCom;
    comLineMat.opacity = showCom ? 0.78 : 0.0;
    const comX = 1.35 + Math.abs(towerTilt) * 14.0;
    comLine.position.set(comX, 4.4, 1.35);

    // 2. Noob Spectator Reaction (looks toward tower -> dives back as avalanche crashes past!)
    noob.leftArm.rotation.z = 0;
    noob.rightArm.rotation.z = 0;
    if (avDt > 0.25 && avDt < 4.5) {
      const dodgeU = easeOutCubic(clamp((avDt - 0.25) / 0.9, 0, 1));
      noob.root.position.set(4.8 + dodgeU * 2.4, 0.16 + Math.sin(dodgeU * Math.PI) * 0.8, 3.8 + dodgeU * 1.4);
      noob.root.rotation.set(0, -0.75, 0);
      noob.setMood('shocked');
      noob.animateFlail(t);
    } else {
      noob.root.position.set(4.6, 0.16, 3.6);
      // Face toward the pulled bottom-corner brick at (1.12, 0.7, 2.2)
      noob.root.rotation.set(0, Math.atan2(1.12 - 4.6, 2.2 - 3.6), 0);
      noob.setMood(t >= T_PULL_END ? 'shocked' : 'determined');
      noob.animateRun(t * 3, 0.10);
    }

    // 3. 6-Shot Multi-Cut Camera Choreography
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT1) {
      // Shot 1 (Frame 0 MID-ACTION!): Wide 3/4 view framing ENTIRE 100-floor skyscraper clearly BELOW Hook Banner + pulled brick + Noob!
      const u = t / T_CUT1;
      camPos.set(14.2 - u * 0.6, 6.4 + u * 0.3, 20.8 - u * 0.4);
      camLook.set(0.4, 7.2, 0.0);
    } else if (t < 6.90) {
      // Shot 2 (Cut): Full-height establishing sweep showing all 100 stories swaying against sky & clouds
      const u = clamp((t - T_CUT1) / (6.90 - T_CUT1), 0, 1);
      camPos.set(-14.0 + u * 2.4, 7.2 + u * 0.8, 21.5);
      camLook.set(0.0, 6.8, 0.0);
    } else if (t < T_CUT2) {
      // Shot 3 (Cut): Sweeping downward to baseplate & Noob spectator before pull
      const u = clamp((t - 6.90) / (T_CUT2 - 6.90), 0, 1);
      camPos.set(8.6 - u * 1.2, 5.0 - u * 1.4, 12.6 - u * 1.4);
      camLook.set(0.8, 2.8, 0.6);
    } else if (t < T_CUT3) {
      // Shot 4 (Cut): Tight Macro on Bottom Corner Brick Pull & Missing Support Pocket!
      const u = clamp((t - T_CUT2) / (T_CUT3 - T_CUT2), 0, 1);
      camPos.set(5.2 + u * 0.8, 2.05 + u * 0.4, 7.4 + u * 0.6);
      camLook.set(1.0, 1.25, 1.2);
    } else if (t < T_CUT4) {
      // Shot 5 (Cut): Wide Action Angle for 0.4s Shear Pause -> Massive Cascading Block Avalanche past Noob!
      const u = clamp((t - T_CUT3) / (T_CUT4 - T_CUT3), 0, 1);
      camPos.set(12.2 + u * 2.4, 5.4 + u * 1.2, 17.4 + u * 1.8);
      camLook.set(1.6 + u * 1.4, 4.4 - u * 1.8, 0.8);
    } else {
      // Shot 6 (Cut): Loop Suspense Orbit framing entire base-to-upper tower & weak glowing corner brick!
      const u = clamp((t - T_CUT4) / Math.max(0.5, TOTAL_DUR - T_CUT4), 0, 1);
      const ang = 0.42 - u * 0.62;
      camPos.set(Math.sin(ang) * 18.8, 6.0, Math.cos(ang) * 18.8);
      camLook.set(0.4, 6.4, 0.2);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.16);

    // 1. Muted Hook Banner (0..2.65s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '100-FLOOR BLOCK TOWER',
      line2: '1 BRICK CRASHES ALL!',
      accent: '#F43F5E',
      y: 195,
      fadeOutStart: 2.15,
      fadeOutEnd: 2.65,
    });

    // 2. Corner HUD Readout (after hook fades)
    if (t >= 2.75) {
      let title = 'TOWER INTEGRITY';
      let val = '102 STUDDED BLOCKS';
      let col = '#38BDF8';
      if (t >= T_PULL_START && t < T_SHEAR_START) {
        title = 'BOTTOM CORNER PULLED';
        val = '0% OVERHANG SUPPORT';
        col = '#F43F5E';
      } else if (t >= T_SHEAR_START && t < T_AVALANCHE) {
        title = 'SHEAR DELAY';
        val = '0.40s CRITICAL!';
        col = '#F2D450';
      } else if (t >= T_AVALANCHE && t < T_CUT4) {
        title = 'CASCADING COLLAPSE';
        val = '100 FLOORS DOWN!';
        col = '#F43F5E';
      } else if (t >= T_CUT4) {
        title = 'WEAKEST STUD TEST';
        val = 'SAFE OR FALL?';
        col = '#F2D450';
      }
      V3Hud.drawCornerReadout(stage, 'tower-hud', title, val, col, 68, 198, clamp((t - 2.75) / 0.28, 0, 1));
    }

    // 3. Clean World Pin (clear of Reticle and Loop!)
    if (t >= 7.00 && t < T_CUT2 - 0.15) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, 8.8, 0), {
        id: 'pin-sway', label: '100 FLOORS SWAYING', accent: '#38BDF8', ox: 30, oy: -90, minY: 400,
      });
    } else if (t >= T_AVALANCHE + 0.5 && t < T_CUT4 - 0.2) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(2.4, 2.5, 0.8), {
        id: 'pin-crash', label: 'CASCADING SHEAR!', accent: '#F43F5E', ox: -40, oy: -110, minY: 400,
      });
    }

    // 4. Target Reticle during B.twist (10.30 .. 13.35s) locking onto the Missing Bottom Corner Pocket
    if (t >= 10.30 && t <= 13.35) {
      const pocketPt = new THREE.Vector3(1.12, 0.78, 1.2);
      const pt = V3Hud.projectToScreen(pocketPt, camera);
      const rx = pt ? clamp(pt.x, 240, 820) : 540;
      const ry = pt ? clamp(pt.y, 510, 1050) : 840;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: 10.30,
        end: 13.35,
        x: rx,
        y: ry,
        radius: 66,
        accent: '#F43F5E',
        label: 'ZERO CORNER SUPPORT',
      });
    }

    // 5. Climax Impact Ring at the instant 0.4s Shear Pause breaks into Avalanche (t = 13.94s)
    const ptShear = V3Hud.projectToScreen(new THREE.Vector3(0.8, 1.5, 0.5), camera);
    V3Hud.drawImpactRing(stage, t, T_AVALANCHE, {
      x: ptShear ? clamp(ptShear.x, 220, 840) : 540,
      y: ptShear ? clamp(ptShear.y, 440, 1060) : 860,
      r0: 38,
      rMax: 420,
      color: '#F43F5E',
    });

    // 6. Captions + End Ask Pill
    V3Hud.drawKineticCaptions(stage, t, phrases);
    V3Hud.drawEndAskPill(stage, t, {
      start: T_CUT4 + 0.05,
      end: TOTAL_DUR + 1,
      cx: 490,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT SAFE / FALL',
      subText: 'SUBSCRIBE',
    });
  };
};
