/* v3-23-sound-barrier-mach-cone — Daylight GLSL Blue Sky (useBloom:false) + Silver Delta Jet + Mach 0.7->1.0->1.6 Acoustic Cone */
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
  const T_SUB = beatStart('subsonic', 4.5);
  const T_MACH1 = beatStart('mach_one', 9.0);
  const T_SUPER = beatStart('supersonic', 13.5);
  const T_LOOP = beatStart('loop', 18.0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x7cc0f4, 0.0085);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 180);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight sky scene MUST disable bloom for crisp photoreal silhouette & sharp waves!
    envIntensity: 0.85,
    exposure: 0.96,
  });

  // ---------------- GLSL HIGH-ALTITUDE DAYLIGHT BLUE SKY DOME (fog:false, NO fwidth) ----------------
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(85, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        void main() {
          vec3 dir = normalize(vPos);
          float h = clamp(dir.y, -0.25, 1.0);
          vec3 zenith = vec3(0.05, 0.21, 0.56);
          vec3 midSky = vec3(0.22, 0.56, 0.90);
          vec3 horizon = vec3(0.75, 0.89, 0.99);
          vec3 nadir = vec3(0.54, 0.75, 0.94);

          vec3 col = h >= 0.0
            ? mix(horizon, mix(midSky, zenith, pow(h, 0.75)), pow(h, 0.38))
            : mix(horizon, nadir, clamp(-h * 4.0, 0.0, 1.0));

          // Crisp sunlit atmospheric halo upper right
          vec3 sunDir = normalize(vec3(0.45, 0.65, -0.60));
          float sunDot = max(0.0, dot(dir, sunDir));
          col += vec3(1.0, 0.96, 0.86) * (0.28 * pow(sunDot, 16.0) + 0.55 * pow(sunDot, 240.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  scene.add(skyDome);

  // ---------------- DAYLIGHT LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0xd6ecff, 0x6289ad, 1.35);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight(0xfff8ea, 2.5);
  sunLight.position.set(8, 14, 7);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  scene.add(sunLight);

  const skyBounce = new THREE.DirectionalLight(0x7dd3fc, 0.9);
  skyBounce.position.set(-6, -5, 6);
  scene.add(skyBounce);

  // ---------------- DRIFTING HIGH-ALTITUDE STRATOSPHERIC CLOUD DECK ----------------
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf4f9ff,
    roughness: 0.94,
    metalness: 0.02,
    transparent: true,
    opacity: 0.82,
  });
  const clouds = [];
  const puffGeo = new THREE.SphereGeometry(1.0, 14, 10);
  for (let i = 0; i < 24; i++) {
    const cg = new THREE.Group();
    const pCount = 3;
    for (let p = 0; p < pCount; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      m.position.set((p - 1) * 0.85, (p === 1 ? 0.25 : 0), ((p * 7) % 3 - 1) * 0.35);
      m.scale.set(1.35 + (p % 2) * 0.4, 0.42, 0.95);
      cg.add(m);
    }
    const bx = ((i / 24) * 38) - 19;
    const by = -5.6 - (i % 4) * 0.9;
    const bz = -5.0 - (i % 5) * 2.8;
    cg.position.set(bx, by, bz);
    scene.add(cg);
    clouds.push({ cg, bx, by, bz });
  }

  // ---------------- SLEEK DELTA-WING SILVER SUPERSONIC JET ----------------
  const jetGroup = new THREE.Group();
  scene.add(jetGroup);

  const matSilver = new THREE.MeshStandardMaterial({ color: 0xdfe7f1, roughness: 0.20, metalness: 0.90 });
  const matDarkMetal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.86 });
  const matCanopy = new THREE.MeshPhysicalMaterial({ color: 0x0c2440, roughness: 0.08, metalness: 0.25, clearcoat: 1.0 });

  // Fuselage nose at +X = +0.92, tail at -X = -0.92 (1.84m total length)
  const noseCone = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.135, 0.64, 24), matSilver);
  noseCone.rotation.z = -Math.PI / 2;
  noseCone.position.x = 0.62;
  noseCone.castShadow = true;

  const mainBody = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 1.08, 24), matSilver);
  mainBody.rotation.z = -Math.PI / 2;
  mainBody.position.x = -0.24;
  mainBody.castShadow = true;

  const exhaustNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.105, 0.20, 20), matDarkMetal);
  exhaustNozzle.rotation.z = -Math.PI / 2;
  exhaustNozzle.position.x = -0.88;

  // Canopy glass
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), matCanopy);
  canopy.scale.set(2.5, 0.65, 0.72);
  canopy.position.set(0.24, 0.125, 0);

  // Swept Delta Wings (ExtrudeGeometry horizontal planform)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.36, 0.06);
  wingShape.lineTo(-0.74, 0.68);
  wingShape.lineTo(-0.84, 0.68);
  wingShape.lineTo(-0.78, 0.06);
  wingShape.lineTo(-0.78, -0.06);
  wingShape.lineTo(-0.84, -0.68);
  wingShape.lineTo(-0.74, -0.68);
  wingShape.lineTo(0.36, -0.06);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  wingGeo.rotateX(Math.PI / 2);
  const deltaWings = new THREE.Mesh(wingGeo, matSilver);
  deltaWings.position.set(0.0, 0.01, 0.0);
  deltaWings.castShadow = true;

  // Swept Vertical Tail Fin
  const finShape = new THREE.Shape();
  finShape.moveTo(-0.34, 0.10);
  finShape.lineTo(-0.86, 0.46);
  finShape.lineTo(-0.92, 0.46);
  finShape.lineTo(-0.84, 0.10);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 });
  finGeo.translate(0, 0, -0.011);
  const tailFin = new THREE.Mesh(finGeo, matDarkMetal);
  tailFin.castShadow = true;

  // Twin Afterburner Flame Cones
  const plumeMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 });
  const plumeCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 });
  const plume = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.005, 0.56, 16), plumeMat);
  plume.rotation.z = -Math.PI / 2;
  plume.position.x = -1.24;
  const plumeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.004, 0.34, 14), plumeCoreMat);
  plumeCore.rotation.z = -Math.PI / 2;
  plumeCore.position.x = -1.14;

  jetGroup.add(noseCone, mainBody, exhaustNozzle, canopy, deltaWings, tailFin, plume, plumeCore);

  // ---------------- EXACT KINEMATIC MACH VELOCITY INTEGRAL ----------------
  const C_SOUND = 2.05;
  function machAt(t) {
    if (t < 1.25) {
      // Frame 0 teaser: subsonic -> quick transonic condensation pop right before 1.25s!
      return 0.78 + 0.38 * easeInOutCubic(t / 1.25);
    }
    if (t < 2.55) {
      return 1.16 - 0.46 * easeInOutCubic((t - 1.25) / 1.30);
    }
    if (t < T_MACH1) {
      return 0.70;
    }
    if (t < T_SUPER) {
      // Clean Mach 1.00 plateau so waves visibly pile onto one razor shock wall!
      const u = clamp((t - T_MACH1) / 1.1, 0, 1);
      return 0.70 + 0.30 * easeOutCubic(u);
    }
    if (t < T_LOOP) {
      const u = clamp((t - T_SUPER) / 1.35, 0, 1);
      return 1.00 + 0.60 * easeOutCubic(u);
    }
    const u = clamp((t - T_LOOP) / Math.max(1.0, TOTAL_DUR - T_LOOP), 0, 1);
    return 1.60 + 0.35 * easeInOutCubic(u);
  }

  // Pre-integrate X_jet(t) at 200 Hz from t=-4.5s to t=28s for exact emission wave offsets!
  const SIM_T0 = -4.5;
  const SIM_HZ = 200;
  const SIM_DT = 1 / SIM_HZ;
  const SIM_LEN = Math.ceil((33.0) * SIM_HZ);
  const X_HIST = new Float32Array(SIM_LEN);
  let xAcc = 0;
  for (let i = 0; i < SIM_LEN; i++) {
    const tt = SIM_T0 + i * SIM_DT;
    xAcc += machAt(tt) * C_SOUND * SIM_DT;
    X_HIST[i] = xAcc;
  }
  function sampleX(tt) {
    const f = clamp((tt - SIM_T0) * SIM_HZ, 0, SIM_LEN - 2);
    const i0 = Math.floor(f);
    return X_HIST[i0] + (X_HIST[i0 + 1] - X_HIST[i0]) * (f - i0);
  }

  // ---------------- ACOUSTIC PRESSURE SPHERES (FRESNEL SHELLS + EQUATORIAL RINGS) ----------------
  const WAVE_N = 28;
  const WAVE_CADENCE = 0.145;
  const sphereGeo = new THREE.SphereGeometry(1, 28, 20);
  const ringGeo = new THREE.RingGeometry(0.985, 1.015, 64);

  const waveItems = [];
  for (let i = 0; i < WAVE_N; i++) {
    const shellMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xffffff) },
        uRimColor: { value: new THREE.Color(0x0284c7) },
        uAlpha: { value: 0.5 },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNorm;
        varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNorm = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uRimColor;
        uniform float uAlpha;
        varying vec3 vNorm;
        varying vec3 vView;
        void main() {
          float fres = 1.0 - abs(dot(vNorm, vView));
          float edge = pow(clamp(fres, 0.0, 1.0), 2.4);
          vec3 col = mix(uRimColor, uColor, pow(fres, 4.0));
          gl_FragColor = vec4(col, edge * uAlpha);
        }
      `,
    });
    const shell = new THREE.Mesh(sphereGeo, shellMat);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    scene.add(shell, ring);
    waveItems.push({ shell, shellMat, ring, ringMat });
  }

  // ---------------- MACH 1.0 PRANDTL-GLAUERT SHOCK WALL & TRAILING MACH CONE ----------------
  // Shock wall disc at nose/mid-body for M ~ 1.0
  const wallMat = new THREE.ShaderMaterial({
    uniforms: {
      uAlpha: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uAlpha;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float ring = exp(-pow((r - 0.72) / 0.16, 2.0));
        float cloud = smoothstep(1.0, 0.15, r) * (0.45 + 0.55 * ring);
        float pulse = 0.88 + 0.12 * sin(uTime * 18.0 + r * 8.0);
        vec3 col = mix(vec3(0.75, 0.92, 1.0), vec3(1.0), ring);
        gl_FragColor = vec4(col, cloud * pulse * uAlpha);
      }
    `,
  });
  const shockWall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), wallMat);
  shockWall.rotation.y = Math.PI / 2;
  scene.add(shockWall);

  // 3D Trailing Mach Cone (custom GLSL Fresnel wavefront cone, NO fwidth!)
  function makeMachConeMesh(colHex) {
    const geo = new THREE.CylinderGeometry(0.015, 1.0, 1.0, 48, 1, true);
    // Align cone tip at (0,0,0), flaring backward along -X!
    geo.translate(0, -0.5, 0);
    geo.rotateZ(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(colHex) },
        uAlpha: { value: 0.0 },
        uTime: { value: 0.0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNorm;
        varying vec3 vView;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNorm = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uAlpha;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNorm;
        varying vec3 vView;
        void main() {
          float fres = 1.0 - abs(dot(vNorm, vView));
          float rim = pow(clamp(fres, 0.0, 1.0), 1.9);
          float axial = smoothstep(0.0, 0.14, 1.0 - vUv.y) * smoothstep(0.0, 0.65, vUv.y);
          float bands = 0.72 + 0.28 * sin((1.0 - vUv.y) * 24.0 - uTime * 14.0);
          float a = (0.16 + 0.84 * rim) * axial * bands * uAlpha;
          vec3 col = mix(uColor, vec3(1.0), rim * 0.75);
          gl_FragColor = vec4(col, a);
        }
      `,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    return { mesh, mat };
  }

  const noseMachCone = makeMachConeMesh(0xe0f2fe);
  const tailMachCone = makeMachConeMesh(0x38bdf8);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    const mach = machAt(t);
    const xNow = sampleX(t);

    // Position jet near right-center in supersonic so long trailing cone sits cleanly inside 9:16!
    const jetX = mach > 1.05 ? 0.88 : 0.25 + 0.35 * clamp((mach - 0.7) / 0.35, 0, 1);
    const jetY = 0.25 + 0.06 * Math.sin(t * 2.2);
    const jetRoll = 0.22 + 0.05 * Math.sin(t * 1.4);
    jetGroup.position.set(jetX, jetY, 0);
    jetGroup.rotation.set(jetRoll, -0.08, 0.03 * Math.cos(t * 1.8));

    // Afterburner plume scales with Mach thrust
    const thrust = clamp((mach - 0.6) / 1.2, 0.2, 1.2);
    plume.scale.set(1, 0.65 + thrust * 0.75 + 0.08 * Math.sin(t * 32), 1);
    plumeCore.scale.set(1, 0.65 + thrust * 0.8 + 0.1 * Math.cos(t * 38), 1);

    // Scroll high-altitude cloud deck smoothly proportional to integrated flight distance
    clouds.forEach((c) => {
      const cx = ((c.bx - xNow * 0.65 + 1900) % 38) - 19;
      c.cg.position.set(cx, c.by, c.bz);
    });

    // Update 28 concentric acoustic pressure spheres emitted from nose (jetX + 0.92)!
    const noseWorldX = jetX + 0.92;
    const kLatest = Math.floor(t / WAVE_CADENCE);
    for (let i = 0; i < WAVE_N; i++) {
      const k = kLatest - i;
      const tau = k * WAVE_CADENCE;
      const age = t - tau;
      const item = waveItems[i];
      if (age <= 0.02 || age > 3.6) {
        item.shell.visible = false;
        item.ring.visible = false;
        continue;
      }
      const dx = sampleX(tau) - xNow;
      const rad = C_SOUND * age;
      const fade = Math.pow(1 - age / 3.6, 1.25);

      item.shell.visible = true;
      item.shell.position.set(noseWorldX + dx, jetY, 0);
      item.shell.scale.setScalar(rad);
      item.shellMat.uniforms.uAlpha.value = 0.56 * fade;
      item.shellMat.uniforms.uRimColor.value.setHex(mach >= 0.98 ? 0x0ea5e9 : 0x0284c7);

      item.ring.visible = true;
      item.ring.position.set(noseWorldX + dx, jetY, 0);
      item.ring.scale.setScalar(rad);
      item.ringMat.opacity = 0.62 * fade;
      item.ringMat.color.setHex(mach >= 0.96 && mach <= 1.06 ? 0xfef08a : 0xffffff);
    }

    // Mach 1.0 Prandtl-Glauert Shock Wall (peaks tightly right around M = 1.0)
    const wallStr = Math.exp(-Math.pow((mach - 1.0) / 0.11, 2));
    shockWall.visible = wallStr > 0.03;
    shockWall.position.set(noseWorldX - 0.15, jetY, 0);
    wallMat.uniforms.uAlpha.value = wallStr * 0.88;
    wallMat.uniforms.uTime.value = t;

    // Supersonic 3D Trailing Mach Cones (exact half-angle sin(mu) = 1 / M!)
    const coneStr = clamp((mach - 1.01) / 0.14, 0, 1);
    if (coneStr > 0.02) {
      const mSafe = Math.max(1.03, mach);
      const tanMu = 1 / Math.sqrt(mSafe * mSafe - 1);
      const coneLen = 3.55;
      const coneR = coneLen * tanMu;

      noseMachCone.mesh.visible = true;
      noseMachCone.mesh.position.set(noseWorldX, jetY, 0);
      noseMachCone.mesh.scale.set(coneLen, coneR, coneR);
      noseMachCone.mat.uniforms.uAlpha.value = coneStr * 0.85;
      noseMachCone.mat.uniforms.uTime.value = t;

      // Secondary N-wave tail boom cone (strongest during supersonic & loop!)
      const tailStr = clamp((mach - 1.25) / 0.35, 0, 1);
      tailMachCone.mesh.visible = tailStr > 0.02;
      tailMachCone.mesh.position.set(jetX - 0.78, jetY, 0);
      tailMachCone.mesh.scale.set(coneLen * 0.75, coneR * 0.75, coneR * 0.75);
      tailMachCone.mat.uniforms.uAlpha.value = tailStr * 0.52;
      tailMachCone.mat.uniforms.uTime.value = t;
    } else {
      noseMachCone.mesh.visible = false;
      tailMachCone.mesh.visible = false;
    }

    // ---------------- 9:16 CAMERA CHOREOGRAPHY ----------------
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_SUB) {
      const u = easeInOutCubic(t / T_SUB);
      camPos.set(-0.8 + u * 0.6, 2.2 - u * 0.3, 12.0 - u * 0.4);
      camLook.set(0.1, 0.15, 0);
    } else if (t < T_MACH1) {
      const u = easeInOutCubic((t - T_SUB) / (T_MACH1 - T_SUB));
      camPos.set(-0.2 + u * 0.8, 1.9 + u * 0.5, 11.6 - u * 0.6);
      camLook.set(0.35, 0.18, 0);
    } else if (t < T_SUPER) {
      // Slightly forward-angled view of the stacked Mach 1.0 barrier wall
      const u = easeOutCubic((t - T_MACH1) / (T_SUPER - T_MACH1));
      camPos.set(0.6 - u * 1.1, 2.4 - u * 0.2, 11.0 + u * 0.6);
      camLook.set(0.45 - u * 0.3, 0.2, 0);
    } else {
      // Pan cleanly to frame the silver jet on right + full Mach 1.6 trailing shock cone!
      const u = easeOutCubic((t - T_SUPER) / 1.5);
      camPos.set(-0.5 - u * 0.5, 2.2 + u * 0.4, 11.6 + u * 0.8);
      camLook.set(0.15 - u * 0.45, 0.2, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.14);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '1,235 KM/H BARRIER',
      line2: 'WHY CONES FORM!',
      accent: '#FBBF24',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.85) {
      const a = clamp((t - 2.85) / 0.35, 0, 1);
      const kmh = Math.round(mach * 1235);
      const col = mach >= 1.05 ? '#FBBF24' : mach >= 0.95 ? '#F97316' : '#38BDF8';
      V3Hud.drawCornerReadout(
        stage,
        'mach-hud',
        'AIRSPEED / SOUND RATIO',
        `MACH ${mach.toFixed(2)} • ${kmh} km/h`,
        col,
        72,
        205,
        a
      );
    }

    if (t >= T_SUB && t < T_MACH1) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(noseWorldX + 1.15, jetY + 0.35, 0), {
        id: 'pin-ahead',
        label: 'WAVES RACE AHEAD',
        accent: '#38BDF8',
        ox: -20,
        oy: -105,
        minY: 360,
      });
    } else if (t >= T_MACH1 && t < T_SUPER) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(noseWorldX, jetY + 0.85, 0), {
        id: 'pin-wall',
        label: 'MACH 1.0 SHOCK WALL',
        accent: '#FBBF24',
        ox: -10,
        oy: -95,
        minY: 360,
      });
    } else if (t >= T_SUPER) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(noseWorldX - 1.55, jetY + 0.95, 0), {
        id: 'pin-cone',
        label: 'MACH CONE SHOCK',
        accent: '#FBBF24',
        ox: -20,
        oy: -115,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
