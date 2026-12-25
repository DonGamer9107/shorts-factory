/* v3-03-straight-pipeline-snap — Sunlit GLSL Desert Sky + Thermal Expansion Shear Explosion vs Omega U-Loop */
window.V2Scene = function (DATA) {
  const { clamp, easeOutCubic, easeInOutCubic } = V3Hud;

  const FPS = 30;
  const TOTAL_DUR = DATA.duration_s || 19.0;
  const FRAMES = Math.round(TOTAL_DUR * FPS);
  window.FPS = FPS;
  window.FRAMES = FRAMES;
  window.CUES = DATA.beats || [];

  const phrases = V3Hud.buildCaptionPhrases(DATA.words || [], 0.50);
  const B = {};
  (DATA.beats || []).forEach((b) => { B[b.id] = b; });
  const T_HEAT = B.heat_surge ? B.heat_surge.start : 4.6;
  const T_SNAP = B.bolt_snap ? B.bolt_snap.start + 0.85 : 9.4;
  const T_OMEGA = B.omega_flex ? B.omega_flex.start : 12.2;
  const T_LOOP = B.loop ? B.loop.start : 15.8;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xe2b88e, 0.015);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    useBloom: false, // Razor-clean photoreal PBR daylight reflections with zero hazy glare halo!
    envIntensity: 0.65,
    exposure: 0.94,
  });

  // ---------------- GLSL DAYLIGHT DESERT SKY DOME ----------------
  const skyGeo = new THREE.SphereGeometry(65, 32, 24);
  const skyUniforms = {
    uHeat: { value: 0.0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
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
      uniform float uHeat;
      varying vec3 vPos;
      void main() {
        float h = clamp(normalize(vPos).y, -0.1, 1.0);
        vec3 zenith = mix(vec3(0.14, 0.42, 0.85), vec3(0.11, 0.36, 0.78), uHeat);
        vec3 horizon = mix(vec3(0.68, 0.84, 0.96), vec3(0.95, 0.76, 0.56), uHeat);
        vec3 col = mix(horizon, zenith, pow(max(0.0, h), 0.48));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // ---------------- SUNLIT DESERT LIGHTING ----------------
  const hemi = new THREE.HemisphereLight(0x9fd0ff, 0x9c6b45, 1.25);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight(0xffedd5, 2.25);
  sunLight.position.set(6, 13, 8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -8; sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 8; sunLight.shadow.camera.bottom = -8;
  scene.add(sunLight);

  // Sculpted Warm Desert Sandstone Ground & Horizon Dunes
  function makeSandTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#c27b4b';
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(130, 74, 38, 0.28)';
    for (let i = 0; i < 40; i++) {
      g.fillRect((i * 53) % 500, (i * 29) % 500, 60, 8);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = 1000;
    t.repeat.set(10, 10);
    return t;
  }

  const desertFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70, 48, 48),
    new THREE.MeshStandardMaterial({ color: 0xc98252, map: makeSandTex(), roughness: 0.90, metalness: 0.04 })
  );
  desertFloor.rotation.x = -Math.PI / 2;
  desertFloor.position.y = -0.25;
  desertFloor.receiveShadow = true;
  scene.add(desertFloor);

  // Background Red-Rock Mesa Ridges
  const mesaMat = new THREE.MeshStandardMaterial({ color: 0x9e5332, roughness: 0.92, metalness: 0.04 });
  for (let [mx, mw, mh, mz] of [[-5.5, 4.5, 3.2, -10.5], [0.4, 5.2, 2.4, -12.0], [5.8, 4.8, 3.8, -11.0]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(mw * 0.45, mw * 0.72, mh, 7), mesaMat);
    m.position.set(mx, mh * 0.42 - 0.25, mz);
    scene.add(m);
  }

  // ---------------- CONCRETE ANCHOR PIERS (LEFT & RIGHT CLAMPS) ----------------
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78, metalness: 0.14 });
  const X_CLAMP_L = -2.45, X_CLAMP_R = 2.45, PIPE_Y = 0.85;
  function buildClampPier(xPos) {
    const g = new THREE.Group();
    g.position.set(xPos, PIPE_Y, 0);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 1.25), pierMat);
    pier.position.y = -0.45;
    pier.castShadow = true;
    pier.receiveShadow = true;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.28, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.82 })
    );
    collar.rotation.z = Math.PI / 2;
    g.add(pier, collar);
    scene.add(g);
    return g;
  }
  buildClampPier(X_CLAMP_L);
  buildClampPier(X_CLAMP_R);

  // ---------------- FLYING SHEARED STEEL BOLTS + SPARK EXPLOSION ----------------
  const boltGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.18, 6);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  const bolts = [];
  for (let side of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      const b = new THREE.Mesh(boltGeo, boltMat);
      b.castShadow = true;
      scene.add(b);
      bolts.push({
        mesh: b,
        bx: side * 2.45,
        by: PIPE_Y + Math.sin(ang) * 0.31,
        bz: Math.cos(ang) * 0.31,
        vx: side * (0.4 + 0.35 * (k % 3)),
        vy: 3.5 + 1.8 * (k % 3),
        vz: Math.cos(ang) * 2.4,
      });
    }
  }

  const SPARK_N = 48;
  const spPos = new Float32Array(SPARK_N * 3);
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const sparks = new THREE.Points(
    spGeo,
    new THREE.PointsMaterial({ color: 0xf97316, size: 0.11, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
  );
  scene.add(sparks);

  // ---------------- DYNAMIC MORPHING STRAIGHT vs OMEGA (Ω) BENT PIPELINE ----------------
  // Custom GLSL Thermal Steel material so pipe heats up visibly from steel silver -> crimson thermal stress -> cool emerald relief!
  const pipeUniforms = {
    uThermal: { value: 0.0 },
    uSafe: { value: 0.0 },
  };
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x7b8b9e,
    emissive: 0x000000,
    roughness: 0.28,
    metalness: 0.84,
  });

  // Procedural deformable segmented steel pipeline along X_CLAMP_L -> X_CLAMP_R
  const SEG_N = 52;
  const ringSegs = 16;
  const pipeGeo = new THREE.CylinderGeometry(0.24, 0.24, 1, ringSegs, SEG_N, false);
  // Keep vertex grid handy to rebuild spine cleanly per frame without GC churn!
  const basePos = pipeGeo.attributes.position.array.slice();
  const pipeMesh = new THREE.Mesh(pipeGeo, pipeMat);
  pipeMesh.castShadow = true;
  pipeMesh.receiveShadow = true;
  scene.add(pipeMesh);

  function updatePipeSpine(mode, thermalStress, snapProgress, omegaFlex) {
    // Cylinder starts oriented along Y in [-0.5 .. +0.5]; map yFrac in [0..1] along X_CLAMP_L..X_CLAMP_R
    const pos = pipeGeo.attributes.position.array;
    const norm = pipeGeo.attributes.normal.array;
    for (let i = 0; i < pos.length / 3; i++) {
      const ox = basePos[i * 3 + 0];
      const oy = basePos[i * 3 + 1]; // -0.5 .. +0.5 along pipe axis
      const oz = basePos[i * 3 + 2];
      const u = clamp(oy + 0.5, 0, 1);

      let cx = X_CLAMP_L + u * (X_CLAMP_R - X_CLAMP_L);
      let cy = PIPE_Y;
      let cz = 0;
      let tangX = 1, tangY = 0, tangZ = 0;

      if (mode === 'straight') {
        // Buckle violently upward into sharp V-kink when bolts snap!
        const kink = snapProgress * 1.45 * Math.sin(Math.PI * u) * (1 + 0.35 * Math.cos(Math.PI * u * 2));
        // Add tiny sharp center fold at u=0.5
        const centerV = snapProgress * 0.45 * Math.max(0, 1 - Math.abs(u - 0.5) * 4.5);
        cy += kink + centerV;
        const dKink = snapProgress * 1.45 * Math.PI * Math.cos(Math.PI * u) / (X_CLAMP_R - X_CLAMP_L);
        tangY = dKink;
      } else {
        // OMEGA (Ω) SIDEWAYS U-BEND EXPANSION LOOP jutting horizontally in +Z safely!
        // Smooth flat-top bump in center u in [0.28..0.72]
        const loopWindow = Math.exp(-Math.pow((u - 0.5) / 0.16, 4));
        const loopDepth = 1.45 + omegaFlex * 0.52; // Swells harmlessly outward in Z!
        cz += loopWindow * loopDepth;
        const dZ = loopWindow * (-4 * Math.pow((u - 0.5) / 0.16, 3) / (0.16 * (X_CLAMP_R - X_CLAMP_L))) * loopDepth;
        tangZ = dZ;
      }

      // Compute orthogonal tangent frame around spine (rotate cross-section ox, oz around tangent)
      const tLen = Math.hypot(tangX, tangY, tangZ) || 1;
      const tx = tangX / tLen, ty = tangY / tLen, tz = tangZ / tLen;
      // Local up ~ (0, 1, 0), side = cross(t, up)
      let sx = ty * 0 - tz * 1, sy = tz * 0 - tx * 0, sz = tx * 1 - ty * 0;
      const sLen = Math.hypot(sx, sy, sz) || 1;
      sx /= sLen; sy /= sLen; sz /= sLen;
      const ux = sy * tz - sz * ty;
      const uy = sz * tx - sx * tz;
      const uz = sx * ty - sy * tx;

      pos[i * 3 + 0] = cx + ux * ox + sx * oz;
      pos[i * 3 + 1] = cy + uy * ox + sy * oz;
      pos[i * 3 + 2] = cz + uz * ox + sz * oz;
    }
    pipeGeo.attributes.position.needsUpdate = true;
    pipeGeo.computeVertexNormals();
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    const heatU = t < 2.4
      ? 0.25 + 0.55 * Math.max(0, Math.sin(t * 2.2)) // Tease red thermal stress immediately in muted Frame 0..2s!
      : t < T_OMEGA
      ? clamp((t - T_HEAT) / (T_SNAP - T_HEAT), 0, 1)
      : 0.75 + 0.25 * Math.sin(t * 2.0);
    skyUniforms.uHeat.value = heatU;

    const mode = t < T_OMEGA ? 'straight' : 'omega';
    const snapU = mode === 'straight' ? easeOutCubic((t - T_SNAP) / 0.35) : 0;
    const omegaFlex = mode === 'omega' ? easeOutCubic((t - T_OMEGA - 0.55) / 1.5) : 0;

    // Color thermal shift on brushed industrial steel pipe
    const cSilver = new THREE.Color(0x7b8b9e);
    const cDangerRed = new THREE.Color(0xdc2626);
    const cReliefCyan = new THREE.Color(0x0ea5e9);
    if (mode === 'straight') {
      pipeMat.color.copy(cSilver).lerp(cDangerRed, heatU * 0.92);
      pipeMat.emissive.copy(cDangerRed);
      pipeMat.emissiveIntensity = heatU * 0.38;
    } else {
      pipeMat.color.copy(cSilver).lerp(cReliefCyan, 0.42 * omegaFlex + 0.25);
      pipeMat.emissive.setHex(0x0284c7);
      pipeMat.emissiveIntensity = 0.16 * omegaFlex;
    }

    updatePipeSpine(mode, heatU, snapU, omegaFlex);

    // Flying sheared bolts + explosion sparks on Snap!
    const boltFlight = mode === 'straight' ? clamp(t - T_SNAP, 0, 2.5) : 0;
    bolts.forEach((b) => {
      b.mesh.visible = true;
      if (boltFlight > 0) {
        b.mesh.position.set(
          b.bx + b.vx * boltFlight,
          Math.max(-0.2, b.by + b.vy * boltFlight - 4.9 * boltFlight * boltFlight),
          b.bz + b.vz * boltFlight
        );
        b.mesh.rotation.set(boltFlight * 8, boltFlight * 6, boltFlight * 5);
      } else {
        b.mesh.position.set(b.bx, b.by, b.bz);
        b.mesh.rotation.set(0, 0, 0);
      }
    });

    const spA = mode === 'straight' && boltFlight > 0 ? Math.max(0, 1 - boltFlight / 0.9) : 0;
    sparks.material.opacity = spA;
    if (spA > 0.02) {
      const arr = spGeo.attributes.position.array;
      for (let k = 0; k < SPARK_N; k++) {
        const side = k % 2 === 0 ? -1 : 1;
        const a = k * 1.9;
        const r = boltFlight * (2.2 + (k % 5) * 0.6);
        arr[k * 3 + 0] = side * 2.45 + Math.cos(a) * r * 0.6;
        arr[k * 3 + 1] = PIPE_Y + Math.abs(Math.sin(a * 1.3)) * r - 3.5 * boltFlight * boltFlight;
        arr[k * 3 + 2] = Math.sin(a) * r;
      }
      spGeo.attributes.position.needsUpdate = true;
    }

    // Damped Camera Recoil Shake at Snap Impact + Clean 9:16 Desert Framing
    const shake = (mode === 'straight' && boltFlight > 0 && boltFlight < 0.65)
      ? Math.sin(boltFlight * 58) * 0.14 * (1 - boltFlight / 0.65)
      : 0;

    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 0.75, 0);

    if (t < T_OMEGA) {
      const u = easeInOutCubic(t / T_OMEGA);
      camPos.set(-0.6 + u * 0.8 + shake, 3.2 - u * 0.4 + shake * 0.7, 13.8 - u * 2.4);
      camLook.set(0.0, 0.8 + snapU * 0.4, 0.0);
    } else if (t < T_LOOP) {
      // Orbit smoothly higher & slightly +Z to reveal the sideways Omega (Ω) U-loop bending out cleanly!
      const u = easeOutCubic((t - T_OMEGA) / 1.4);
      camPos.set(0.2 - u * 0.4, 2.8 + u * 2.8, 11.4 + u * 0.8);
      camLook.set(0.0, 0.75, 0.55 * u);
    } else {
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(-0.2 - u * 0.4, 5.6 - u * 2.4, 12.2 + u * 1.6);
      camLook.set(0.0, 0.75, 0.55 * (1 - u));
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.18);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'STRAIGHT vs BENT STEEL',
      line2: 'WHICH SURVIVES 40°C?',
      accent: '#F59E0B',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      const deg = Math.round(14 + 34 * heatU);
      const status = mode === 'straight'
        ? (snapU > 0.2 ? 'BUCKLED!' : `${deg}°C STRESS`)
        : `${deg}°C FLEX OK`;
      const col = mode === 'straight' ? '#F87171' : '#22D3EE';
      V3Hud.drawCornerReadout(stage, 'temp-hud', mode === 'straight' ? 'STRAIGHT PIPE' : 'U-BEND LOOP', status, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    if (mode === 'straight' && snapU > 0.15) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, PIPE_Y + 1.5, 0), {
        id: 'pin-snap',
        label: 'BOLTS SHEARED!',
        accent: '#EF4444',
        ox: 0,
        oy: -80,
        minY: 360,
      });
    } else if (mode === 'omega') {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0, PIPE_Y + 0.15, 1.65), {
        id: 'pin-omega',
        label: 'U-BEND ABSORBS HEAT',
        accent: '#22D3EE',
        ox: 0,
        oy: -95,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
