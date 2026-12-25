/* v3-05-magnus-basketball-dam — Daylight GLSL Valley Sky (useBloom:false) + 120m Concrete Hydro Dam + Magnus Backspin Flight */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 24.0;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_PLAIN = B.drop_plain ? B.drop_plain.start : 4.6;
  const T_SPIN = B.spin_reveal ? B.spin_reveal.start : 9.2;
  const T_FLIGHT = B.flight ? B.flight.start : 13.8;
  const T_LOOP = B.loop ? B.loop.start : 18.6;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x9bc4e2, 0.0055);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 180);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Daylight photoreal PBR reflections with zero YHIGH>=245 glare!
    envIntensity: 0.60,
    exposure: 0.90,
  });

  // ---------------- GLSL DAYLIGHT ALPINE VALLEY SKY DOME (fog:false, no fwidth) ----------------
  const skyGeo = new THREE.SphereGeometry(95, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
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
        float h = clamp(normalize(vPos).y, -0.15, 1.0);
        vec3 zenith = vec3(0.13, 0.38, 0.76);
        vec3 horizon = vec3(0.58, 0.78, 0.92);
        vec3 below = vec3(0.32, 0.48, 0.58);
        vec3 sky = h >= 0.0
          ? mix(horizon, zenith, pow(h, 0.52))
          : mix(horizon, below, clamp(-h * 5.0, 0.0, 1.0));
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // ---------------- SUNLIT DAYLIGHT RIG ----------------
  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x3b5949, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0d6, 1.95);
  sun.position.set(12, 24, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -4;
  scene.add(sun);

  // ---------------- GLSL ANIMATED HYDRO RESERVOIR WATER ----------------
  const waterUniforms = {
    uTime: { value: 0 },
    uSplashPos: { value: new THREE.Vector2(-0.65, 0.4) },
    uSplashAge: { value: 10.0 },
  };
  const waterGeo = new THREE.PlaneGeometry(120, 120, 64, 64);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec3 p = position;
        p.y += 0.06 * sin(p.x * 1.1 + uTime * 2.2) + 0.05 * cos(p.z * 1.4 - uTime * 1.8);
        vWorld = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec2 uSplashPos;
      uniform float uSplashAge;
      varying vec3 vWorld;
      void main() {
        float w1 = sin(vWorld.x * 0.9 + vWorld.z * 0.6 + uTime * 2.1);
        float w2 = sin(vWorld.x * 1.9 - vWorld.z * 1.4 - uTime * 1.6);
        float w3 = cos(vWorld.z * 2.6 + uTime * 2.3);
        float wave = w1 * 0.50 + w2 * 0.30 + w3 * 0.20;
        float foamZone = smoothstep(-0.1, -1.5, vWorld.x) * 0.42;
        float distS = length(vWorld.xz - uSplashPos);
        float ring = smoothstep(0.28, 0.0, abs(distS - uSplashAge * 2.2)) * smoothstep(1.8, 0.0, uSplashAge);
        vec3 deepWater = vec3(0.05, 0.28, 0.40);
        vec3 crestWater = vec3(0.14, 0.50, 0.62);
        vec3 col = mix(deepWater, crestWater, clamp(wave * 0.5 + 0.5, 0.0, 1.0));
        col = mix(col, vec3(0.76, 0.86, 0.90), clamp(foamZone + ring * 0.85, 0.0, 0.85));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0.0;
  scene.add(waterMesh);

  // ---------------- CANYON MOUNTAIN SLOPES & FOREST RIDGES ----------------
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x4b5848, roughness: 0.92, metalness: 0.04 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: 0.90, metalness: 0.06 });
  for (let [cx, cy, cz, rx, ry, rz] of [
    [-11.5, 7.5, -14, 9, 18, 12],
    [10.5, 6.5, -18, 11, 16, 14],
    [2.5, 4.5, -24, 14, 13, 12],
    [-6.0, 9.0, -22, 10, 20, 12],
  ]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4, rx, ry, 7), cy > 7 ? rockMat : cliffMat);
    m.position.set(cx, cy - 1.5, cz);
    scene.add(m);
  }

  // ---------------- 120m CONCRETE HYDROELECTRIC DAM WALL (1 unit = 10m -> y=0..12) ----------------
  function makeConcreteTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#7c8592';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(42, 50, 62, 0.34)';
    g.lineWidth = 4;
    for (let x = 0; x <= 512; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
    }
    for (let y = 0; y <= 512; y += 64) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    }
    for (let i = 0; i < 420; i++) {
      const shade = 102 + ((i * 31) % 34);
      g.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade + 10}, 0.25)`;
      g.fillRect((i * 79) % 506, (i * 47) % 506, 6, 10);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 4);
    return t;
  }
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x8a94a2,
    map: makeConcreteTex(),
    roughness: 0.86,
    metalness: 0.08,
  });

  // Sloped Gravity Dam Wall profile: x=-7.5..x=-2.1 at top (y=12), battering out to x=-1.15 at base (y=0)
  const damShape = new THREE.Shape();
  damShape.moveTo(-7.5, -0.5);
  damShape.lineTo(-1.15, -0.5);
  damShape.lineTo(-1.15, 0.2);
  damShape.lineTo(-2.15, 12.0);
  damShape.lineTo(-7.5, 12.0);
  damShape.closePath();
  const damGeo = new THREE.ExtrudeGeometry(damShape, { depth: 7.5, bevelEnabled: false });
  damGeo.translate(0, 0, -3.75);
  const damWall = new THREE.Mesh(damGeo, concreteMat);
  damWall.castShadow = true;
  damWall.receiveShadow = true;
  scene.add(damWall);

  // Spillway piers & top crest road deck + safety yellow curb at top edge (-2.0, 12.0)
  const crestWalkway = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.35, 7.7),
    new THREE.MeshStandardMaterial({ color: 0x525d6d, roughness: 0.72, metalness: 0.18 })
  );
  crestWalkway.position.set(-2.35, 12.15, 0);
  scene.add(crestWalkway);

  const crestRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.28, 7.7),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.25 })
  );
  crestRail.position.set(-1.82, 12.42, 0);
  scene.add(crestRail);

  // Turbine intake portals at dam base
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.45 });
  for (let gz of [-1.8, 0.0, 1.8]) {
    const gMesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.4, 0.95), gateMat);
    gMesh.position.set(-1.22, 0.65, gz);
    scene.add(gMesh);
  }

  // Distance Buoys on Water (0m drop at x=-0.65, 20m at x=+1.35, 40m at x=+3.35)
  const buoyMat0 = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45, metalness: 0.15 });
  const buoyMat40 = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.40, metalness: 0.20 });
  const buoy0 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 16), buoyMat0);
  buoy0.position.set(-0.65, 0.16, 1.15);
  scene.add(buoy0);

  const buoy40 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.50, 16), buoyMat40);
  buoy40.position.set(3.35, 0.18, 1.15);
  scene.add(buoy40);

  // ---------------- BASKETBALL (PROCEDURAL PEBBLED ORANGE + BLACK RIBS) ----------------
  function makeBasketballTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#d95716';
    g.fillRect(0, 0, 512, 256);
    // Pebbles
    g.fillStyle = 'rgba(120, 35, 5, 0.22)';
    for (let i = 0; i < 900; i++) {
      g.fillRect((i * 73) % 510, (i * 41) % 254, 2, 2);
    }
    // Crisp black seams
    g.strokeStyle = '#18181b';
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke();
    g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
    g.beginPath(); g.moveTo(384, 0); g.lineTo(384, 256); g.stroke();
    g.beginPath();
    g.arc(128, 128, 86, -Math.PI * 0.42, Math.PI * 0.42);
    g.stroke();
    g.beginPath();
    g.arc(384, 128, 86, Math.PI * 0.58, Math.PI * 1.42);
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const ballGeo = new THREE.SphereGeometry(0.46, 32, 24);
  const ballMat = new THREE.MeshStandardMaterial({
    map: makeBasketballTex(),
    roughness: 0.52,
    metalness: 0.06,
  });
  const ball = new THREE.Mesh(ballGeo, ballMat);
  ball.castShadow = true;
  scene.add(ball);

  // ---------------- SWIRLING MAGNUS AIR-VORTEX RINGS ----------------
  const vortexGroup = new THREE.Group();
  const vortexRings = [];
  for (let k = 0; k < 4; k++) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: k % 2 === 0 ? 0x0ea5e9 : 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.62 + k * 0.14, 0.032, 10, 42, Math.PI * 1.45),
      ringMat
    );
    rMesh.rotation.x = (k - 1.5) * 0.18;
    rMesh.rotation.y = k * 0.35;
    vortexGroup.add(rMesh);
    vortexRings.push(rMesh);
  }
  scene.add(vortexGroup);

  // ---------------- TRAJECTORY RIBBONS (STRAIGHT 0m RED vs MAGNUS 40m CYAN) ----------------
  // Precompute 40-step curve for Magnus path & Straight drop path
  const N_PATH = 48;
  function getStraightPos(u) {
    const c = clamp(u, 0, 1);
    return new THREE.Vector3(-0.65, 12.5 * (1 - c * c), 0.40);
  }
  function getMagnusPos(u) {
    const c = clamp(u, 0, 1);
    // Smooth outward Magnus curve: starts falling straight, accelerates strongly outward to +3.35 (40m!)
    const x = -0.65 + 4.00 * Math.pow(c, 1.48);
    const y = 12.5 * (1 - Math.pow(c, 1.52)) + 0.95 * Math.sin(Math.PI * c);
    return new THREE.Vector3(x, Math.max(0.0, y), 0.40);
  }

  // Straight trail markers (dots)
  const straightDots = [];
  const dotGeo = new THREE.SphereGeometry(0.085, 10, 10);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 24; i++) {
    const d = new THREE.Mesh(dotGeo, dotMat);
    d.position.copy(getStraightPos(i / 23));
    d.visible = false;
    scene.add(d);
    straightDots.push(d);
  }

  // Magnus curved trail markers (dots)
  const magnusDots = [];
  const mDotGeo = new THREE.SphereGeometry(0.10, 12, 12);
  const mDotMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.90 });
  for (let i = 0; i < 32; i++) {
    const d = new THREE.Mesh(mDotGeo, mDotMat);
    d.position.copy(getMagnusPos(i / 31));
    d.visible = false;
    scene.add(d);
    magnusDots.push(d);
  }

  // Water splash crown droplets
  const SPLASH_N = 28;
  const splashPts = [];
  const spDropGeo = new THREE.SphereGeometry(0.09, 8, 8);
  const spDropMat = new THREE.MeshBasicMaterial({ color: 0xcbe7f5, transparent: true, opacity: 0.85 });
  for (let i = 0; i < SPLASH_N; i++) {
    const m = new THREE.Mesh(spDropGeo, spDropMat);
    m.visible = false;
    scene.add(m);
    splashPts.push(m);
  }

  function updateSplash(xHit, age) {
    const show = age >= 0 && age < 1.25;
    for (let i = 0; i < SPLASH_N; i++) {
      const m = splashPts[i];
      m.visible = show;
      if (show) {
        const ang = (i / SPLASH_N) * Math.PI * 2;
        const rad = 0.25 + age * 1.45;
        const vy = 2.6 + (i % 3) * 0.7;
        const y = Math.max(0.05, vy * age - 3.6 * age * age);
        m.position.set(xHit + Math.cos(ang) * rad, y, 0.4 + Math.sin(ang) * rad);
      }
    }
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    waterUniforms.uTime.value = t;

    let ballPos = new THREE.Vector3(-0.65, 12.5, 0.40);
    let spinRate = 0;
    let showVortex = false;
    let plainU = 0;
    let magnusU = 0;
    let splashX = -0.65;
    let splashAge = 99;

    if (t < T_PLAIN) {
      // Dynamic Frame 0 hook: Basketball ALREADY spinning furiously mid-flight cleanly below hook banner!
      const previewU = clamp(0.36 + ((t % 3.6) / 3.6) * 0.56, 0.36, 0.92);
      ballPos = getMagnusPos(previewU);
      spinRate = 24.0;
      showVortex = true;
      magnusU = previewU;
      plainU = previewU;
    } else if (t < T_SPIN) {
      // Drop straight non-spinning basketball down 120m wall -> splashes at 0m!
      const el = t - T_PLAIN;
      const dropDur = Math.max(1.8, (T_SPIN - T_PLAIN) * 0.72);
      plainU = clamp(el / dropDur, 0, 1);
      ballPos = getStraightPos(plainU);
      spinRate = 0.0;
      showVortex = false;
      if (el >= dropDur) {
        splashX = -0.65;
        splashAge = el - dropDur;
      }
    } else if (t < T_FLIGHT) {
      // Spin reveal close-up right at dam crest (-0.65, 12.4): flick backspin + swirl vortices!
      const el = t - T_SPIN;
      const spinBuild = easeOutCubic(el / 1.2);
      ballPos.set(-0.65, 12.45 - 0.15 * Math.sin(t * 2.5), 0.40);
      spinRate = 28.0 * spinBuild;
      showVortex = spinBuild > 0.12;
      plainU = 1.0; // Keep faint straight line for comparison
    } else {
      // Flight + Loop: Fast backspinning ball curves 40m horizontally outward & splashes!
      const el = t - T_FLIGHT;
      const flyDur = Math.max(2.6, (T_LOOP - T_FLIGHT) * 0.78);
      magnusU = clamp(el / flyDur, 0, 1);
      ballPos = getMagnusPos(magnusU);
      spinRate = 28.0;
      showVortex = magnusU < 0.98;
      plainU = 1.0;
      if (el >= flyDur) {
        splashX = 3.35;
        splashAge = el - flyDur;
      }
    }

    ball.position.copy(ballPos);
    // Backspin facing +X = counter-clockwise rotation around +Z axis!
    ball.rotation.z = t * spinRate;
    ball.rotation.y = 0.35;

    vortexGroup.visible = showVortex;
    vortexGroup.position.copy(ballPos);
    for (let k = 0; k < vortexRings.length; k++) {
      vortexRings[k].rotation.z = t * (8.0 + k * 2.5);
    }

    // Update trails
    for (let i = 0; i < straightDots.length; i++) {
      straightDots[i].visible = plainU > 0.05 && (i / (straightDots.length - 1)) <= plainU;
    }
    for (let i = 0; i < magnusDots.length; i++) {
      magnusDots[i].visible = magnusU > 0.05 && (i / (magnusDots.length - 1)) <= magnusU;
    }

    waterUniforms.uSplashPos.value.set(splashX, 0.4);
    waterUniforms.uSplashAge.value = splashAge;
    updateSplash(splashX, splashAge);

    // 3. Cinema Camera Choreography (all dam + 40m trajectory cleanly inside 9:16 10%..90% bounds!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();

    if (t < T_PLAIN) {
      const u = easeInOutCubic(t / T_PLAIN);
      camPos.set(1.2 - u * 0.2, 8.2 - u * 0.4, 27.5 - u * 1.0);
      camLook.set(0.6, 5.8, 0.0);
    } else if (t < T_SPIN) {
      // Track plain straight drop smoothly downward
      const u = clamp((t - T_PLAIN) / (T_SPIN - T_PLAIN), 0, 1);
      camPos.set(0.8, 9.5 - u * 4.5, 23.0);
      camLook.set(-0.2, 7.0 - u * 4.2, 0.0);
    } else if (t < T_FLIGHT) {
      // Dramatic close-up at top dam crest showing basketball seams + Magnus swirl rings!
      const u = easeOutCubic((t - T_SPIN) / 1.2);
      camPos.set(-0.35, 13.0, 5.2 - u * 0.7);
      camLook.set(-0.65, 12.35, 0.40);
    } else if (t < T_LOOP) {
      // Pull wide & follow 40m horizontal flight across the sunlit canyon!
      const u = easeOutCubic((t - T_FLIGHT) / 1.35);
      camPos.set(0.8 + u * 0.8, 8.2 - u * 1.4, 18.0 + u * 9.5);
      camLook.set(0.9 + u * 0.4, 6.2 - u * 1.4, 0.2);
    } else {
      // Wide comparison framing both 0m straight line and 40m Magnus curve!
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(1.6 - u * 0.4, 6.8 + u * 1.2, 27.5 + u * 1.5);
      camLook.set(1.1, 4.8 + u * 0.8, 0.0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.14);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '120m DAM DROP',
      line2: 'TINY SPIN = 40m FLIGHT?',
      accent: '#F97316',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'DROP MODE';
      let val = 'PLAIN vs BACKSPIN';
      let col = '#F97316';
      if (t >= T_PLAIN && t < T_SPIN) {
        title = 'NO SPIN DROP';
        val = '0m STRAIGHT DOWN';
        col = '#EF4444';
      } else if (t >= T_SPIN && t < T_FLIGHT) {
        title = 'BACKSPIN FLICK';
        val = 'MAGNUS LIFT ON';
        col = '#0284C7';
      } else if (t >= T_FLIGHT) {
        const dist = Math.round(40 * clamp((ballPos.x + 0.65) / 4.0, 0, 1));
        title = 'HORIZONTAL DRIFT';
        val = `${dist}m OUTWARD`;
        col = '#0284C7';
      }
      V3Hud.drawCornerReadout(stage, 'magnus-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (t >= T_SPIN && t < T_FLIGHT) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(-0.65, 13.0, 0.4), {
        id: 'pin-vortex',
        label: 'AIR VORTEX PUSH',
        accent: '#0284C7',
        ox: 30,
        oy: -100,
        minY: 360,
      });
    } else if (t >= T_FLIGHT && magnusU > 0.7) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(3.35, 0.45, 1.15), {
        id: 'pin-40m',
        label: '40m AWAY!',
        accent: '#0284C7',
        ox: -40,
        oy: -110,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
