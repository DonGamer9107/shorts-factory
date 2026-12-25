/* v3-06-earth-tunnel-42min — Dark Space GLSL Gravity Grid + Glowing Cutaway Earth + Core vs Chord 42:00 Exact Tie */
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
  const T_CUTAWAY = B.cutaway ? B.cutaway.start : 4.6;
  const T_CORE = B.core_speed ? B.core_speed.start : 9.2;
  const T_TIE = B.angle_tie ? B.angle_tie.start : 13.8;
  const T_LOOP = B.loop ? B.loop.start : 18.6;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a14);
  scene.fog = new THREE.FogExp2(0x060a14, 0.016);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.28,
    bloomRadius: 0.36,
    bloomThreshold: 0.86,
    envIntensity: 0.68,
    exposure: 1.0,
  });

  // ---------------- LIGHTING ----------------
  const sunKey = new THREE.DirectionalLight(0xfff1d6, 2.0);
  sunKey.position.set(5, 11, 9);
  scene.add(sunKey);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.7);
  cyanRim.position.set(-8, 6, -6);
  scene.add(cyanRim);

  const coreLight = new THREE.PointLight(0xf59e0b, 18, 9, 1.5);
  coreLight.position.set(0, 1.35, 1.4);
  scene.add(coreLight);

  // ---------------- GLSL SPACE-TIME GRAVITY WELL GRID ----------------
  const gridGeo = new THREE.PlaneGeometry(36, 26, 90, 68);
  gridGeo.rotateX(-Math.PI / 2);
  const gridUniforms = { uTime: { value: 0 } };
  const gridMat = new THREE.ShaderMaterial({
    uniforms: gridUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec3 p = position;
        float r = length(p.xz);
        float well = -2.1 / (r * r + 1.4);
        p.y += well + 0.05 * sin(r * 1.1 - uTime * 1.4);
        vWorld = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vWorld;
      void main() {
        vec2 cell = abs(fract(vWorld.xz * 0.85 - 0.5) - 0.5);
        float gx = smoothstep(0.055, 0.0, cell.x);
        float gz = smoothstep(0.055, 0.0, cell.y);
        float line = max(gx, gz);
        float dist = length(vWorld.xz);
        float fade = smoothstep(14.5, 2.5, dist);
        vec3 col = mix(vec3(0.08, 0.25, 0.48), vec3(0.22, 0.74, 0.97), clamp(-vWorld.y * 0.55, 0.0, 1.0));
        gl_FragColor = vec4(col, line * fade * 0.48);
      }
    `,
  });
  const spaceGrid = new THREE.Mesh(gridGeo, gridMat);
  spaceGrid.position.y = -1.65;
  scene.add(spaceGrid);

  // Subtle 3D Starfield
  const starN = 650;
  const starPos = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    starPos[i * 3 + 0] = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 42 - 21;
    starPos[i * 3 + 1] = (((Math.sin(i * 78.233) * 19341.13) % 1) - 0.15) * 26;
    starPos[i * 3 + 2] = -6 - Math.abs((Math.sin(i * 37.719) * 9134.2) % 1) * 26;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.085, transparent: true, opacity: 0.65 })));

  // ---------------- GLOWING 3D EARTH CUTAWAY (R = 2.25) ----------------
  const EARTH_C = new THREE.Vector3(0, 1.35, 0);
  const EARTH_R = 2.25;

  function makeEarthShellTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1e40af';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#22c55e';
    for (let k = 0; k < 24; k++) {
      g.beginPath();
      g.ellipse((k * 67) % 480 + 16, (k * 43) % 210 + 23, 28 + (k % 22), 16 + (k % 14), 0.3 * k, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(226, 232, 240, 0.25)';
    for (let k = 0; k < 14; k++) {
      g.beginPath();
      g.ellipse((k * 97) % 490 + 10, (k * 31) % 220 + 18, 45, 9, 0.1 * k, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeCrossSectionTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    const cx = 256, cy = 256;
    const grad = g.createRadialGradient(cx, cy, 18, cx, cy, 254);
    grad.addColorStop(0.00, '#fef08a'); // Inner core
    grad.addColorStop(0.22, '#f59e0b'); // Molten outer core
    grad.addColorStop(0.50, '#ea580c'); // Lower mantle
    grad.addColorStop(0.62, '#9a3412'); // Upper mantle
    grad.addColorStop(0.92, '#451a03'); // Basalt lithosphere
    grad.addColorStop(0.97, '#2563eb'); // Ocean rim
    grad.addColorStop(1.00, '#60a5fa');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    // Subtle magma convection streaks
    g.strokeStyle = 'rgba(253, 224, 71, 0.22)';
    g.lineWidth = 3;
    for (let r = 70; r < 220; r += 34) {
      g.beginPath();
      g.arc(cx, cy, r, 0.2 * r, 0.2 * r + Math.PI * 1.3);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const earthTex = makeEarthShellTex();

  // Back hemisphere (slightly larger outer crust shell so Earth's blue oceans & green continents visibly frame the glowing cutaway!)
  const backShell = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_R + 0.14, 48, 36, Math.PI, Math.PI),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.48, metalness: 0.10, side: THREE.DoubleSide })
  );
  backShell.position.copy(EARTH_C);
  scene.add(backShell);

  // Outer Textured Crust Collar Ring framing the molten interior
  const crustRing = new THREE.Mesh(
    new THREE.RingGeometry(EARTH_R - 0.14, EARTH_R + 0.14, 64),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.48, metalness: 0.10, side: THREE.DoubleSide })
  );
  crustRing.position.set(EARTH_C.x, EARTH_C.y, 0.02);
  scene.add(crustRing);

  // Geological Cutaway Face Disk facing +Z at z = 0
  const crossDisk = new THREE.Mesh(
    new THREE.CircleGeometry(EARTH_R - 0.12, 64),
    new THREE.MeshStandardMaterial({
      map: makeCrossSectionTex(),
      emissive: 0xb45309,
      emissiveMap: makeCrossSectionTex(),
      emissiveIntensity: 0.42,
      roughness: 0.55,
      metalness: 0.08,
    })
  );
  crossDisk.position.set(EARTH_C.x, EARTH_C.y, 0.01);
  scene.add(crossDisk);

  // Protruding Glowing Molten Outer Core & Inner Core Half-Spheres
  const outerCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 32, 24, 0, Math.PI * 2, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  outerCore.scale.set(1, 1, 0.32);
  outerCore.position.set(EARTH_C.x, EARTH_C.y, 0.02);
  scene.add(outerCore);

  const innerCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 24, 20),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.05, roughness: 0.25 })
  );
  innerCore.scale.set(1, 1, 0.42);
  innerCore.position.set(EARTH_C.x, EARTH_C.y, 0.08);
  scene.add(innerCore);

  // Front Crust Door Shell (starts partially cracked open on Frame 0, then slides aside!)
  const frontDoorMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.46,
    metalness: 0.12,
    transparent: true,
    opacity: 0.92,
  });
  const frontDoor = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_R + 0.02, 36, 28, 0, Math.PI),
    frontDoorMat
  );
  frontDoor.position.copy(EARTH_C);
  scene.add(frontDoor);

  // Cyan Atmospheric Rim
  const atmoRim = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_R + 0.16, 36, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.BackSide })
  );
  atmoRim.position.copy(EARTH_C);
  scene.add(atmoRim);

  // ---------------- VACUUM TUNNELS (NY -> CORE ANTIPODE vs NY -> LONDON CHORD) ----------------
  const P_NY = new THREE.Vector3(-1.35, EARTH_C.y + 1.76, 0.24);
  const P_ANTI = new THREE.Vector3(1.35, EARTH_C.y - 1.76, 0.24);
  const P_LON = new THREE.Vector3(1.74, EARTH_C.y + 1.40, 0.26);

  function buildVacuumTube(pA, pB, railColor) {
    const g = new THREE.Group();
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

    // Smoked glass dark hollow outer sleeve
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, len, 18, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.18,
        metalness: 0.5,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      })
    );
    sleeve.position.copy(mid);
    sleeve.quaternion.copy(quat);
    g.add(sleeve);

    // Inner glowing guide rails
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, len, 8),
      new THREE.MeshBasicMaterial({ color: railColor, transparent: true, opacity: 0.75 })
    );
    rail.position.copy(mid);
    rail.quaternion.copy(quat);
    g.add(rail);

    // Glowing portal rings at both ends
    [pA, pB].forEach((pt) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.032, 10, 24),
        new THREE.MeshBasicMaterial({ color: railColor })
      );
      ring.position.copy(pt);
      ring.quaternion.copy(quat);
      ring.rotateX(Math.PI / 2);
      g.add(ring);
    });

    scene.add(g);
    return g;
  }

  const coreTube = buildVacuumTube(P_NY, P_ANTI, 0x38bdf8);
  const chordTube = buildVacuumTube(P_NY, P_LON, 0xfbbf24);

  // ---------------- TWO RACING CAPSULE SPHERES ----------------
  function makeRacer(colorHex, haloHex) {
    const grp = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 20), new THREE.MeshBasicMaterial({ color: colorHex }));
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 20, 20),
      new THREE.MeshBasicMaterial({ color: haloHex, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending })
    );
    grp.add(core, halo);
    scene.add(grp);
    return grp;
  }

  const coreRacer = makeRacer(0x7dd3fc, 0x38bdf8);
  const chordRacer = makeRacer(0xfef08a, 0xf59e0b);

  // Arrival tie shock rings
  const tieRingCore = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.28, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  tieRingCore.position.copy(P_ANTI).add(new THREE.Vector3(0, 0, 0.1));
  scene.add(tieRingCore);

  const tieRingChord = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.28, 28),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  tieRingChord.position.copy(P_LON).add(new THREE.Vector3(0, 0, 0.1));
  scene.add(tieRingChord);

  // Exact Simple Harmonic Motion (SHM): u in [0, 1] -> frac = 0.5 * (1 - cos(pi * u))
  function shmPos(pStart, pEnd, u) {
    const f = 0.5 * (1 - Math.cos(Math.PI * clamp(u, 0, 1)));
    return new THREE.Vector3().lerpVectors(pStart, pEnd, f);
  }

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    gridUniforms.uTime.value = t;

    // 1. Cutaway Door Opening: slide hinged door cleanly out-and-away so zero ghost double-sphere overlaps tubes!
    const crackOpen = t < T_CUTAWAY
      ? 0.92
      : 1.0;
    frontDoor.position.set(EARTH_C.x + 2.8 + crackOpen * 1.4, EARTH_C.y, EARTH_C.z - 0.6);
    frontDoor.rotation.y = 0.85;
    frontDoorMat.opacity = 0.0;
    frontDoor.visible = false;

    // Molten Core pulse
    coreLight.intensity = 16 + 5 * Math.sin(t * 3.4);

    // 2. Race Progress u in [0, 1] (42:00 simulation)
    let raceU = 0;
    let showChord = true;
    let minutesDisplay = 0;

    if (t < T_CUTAWAY) {
      // Frame 0 teaser race: both spheres actively zipping along their tubes!
      raceU = (t % 3.2) / 3.0;
      minutesDisplay = 42 * clamp(raceU, 0, 1);
      showChord = true;
    } else if (t < T_CORE) {
      // Cutaway drilling reveal
      raceU = 0.08 * Math.sin(t * 2.0) + 0.08;
      minutesDisplay = 0;
      showChord = false;
    } else if (t < T_TIE) {
      // Core speed run: Core sphere drops from NY straight through 7.9 km/s molten core!
      const el = t - T_CORE;
      const runDur = Math.max(2.6, (T_TIE - T_CORE) * 0.85);
      raceU = clamp(el / runDur, 0, 1);
      minutesDisplay = 42 * raceU;
      showChord = false;
    } else if (t < T_LOOP) {
      // ANGLE TIE RACE: BOTH Core Sphere and NY-London Chord Sphere start at 00:00 and TIE at 42:00!
      const el = t - T_TIE;
      const runDur = Math.max(2.8, (T_LOOP - T_TIE) * 0.78);
      raceU = clamp(el / runDur, 0, 1);
      minutesDisplay = 42 * raceU;
      showChord = true;
    } else {
      // Loop: continuous frictionless harmonic oscillation back & forth!
      const el = t - T_LOOP;
      const osc = 0.5 * (1 - Math.cos((el / 2.2) * Math.PI));
      raceU = 1.0 - osc; // Starts at 42:00 end and smoothly oscillates back!
      minutesDisplay = 42 * clamp(raceU, 0, 1);
      showChord = true;
    }

    chordTube.visible = showChord;
    chordRacer.visible = showChord;

    coreRacer.position.copy(shmPos(P_NY, P_ANTI, raceU));
    chordRacer.position.copy(shmPos(P_NY, P_LON, raceU));

    // Synchronized arrival pulse rings at exact 42:00 tie!
    const tieFlash = (t >= T_TIE && raceU >= 0.98)
      ? Math.max(0, 1 - (((t - T_TIE) - Math.max(2.8, (T_LOOP - T_TIE) * 0.78)) / 1.1))
      : 0;
    [tieRingCore, tieRingChord].forEach((rg) => {
      rg.visible = showChord && tieFlash > 0.02;
      rg.material.opacity = tieFlash;
      const sc = 1 + (1 - tieFlash) * 2.2;
      rg.scale.set(sc, sc, 1);
    });

    // 3. Cinema Camera Rig (Earth radius 2.25 stays cleanly inside 10%..90% 9:16 bounds!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 1.35, 0);

    if (t < T_CORE) {
      const u = easeInOutCubic(t / T_CORE);
      camPos.set(-0.3 + u * 0.3, 1.8 - u * 0.2, 13.8 - u * 0.8);
      camLook.set(0, 1.32, 0);
    } else if (t < T_TIE) {
      // Push closer into Earth's glowing molten core during 7.9 km/s core dive!
      const u = easeInOutCubic((t - T_CORE) / (T_TIE - T_CORE));
      camPos.set(0.2 - u * 0.2, 1.5, 11.2 - u * 1.4);
      camLook.set(0, 1.35, 0.15);
    } else if (t < T_LOOP) {
      // Pull back cleanly to show ENTIRE Earth cutaway + BOTH NY-Antipode & NY-London tubes tie at 42:00!
      const u = easeOutCubic((t - T_TIE) / 1.1);
      camPos.set(0.0, 1.55, 9.8 + u * 3.8);
      camLook.set(0, 1.35, 0);
    } else {
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(0.0 - u * 0.5, 1.55 + u * 0.6, 13.6 + u * 1.2);
      camLook.set(0, 1.30, 0);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE + MINIMALIST HUD ----------------
    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'CORE vs SHORT CHORD',
      line2: 'BOTH ARRIVE IN 42 MIN?',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      const mins = Math.floor(minutesDisplay);
      const secs = Math.floor((minutesDisplay - mins) * 60);
      const clockStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} MIN`;
      const vPeakCore = (7.9 * Math.sin(Math.PI * clamp(raceU, 0, 1))).toFixed(1);

      V3Hud.drawCornerReadout(
        stage,
        'tunnel-clock',
        showChord && raceU >= 0.98 ? 'EXACT GRAVITY TIE' : 'GRAVITY FALL CLOCK',
        showChord && raceU >= 0.98 ? '42:00 TIE!' : clockStr,
        showChord && raceU >= 0.98 ? '#FBBF24' : '#38BDF8',
        72,
        208,
        clamp((t - 2.8) / 0.35, 0, 1)
      );

      if (t >= T_CORE) {
        V3Hud.drawCornerReadout(
          stage,
          'core-speed',
          'CORE TUNNEL SPEED',
          `${vPeakCore} km/s`,
          '#F59E0B',
          72,
          302,
          clamp((t - T_CORE) / 0.35, 0, 1)
        );
      }
    }

    if (t >= T_TIE && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, P_LON.clone(), {
        id: 'pin-lon',
        label: 'LONDON: 42:00',
        accent: '#FBBF24',
        ox: 10,
        oy: -105,
        minY: 400,
      });
      V3Hud.drawCleanPin(stage, camera, P_ANTI.clone(), {
        id: 'pin-anti',
        label: 'CORE END: 42:00',
        accent: '#38BDF8',
        ox: 0,
        oy: 105,
        minY: 400,
      });
    } else if (t >= T_CORE && t < T_TIE) {
      V3Hud.drawCleanPin(stage, camera, coreRacer.position.clone(), {
        id: 'pin-core',
        label: '7.9 km/s MAX SPEED',
        accent: '#38BDF8',
        ox: 0,
        oy: -100,
        minY: 400,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
