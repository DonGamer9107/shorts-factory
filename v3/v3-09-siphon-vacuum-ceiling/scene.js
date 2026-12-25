/* v3-09-siphon-vacuum-ceiling — Glass Lab Chamber + 4m->10.3m Siphon U-Tube + Cold Cavitation Boiling */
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
  const T_FLOW = B.flow_low ? B.flow_low.start : 5.5;
  const T_LIMIT = B.limit_height ? B.limit_height.start : 10.5;
  const T_CAV = B.cavitation ? B.cavitation.start : 15.5;
  const T_LOOP = B.loop ? B.loop.start : 21.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b14);
  scene.fog = new THREE.FogExp2(0x060b14, 0.018);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 120);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.24,
    bloomRadius: 0.36,
    bloomThreshold: 0.87,
    envIntensity: 0.78,
    exposure: 1.02,
  });

  // ---------------- LAB LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xf8fafc, 2.1);
  key.position.set(5, 11, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.8);
  cyanRim.position.set(-7, 6, -5);
  scene.add(cyanRim);

  const warmFill = new THREE.PointLight(0xf59e0b, 3.0, 9, 1.7);
  warmFill.position.set(0.0, 4.7, 1.5);
  scene.add(warmFill);

  const waterGlow = new THREE.PointLight(0x0ea5e9, 4.5, 10, 1.5);
  waterGlow.position.set(-1.1, 2.0, 1.2);
  scene.add(waterGlow);

  // ---------------- GLASS LAB CHAMBER FLOOR & METER SCALE BACKDROP ----------------
  function makeFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = 1000;
    t.repeat.set(14, 14);
    return t;
  }

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({ color: 0x162238, map: makeFloorTex(), roughness: 0.34, metalness: 0.55 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.45;
  floor.receiveShadow = true;
  scene.add(floor);

  // Back Glass Chamber Frame + Calibrated Height Scale Texture (0m .. 11m)
  const TANK_WATER_Y = 1.65; // 0m reference surface of upper supply tank
  const M_TO_WORLD = 0.285;  // 10.3m -> 1.65 + 10.3*0.285 = 4.585m world height!
  const Y_CEILING = TANK_WATER_Y + 10.3 * M_TO_WORLD; // 4.585

  function makeScalePanelTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 1024;
    const g = c.getContext('2d');
    g.fillStyle = '#09111f';
    g.fillRect(0, 0, 512, 1024);

    // Subtle vertical glass grid lines
    g.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    g.lineWidth = 2;
    for (let x = 32; x < 512; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke();
    }

    // Meter calibration lines mapping y in [-0.45 .. 5.65] (span 6.10m world)
    for (let m = 0; m <= 12; m++) {
      const worldY = TANK_WATER_Y + m * M_TO_WORLD;
      const py = 1024 - ((worldY - (-0.45)) / 6.10) * 1024;
      const isTen = m === 10;
      g.strokeStyle = isTen ? 'rgba(245, 158, 11, 0.45)' : 'rgba(148, 163, 184, 0.25)';
      g.lineWidth = isTen ? 3 : 2;
      g.beginPath(); g.moveTo(24, py); g.lineTo(488, py); g.stroke();

      if (!isTen) {
        g.fillStyle = '#94a3b8';
        g.font = 'bold 26px Consolas, monospace';
        g.fillText(`${m}m`, 30, py - 8);
      }
    }

    // 10.3m Critical Vacuum Ceiling Line
    const pyCrit = 1024 - ((Y_CEILING - (-0.45)) / 6.10) * 1024;
    g.strokeStyle = '#ef4444';
    g.lineWidth = 5;
    g.setLineDash([16, 10]);
    g.beginPath(); g.moveTo(20, pyCrit); g.lineTo(492, pyCrit); g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#f87171';
    g.font = 'bold 24px Consolas, monospace';
    g.fillText('10.3m', 28, pyCrit - 12);
    g.fillText('LIMIT', 402, pyCrit - 12);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const backChamber = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 6.10),
    new THREE.MeshStandardMaterial({
      map: makeScalePanelTex(),
      roughness: 0.4,
      metalness: 0.2,
      transparent: true,
      opacity: 0.92,
    })
  );
  backChamber.position.set(0, 2.60, -1.15);
  scene.add(backChamber);

  // Chamber Steel Framing Posts + Glowing 10.3m Laser Beam
  const matFrame = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.28 });
  for (const sx of [-2.2, 2.2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 6.2, 0.14), matFrame);
    post.position.set(sx, 2.65, -1.1);
    scene.add(post);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.54, 0.14, 0.16), matFrame);
  topBeam.position.set(0, 5.75, -1.1);
  scene.add(topBeam);

  const laserLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 4.3, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.75 })
  );
  laserLine.rotation.z = Math.PI / 2;
  laserLine.position.set(0, Y_CEILING, -0.55);
  scene.add(laserLine);

  // ---------------- UPPER & LOWER GLOWING WATER TANKS ----------------
  const LEFT_X = -1.10;
  const RIGHT_X = 1.10;

  const glassTankMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  const waterGlowMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.42,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.84,
  });

  // Left Pedestal + Upper Supply Tank
  const leftPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.15, 1.05), matFrame);
  leftPedestal.position.set(LEFT_X, 0.125, 0);
  leftPedestal.receiveShadow = true;
  scene.add(leftPedestal);

  const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.30, 0.96), glassTankMat);
  leftGlass.position.set(LEFT_X, 1.35, 0);
  scene.add(leftGlass);

  const leftWater = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.92, 0.88), waterGlowMat);
  leftWater.position.set(LEFT_X, 1.19, 0);
  scene.add(leftWater);

  // Glowing meniscus rim on upper supply water surface
  const leftSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.88),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  leftSurface.rotation.x = -Math.PI / 2;
  leftSurface.position.set(LEFT_X, TANK_WATER_Y, 0);
  scene.add(leftSurface);

  // Right Lower Catch Tank
  const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.26, 0.96), glassTankMat);
  rightGlass.position.set(RIGHT_X, 0.18, 0);
  scene.add(rightGlass);

  const rightWater = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.58, 0.88), waterGlowMat);
  rightWater.position.set(RIGHT_X, -0.13, 0);
  scene.add(rightWater);

  // Tank metal corner rails for crisp silhouette
  function addTankTrim(cx, cy, w, h, d) {
    const trim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
      new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.42 })
    );
    trim.position.set(cx, cy, 0);
    scene.add(trim);
  }
  addTankTrim(LEFT_X, 1.35, 1.24, 1.30, 0.96);
  addTankTrim(RIGHT_X, 0.18, 1.24, 1.26, 0.96);

  // ---------------- ATMOSPHERIC PUSH ARROWS (101.3 kPa pressing ON water surface) ----------------
  const arrowGroup = new THREE.Group();
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 });
  const arrows = [];
  for (const ax of [-1.45, -1.10, -0.75]) {
    const ag = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), arrowMat);
    shaft.position.y = 0.24;
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.072, 0.16, 10), arrowMat);
    tip.rotation.x = Math.PI;
    tip.position.y = 0.02;
    ag.add(shaft, tip);
    ag.position.set(ax, TANK_WATER_Y + 0.32, 0.18);
    arrowGroup.add(ag);
    arrows.push({ g: ag, baseX: ax });
  }
  scene.add(arrowGroup);

  // ---------------- HYDRAULIC LIFT GANTRY CLAMP + DYNAMIC U-TUBE ----------------
  const gantryCrossbar = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.10, 0.24), matFrame);
  gantryCrossbar.position.set(0, 3.0, -0.35);
  scene.add(gantryCrossbar);

  const vacuumBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  vacuumBeacon.position.set(-1.18, 3.0, -0.18);
  scene.add(vacuumBeacon);

  // Parametric Siphon Curve Helper (U-tube from LEFT_X, yIn -> Arch at yPeak -> RIGHT_X, yOut)
  function evalSiphonPoint(u, yPeak) {
    // u in [0 .. 1]
    // 0.00..0.38: vertical rise up left leg from y=1.08 to yPeak - 0.52
    // 0.38..0.62: smooth semicircular/cubic U-arch across [-0.62 .. +0.62] up to yPeak
    // 0.62..1.00: vertical drop down right leg from yPeak - 0.52 to y=-0.18
    const leftX = -0.66;
    const rightX = 0.66;
    const yIn = 1.05;
    const yOut = -0.18;
    const archBaseY = Math.max(2.15, yPeak - 0.56);

    if (u < 0.38) {
      const f = u / 0.38;
      return new THREE.Vector3(leftX, yIn + f * (archBaseY - yIn), 0);
    } else if (u <= 0.62) {
      const f = (u - 0.38) / 0.24;
      const ang = Math.PI * (1 - f); // pi -> 0
      const x = Math.cos(ang) * rightX;
      const y = archBaseY + Math.sin(ang) * (yPeak - archBaseY);
      return new THREE.Vector3(x, y, 0);
    } else {
      const f = (u - 0.62) / 0.38;
      return new THREE.Vector3(rightX, archBaseY + f * (yOut - archBaseY), 0);
    }
  }

  // Reusable deformable tube mesh generator (updates vertices cleanly in-place!)
  function createDynamicTube(radius, lengthSegs, radialSegs, material) {
    const vertCount = (lengthSegs + 1) * (radialSegs + 1);
    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const indices = [];
    for (let i = 0; i < lengthSegs; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * (radialSegs + 1) + j;
        const b = (i + 1) * (radialSegs + 1) + j;
        const c = (i + 1) * (radialSegs + 1) + (j + 1);
        const d = i * (radialSegs + 1) + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const pCur = new THREE.Vector3();
    const pNext = new THREE.Vector3();
    const tang = new THREE.Vector3();
    const binorm = new THREE.Vector3(0, 0, 1);
    const norm = new THREE.Vector3();

    function update(uStart, uEnd, yPeak) {
      if (uEnd - uStart <= 0.005) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const posArr = geo.attributes.position.array;
      const normArr = geo.attributes.normal.array;

      for (let i = 0; i <= lengthSegs; i++) {
        const u = uStart + (i / lengthSegs) * (uEnd - uStart);
        pCur.copy(evalSiphonPoint(u, yPeak));
        pNext.copy(evalSiphonPoint(Math.min(1, u + 0.004), yPeak));
        if (u > 0.995) {
          pNext.copy(pCur).sub(evalSiphonPoint(u - 0.004, yPeak));
          tang.copy(pNext).normalize();
        } else {
          tang.subVectors(pNext, pCur).normalize();
        }
        // Tube lies in XY plane so Z is constant binormal; normal in XY plane = cross(tang, Z)
        norm.crossVectors(tang, binorm).normalize();

        for (let j = 0; j <= radialSegs; j++) {
          const theta = (j / radialSegs) * Math.PI * 2;
          const cosT = Math.cos(theta);
          const sinT = Math.sin(theta);
          const nx = norm.x * cosT;
          const ny = norm.y * cosT;
          const nz = sinT;
          const idx = (i * (radialSegs + 1) + j) * 3;
          posArr[idx + 0] = pCur.x + nx * radius;
          posArr[idx + 1] = pCur.y + ny * radius;
          posArr[idx + 2] = pCur.z + nz * radius;
          normArr[idx + 0] = nx;
          normArr[idx + 1] = ny;
          normArr[idx + 2] = nz;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.normal.needsUpdate = true;
    }

    return { mesh, update };
  }

  const glassTubeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  const liquidCoreMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    roughness: 0.15,
    metalness: 0.12,
    transparent: true,
    opacity: 0.90,
  });

  const outerGlassTube = createDynamicTube(0.145, 76, 18, glassTubeMat);
  const leftWaterLeg = createDynamicTube(0.105, 56, 14, liquidCoreMat);
  const rightWaterLeg = createDynamicTube(0.105, 36, 14, liquidCoreMat);

  // ---------------- FLOW TRACER BEADS + CAVITATION VAPOR BUBBLES + SPLASH ----------------
  const FLOW_N = 45;
  const flowGeo = new THREE.SphereGeometry(0.048, 10, 10);
  const flowMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const flowBeads = new THREE.InstancedMesh(flowGeo, flowMat, FLOW_N);
  scene.add(flowBeads);

  const BUBBLE_N = 96;
  const bubbleGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.85,
    roughness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  const vaporBubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLE_N);
  scene.add(vaporBubbles);

  const SPLASH_N = 36;
  const splashMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.042, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 }),
    SPLASH_N
  );
  scene.add(splashMesh);

  const dummy = new THREE.Object3D();

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // 1. Determine arch height in meters (above upper tank surface) & cavitation state!
    // Teaser in hook (0..T_FLOW-0.8): starts ALREADY near 10.3m boiling violently at t=0s so muted viewer sees cold boiling immediately,
    // then drops cleanly to 4.0m just before T_FLOW!
    let meters = 4.0;
    let cavLevel = 0.0;
    let flowSpeed = 0.0;
    let drainProgress = 0.0;

    if (t < T_FLOW - 0.7) {
      // Muted Frame 0..4.8s: pulsing right across 10.3m ceiling with active cold-vapor boiling!
      const teaserU = clamp(t / 1.4, 0, 1);
      meters = 9.95 + 0.55 * teaserU + 0.08 * Math.sin(t * 4.5);
      cavLevel = clamp((meters - 10.22) / 0.25, 0.35, 1.0);
      flowSpeed = 0.08;
    } else if (t < T_FLOW) {
      // Smooth quick drop down to 4.0m start position
      const u = easeInOutCubic((t - (T_FLOW - 0.7)) / 0.7);
      meters = 10.5 - u * 6.5;
      cavLevel = 0.0;
      flowSpeed = 0.45 * u;
    } else if (t < T_LIMIT) {
      // 4.0m steady continuous siphon flow!
      meters = 4.0;
      cavLevel = 0.0;
      flowSpeed = 0.75;
    } else if (t < T_CAV) {
      // Raising top arch from 4.0m -> 10.25m approaching limit!
      const u = easeInOutCubic((t - T_LIMIT) / (T_CAV - T_LIMIT));
      meters = 4.0 + u * 6.22;
      cavLevel = clamp((meters - 9.9) / 0.5, 0, 0.25);
      flowSpeed = 0.75 * (1 - 0.75 * u);
    } else {
      // Crossed 10.3m! Column breaks into cold boiling vacuum cavity & right leg drains!
      const elapsed = t - T_CAV;
      const u = easeOutCubic(elapsed / 1.1);
      meters = 10.22 + u * 0.52; // rises to 10.74m (above 10.3m ceiling!)
      cavLevel = clamp(elapsed / 0.35, 0, 1);
      drainProgress = clamp((elapsed - 0.25) / 2.2, 0, 1);
      flowSpeed = 0.0;
    }

    const yPeak = TANK_WATER_Y + meters * M_TO_WORLD;
    const archTop = Math.max(2.15, yPeak);
    outerGlassTube.update(0.0, 1.0, archTop);

    // Gantry crossbar & vacuum indicator beacon
    gantryCrossbar.position.y = archTop - 0.12;
    vacuumBeacon.position.y = archTop - 0.04;
    vacuumBeacon.material.color.setHex(cavLevel > 0.25 ? 0xef4444 : 0x38bdf8);

    // Left/Right water column break when meters > 10.3m!
    // Left column stalls capped at 10.3m (which corresponds to uMax along left leg!), while right column drains downward!
    if (cavLevel > 0.15) {
      const uCapLeft = clamp(0.46 - 0.10 * cavLevel, 0.32, 0.48);
      leftWaterLeg.update(0.0, uCapLeft, archTop);
      const uDrainStart = 0.54 + 0.46 * drainProgress;
      rightWaterLeg.update(uDrainStart, 1.0, archTop);
    } else {
      leftWaterLeg.update(0.0, 1.0, archTop);
      rightWaterLeg.mesh.visible = false;
    }

    // Water tank levels respond dynamically to flow
    const transferred = t < T_FLOW ? 0.15 : t < T_CAV ? clamp((t - T_FLOW) / (T_CAV - T_FLOW), 0, 1) * 0.35 : 0.35;
    leftWater.scale.y = 1.0 - transferred * 0.35;
    leftWater.position.y = 0.73 + 0.46 * leftWater.scale.y;
    leftSurface.position.y = 0.73 + 0.92 * leftWater.scale.y;

    rightWater.scale.y = 1.0 + transferred * 0.85;
    rightWater.position.y = -0.42 + 0.29 * rightWater.scale.y;

    // Atmospheric push arrows pulsing down onto upper supply surface
    for (let i = 0; i < arrows.length; i++) {
      const bob = Math.sin(t * 5.2 + i * 1.1) * 0.09;
      arrows[i].g.position.y = leftSurface.position.y + 0.28 + bob;
    }

    // Flow tracer beads along active continuous siphon stream
    for (let i = 0; i < FLOW_N; i++) {
      if (flowSpeed > 0.05) {
        const u = ((i / FLOW_N) + t * flowSpeed * 0.42) % 1.0;
        const p = evalSiphonPoint(u, archTop);
        dummy.position.set(p.x, p.y, (Math.sin(i * 3.1) * 0.03));
        dummy.scale.setScalar(0.85 + 0.25 * Math.sin(t * 8 + i));
      } else {
        dummy.scale.setScalar(0.0001);
      }
      dummy.updateMatrix();
      flowBeads.setMatrixAt(i, dummy.matrix);
    }
    flowBeads.instanceMatrix.needsUpdate = true;

    // Cold-boiling cavitation vapor bubbles erupting inside the top vacuum pocket!
    for (let i = 0; i < BUBBLE_N; i++) {
      if (cavLevel > 0.05) {
        const seed1 = Math.sin(i * 12.9898) * 43758.5453;
        const r1 = seed1 - Math.floor(seed1);
        const seed2 = Math.sin(i * 78.233) * 19341.13;
        const r2 = seed2 - Math.floor(seed2);

        const cycle = ((t * (1.2 + r1 * 1.3) + r2) % 1.0);
        // Cluster right inside the top arch vapor gap (x in [-0.68 .. +0.68])
        const uArch = 0.36 + r1 * 0.28;
        const baseP = evalSiphonPoint(uArch, archTop);
        const jitterX = (r2 - 0.5) * 0.14;
        const jitterZ = Math.sin(i * 5.7) * 0.06;
        const riseY = cycle * 0.26 - 0.10;
        const s = cavLevel * Math.sin(cycle * Math.PI) * (0.45 + 0.75 * r1);
        dummy.position.set(baseP.x + jitterX, baseP.y + riseY, jitterZ);
        dummy.scale.setScalar(Math.max(0.001, s));
      } else {
        dummy.scale.setScalar(0.0001);
      }
      dummy.updateMatrix();
      vaporBubbles.setMatrixAt(i, dummy.matrix);
    }
    vaporBubbles.instanceMatrix.needsUpdate = true;

    // Splash droplets in right catch tank when water is flowing or draining
    const splashActive = flowSpeed > 0.1 || (cavLevel > 0.1 && drainProgress < 0.92);
    for (let i = 0; i < SPLASH_N; i++) {
      if (splashActive) {
        const phase = ((t * 2.4 + i / SPLASH_N) % 1.0);
        const ang = i * 2.399;
        const r = 0.08 + phase * 0.40;
        const sy = -0.08 + Math.sin(phase * Math.PI) * (0.28 + 0.14 * (i % 3));
        dummy.position.set(0.66 + Math.cos(ang) * r * 0.75, sy, Math.sin(ang) * r * 0.55);
        dummy.scale.setScalar((1 - phase) * 0.9);
      } else {
        dummy.scale.setScalar(0.0001);
      }
      dummy.updateMatrix();
      splashMesh.setMatrixAt(i, dummy.matrix);
    }
    splashMesh.instanceMatrix.needsUpdate = true;

    // 2. Cinema Camera Rig (all geometry framed comfortably inside 9:16!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_FLOW) {
      // Teaser macro -> pull back smoothly showing glowing 10.3m ceiling + cold boiling crest!
      const u = easeInOutCubic(t / T_FLOW);
      camPos.set(-0.35 + u * 0.45, 3.85 - u * 1.15, 9.2 + u * 3.0);
      camLook.set(0.0, 3.65 - u * 1.45, 0.0);
    } else if (t < T_LIMIT) {
      // 4m smooth siphon flow view across both tanks
      const u = easeInOutCubic((t - T_FLOW) / (T_LIMIT - T_FLOW));
      camPos.set(0.1 + u * 0.25, 2.5 - u * 0.2, 12.2 - u * 0.8);
      camLook.set(0.0, 2.0 + u * 0.2, 0.0);
    } else if (t < T_CAV) {
      // Pan upward following rising U-tube crest toward 10.3m red laser ceiling!
      const u = easeInOutCubic((t - T_LIMIT) / (T_CAV - T_LIMIT));
      camPos.set(0.35 - u * 0.25, 2.3 + u * 1.85, 11.4 - u * 1.8);
      camLook.set(0.0, 2.2 + u * 1.95, 0.0);
    } else if (t < T_LOOP) {
      // Macro close-up on the snapping crest & erupting cavitation boiling vapor bubbles!
      const u = easeOutCubic((t - T_CAV) / 1.4);
      const microShake = cavLevel > 0.2 && t < T_CAV + 0.9 ? Math.sin((t - T_CAV) * 45) * 0.04 : 0;
      camPos.set(0.1 + microShake, 4.15 + microShake * 0.6, 9.6 - u * 2.4);
      camLook.set(0.0, 4.15, 0.0);
    } else {
      // Wide grand reveal showing atmospheric air pushing upper tank -> stalled 10.3m vacuum column!
      const u = easeOutCubic((t - T_LOOP) / 1.8);
      camPos.set(0.1 - u * 0.2, 4.15 - u * 1.45, 7.2 + u * 5.2);
      camLook.set(0.0, 4.15 - u * 1.95, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // 3. Render + HUD
    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '10.3m SIPHON CEILING',
      line2: 'COLD WATER BOILS?!',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      const mShow = meters.toFixed(1);
      const pKpa = Math.max(0, 101.3 * (1 - meters / 10.3));
      const statusColor = meters >= 10.25 ? '#EF4444' : meters > 8.5 ? '#F59E0B' : '#38BDF8';
      V3Hud.drawCornerReadout(
        stage,
        'height-hud',
        'SIPHON ARCH HEIGHT',
        `${mShow} m`,
        statusColor,
        72,
        208,
        clamp((t - 2.8) / 0.35, 0, 1)
      );
      V3Hud.drawCornerReadout(
        stage,
        'pressure-hud',
        'TOP ARCH PRESSURE',
        meters >= 10.25 ? '0.0 kPa (BOIL!)' : `${pKpa.toFixed(1)} kPa`,
        meters >= 10.25 ? '#F87171' : '#7DD3FC',
        72,
        304,
        clamp((t - 2.8) / 0.35, 0, 1)
      );
    }

    if (t >= T_FLOW && t < T_LIMIT) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(LEFT_X, leftSurface.position.y + 0.35, 0.2), {
        id: 'pin-atmo',
        label: '101.3 kPa AIR PUSH',
        accent: '#38BDF8',
        ox: 20,
        oy: -70,
        minY: 410,
      });
    } else if (t >= T_CAV && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, archTop, 0.12), {
        id: 'pin-boil',
        label: 'COLD VAPOR CAVITATION',
        accent: '#EF4444',
        ox: 0,
        oy: -90,
        minY: 410,
      });
    } else if (t >= T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(LEFT_X, leftSurface.position.y + 0.35, 0.2), {
        id: 'pin-push',
        label: 'AIR PUSHES UP',
        accent: '#38BDF8',
        ox: 0,
        oy: -70,
        minY: 410,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
