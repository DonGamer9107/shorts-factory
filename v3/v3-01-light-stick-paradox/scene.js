/* v3-01-light-stick-paradox — 3D Space-Time GLSL Grid + X-Ray 600-Atom Compression Wave vs Photon */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 18.0;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_PUSH = B.push_myth ? B.push_myth.start + 0.35 : 4.2;
  const T_XRAY = B.xray_wave ? B.xray_wave.start : 7.8;
  const T_PHOTON = B.photon_race ? B.photon_race.start + 0.25 : 11.8;
  const T_LOOP = B.loop ? B.loop.start : 15.2;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a14);
  scene.fog = new THREE.FogExp2(0x060a14, 0.020);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.24,
    bloomRadius: 0.36,
    bloomThreshold: 0.88,
    envIntensity: 0.72,
  });

  // ---------------- LIGHTING ----------------
  const key = new THREE.DirectionalLight(0xfff1d6, 2.1);
  key.position.set(5, 12, 9);
  scene.add(key);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.8);
  cyanRim.position.set(-8, 6, -6);
  scene.add(cyanRim);

  const pushGlowLight = new THREE.PointLight(0xf59e0b, 14, 8, 1.6);
  scene.add(pushGlowLight);

  const photonLight = new THREE.PointLight(0x38bdf8, 22, 10, 1.5);
  scene.add(photonLight);

  // ---------------- GLSL SPACETIME GRAVITY WELL GRID ----------------
  const gridGeo = new THREE.PlaneGeometry(34, 24, 96, 68);
  gridGeo.rotateX(-Math.PI / 2);
  const gridUniforms = {
    uTime: { value: 0 },
    uLeftPos: { value: new THREE.Vector2(-3.2, 0.0) },
    uRightPos: { value: new THREE.Vector2(3.2, 0.0) },
  };
  const gridMat = new THREE.ShaderMaterial({
    uniforms: gridUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform vec2 uLeftPos;
      uniform vec2 uRightPos;
      varying vec3 vWorld;
      void main() {
        vec3 p = position;
        float dL = length(p.xz - uLeftPos);
        float dR = length(p.xz - uRightPos);
        float wellL = -1.65 / (dL * dL + 1.15);
        float wellR = -0.95 / (dR * dR + 0.90);
        p.y += wellL + wellR + 0.06 * sin(p.x * 0.7 - uTime * 1.4);
        vWorld = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vWorld;
      void main() {
        vec2 cell = abs(fract(vWorld.xz * 0.9 - 0.5) - 0.5);
        float gx = smoothstep(0.055, 0.0, cell.x);
        float gz = smoothstep(0.055, 0.0, cell.y);
        float line = max(gx, gz);
        float dist = length(vWorld.xz);
        float fade = smoothstep(14.0, 2.5, dist);
        vec3 col = mix(vec3(0.08, 0.25, 0.45), vec3(0.22, 0.74, 0.97), clamp(-vWorld.y * 0.6, 0.0, 1.0));
        gl_FragColor = vec4(col, line * fade * 0.52);
      }
    `,
  });
  const spaceGrid = new THREE.Mesh(gridGeo, gridMat);
  spaceGrid.position.y = -0.35;
  scene.add(spaceGrid);

  // Subtle background 3D Starfield
  const starN = 700;
  const starPos = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    starPos[i * 3 + 0] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 44 - 22;
    starPos[i * 3 + 1] = ((Math.sin(i * 78.233) * 19341.13 % 1) - 0.2) * 28;
    starPos[i * 3 + 2] = -6 - Math.abs((Math.sin(i * 37.719) * 9134.2 % 1)) * 28;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.09, transparent: true, opacity: 0.65 })));

  // ---------------- EARTH & DISTANT MOON PLANETS ----------------
  function makePlanetTex(baseHex, spotHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = spotHex;
    for (let k = 0; k < 18; k++) {
      const rx = ((k * 73) % 240) + 8;
      const ry = ((k * 41) % 100) + 14;
      g.beginPath();
      g.ellipse(rx, ry, 18 + (k % 14), 10 + (k % 8), 0.3 * k, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const EARTH_X = -2.45, MOON_X = 2.45, ROD_Y = 2.0;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 36, 36),
    new THREE.MeshStandardMaterial({ map: makePlanetTex('#1d4ed8', '#22c55e'), roughness: 0.45, metalness: 0.12 })
  );
  earth.position.set(EARTH_X, ROD_Y, 0);
  scene.add(earth);

  const earthAtmo = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.20, blending: THREE.AdditiveBlending, side: THREE.BackSide })
  );
  earthAtmo.position.copy(earth.position);
  scene.add(earthAtmo);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 32, 32),
    new THREE.MeshStandardMaterial({ map: makePlanetTex('#475569', '#94a3b8'), roughness: 0.68, metalness: 0.15 })
  );
  moon.position.set(MOON_X, ROD_Y, 0);
  scene.add(moon);

  // ---------------- TITANIUM ROD + 600-NODE ATOMIC LATTICE ----------------
  const ROD_X0 = -1.62, ROD_X1 = 1.92;
  const ROD_LEN = ROD_X1 - ROD_X0; // 3.54m cleanly centered inside 9:16 width!
  const SLICES = 120;
  const RINGS = 5;
  const ATOM_COUNT = SLICES * RINGS;

  // Outer brushed gunmetal sleeve (fades smoothly to X-ray glass during xray_wave beat)
  const sleeveMat = new THREE.MeshPhysicalMaterial({
    color: 0x64748b,
    roughness: 0.28,
    metalness: 0.86,
    transparent: true,
    opacity: 0.94,
  });
  const sleeveGeo = new THREE.CylinderGeometry(0.22, 0.22, ROD_LEN, 24, 36, false);
  sleeveGeo.rotateZ(-Math.PI / 2);
  const sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeveMesh.position.set(0.5 * (ROD_X0 + ROD_X1), ROD_Y, 0);
  scene.add(sleeveMesh);

  // InstancedMesh 600-atom spring crystal lattice inside the rod!
  const atomGeo = new THREE.SphereGeometry(0.052, 10, 10);
  const atomMat = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.65 });
  const atomMesh = new THREE.InstancedMesh(atomGeo, atomMat, ATOM_COUNT);
  scene.add(atomMesh);

  const dummy = new THREE.Object3D();
  const cCalm = new THREE.Color(0x64748b);
  const cWave = new THREE.Color(0xf59e0b);
  const cHot = new THREE.Color(0xfbbf24);

  // Hydraulic Pusher Block on left end
  const pusher = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.36, 20),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.22 })
  );
  pusher.rotation.z = -Math.PI / 2;
  scene.add(pusher);

  // Glowing Photon Packet + Trail Beam
  const photonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  const photonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending })
  );
  const photonGroup = new THREE.Group();
  photonGroup.add(photonSphere, photonHalo);
  scene.add(photonGroup);

  const beamTrailMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
  const beamTrail = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.0, 10), beamTrailMat);
  beamTrail.rotation.z = -Math.PI / 2;
  scene.add(beamTrail);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    gridUniforms.uTime.value = t;
    earth.rotation.y = t * 0.14;
    moon.rotation.y = -t * 0.08;

    // 1. Compression wave propagation along atomic slices (very slow mechanical sound wave!)
    // At t < T_PUSH, teaser micro-shove pulses near handle so Frame 0 already shows active physics tension!
    let waveU = 0.0;
    let pushOffset = 0.0;
    if (t < T_PUSH) {
      const pulse = Math.max(0, Math.sin(t * 2.8));
      pushOffset = 0.18 * pulse;
      waveU = 0.12 * pulse;
    } else {
      const elapsed = t - T_PUSH;
      pushOffset = 0.36 * easeOutCubic(elapsed / 0.35);
      // Creeping mechanical shockwave reaches only ~42% across the rod while photon flies 100%!
      waveU = clamp(elapsed / 14.5, 0.02, 0.46);
    }

    // X-ray cutaway transparency opens cleanly at T_XRAY
    const xrayMix = t < 2.2 ? 0.45 * Math.sin(t * 1.4) : easeInOutCubic((t - T_XRAY) / 0.9);
    sleeveMat.opacity = 0.92 - 0.74 * clamp(xrayMix, 0, 1);

    // Update 600-atom positions + axial compression squeezing & warm amber stress wave
    let idx = 0;
    const waveCenterX = ROD_X0 + waveU * ROD_LEN;
    for (let s = 0; s < SLICES; s++) {
      const frac = s / (SLICES - 1);
      // Atoms BEFORE waveU are compressed rightward; atoms AFTER waveU sit still!
      const behind = clamp((waveU - frac) / 0.08, 0, 1);
      const crest = Math.exp(-Math.pow((frac - waveU) / 0.055, 2));
      const baseX = ROD_X0 + frac * ROD_LEN;
      const dispX = pushOffset * behind * (1 - 0.35 * frac);
      // Visible elastic bend arc along rod right behind crest so curvature pops clearly!
      const bendY = Math.sin(frac * Math.PI * 2.2 - t * 2.0) * 0.08 * behind * crest;

      for (let r = 0; r < RINGS; r++) {
        const ang = (r / RINGS) * Math.PI * 2 + s * 0.32;
        const rad = 0.125 + 0.025 * crest;
        dummy.position.set(
          baseX + dispX,
          ROD_Y + bendY + Math.sin(ang) * rad,
          Math.cos(ang) * rad
        );
        dummy.scale.setScalar(0.88 + 0.45 * crest);
        dummy.updateMatrix();
        atomMesh.setMatrixAt(idx, dummy.matrix);

        const cTmp = cCalm.clone();
        if (crest > 0.05) cTmp.lerp(cHot, crest * 0.95);
        else if (behind > 0.1) cTmp.lerp(cWave, behind * 0.45);
        atomMesh.setColorAt(idx, cTmp);
        idx++;
      }
    }
    atomMesh.instanceMatrix.needsUpdate = true;
    if (atomMesh.instanceColor) atomMesh.instanceColor.needsUpdate = true;

    pusher.position.set(ROD_X0 - 0.24 + pushOffset, ROD_Y, 0);
    pushGlowLight.position.set(waveCenterX, ROD_Y + 0.4, 0.8);
    pushGlowLight.intensity = 10 + 10 * (t >= T_PUSH ? 1 : 0.4);

    // 2. Photon Race (blasts across span parallel above rod at y = ROD_Y + 0.88)
    const showPhoton = t >= T_PHOTON - 0.4;
    photonGroup.visible = showPhoton;
    beamTrail.visible = showPhoton;
    photonLight.intensity = showPhoton ? 24 : 0;

    let photonProgress = 0;
    if (showPhoton) {
      const pLoop = ((t - (T_PHOTON - 0.4)) % 1.45) / 1.15; // flashes across again cleanly on repeat beats!
      photonProgress = clamp(pLoop, 0, 1);
      const px = ROD_X0 + photonProgress * ROD_LEN;
      photonGroup.position.set(px, ROD_Y + 0.86, 0);
      photonLight.position.set(px, ROD_Y + 1.0, 0.6);

      const trailLen = Math.max(0.05, px - ROD_X0);
      beamTrail.scale.set(trailLen, 1, 1);
      beamTrail.position.set(ROD_X0 + trailLen * 0.5, ROD_Y + 0.86, 0);
    }

    // 3. Cinema Camera Rig (always keeps full action cleanly inside 9:16 frame!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_XRAY) {
      const u = easeInOutCubic(t / T_XRAY);
      camPos.set(-0.2 + u * 0.2, 5.1 - u * 0.5, 16.6 - u * 2.4);
      camLook.set(0.0, 1.55, 0.0);
    } else if (t < T_PHOTON) {
      // Smooth X-ray macro close-up locked onto the glowing atomic shock crest!
      const u = clamp((t - T_XRAY) / (T_PHOTON - T_XRAY), 0, 1);
      const targetX = clamp(waveCenterX, -1.6, 1.4);
      camPos.set(targetX - 0.6, 3.3 - u * 0.4, 7.6);
      camLook.set(targetX + 0.2, ROD_Y - 0.1, 0.0);
    } else {
      // Pull smoothly out so BOTH photon race above and stalled atomic push below compare cleanly!
      const u = easeOutCubic((t - T_PHOTON) / 1.2);
      const pull = t < T_LOOP ? u : u * (1 - 0.2 * clamp((t - T_LOOP) / (TOTAL_DUR - T_LOOP), 0, 1));
      camPos.set(0.0 - pull * 0.6, 4.4 + pull * 0.5, 11.4 + pull * 3.8);
      camLook.set(0.1, 1.65, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE WEBGL2 BLOOM + MINIMALIST HUD ----------------
    stage.beginFrame(0.30);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '1 PUSH > LIGHT SPEED?',
      line2: 'WATCH THE FAR END!',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    // Clean corner numeric speed comparison during race beats
    if (t >= T_PUSH) {
      const wavePct = Math.round(waveU * 100);
      V3Hud.drawCornerReadout(
        stage,
        'wave-hud',
        'PUSH WAVE IN STEEL',
        `5.9 km/s (${wavePct}%)`,
        '#F59E0B',
        72,
        210,
        clamp((t - T_PUSH) / 0.4, 0, 1)
      );
    }
    if (showPhoton) {
      V3Hud.drawCornerReadout(
        stage,
        'photon-hud',
        'LIGHT PHOTON SPEED',
        '299,792 km/s',
        '#38BDF8',
        72,
        305,
        clamp((t - T_PHOTON + 0.4) / 0.35, 0, 1)
      );
    }

    // Minimalist single focal pointer at active wave / photon
    if (t >= T_XRAY && t < T_PHOTON) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(waveCenterX, ROD_Y - 0.25, 0), {
        id: 'pin-atoms',
        label: 'ATOM WAVE',
        accent: '#F59E0B',
        ox: 30,
        oy: 120,
      });
    } else if (showPhoton) {
      V3Hud.drawCleanPin(stage, camera, photonGroup.position.clone(), {
        id: 'pin-photon',
        label: 'LIGHT WINS 50,000x',
        accent: '#38BDF8',
        ox: 0,
        oy: -100,
        minY: 420,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
