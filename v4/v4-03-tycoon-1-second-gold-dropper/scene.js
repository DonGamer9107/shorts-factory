/* v4-03-tycoon-1-second-gold-dropper — Studded Metallic Tycoon + Moving Conveyor Slabs + 120 Instanced Gold Bricks Jamming vs Giant Spinning Neon Diamond Mega-Dropper ($1,000,000) */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic, easeOutBack } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 25.70;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 5.606);
  const T_TWIST = beatStart('twist', 10.741);
  const T_PAYOFF = beatStart('payoff', 15.079);
  const T_LOOP = beatStart('loop', 20.441);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1322);
  scene.fog = new THREE.FogExp2(0x0b1322, 0.015);

  const camera = new THREE.PerspectiveCamera(48, 1080 / 1920, 0.1, 200);
  // Restrained bloom & exposure so metallic reflections, gold bricks, and neon diamond stay vibrant with YHIGH < 245
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: true,
    bloomStrength: 0.16,
    bloomRadius: 0.32,
    bloomThreshold: 0.91,
    envIntensity: 0.62,
    exposure: 0.98,
  });

  // ---------------- TYCOON FACTORY LIGHTING ----------------
  scene.add(new THREE.HemisphereLight(0xcbd5e1, 0x0f172a, 0.62));

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.72);
  keyLight.position.set(8, 16, 11);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -14; keyLight.shadow.camera.right = 14;
  keyLight.shadow.camera.top = 12; keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 0.95);
  cyanRim.position.set(-12, 8, -8);
  scene.add(cyanRim);

  const greenGlow = new THREE.PointLight(0x10b981, 4.2, 12, 1.5);
  greenGlow.position.set(5.4, 2.2, 0);
  scene.add(greenGlow);

  const diamondLight = new THREE.PointLight(0x22d3ee, 0.0, 14, 1.4);
  diamondLight.position.set(-2.6, 4.2, 0);
  scene.add(diamondLight);

  // ---------------- STUDDED METALLIC TYCOON BASE FLOOR ----------------
  const floorTex = V4Roblox.makeStudTexture('#334155', 16, 16);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 48),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.48 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Tycoon Base Pad Platform (15.5 x 9.6) with metallic hazard border
  const padTex = V4Roblox.makeStudTexture('#1e293b', 10, 6);
  const tycoonPad = new THREE.Mesh(
    new THREE.BoxGeometry(15.6, 0.24, 9.8),
    new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.38, metalness: 0.52 })
  );
  tycoonPad.position.set(0, 0.12, 0);
  tycoonPad.receiveShadow = true;
  scene.add(tycoonPad);

  // Factory rear architectural wall panels (dark steel + cyan strip accent)
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(18, 8.5, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.55, metalness: 0.42 })
  );
  backWall.position.set(0, 4.25, -5.2);
  scene.add(backWall);

  // ---------------- GLOWING CONVEYOR BELT & MOVING STUDDED SLABS ----------------
  const BELT_Y = 0.72;
  const BELT_X0 = -4.9;
  const BELT_X1 = 3.5;
  const BELT_LEN = BELT_X1 - BELT_X0;
  const BELT_W = 2.35;

  const matSteelFrame = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.34, metalness: 0.78 });
  const convBase = new THREE.Mesh(new THREE.BoxGeometry(BELT_LEN, 0.48, BELT_W + 0.34), matSteelFrame);
  convBase.position.set(0.5 * (BELT_X0 + BELT_X1), BELT_Y - 0.24, 0);
  convBase.castShadow = true;
  convBase.receiveShadow = true;
  scene.add(convBase);

  // Side guard rails with narrow gap near chute so jammed bricks physically spill off!
  for (const rz of [-BELT_W * 0.5 - 0.08, BELT_W * 0.5 + 0.08]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(BELT_LEN - 1.4, 0.22, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.32, metalness: 0.75 })
    );
    rail.position.set(BELT_X0 + (BELT_LEN - 1.4) * 0.5, BELT_Y + 0.12, rz);
    scene.add(rail);
  }

  // 20 Animated Moving Conveyor Belt Slabs
  const SLAB_N = 20;
  const slabTex = V4Roblox.makeStudTexture('#0f172a', 1, 2);
  const slabMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.48, 0.08, BELT_W - 0.06),
    new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.35, metalness: 0.42 }),
    SLAB_N
  );
  slabMesh.receiveShadow = true;
  scene.add(slabMesh);

  // Animated cyan chevron light strips embedded along belt center
  const CHEV_N = 10;
  const chevMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.16, 0.09, 0.95),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    CHEV_N
  );
  scene.add(chevMesh);

  // ---------------- NEON GREEN COLLECTOR CHUTE & FLOATING $ COUNTER ----------------
  const COLLECTOR_X = 4.10;
  const matGreenNeon = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.65,
    roughness: 0.24,
  });
  const collectorGroup = new THREE.Group();
  collectorGroup.position.set(COLLECTOR_X, 0.24, 0);
  scene.add(collectorGroup);

  const chuteBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.95, 2.85), matSteelFrame);
  chuteBase.position.y = 0.475;
  chuteBase.castShadow = true;
  collectorGroup.add(chuteBase);

  // Collector Arch Pillars + Glowing Neon Portal Frame
  for (const cz of [-1.28, 1.28]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.3, 0.36), matSteelFrame);
    col.position.set(-0.55, 1.65, cz);
    collectorGroup.add(col);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 0.14), matGreenNeon);
    strip.position.set(-0.74, 1.65, cz);
    collectorGroup.add(strip);
  }
  const chuteHeader = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 2.92), matGreenNeon);
  chuteHeader.position.set(-0.55, 2.85, 0);
  collectorGroup.add(chuteHeader);

  const collectorWell = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 2.2), matGreenNeon);
  collectorWell.position.set(0.15, 0.96, 0);
  collectorGroup.add(collectorWell);

  // Floating 3D "$" Cash Counter Billboard above Collector (updated dynamically!)
  const cashCanvas = document.createElement('canvas');
  cashCanvas.width = 512;
  cashCanvas.height = 192;
  const cashCtx = cashCanvas.getContext('2d');
  const cashTex = new THREE.CanvasTexture(cashCanvas);
  cashTex.colorSpace = THREE.SRGBColorSpace;
  let lastCashStr = '';

  function updateCashBoard(cashVal, modeLabel, isJam) {
    const key = `${Math.round(cashVal)}|${modeLabel}|${isJam}`;
    if (key === lastCashStr) return;
    lastCashStr = key;
    cashCtx.fillStyle = '#09111f';
    cashCtx.fillRect(0, 0, 512, 192);
    cashCtx.strokeStyle = isJam ? '#f43f5e' : '#10b981';
    cashCtx.lineWidth = 10;
    cashCtx.strokeRect(8, 8, 496, 176);

    cashCtx.fillStyle = isJam ? '#fda4af' : '#6ee7b7';
    cashCtx.font = '800 30px "Consolas", monospace';
    cashCtx.textAlign = 'center';
    cashCtx.fillText(modeLabel, 256, 52);

    cashCtx.fillStyle = isJam ? '#f43f5e' : '#f2d450';
    cashCtx.font = '900 72px "Arial Black", sans-serif';
    cashCtx.fillText('$' + Math.round(cashVal).toLocaleString(), 256, 134);
    cashTex.needsUpdate = true;
  }

  const cashBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.24, 0.18),
    new THREE.MeshStandardMaterial({ map: cashTex, emissiveMap: cashTex, emissive: 0xffffff, emissiveIntensity: 0.42, roughness: 0.30 })
  );
  cashBoard.position.set(COLLECTOR_X - 1.35, 4.30, -0.4);
  cashBoard.rotation.y = -0.18;
  scene.add(cashBoard);

  // Glowing Green MEGA UPGRADE Floor Pad (offset front-left at x=-2.8, z=2.7 so CEO NEVER blocks Mega-Dropper or belt!)
  const upgradePad = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.16, 1.75),
    matGreenNeon
  );
  upgradePad.position.set(-2.8, 0.32, 2.7);
  scene.add(upgradePad);

  // ---------------- 10x CHEAP FAST DROPPERS BANK ----------------
  const fastBankGroup = new THREE.Group();
  scene.add(fastBankGroup);
  const matOrange = new THREE.MeshStandardMaterial({
    map: V4Roblox.makeStudTexture('#d97706', 2, 2),
    roughness: 0.36,
    metalness: 0.25,
  });
  const fastSpouts = [];
  for (let i = 0; i < 10; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const dx = -4.2 + col * 0.96;
    const dz = row === 0 ? -0.66 : 0.66;

    const unit = new THREE.Group();
    unit.position.set(dx, 2.35, dz);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.92, 0.78), matOrange);
    body.castShadow = true;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.45, 12), matSteelFrame);
    nozzle.position.y = -0.62;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 0.18), matSteelFrame);
    post.position.set(0, -1.1, row === 0 ? -0.78 : 0.78);
    unit.add(body, nozzle, post);
    fastBankGroup.add(unit);
    fastSpouts.push({ x: dx, z: dz, y: 1.55 });
  }

  // ---------------- 120 INSTANCED GOLD BRICKS (FLOOD -> CHOKE JAM -> SPILL!) ----------------
  const BRICK_N = 120;
  const goldBrickTex = V4Roblox.makeStudTexture('#ca8a04', 1, 1);
  const goldBrickMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.36, 0.26, 0.36),
    new THREE.MeshStandardMaterial({
      map: goldBrickTex,
      color: 0xeab308,
      roughness: 0.28,
      metalness: 0.55,
    }),
    BRICK_N
  );
  goldBrickMesh.castShadow = true;
  goldBrickMesh.receiveShadow = true;
  scene.add(goldBrickMesh);

  // Deterministic per-brick profile for realistic flood -> chute wedge -> side overflow spill!
  const brickMeta = [];
  for (let i = 0; i < BRICK_N; i++) {
    const spout = fastSpouts[i % 10];
    const wave = Math.floor(i / 10); // 0..11
    const spillBias = (i % 3 === 0) ? 0 : (i % 2 === 0 ? 1 : -1); // 2/3 spill off belt sides once jammed!
    const zJitter = ((i * 37) % 100) / 100 * 0.36 - 0.18;
    brickMeta.push({
      spoutX: spout.x,
      spoutZ: spout.z + zJitter,
      spawnOffset: wave * 0.38 + (i % 10) * 0.032,
      jamX: 1.45 + ((i * 19) % 100) / 100 * 1.75,
      jamLayer: (i % 4) * 0.25,
      spillBias,
      spillSideZ: spillBias * (1.55 + ((i * 41) % 100) / 100 * 1.45),
      spillX: 1.85 + ((i * 53) % 100) / 100 * 1.75,
      spinSeed: (i % 7) - 3,
    });
  }

  // ---------------- GIANT SPINNING NEON DIAMOND MEGA-DROPPER ----------------
  const megaGroup = new THREE.Group();
  megaGroup.position.set(-1.6, 3.35, 0);
  megaGroup.scale.setScalar(0.001);
  megaGroup.visible = false;
  scene.add(megaGroup);

  // Overhead Steel Gantry Arch spanning over belt
  for (const gz of [-1.65, 1.65]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.2, 0.45), matSteelFrame);
    pillar.position.set(0, -1.25, gz);
    megaGroup.add(pillar);
  }
  const gantryTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 3.75), matSteelFrame);
  gantryTop.position.set(0, 0.95, 0);
  megaGroup.add(gantryTop);

  // Faceted Spinning Cyan Diamond Core built from CylinderGeometry pyramids (NO ConeGeometry!)
  const diamondCore = new THREE.Group();
  const matDiamond = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    emissive: 0x0891b2,
    emissiveIntensity: 0.55,
    roughness: 0.10,
    metalness: 0.15,
    transparent: true,
    opacity: 0.92,
  });
  const pyrTop = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.85, 0.95, 6), matDiamond);
  pyrTop.position.y = 0.475;
  const pyrBot = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.02, 1.15, 6), matDiamond);
  pyrBot.position.y = -0.575;
  diamondCore.add(pyrTop, pyrBot);
  megaGroup.add(diamondCore);

  // Two counter-rotating metallic gyro stabilizer rings around Diamond Core
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.07, 12, 32), matSteelFrame);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.06, 12, 32), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  megaGroup.add(ring1, ring2);

  // 5 Huge Luminous Cyan Diamond Mega-Blocks gliding cleanly along belt!
  const MEGA_BLK_N = 5;
  const megaBlocks = [];
  const megaBlkTex = V4Roblox.makeStudTexture('#06b6d4', 2, 2);
  const matMegaBlk = new THREE.MeshStandardMaterial({
    map: megaBlkTex,
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.35,
  });
  for (let i = 0; i < MEGA_BLK_N; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.78, 0.88), matMegaBlk);
    m.castShadow = true;
    m.visible = false;
    scene.add(m);
    megaBlocks.push(m);
  }

  // ---------------- TYCOON CEO ROBLOX AVATAR ----------------
  const ceo = V4Roblox.createBlockAvatar({
    headColor: '#f5cd30',
    torsoColor: '#0284c7',
    legColor: '#1e293b',
    accentColor: '#10b981',
    badge: 'CEO',
    mood: 'shocked',
    scale: 1.0,
  });
  ceo.root.position.set(-2.4, 0.24, 2.9);
  ceo.root.rotation.y = Math.PI * 0.42; // 3/4 view toward camera & conveyor jam so face & badge show cleanly!
  scene.add(ceo.root);

  const dummy = new THREE.Object3D();

  // ---------------- TIMELINE EVENTS ----------------
  const T_CUT1 = 3.55;         // Hook mid-chaos -> 10x Dropper startup
  const T_CUT2 = 7.80;         // Setup -> Chute Jam Macro
  const T_JAM_LOCK = T_TWIST;  // 10.741s: Bricks pile & spill off belt!
  const T_CUT3 = 11.45;        // High bottleneck inspection + Target Reticle
  const T_CUT4 = T_PAYOFF;     // 15.079s: Swap to Neon Diamond Mega-Dropper!
  const T_MILLION = 18.85;     // Hits $1,000,000 cleanly! (Climax Impact Ring!)
  const T_CUT5 = T_LOOP;       // 20.441s: Hero Loop Showcase

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Animate 20 conveyor belt slabs & 10 cyan chevrons continuously rightward!
    const beltSpeed = 2.6;
    for (let i = 0; i < SLAB_N; i++) {
      const u = ((i / SLAB_N + (t * beltSpeed) / BELT_LEN) % 1.0);
      dummy.position.set(BELT_X0 + u * BELT_LEN, BELT_Y + 0.03, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      slabMesh.setMatrixAt(i, dummy.matrix);
    }
    slabMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < CHEV_N; i++) {
      const u = ((i / CHEV_N + (t * beltSpeed) / BELT_LEN) % 1.0);
      dummy.position.set(BELT_X0 + u * BELT_LEN, BELT_Y + 0.045, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      chevMesh.setMatrixAt(i, dummy.matrix);
    }
    chevMesh.instanceMatrix.needsUpdate = true;

    // 2. Fast Droppers vs Mega-Dropper Swap & 120 Instanced Gold Bricks Simulation
    const isMegaMode = t >= T_CUT4;
    const fastRetract = isMegaMode ? clamp((t - T_CUT4) / 0.45, 0, 1) : 0;
    fastBankGroup.visible = fastRetract < 0.99;
    fastBankGroup.position.y = fastRetract * 4.5;
    fastBankGroup.scale.setScalar(Math.max(0.01, 1 - fastRetract));

    // Gold bricks run in Hook (offset +6.2s so Frame 0 is ALREADY mid-flood!) and Setup..Twist (from t=3.55)
    const simTime = t < T_CUT1 ? (t + 6.4) : (t - T_CUT1);
    const jamStrength = t < T_CUT1 ? 0.85 : clamp((t - 7.5) / 3.2, 0, 1);
    const fadeOutGold = isMegaMode ? 1 - clamp((t - T_CUT4) / 0.55, 0, 1) : 1.0;

    goldBrickMesh.visible = fadeOutGold > 0.02;
    let activeCount = 0;
    for (let i = 0; i < BRICK_N; i++) {
      const m = brickMeta[i];
      const age = simTime - m.spawnOffset;
      if (age < 0 || fadeOutGold <= 0.02) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        goldBrickMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      activeCount++;
      const dropDur = 0.35;
      let bx, by, bz, rx = 0, ry = 0, rz = 0;
      if (age < dropDur) {
        const uD = age / dropDur;
        bx = m.spoutX;
        by = 1.50 - uD * (1.50 - (BELT_Y + 0.21));
        bz = m.spoutZ;
      } else {
        const rideT = age - dropDur;
        const rawX = m.spoutX + rideT * 2.55;
        if (rawX < m.jamX || jamStrength < 0.2) {
          // Moving cleanly on belt toward chute
          bx = Math.min(COLLECTOR_X - 0.1, rawX);
          by = BELT_Y + 0.21;
          bz = m.spoutZ;
        } else {
          // Jammed at collector chute!
          const jamElapsed = (rawX - m.jamX) / 2.55;
          if (m.spillBias !== 0 && jamElapsed > 0.35) {
            // Spills sideways off the conveyor edge onto floor (y=0.37)!
            const sU = clamp((jamElapsed - 0.35) / 0.65, 0, 1);
            bx = m.jamX + (m.spillX - m.jamX) * sU;
            bz = m.spoutZ + (m.spillSideZ - m.spoutZ) * sU;
            by = (BELT_Y + 0.21) * (1 - sU * sU) + 0.37 * (sU * sU);
            rx = m.spinSeed * sU * 2.1;
            rz = m.spillBias * sU * 2.6;
          } else {
            // Wedged inside triangular bottleneck pile!
            bx = m.jamX;
            by = BELT_Y + 0.21 + m.jamLayer * jamStrength;
            bz = m.spoutZ * 0.92;
            ry = m.spinSeed * 0.18;
          }
        }
      }
      dummy.position.set(bx, by, bz);
      dummy.rotation.set(rx, ry, rz);
      dummy.scale.setScalar(fadeOutGold);
      dummy.updateMatrix();
      goldBrickMesh.setMatrixAt(i, dummy.matrix);
    }
    goldBrickMesh.instanceMatrix.needsUpdate = true;

    // 3. Giant Spinning Neon Diamond Mega-Dropper & Diamond Blocks (t >= T_CUT4)
    if (isMegaMode) {
      const deployU = easeOutBack(clamp((t - T_CUT4) / 0.65, 0, 1));
      megaGroup.visible = true;
      megaGroup.scale.setScalar(deployU);
      diamondCore.rotation.y = t * 2.4;
      diamondCore.position.y = Math.sin(t * 3.5) * 0.12;
      ring1.rotation.set(t * 1.8, t * 1.1, 0);
      ring2.rotation.set(-t * 1.4, t * 2.0, 0.5);
      diamondLight.intensity = 4.5 * deployU;

      const dtMega = t - T_CUT4;
      for (let i = 0; i < MEGA_BLK_N; i++) {
        const spawnT = 0.55 + i * 1.15;
        const bAge = dtMega - spawnT;
        const mb = megaBlocks[i];
        if (bAge < 0 || bAge > 4.2) {
          mb.visible = false;
        } else {
          mb.visible = true;
          if (bAge < 0.42) {
            const uD = bAge / 0.42;
            mb.position.set(-1.6, 2.35 - uD * (2.35 - (BELT_Y + 0.47)), 0);
          } else {
            const xRide = -1.6 + (bAge - 0.42) * 2.75;
            if (xRide > COLLECTOR_X + 0.2) {
              mb.visible = false;
            } else {
              mb.position.set(xRide, BELT_Y + 0.47, 0);
            }
          }
        }
      }
    } else {
      megaGroup.visible = false;
      diamondLight.intensity = 0;
      megaBlocks.forEach((mb) => { mb.visible = false; });
    }

    // 4. Cash Counter State & CEO Avatar Animation
    let cashVal = 420;
    let isJamState = false;
    ceo.leftArm.rotation.z = 0;
    ceo.rightArm.rotation.z = 0;
    ceo.root.rotation.set(0, Math.PI * 0.32, 0);

    if (t < T_CUT1) {
      cashVal = 1280 + Math.round(Math.sin(t * 6) * 20);
      isJamState = true;
      ceo.root.position.set(-1.6, 0.24, 2.6);
      ceo.root.rotation.y = Math.PI * 0.36;
      ceo.setMood('shocked');
      ceo.leftArm.rotation.x = -0.85 + Math.sin(t * 10) * 0.2;
      ceo.rightArm.rotation.x = -0.85 - Math.sin(t * 10) * 0.2;
      ceo.leftLeg.rotation.x = 0;
      ceo.rightLeg.rotation.x = 0;
      updateCashBoard(cashVal, 'JAMMED: $12/sec', true);
    } else if (t < T_JAM_LOCK) {
      cashVal = Math.min(4800, Math.round((t - T_CUT1) * 650));
      isJamState = t > 8.6;
      ceo.root.position.set(-1.4, 0.24, 2.7);
      ceo.setMood(isJamState ? 'shocked' : 'determined');
      ceo.animateRun(t * 3, 0.14);
      updateCashBoard(cashVal, isJamState ? 'CONVEYOR JAM!' : '10x FAST DROPPERS', isJamState);
    } else if (t < T_CUT4) {
      cashVal = 4820;
      isJamState = true;
      // CEO runs onto glowing green MEGA UPGRADE pad at (-2.8, 0.24, 2.7) and stomps it right before T_CUT4!
      const walkU = clamp((t - T_CUT3) / (T_CUT4 - T_CUT3 - 0.3), 0, 1);
      ceo.root.position.set(-1.4 - walkU * 1.4, 0.24 + (walkU > 0.8 ? Math.sin((walkU - 0.8) * Math.PI * 5) * 0.35 : 0), 2.7);
      ceo.root.rotation.y = -Math.PI * 0.35;
      ceo.setMood('determined');
      ceo.animateRun(t * 9, walkU < 0.9 ? 0.55 : 0.1);
      updateCashBoard(cashVal, 'STALLED! OVERFLOW', true);
    } else {
      isJamState = false;
      const uCash = clamp((t - (T_CUT4 + 1.2)) / (T_MILLION - (T_CUT4 + 1.2)), 0, 1);
      cashVal = Math.round(4820 + easeOutCubic(uCash) * (1000000 - 4820));
      ceo.root.position.set(-2.8, 0.32 + (t >= T_MILLION ? Math.abs(Math.sin((t - T_MILLION) * 5)) * 0.24 : 0), 2.7);
      ceo.root.rotation.y = Math.PI * 0.28;
      ceo.setMood('smile');
      if (t >= T_MILLION) {
        ceo.leftArm.rotation.x = -2.35;
        ceo.rightArm.rotation.x = -2.35;
        ceo.leftLeg.rotation.x = 0;
        ceo.rightLeg.rotation.x = 0;
      } else {
        ceo.animateRun(t * 4, 0.15);
      }
      updateCashBoard(cashVal, cashVal >= 1000000 ? '60 FPS MEGA DROP!' : 'MEGA DROPPER ON', false);
    }

    // 5. 6-Shot Multi-Cut Camera Choreography
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_CUT1) {
      // Shot 1 (Frame 0 MID-ACTION!): Wide diagonal 3/4 view framing Droppers + shocked CEO + Jammed Belt + Collector + $ Board!
      const u = t / T_CUT1;
      camPos.set(7.4 - u * 0.5, 6.2, 15.6 - u * 0.4);
      camLook.set(0.1, 2.1, 0.0);
    } else if (t < T_CUT2) {
      // Shot 2 (Cut): Low 3/4 runway view of 10 Fast Droppers spitting gold bricks onto belt
      const u = clamp((t - T_CUT1) / (T_CUT2 - T_CUT1), 0, 1);
      camPos.set(-6.8 + u * 1.4, 3.8, 10.6 - u * 0.6);
      camLook.set(-1.0, 1.5, 0.0);
    } else if (t < T_CUT3) {
      // Shot 3 (Cut): Tight Chute Bottleneck Macro showing 120 gold blocks piling & spilling off edges!
      const u = clamp((t - T_CUT2) / (T_CUT3 - T_CUT2), 0, 1);
      camPos.set(5.4, 3.0 - u * 0.3, 7.2 - u * 0.4);
      camLook.set(2.4, 1.1, 0.2);
    } else if (t < T_CUT4) {
      // Shot 4 (Cut): High 3/4 Inspection Shot framing Chute Jam & CEO hitting Green Mega Upgrade Pad
      const u = clamp((t - T_CUT3) / (T_CUT4 - T_CUT3), 0, 1);
      camPos.set(2.8 - u * 0.6, 6.8, 11.4);
      camLook.set(0.2, 0.8, 0.6);
    } else if (t < T_CUT5) {
      // Shot 5 (Cut): Angled Factory Hero View framing Giant Spinning Neon Diamond + Belt + Collector + $1,000,000 Board!
      const u = clamp((t - T_CUT4) / (T_CUT5 - T_CUT4), 0, 1);
      camPos.set(4.4 - u * 1.4, 5.4 + u * 0.3, 15.6 - u * 0.6);
      camLook.set(0.2, 2.2, -0.2);
    } else {
      // Shot 6 (Cut): Majestic Loop Factory Orbit showcasing entire clean $1,000,000 Neon Diamond line
      const u = clamp((t - T_CUT5) / Math.max(0.5, TOTAL_DUR - T_CUT5), 0, 1);
      const ang = 0.28 - u * 0.56;
      camPos.set(0.2 + Math.sin(ang) * 15.6, 5.2, Math.cos(ang) * 15.6);
      camLook.set(0.2, 2.1, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.22);

    // 1. Muted Hook Banner (0..2.70s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '10x FAST DROPPERS',
      line2: 'WHY TYCOONS STALL?!',
      accent: '#10B981',
      y: 195,
      fadeOutStart: 2.20,
      fadeOutEnd: 2.70,
    });

    // 2. Corner HUD Readout (after hook fades)
    if (t >= 2.78) {
      V3Hud.drawCornerReadout(
        stage,
        'tycoon-hud',
        isMegaMode ? 'NEON DIAMOND MEGA-DROPPER' : '10x FAST DROPPER BELT',
        `$${Math.round(cashVal).toLocaleString()}`,
        isJamState ? '#F43F5E' : '#10B981',
        68,
        198,
        clamp((t - 2.78) / 0.28, 0, 1)
      );
    }

    // 3. Clean World Pins (outside Reticle and Loop windows!)
    if (t >= 8.20 && t < 11.30) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(2.4, 1.45, 0.8), {
        id: 'pin-spill', label: 'OVERFLOW SPILL!', accent: '#F43F5E', ox: -40, oy: -110, minY: 400,
      });
    } else if (t >= T_CUT4 + 1.0 && t < T_MILLION) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-1.6, 3.6, 0), {
        id: 'pin-mega', label: '1 MEGA DROPPER = 60 FPS', accent: '#22D3EE', ox: 30, oy: -110, minY: 400,
      });
    }

    // 4. Target Reticle during B.twist (11.50 .. 14.95s) locking onto the Jam Choke Point
    if (t >= 11.50 && t <= 14.95) {
      const jamPt = new THREE.Vector3(2.4, 1.1, 0);
      const pt = V3Hud.projectToScreen(jamPt, camera);
      const rx = pt ? clamp(pt.x, 240, 820) : 560;
      const ry = pt ? clamp(pt.y, 510, 1050) : 820;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: 11.50,
        end: 14.95,
        x: rx,
        y: ry,
        radius: 66,
        accent: '#F43F5E',
        label: 'CHUTE JAM CHOKE!',
      });
    }

    // 5. Climax Impact Ring when $1,000,000 hits (t = 18.85s)
    const ptCash = V3Hud.projectToScreen(new THREE.Vector3(COLLECTOR_X, 2.2, 0), camera);
    V3Hud.drawImpactRing(stage, t, T_MILLION, {
      x: ptCash ? clamp(ptCash.x, 220, 840) : 580,
      y: ptCash ? clamp(ptCash.y, 440, 1060) : 840,
      r0: 38,
      rMax: 410,
      color: '#10B981',
    });

    // 6. Captions + End Ask Pill
    V3Hud.drawKineticCaptions(stage, t, phrases);
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP + 0.05,
      end: TOTAL_DUR + 1,
      cx: 490,
      cy: 1445,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT MEGA / FAST',
      subText: 'SUBSCRIBE',
    });
  };
};
