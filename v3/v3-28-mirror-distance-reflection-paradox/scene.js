/* v3-28-mirror-distance-reflection-paradox — Articulated Studio Mannequin + Virtual Reflection + RGB Midpoint Lasers */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 26.71;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const beatStart = (id, fb) => (B[id] && typeof B[id].start === 'number') ? B[id].start : fb;
  const T_SETUP = beatStart('setup', 4.72);
  const T_TWIST = beatStart('twist', 10.22);
  const T_PAYOFF = beatStart('payoff', 15.90);
  const T_LOOP = beatStart('loop', 21.75);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x070b14, 0.018);

  const camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.24,
    bloomRadius: 0.35,
    bloomThreshold: 0.87,
    envIntensity: 0.72,
    exposure: 1.00,
  });

  // ---------------- STUDIO LIGHTING ----------------
  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.95);
  keyLight.position.set(5.5, 10.5, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -7; keyLight.shadow.camera.right = 7;
  keyLight.shadow.camera.top = 7; keyLight.shadow.camera.bottom = -7;
  scene.add(keyLight);

  const cyanFill = new THREE.DirectionalLight(0x38bdf8, 1.25);
  cyanFill.position.set(-7, 5.5, 4);
  scene.add(cyanFill);

  const amberRim = new THREE.DirectionalLight(0xf59e0b, 0.72);
  amberRim.position.set(6, 4.5, -6);
  scene.add(amberRim);

  const mirrorGlow = new THREE.PointLight(0x38bdf8, 0.85, 6.0, 1.8);
  mirrorGlow.position.set(0, 2.35, 1.2);
  scene.add(mirrorGlow);

  // ---------------- OPTICS FLOOR & METER DISTANCE RULER ----------------
  function makeOpticsFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0c1322';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 14);
    return t;
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshStandardMaterial({ color: 0x101829, map: makeOpticsFloorTex(), roughness: 0.52, metalness: 0.28 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Scaled optical corridor: 0.68 scene-units per meter (1m=0.68 .. 5m=3.40) so Real + Mirror + Virtual fit cleanly in 9:16!
  const Z_PER_M = 0.68;
  const trackMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.40 });
  const centerTrack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 3.8), trackMat);
  centerTrack.position.set(0, 0.005, 1.9);
  scene.add(centerTrack);

  function makeDistPlate(labelText) {
    const c = document.createElement('canvas');
    c.width = 160; c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = '#09111f';
    g.fillRect(0, 0, 160, 96);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(4, 4, 152, 88);
    g.fillStyle = '#e0f2fe';
    g.font = '900 44px "Arial Black", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(labelText, 80, 50);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  for (let m = 1; m <= 5; m++) {
    const zm = m * Z_PER_M;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.012, 0.045), trackMat);
    tick.position.set(0, 0.008, zm);
    scene.add(tick);

    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.34),
      new THREE.MeshBasicMaterial({ map: makeDistPlate(`${m}m`), transparent: true, opacity: 0.94 })
    );
    badge.rotation.x = -Math.PI / 2;
    badge.position.set(-0.78, 0.012, zm);
    scene.add(badge);
  }

  // ---------------- WAIST-HIGH WALL MIRROR & LOWER OPAQUE PANEL ----------------
  // Mannequin eye height = 1.66m, head top = 1.80m, waist = 0.96m, knees = 0.50m, shoes = 0.06m
  // Mirror spans y = 1.12 .. 1.86 (0.74m tall) -> visible body spans y = 2*1.12 - 1.66 = 0.58m (NO KNEES/SHOES!)
  const Y_EYE = 1.66;
  const Y_HEAD = 1.80;
  const Y_CUTOFF = 0.58;
  const Y_SHOE = 0.06;
  const Y_MIR_BOT = 1.12;
  const Y_MIR_TOP = 1.86;
  const MIR_H = Y_MIR_TOP - Y_MIR_BOT;
  const MIR_W = 1.08;

  const matTitanium = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.24 });
  const matAnodized = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.38 });
  const matPortalAccent = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.45, roughness: 0.25 });

  // Architectural studio portal pillars flanking mirror at z = 0
  for (const sx of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.30, 0.14), matAnodized);
    post.position.set(sx, 1.15, 0);
    post.castShadow = true;
    scene.add(post);
  }
  const topHeader = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 0.16), matAnodized);
  topHeader.position.set(0, 2.24, 0);
  scene.add(topHeader);

  // Solid opaque wall panel BELOW the mirror (y = 0 .. 1.12) where shoe rays get blocked!
  const lowerWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.14, Y_MIR_BOT, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x131c2e, roughness: 0.52, metalness: 0.35 })
  );
  lowerWall.position.set(0, Y_MIR_BOT * 0.5, 0);
  lowerWall.receiveShadow = true;
  scene.add(lowerWall);

  // Brushed frame around mirror glass
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(MIR_W + 0.12, 0.06, 0.09), matTitanium);
  frameTop.position.set(0, Y_MIR_TOP + 0.03, 0);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(MIR_W + 0.12, 0.06, 0.09), matTitanium);
  frameBot.position.set(0, Y_MIR_BOT - 0.03, 0);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.06, MIR_H, 0.09), matTitanium);
  frameL.position.set(-MIR_W * 0.5 - 0.03, (Y_MIR_BOT + Y_MIR_TOP) * 0.5, 0);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.06, MIR_H, 0.09), matTitanium);
  frameR.position.set(MIR_W * 0.5 + 0.03, (Y_MIR_BOT + Y_MIR_TOP) * 0.5, 0);
  scene.add(frameTop, frameBot, frameL, frameR);

  // Glowing cyan edge strips on mirror top and bottom midpoints
  const edgeTopGlow = new THREE.Mesh(new THREE.BoxGeometry(MIR_W, 0.016, 0.095), matPortalAccent);
  edgeTopGlow.position.set(0, Y_MIR_TOP, 0);
  const edgeBotGlow = new THREE.Mesh(new THREE.BoxGeometry(MIR_W, 0.020, 0.095), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  edgeBotGlow.position.set(0, Y_MIR_BOT, 0);
  scene.add(edgeTopGlow, edgeBotGlow);

  // Semi-transparent silvered glass pane allowing virtual twin at z = -d to shine through!
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(MIR_W, MIR_H),
    new THREE.MeshStandardMaterial({
      color: 0x67a8d6,
      metalness: 0.90,
      roughness: 0.08,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    })
  );
  mirrorGlass.position.set(0, (Y_MIR_BOT + Y_MIR_TOP) * 0.5, 0);
  scene.add(mirrorGlass);

  // Subtle floor grid strip in virtual space (z < 0)
  const virtTrack = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.006, 5.2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.20 })
  );
  virtTrack.position.set(0, 0.004, -2.6);
  scene.add(virtTrack);

  // ---------------- ARTICULATED STUDIO MANNEQUIN FACTORY ----------------
  function buildMannequin(isVirtual) {
    const root = new THREE.Group();
    const opacity = isVirtual ? 0.52 : 1.0;
    const tp = isVirtual;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: isVirtual ? 0x38bdf8 : 0xb4c2d4,
      emissive: isVirtual ? 0x0ea5e9 : 0x000000,
      emissiveIntensity: isVirtual ? 0.28 : 0,
      roughness: 0.36,
      metalness: isVirtual ? 0.35 : 0.45,
      transparent: tp,
      opacity,
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color: isVirtual ? 0x0284c7 : 0x1e293b,
      roughness: 0.32,
      metalness: 0.85,
      transparent: tp,
      opacity,
    });
    const shoeMat = new THREE.MeshStandardMaterial({
      color: isVirtual ? 0xfb7185 : 0xf43f5e,
      emissive: 0xf43f5e,
      emissiveIntensity: isVirtual ? 0.22 : 0.35,
      roughness: 0.30,
      metalness: 0.25,
      transparent: tp,
      opacity,
    });
    const eyeVisorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: isVirtual ? 0.45 : 0.65,
      roughness: 0.15,
      transparent: tp,
      opacity: isVirtual ? 0.72 : 1.0,
    });

    // Pelvis at y = 0.94
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.16), jointMat);
    pelvis.position.set(0, 0.94, 0);
    pelvis.castShadow = !isVirtual;
    root.add(pelvis);

    // Torso (waist 0.98 -> shoulders 1.46)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.130, 0.46, 16), bodyMat);
    torso.scale.set(1.15, 1, 0.72);
    torso.position.set(0, 1.24, 0);
    torso.castShadow = !isVirtual;
    root.add(torso);

    // Chest shoulder collar
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.18), jointMat);
    shoulders.position.set(0, 1.46, 0);
    root.add(shoulders);

    // Neck + Head (top at 1.80, eyes at 1.66)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.11, 14), jointMat);
    neck.position.set(0, 1.54, 0);
    root.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.122, 22, 20), bodyMat);
    head.scale.set(0.92, 1.15, 0.98);
    head.position.set(0, 1.66, 0);
    head.castShadow = !isVirtual;
    root.add(head);

    // Glowing eye visor facing mirror (-Z for real, +Z for virtual since virtual rotates Y=Math.PI)
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.040, 0.06), eyeVisorMat);
    visor.position.set(0, 1.66, -0.092);
    root.add(visor);

    // Visible cut-off laser belt ring at y = 0.58m on thighs (shows exact mirror cut line!)
    const cutoffRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.195, 0.013, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: isVirtual ? 0.55 : 0.92 })
    );
    cutoffRing.rotation.x = Math.PI / 2;
    cutoffRing.position.set(0, Y_CUTOFF, 0);
    root.add(cutoffRing);

    // Articulated Legs
    const legs = [];
    for (const sx of [-0.105, 0.105]) {
      const hip = new THREE.Group();
      hip.position.set(sx, 0.90, 0);
      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), jointMat);
      hip.add(hipBall);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.40, 14), bodyMat);
      thigh.position.set(0, -0.20, 0);
      thigh.castShadow = !isVirtual;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.40, 0);
      const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), jointMat);
      knee.add(kneeBall);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.42, 14), bodyMat);
      shin.position.set(0, -0.21, 0);
      shin.castShadow = !isVirtual;
      knee.add(shin);

      // Bright red/coral sneaker shoe at bottom (y = -0.46 from knee -> y = 0.04)
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.21), shoeMat);
      shoe.position.set(0, -0.46, -0.045);
      shoe.castShadow = !isVirtual;
      knee.add(shoe);

      hip.add(knee);
      root.add(hip);
      legs.push({ hip, knee });
    }

    // Articulated Arms
    const arms = [];
    for (const sx of [-0.24, 0.24]) {
      const sh = new THREE.Group();
      sh.position.set(sx, 1.44, 0);
      const shBall = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), jointMat);
      sh.add(shBall);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.30, 12), bodyMat);
      upperArm.position.set(0, -0.15, 0);
      sh.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.30, 0);
      const foreArm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.28, 12), bodyMat);
      foreArm.position.set(0, -0.14, 0);
      elbow.add(foreArm);
      sh.add(elbow);
      root.add(sh);
      arms.push({ sh, elbow });
    }

    return { root, legs, arms, cutoffRing };
  }

  const realMan = buildMannequin(false);
  scene.add(realMan.root);

  const virtMan = buildMannequin(true);
  virtMan.root.rotation.y = Math.PI; // Faces +Z looking back out of mirror
  scene.add(virtMan.root);

  function poseMannequin(man, walkPhase, walkAmp) {
    const s = Math.sin(walkPhase) * walkAmp;
    man.legs[0].hip.rotation.x = s * 0.34;
    man.legs[1].hip.rotation.x = -s * 0.34;
    man.legs[0].knee.rotation.x = Math.max(0, -s * 0.42);
    man.legs[1].knee.rotation.x = Math.max(0, s * 0.42);
    man.arms[0].sh.rotation.x = -s * 0.28;
    man.arms[1].sh.rotation.x = s * 0.28;
    man.arms[0].elbow.rotation.x = -0.22;
    man.arms[1].elbow.rotation.x = -0.22;
  }

  // ---------------- DYNAMIC RGB LASER REFLECTION RAYS ----------------
  function makeRayTube(colorHex, radius) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92 });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1.0, 10), mat);
    scene.add(mesh);
    return mesh;
  }

  function setSeg(mesh, a, b, vis, op) {
    mesh.visible = vis;
    if (!vis) return;
    if (op !== undefined) mesh.material.opacity = op;
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < 0.001) { mesh.visible = false; return; }
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  }

  // 1) Gold Ray: Head -> Top Mirror (y=1.73) -> Eye
  const rayHeadIn = makeRayTube(0xf59e0b, 0.015);
  const rayHeadOut = makeRayTube(0xf59e0b, 0.015);
  const rayHeadVirt = makeRayTube(0xf59e0b, 0.008);

  // 2) Emerald/Cyan Ray: Waist/Cutoff (y=0.58) -> Bottom Mirror (y=1.12) -> Eye
  const rayCutIn = makeRayTube(0x10b981, 0.016);
  const rayCutOut = makeRayTube(0x10b981, 0.016);
  const rayCutVirt = makeRayTube(0x10b981, 0.009);

  // 3) Crimson Blocked Shoe Ray: Shoe (y=0.06) -> Blocked Lower Wall (y=0.86)
  const rayShoeIn = makeRayTube(0xf43f5e, 0.014);
  const rayShoeBlock = makeRayTube(0xf43f5e, 0.007);

  // Mirror hit dots (showing fixed y = 1.73, y = 1.12, and blocked y = 0.86!)
  const dotTop = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 14), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  const dotBot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 14), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  const dotBlock = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 10, 22), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  scene.add(dotTop, dotBot, dotBlock);

  // Animated photon pulse beads sliding along rays
  const pulseHead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const pulseCut = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), new THREE.MeshBasicMaterial({ color: 0x6ee7b7 }));
  scene.add(pulseHead, pulseCut);

  // ---------------- DISTANCE TRAJECTORY D(T) ----------------
  function evalDistance(t) {
    if (t < T_SETUP) {
      // Hook climax: holds steady at 5.0m!
      return 5.0;
    } else if (t < T_SETUP + 2.3) {
      // Setup starts at 1.0m close-up facing waist-high mirror
      return 1.0;
    } else if (t < T_TWIST + 0.8) {
      // Walk backward from 1.0m to 5.0m!
      const u = easeInOutCubic((t - (T_SETUP + 2.3)) / ((T_TWIST + 0.8) - (T_SETUP + 2.3)));
      return 1.0 + u * 4.0;
    } else if (t < T_PAYOFF) {
      return 5.0;
    } else if (t < T_LOOP) {
      // Payoff sweep: smoothly oscillates 5m -> 1.5m -> 5.0m proving mirror slice NEVER moves!
      const u = (t - T_PAYOFF) / (T_LOOP - T_PAYOFF);
      return 5.0 - 3.5 * Math.sin(u * Math.PI);
    } else {
      return 5.0;
    }
  }

  // ---------------- MULTI-SHOT CAMERA CHOREOGRAPHY (6 SHOTS / 5 CUTS) ----------------
  const T_SHOT1 = T_SETUP - 0.06; // ~4.66s
  const T_SHOT2 = 8.35;           // mid-walkback side profile
  const T_SHOT3 = 12.30;          // twist high isometric laser trace
  const T_SHOT4 = T_PAYOFF + 0.15;// ~16.05s virtual symmetry payoff
  const T_SHOT5 = T_LOOP - 0.10;  // ~21.65s hero loop orbit

  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const d = evalDistance(t);
    const zd = d * Z_PER_M;

    realMan.root.position.set(0, 0, zd);
    virtMan.root.position.set(0, 0, -zd);

    const isWalking = (t >= T_SETUP + 2.3 && t < T_TWIST + 0.8) || (t >= T_PAYOFF && t < T_LOOP);
    const walkAmp = isWalking ? 1.0 : 0.0;
    const walkPhase = d * 4.2;
    poseMannequin(realMan, walkPhase, walkAmp);
    poseMannequin(virtMan, walkPhase, walkAmp);

    // Compute exact ray vertices
    const zBody = zd - 0.07;
    const pHead = new THREE.Vector3(0.03, Y_HEAD, zBody);
    const pEyeH = new THREE.Vector3(0.03, Y_EYE, zBody);
    const mTop = new THREE.Vector3(0.03, (Y_HEAD + Y_EYE) * 0.5, 0.04); // 1.73m
    const vHead = new THREE.Vector3(0.03, Y_HEAD, -zBody);

    const pCut = new THREE.Vector3(-0.06, Y_CUTOFF, zBody);
    const pEyeC = new THREE.Vector3(-0.06, Y_EYE, zBody);
    const mBot = new THREE.Vector3(-0.06, (Y_CUTOFF + Y_EYE) * 0.5, 0.04); // 1.12m (exact mirror bottom!)
    const vCut = new THREE.Vector3(-0.06, Y_CUTOFF, -zBody);

    const pShoe = new THREE.Vector3(0.11, Y_SHOE, zBody);
    const mBlock = new THREE.Vector3(0.11, (Y_SHOE + Y_EYE) * 0.5, 0.04); // 0.86m (blocked below mirror!)
    const pEyeS = new THREE.Vector3(0.11, Y_EYE, zBody);

    // Ray visibility choreography
    const showTopCut = (t < T_SETUP) || (t >= T_SETUP + 0.8);
    const rayAlpha = t < T_TWIST ? 0.72 : 0.94;
    const showShoeBlock = (t < T_SETUP) || (t >= T_TWIST - 0.6);

    setSeg(rayHeadIn, pHead, mTop, showTopCut, rayAlpha);
    setSeg(rayHeadOut, mTop, pEyeH, showTopCut, rayAlpha);
    setSeg(rayHeadVirt, mTop, vHead, showTopCut && (t < T_SETUP || t >= T_TWIST + 0.5), 0.34);

    setSeg(rayCutIn, pCut, mBot, showTopCut, rayAlpha);
    setSeg(rayCutOut, mBot, pEyeC, showTopCut, rayAlpha);
    setSeg(rayCutVirt, mBot, vCut, showTopCut && (t < T_SETUP || t >= T_TWIST + 0.5), 0.36);

    setSeg(rayShoeIn, pShoe, mBlock, showShoeBlock, 0.88);
    setSeg(rayShoeBlock, mBlock, pEyeS, showShoeBlock, 0.22);

    dotTop.visible = showTopCut;
    dotBot.visible = showTopCut;
    dotBlock.visible = showShoeBlock;
    dotTop.position.copy(mTop);
    dotBot.position.copy(mBot);
    dotBlock.position.copy(mBlock);

    // Animated light pulses along Head and Cutoff rays
    const uPulse = (t * 1.1) % 1.0;
    pulseHead.visible = showTopCut;
    pulseCut.visible = showTopCut;
    if (uPulse < 0.5) {
      const k = uPulse * 2;
      pulseHead.position.lerpVectors(pHead, mTop, k);
      pulseCut.position.lerpVectors(pCut, mBot, k);
    } else {
      const k = (uPulse - 0.5) * 2;
      pulseHead.position.lerpVectors(mTop, pEyeH, k);
      pulseCut.position.lerpVectors(mBot, pEyeC, k);
    }

    // Crisp multi-shot camera choreography (6 distinct shots, 5 pattern-interrupt cuts)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_SHOT1) {
      // Shot 0 (Frame 0 Climax!): Real Mannequin (left-foreground) + Mirror (center) + Virtual Twin (right) ALL framed!
      const u = easeOutCubic(t / T_SHOT1);
      camPos.set(6.85 - u * 0.45, 2.35 + u * 0.12, 9.65 - u * 0.35);
      camLook.set(0.0, 1.05, 0.95);
    } else if (t < T_SHOT2) {
      // Shot 1 (Cut): Close 1m mirror stance angle showing waist-high mirror & blocked knees
      const u = easeOutCubic((t - T_SHOT1) / (T_SHOT2 - T_SHOT1));
      camPos.set(-4.35 - u * 0.45, 1.95, 5.45 + u * 0.45);
      camLook.set(0.0, 1.08, 0.30);
    } else if (t < T_SHOT3) {
      // Shot 2 (Cut): Wide side-profile tracking full 1m -> 5m walkback!
      const u = easeInOutCubic((t - T_SHOT2) / (T_SHOT3 - T_SHOT2));
      camPos.set(9.40 - u * 0.50, 2.25, 4.10 + u * 0.45);
      camLook.set(0.0, 1.05, 1.45);
    } else if (t < T_SHOT4) {
      // Shot 3 (Cut): High Isometric Laser-Trace Angle highlighting 50% mirror midpoint!
      const u = easeOutCubic((t - T_SHOT3) / (T_SHOT4 - T_SHOT3));
      camPos.set(-6.45 + u * 0.55, 2.75 - u * 0.25, 9.20 - u * 0.45);
      camLook.set(0.0, 1.08, 0.85);
    } else if (t < T_SHOT5) {
      // Shot 4 (Cut): Virtual-Image Symmetry Shot showing real (+d) & virtual (-d) across mirror!
      const u = easeOutCubic((t - T_SHOT4) / (T_SHOT5 - T_SHOT4));
      camPos.set(9.70 - u * 0.70, 2.65, 10.10 - u * 0.50);
      camLook.set(0.0, 1.05, 0.15);
    } else {
      // Shot 5 (Cut): Sweeping Hero 3/4 Orbit keeping Real + Mirror + Virtual cleanly separated!
      const u = easeOutCubic((t - T_SHOT5) / Math.max(0.5, TOTAL_DUR - T_SHOT5));
      const ang = 0.66 - u * 0.28;
      camPos.set(Math.sin(ang) * 10.8, 2.40 + u * 0.15, Math.cos(ang) * 10.8 + 0.5);
      camLook.set(0.0, 1.05, 0.85);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.26);

    // 1. Muted Autoplay Hook Banner (0.0s .. 2.70s)
    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'STEP 5m BACK IN MIRROR',
      line2: 'SHOES STILL VANISH?!',
      accent: '#10B981',
      y: 195,
      fadeOutStart: 2.20,
      fadeOutEnd: 2.70,
    });

    // 2. Corner Numeric Telemetry (strictly after hook fades out!)
    if (t >= 2.78) {
      const distStr = `${d.toFixed(1)}m BACK`;
      const sliceStr = '50% BODY (NO SHOES)';
      V3Hud.drawCornerReadout(
        stage,
        'mirror-hud',
        `DISTANCE: ${distStr}`,
        sliceStr,
        d > 4.2 ? '#F2D450' : '#38BDF8',
        68,
        198,
        clamp((t - 2.78) / 0.30, 0, 1)
      );
    }

    // 3. Target Reticle on mirror bottom edge during Twist beat (synced with target_lock SFX)
    if (t >= 11.10 && t <= 15.60) {
      const ptBot = V3Hud.projectToScreen(mBot, camera);
      const rx = ptBot ? clamp(ptBot.x, 260, 800) : 500;
      const ry = ptBot ? clamp(ptBot.y, 440, 1080) : 760;
      V3Hud.drawTargetReticle(stage, t, {
        id: 'target-reticle',
        start: 11.10,
        end: 15.60,
        x: rx,
        y: ry,
        radius: 56,
        accent: '#10B981',
        label: 'MIRROR BOTTOM LOCKED',
      });
    }

    // 4. Clean World Pins (never overlapping top HUD, reticle, captions 1235..1410, or end pill)
    if (t >= 5.10 && t < 10.60) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0.11, 0.86, 0.04), {
        id: 'pin-blocked',
        label: 'SHOE RAY BLOCKED',
        accent: '#F43F5E',
        ox: 110,
        oy: 65,
        minY: 360,
      });
    } else if (t >= T_PAYOFF + 0.35 && t < T_LOOP - 0.25) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, Y_MIR_TOP, 0), {
        id: 'pin-invariant',
        label: 'VISIBLE = 2x MIRROR',
        accent: '#F2D450',
        ox: 0,
        oy: -115,
        minY: 340,
      });
    }

    // 5. Climax Impact Ring synced with cinema_boom / impact_lock at 17.40s
    const ptImpact = V3Hud.projectToScreen(mBot, camera);
    V3Hud.drawImpactRing(stage, t, 17.40, {
      x: ptImpact ? clamp(ptImpact.x, 240, 840) : 520,
      y: ptImpact ? clamp(ptImpact.y, 380, 1060) : 760,
      r0: 36,
      rMax: 380,
      color: '#10B981',
    });

    // 6. Kinetic Captions (y = 1320)
    V3Hud.drawKineticCaptions(stage, t, phrases);

    // 7. End Ask Pill during Loop beat (y = 1445)
    V3Hud.drawEndAskPill(stage, t, {
      start: T_LOOP,
      end: TOTAL_DUR + 1,
      likeText: 'DOUBLE-TAP LIKE',
      commentText: 'COMMENT MIRROR RULE',
      subText: 'SUBSCRIBE',
    });
  };
};
