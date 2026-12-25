/* v3-21-submarine-crushing-depth — Deep Ocean GLSL Column + Sunbeams + Capsule Sub 400m Buckling Implosion */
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
  const T_DIVE = beatStart('dive', 4.5);
  const T_STRESS = beatStart('stress', 9.0);
  const T_IMPLODE = beatStart('implode', 13.5);
  const T_LOOP = beatStart('loop', 18.0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04182b, 0.022);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.24,
    bloomRadius: 0.36,
    bloomThreshold: 0.86,
    envIntensity: 0.70,
  });

  // ---------------- GLSL VOLUMETRIC DEEP OCEAN WATER COLUMN ----------------
  const oceanUniforms = {
    uDepthNorm: { value: 0.0 },
    uTime: { value: 0.0 },
    uFlash: { value: 0.0 },
  };
  const oceanDome = new THREE.Mesh(
    new THREE.SphereGeometry(60, 32, 24),
    new THREE.ShaderMaterial({
      uniforms: oceanUniforms,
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
        uniform float uDepthNorm;
        uniform float uTime;
        uniform float uFlash;
        varying vec3 vPos;
        void main() {
          vec3 dir = normalize(vPos);
          float y = clamp(dir.y, -1.0, 1.0);
          float h = clamp(y * 0.5 + 0.5, 0.0, 1.0);

          vec3 topShallow = vec3(0.08, 0.46, 0.66);
          vec3 botShallow = vec3(0.015, 0.12, 0.26);
          vec3 topDeep = vec3(0.018, 0.08, 0.18);
          vec3 botDeep = vec3(0.004, 0.014, 0.045);

          vec3 topCol = mix(topShallow, topDeep, uDepthNorm);
          vec3 botCol = mix(botShallow, botDeep, uDepthNorm);
          vec3 col = mix(botCol, topCol, pow(h, 0.75));

          // Subtle sun-caustic shimmer in upper water column
          float sunMask = smoothstep(0.45, 0.95, h) * (1.0 - smoothstep(0.15, 0.85, uDepthNorm));
          float caustic = 0.5 + 0.5 * sin(dir.x * 11.0 + uTime * 1.3) * sin(dir.z * 9.0 - uTime * 1.1);
          col += vec3(0.12, 0.34, 0.46) * sunMask * caustic * 0.45;

          // Brief cyan-white implosion pressure wave flash
          col += vec3(0.42, 0.72, 0.95) * uFlash * 0.40;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  scene.add(oceanDome);

  // ---------------- OCEAN LIGHTING ----------------
  const sunLight = new THREE.DirectionalLight(0x8be9ff, 2.2);
  sunLight.position.set(3, 14, 5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  scene.add(sunLight);

  const hemi = new THREE.HemisphereLight(0x38bdf8, 0x041224, 0.95);
  scene.add(hemi);

  const headLight = new THREE.PointLight(0xfef08a, 4.5, 9, 1.5);
  scene.add(headLight);

  const implosionLight = new THREE.PointLight(0x7dd3fc, 0.0, 14, 1.4);
  scene.add(implosionLight);

  // ---------------- 3D VOLUMETRIC SUNBEAMS (GOD RAYS) ----------------
  const beamMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.36 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalV = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewDir;
      void main() {
        float edge = pow(abs(dot(vNormalV, vViewDir)), 1.4);
        float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
        float shimmer = 0.78 + 0.22 * sin(vUv.x * 12.56 + uTime * 0.9);
        float alpha = edge * vert * shimmer * uOpacity;
        gl_FragColor = vec4(vec3(0.38, 0.84, 0.98), alpha);
      }
    `,
  });

  const sunbeams = [];
  const beamSpecs = [
    [-2.4, 4.5, -3.5, 0.22],
    [-0.9, 4.8, -2.5, 0.16],
    [0.7, 4.6, -4.0, 0.19],
    [2.3, 4.4, -3.0, 0.21],
    [-1.6, 4.2, -5.5, 0.15],
    [1.6, 4.2, -5.0, 0.18],
  ];
  beamSpecs.forEach(([bx, by, bz, tilt]) => {
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 1.15, 16, 16, 1, true), beamMat);
    bm.position.set(bx, by, bz);
    bm.rotation.z = tilt;
    scene.add(bm);
    sunbeams.push(bm);
  });

  // ---------------- ASCENDING MARINE SNOW & DEPTH TICK RINGS ----------------
  const SNOW_N = 420;
  const snowBase = new Float32Array(SNOW_N * 3);
  const snowPos = new Float32Array(SNOW_N * 3);
  for (let i = 0; i < SNOW_N; i++) {
    const a = (i * 1.6180339) % 1;
    snowBase[i * 3 + 0] = (Math.sin(i * 17.3) * 4.8);
    snowBase[i * 3 + 1] = ((i / SNOW_N) * 16.0 - 8.0);
    snowBase[i * 3 + 2] = -1.5 + Math.cos(i * 23.7) * 4.2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.055, transparent: true, opacity: 0.55 })
  );
  scene.add(snowPoints);

  // Subtle horizontal depth-marker tick dashes along left & right water column
  const depthMarks = [];
  const markMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 });
  for (let m = 0; m < 10; m++) {
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.024, 0.02), markMat);
    const barR = barL.clone();
    scene.add(barL, barR);
    depthMarks.push({ barL, barR, offset: m * 1.6 });
  }

  // ---------------- METALLIC CAPSULE SUBMARINE WITH DEFORMABLE HULL ----------------
  const subGroup = new THREE.Group();
  subGroup.position.set(0, 0.55, 0);
  scene.add(subGroup);

  // Build parametric capsule BufferGeometry along X in [-1.55 .. +1.55], radius 0.48
  const AXIAL = 52;
  const RADIAL = 40;
  const HALF_BODY = 1.05;
  const CAP_R = 0.48;
  const totalLen = HALF_BODY * 2 + CAP_R * 2; // 3.06m

  const hullGeo = new THREE.BufferGeometry();
  const vCount = (AXIAL + 1) * (RADIAL + 1);
  const hullPos = new Float32Array(vCount * 3);
  const hullBase = new Float32Array(vCount * 3);
  const hullTheta = new Float32Array(vCount);
  const hullXFrac = new Float32Array(vCount);
  const hullCols = new Float32Array(vCount * 3);
  const hullIndices = [];

  for (let ix = 0; ix <= AXIAL; ix++) {
    const u = ix / AXIAL; // 0 (stern) -> 1 (bow)
    const xRaw = - (HALF_BODY + CAP_R) + u * totalLen;
    let xPos = xRaw;
    let rad = CAP_R;
    if (xRaw < -HALF_BODY) {
      const dx = (xRaw + HALF_BODY) / CAP_R; // -1 .. 0
      rad = CAP_R * Math.sqrt(Math.max(0.0, 1 - dx * dx));
    } else if (xRaw > HALF_BODY) {
      const dx = (xRaw - HALF_BODY) / CAP_R; // 0 .. 1
      rad = CAP_R * Math.sqrt(Math.max(0.0, 1 - dx * dx));
    }

    for (let ir = 0; ir <= RADIAL; ir++) {
      const v = ir / RADIAL;
      const th = v * Math.PI * 2;
      const idx = ix * (RADIAL + 1) + ir;
      const y = Math.cos(th) * rad;
      const z = Math.sin(th) * rad;
      hullBase[idx * 3 + 0] = xPos;
      hullBase[idx * 3 + 1] = y;
      hullBase[idx * 3 + 2] = z;
      hullPos[idx * 3 + 0] = xPos;
      hullPos[idx * 3 + 1] = y;
      hullPos[idx * 3 + 2] = z;
      hullTheta[idx] = th;
      hullXFrac[idx] = u;
      hullCols[idx * 3 + 0] = 0.72;
      hullCols[idx * 3 + 1] = 0.78;
      hullCols[idx * 3 + 2] = 0.85;
    }
  }
  for (let ix = 0; ix < AXIAL; ix++) {
    for (let ir = 0; ir < RADIAL; ir++) {
      const a = ix * (RADIAL + 1) + ir;
      const b = (ix + 1) * (RADIAL + 1) + ir;
      const c = (ix + 1) * (RADIAL + 1) + ir + 1;
      const d = ix * (RADIAL + 1) + ir + 1;
      hullIndices.push(a, b, d, b, c, d);
    }
  }
  hullGeo.setAttribute('position', new THREE.BufferAttribute(hullPos, 3));
  hullGeo.setAttribute('color', new THREE.BufferAttribute(hullCols, 3));
  hullGeo.setIndex(hullIndices);
  hullGeo.computeVertexNormals();

  const hullMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.28,
    metalness: 0.86,
  });
  const hullMesh = new THREE.Mesh(hullGeo, hullMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  subGroup.add(hullMesh);

  // Conning tower sail (ExtrudeGeometry fin) + periscope
  const sailShape = new THREE.Shape();
  sailShape.moveTo(-0.36, -0.09);
  sailShape.lineTo(0.32, -0.07);
  sailShape.quadraticCurveTo(0.42, 0, 0.32, 0.07);
  sailShape.lineTo(-0.36, 0.09);
  sailShape.closePath();
  const sailGeo = new THREE.ExtrudeGeometry(sailShape, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 });
  sailGeo.rotateX(Math.PI / 2);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.30, metalness: 0.84 });
  const sail = new THREE.Mesh(sailGeo, sailMat);
  sail.position.set(0.15, 0.72, 0);
  sail.castShadow = true;
  subGroup.add(sail);

  // Glowing forward viewport dome
  const viewportMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0xfef08a,
    emissiveIntensity: 0.9,
    roughness: 0.12,
    metalness: 0.2,
  });
  const viewport = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), viewportMat);
  viewport.position.set(1.42, 0.02, 0);
  subGroup.add(viewport);

  // Stern stabilizers + spinning 5-blade bronze propeller
  const finGeo = new THREE.BoxGeometry(0.28, 0.78, 0.036);
  const finV = new THREE.Mesh(finGeo, sailMat);
  finV.position.set(-1.32, 0, 0);
  const finH = new THREE.Mesh(finGeo, sailMat);
  finH.position.set(-1.32, 0, 0);
  finH.rotation.x = Math.PI / 2;
  subGroup.add(finV, finH);

  const propGroup = new THREE.Group();
  propGroup.position.set(-1.58, 0, 0);
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.24, metalness: 0.90 });
  const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.18, 14), bronzeMat);
  propHub.rotation.z = Math.PI / 2;
  propGroup.add(propHub);
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.08), bronzeMat);
    const a = (b / 5) * Math.PI * 2;
    blade.position.set(0, Math.cos(a) * 0.14, Math.sin(a) * 0.14);
    blade.rotation.x = a;
    blade.rotation.y = 0.42;
    propGroup.add(blade);
  }
  subGroup.add(propGroup);

  // ---------------- RADIAL INWARD HYDROSTATIC PRESSURE ARROWS ----------------
  const pressureArrows = [];
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 });
  const arrowHeadGeo = new THREE.CylinderGeometry(0, 0.075, 0.18, 12);
  const arrowShaftGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.28, 10);
  for (let k = 0; k < 12; k++) {
    const ax = -0.9 + (k % 4) * 0.6;
    const ang = Math.floor(k / 4) * ((Math.PI * 2) / 3) + (k % 4) * 0.55;
    const g = new THREE.Group();
    // Point +Y inward along +Z after lookAt + rotateX(+PI/2)
    const head = new THREE.Mesh(arrowHeadGeo, arrowMat);
    head.position.y = 0.14;
    const shaft = new THREE.Mesh(arrowShaftGeo, arrowMat);
    shaft.position.y = -0.08;
    g.add(head, shaft);
    scene.add(g);
    pressureArrows.push({ g, ax, ang });
  }

  // ---------------- IMPLOSION SHOCK RING & 180-BUBBLE CAVITATION BURST ----------------
  const shockSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
  );
  shockSphere.position.copy(subGroup.position);
  scene.add(shockSphere);

  const BUB_N = 180;
  const bubGeo = new THREE.SphereGeometry(0.055, 10, 8);
  const bubMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.78,
    roughness: 0.08,
    metalness: 0.1,
  });
  const bubMesh = new THREE.InstancedMesh(bubGeo, bubMat, BUB_N);
  const bubSeeds = [];
  for (let i = 0; i < BUB_N; i++) {
    const th = (i * 2.39996) % (Math.PI * 2);
    const phi = Math.acos(1 - 2 * ((i + 0.5) / BUB_N));
    bubSeeds.push({
      dx: Math.sin(phi) * Math.cos(th),
      dy: Math.cos(phi),
      dz: Math.sin(phi) * Math.sin(th),
      spd: 1.5 + (i % 7) * 0.45,
      sc: 0.5 + (i % 5) * 0.32,
      ox: ((i % 9) - 4) * 0.24,
    });
  }
  scene.add(bubMesh);

  // ---------------- SOLID STEEL HEX BOLT (FOR BEAT 5 LOOP COMPARISON) ----------------
  const boltGroup = new THREE.Group();
  const hexHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.16, 6),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.20, metalness: 0.94 })
  );
  hexHead.position.y = 0.26;
  const boltShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.56, 18),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.26, metalness: 0.92 })
  );
  boltShaft.position.y = -0.06;
  boltGroup.add(hexHead, boltShaft);
  boltGroup.visible = false;
  scene.add(boltGroup);

  const dummy = new THREE.Object3D();

  function updateHullDeform(dimpleAmt, crushAmt, t) {
    const pos = hullGeo.attributes.position.array;
    const col = hullGeo.attributes.color.array;
    for (let i = 0; i < vCount; i++) {
      const bx = hullBase[i * 3 + 0];
      const by = hullBase[i * 3 + 1];
      const bz = hullBase[i * 3 + 2];
      const th = hullTheta[i];
      const u = hullXFrac[i];

      // Axial envelope focused across cylindrical pressure chamber (u in 0.16 .. 0.84)
      const axBell = Math.exp(-Math.pow((u - 0.50) / 0.26, 2));

      // Localized 1mm dimple flaw on upper-front starboard flank
      const dAng = Math.atan2(Math.sin(th - 0.65), Math.cos(th - 0.65));
      const dimple = dimpleAmt * 0.24 * Math.exp(-Math.pow((u - 0.55) / 0.14, 2)) * Math.exp(-Math.pow(dAng / 0.52, 2));

      // Catastrophic 20ms inward radial buckling collapse (lobar star-fold cos(3*th) + cos(4*th))
      const buckleLobes = 0.68 + 0.24 * Math.cos(3 * th + 0.5) + 0.12 * Math.cos(4 * th - 0.4);
      const radialCollapse = clamp(crushAmt * axBell * buckleLobes + dimple, 0, 0.88);
      const rScale = 1 - radialCollapse;

      pos[i * 3 + 0] = bx * (1 - 0.08 * crushAmt);
      pos[i * 3 + 1] = by * rScale;
      pos[i * 3 + 2] = bz * rScale;

      // Color heatmap: brushed titanium -> amber/red stress on dimple -> dark crumpled hull
      const stressMask = clamp(dimple * 5.0 + crushAmt * axBell * 0.85, 0, 1);
      const flashPulse = dimpleAmt > 0.05 && crushAmt < 0.1 ? 0.5 + 0.5 * Math.sin(t * 16) : 1.0;
      const r = 0.72 + stressMask * 0.26 * flashPulse - crushAmt * 0.25;
      const g = 0.78 - stressMask * 0.56 - crushAmt * 0.22;
      const b = 0.85 - stressMask * 0.68 - crushAmt * 0.18;
      col[i * 3 + 0] = clamp(r, 0.15, 1.0);
      col[i * 3 + 1] = clamp(g, 0.15, 1.0);
      col[i * 3 + 2] = clamp(b, 0.18, 1.0);
    }
    hullGeo.attributes.position.needsUpdate = true;
    hullGeo.attributes.color.needsUpdate = true;
    hullGeo.computeVertexNormals();
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;

    // Depth profile: 100m at Frame 0 -> 400m at T_STRESS..T_IMPLODE
    let depthM;
    if (t < T_DIVE) {
      depthM = 95 + 45 * (t / T_DIVE);
    } else if (t < T_STRESS) {
      depthM = 140 + 220 * easeInOutCubic((t - T_DIVE) / (T_STRESS - T_DIVE));
    } else if (t < T_IMPLODE) {
      depthM = 360 + 40 * easeOutCubic((t - T_STRESS) / (T_IMPLODE - T_STRESS));
    } else {
      depthM = 400 + Math.min(25, (t - T_IMPLODE) * 4.5);
    }

    const depthNorm = clamp((depthM - 95) / 305, 0, 1);
    oceanUniforms.uDepthNorm.value = depthNorm;
    oceanUniforms.uTime.value = t;

    // Dim volumetric sunbeams smoothly as sub dives past sunlit zone
    const beamAlpha = clamp(1 - (depthM - 100) / 180, 0, 1) * 0.34;
    beamMat.uniforms.uTime.value = t;
    beamMat.uniforms.uOpacity.value = beamAlpha;
    sunLight.intensity = 2.2 - 1.45 * depthNorm;

    // Ascending marine snow & depth marks
    const scrollDist = depthM * 0.085;
    const sArr = snowGeo.attributes.position.array;
    for (let i = 0; i < SNOW_N; i++) {
      sArr[i * 3 + 0] = snowBase[i * 3 + 0];
      sArr[i * 3 + 1] = ((snowBase[i * 3 + 1] + scrollDist + 80) % 16) - 8;
      sArr[i * 3 + 2] = snowBase[i * 3 + 2];
    }
    snowGeo.attributes.position.needsUpdate = true;

    depthMarks.forEach((dm) => {
      const my = ((dm.offset + scrollDist + 80) % 16) - 8;
      dm.barL.position.set(-2.2, my, -0.5);
      dm.barR.position.set(2.2, my, -0.5);
    });

    // Submarine descent motion + stress dimple + 20ms buckling implosion!
    const dimpleAmt = t < 2.2
      ? 0.12 * Math.max(0, Math.sin(t * 2.5))
      : t >= T_STRESS
      ? clamp((t - T_STRESS) / 1.4, 0, 1)
      : 0;
    const dtImp = t - T_IMPLODE;
    const crushAmt = dtImp >= 0 ? easeOutCubic(dtImp / 0.14) : 0;

    updateHullDeform(dimpleAmt, crushAmt, t);

    const subPitch = dtImp < 0 ? -0.14 + 0.03 * Math.sin(t * 1.4) : -0.14 - 0.18 * clamp(dtImp / 1.5, 0, 1);
    const subSway = dtImp < 0 ? 0.04 * Math.sin(t * 1.8) : 0.02 * Math.sin(t * 3.0);
    subGroup.position.set(t >= T_LOOP ? -0.65 * easeOutCubic((t - T_LOOP) / 1.2) : 0, 0.55 + subSway - crushAmt * 0.15, 0);
    subGroup.rotation.set(0.06 * Math.sin(t * 1.1), 0.32 + (t >= T_DIVE && dtImp < 0 ? 0.12 * Math.sin(t * 0.5) : 0), subPitch);
    propGroup.rotation.x = t * (dtImp < 0 ? 22.0 : 2.0);
    sail.scale.y = 1 - 0.35 * crushAmt;
    sail.position.y = 0.72 - 0.36 * crushAmt;
    sail.rotation.z = -0.14 * crushAmt;
    viewportMat.emissiveIntensity = dtImp < 0 ? 0.9 : Math.max(0.0, 0.9 - dtImp * 3.0);
    headLight.position.set(subGroup.position.x + 1.8, subGroup.position.y + 0.1, 0.6);
    headLight.intensity = dtImp < 0 ? 4.5 : Math.max(0.0, 4.5 - dtImp * 8.0);

    // Implosion shockwave flash + 180-bubble burst
    const flashEnv = dtImp >= 0 && dtImp < 0.45 ? Math.exp(-dtImp * 9.5) : 0;
    oceanUniforms.uFlash.value = flashEnv;
    implosionLight.position.copy(subGroup.position);
    implosionLight.intensity = flashEnv * 28.0;
    shockSphere.position.copy(subGroup.position);
    if (dtImp >= 0 && dtImp < 0.65) {
      shockSphere.visible = true;
      shockSphere.scale.setScalar(0.5 + dtImp * 5.2);
      shockSphere.material.opacity = 0.65 * Math.exp(-dtImp * 5.5);
    } else {
      shockSphere.visible = false;
    }

    bubMesh.visible = dtImp >= 0;
    if (dtImp >= 0) {
      for (let i = 0; i < BUB_N; i++) {
        const bs = bubSeeds[i];
        if (i < 110) {
          // Explosive initial outward cavitation burst
          const drag = 1 - Math.exp(-dtImp * 1.8);
          const rise = dtImp * (0.45 + (i % 5) * 0.16);
          dummy.position.set(
            subGroup.position.x + bs.ox * 0.6 + bs.dx * bs.spd * drag * 0.95,
            subGroup.position.y + bs.dy * bs.spd * drag * 0.65 + rise,
            subGroup.position.z + bs.dz * bs.spd * drag * 0.95
          );
          dummy.scale.setScalar(bs.sc * clamp(1 - dtImp / 7.0, 0.18, 1.0));
        } else {
          // Continuous escaping air stream from crumpled hull seam
          const cycle = (dtImp * (0.65 + (i % 4) * 0.15) + (i - 110) * 0.045) % 2.6;
          const spread = cycle * 0.35;
          dummy.position.set(
            subGroup.position.x + bs.ox * 0.55 + Math.sin(i * 1.7 + cycle * 4) * spread,
            subGroup.position.y + 0.08 + cycle * 1.35,
            subGroup.position.z + Math.cos(i * 2.3 + cycle * 3) * spread
          );
          dummy.scale.setScalar(bs.sc * 0.75 * clamp(1 - cycle / 2.6, 0.15, 1.0));
        }
        dummy.updateMatrix();
        bubMesh.setMatrixAt(i, dummy.matrix);
      }
      bubMesh.instanceMatrix.needsUpdate = true;
    }

    // Inward Hydrostatic Pressure Arrows (always teasing at t=0, peaking at 400 tons!)
    const arrowShow = dtImp < 0.25 ? 1 - clamp(dtImp / 0.25, 0, 1) : 0;
    const arrowPulse = 0.5 + 0.5 * Math.sin(t * 5.2);
    const stressFrac = clamp((depthM - 90) / 310, 0.15, 1.0);
    arrowMat.color.setHex(stressFrac > 0.68 ? 0xef4444 : 0xf97316);
    arrowMat.opacity = arrowShow * (0.45 + 0.45 * stressFrac);
    pressureArrows.forEach((pa) => {
      pa.g.visible = arrowShow > 0.02;
      const dist = 0.92 + (1 - stressFrac) * 0.35 - arrowPulse * 0.16;
      const ny = Math.cos(pa.ang);
      const nz = Math.sin(pa.ang);
      pa.g.position.set(subGroup.position.x + pa.ax, subGroup.position.y + ny * dist, subGroup.position.z + nz * dist);
      pa.g.lookAt(subGroup.position.x + pa.ax, subGroup.position.y, subGroup.position.z);
      pa.g.rotateX(Math.PI / 2);
      pa.g.scale.setScalar(0.7 + 0.55 * stressFrac);
    });

    // Loop beat: solid steel hex bolt enters cleanly on right side!
    const showBolt = t >= T_LOOP;
    boltGroup.visible = showBolt;
    if (showBolt) {
      const bu = easeOutCubic((t - T_LOOP) / 1.1);
      boltGroup.position.set(1.15 - (1 - bu) * 1.4, 0.45 + 0.08 * Math.sin(t * 2.0), 0.75);
      boltGroup.rotation.set(0.35, t * 0.9, -0.25);
      boltGroup.scale.setScalar(bu);
    }

    // ---------------- 9:16 CAMERA + DAMPED IMPLOSION SHOCK SHAKE ----------------
    const shake = dtImp >= 0 && dtImp < 0.75 ? Math.sin(dtImp * 62) * 0.18 * Math.exp(-dtImp * 5.2) : 0;
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 0.5, 0);

    if (t < T_DIVE) {
      const u = easeInOutCubic(t / T_DIVE);
      camPos.set(-0.8 + u * 0.6, 1.35 - u * 0.25, 10.6 - u * 0.8);
    } else if (t < T_STRESS) {
      const u = easeInOutCubic((t - T_DIVE) / (T_STRESS - T_DIVE));
      camPos.set(-0.2 + u * 1.0, 1.10 - u * 0.25, 9.8 - u * 1.4);
    } else if (t < T_IMPLODE) {
      // Tighten onto hull dimple flaw
      const u = easeOutCubic((t - T_STRESS) / (T_IMPLODE - T_STRESS));
      camPos.set(0.8 - u * 0.4, 0.85 + u * 0.2, 8.4 - u * 0.8);
      camLook.set(0.15, 0.55, 0);
    } else if (t < T_LOOP) {
      const u = easeOutCubic(dtImp / 1.2);
      camPos.set(0.4 - u * 0.5 + shake, 1.05 + shake * 0.7, 7.6 + u * 2.2);
      camLook.set(0, 0.6, 0);
    } else {
      const u = easeOutCubic((t - T_LOOP) / 1.2);
      camPos.set(-0.1, 1.05, 9.8 + u * 0.8);
      camLook.set(0.15 * u, 0.55, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    stage.beginFrame(0.24);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: '400 METERS DEEP',
      line2: '20ms CRUSH?',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.85) {
      const a = clamp((t - 2.85) / 0.35, 0, 1);
      const tons = Math.round(depthM);
      const statusCol = dtImp >= 0 ? '#EF4444' : tons >= 340 ? '#F97316' : '#38BDF8';
      V3Hud.drawCornerReadout(
        stage,
        'depth-hud',
        'DEPTH / PRESSURE',
        dtImp >= 0 ? '400m • IMPLODED!' : `${tons}m • ${tons} TONS`,
        statusCol,
        72,
        205,
        a
      );
    }

    if (t >= T_STRESS && t < T_IMPLODE) {
      V3Hud.drawCleanPin(stage, camera, new THREE.Vector3(0.35, 0.85, 0.35), {
        id: 'pin-dimple',
        label: '1mm HULL FLAW',
        accent: '#F97316',
        ox: 50,
        oy: -105,
        minY: 360,
      });
    } else if (dtImp >= 0.08 && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, subGroup.position.clone().add(new THREE.Vector3(0, 0.5, 0)), {
        id: 'pin-crush',
        label: '20ms RADIAL COLLAPSE',
        accent: '#EF4444',
        ox: 0,
        oy: -115,
        minY: 360,
      });
    } else if (t >= T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, boltGroup.position.clone().add(new THREE.Vector3(0, 0.32, 0)), {
        id: 'pin-bolt',
        label: 'SOLID BOLT SURVIVES',
        accent: '#38BDF8',
        ox: 10,
        oy: -95,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
