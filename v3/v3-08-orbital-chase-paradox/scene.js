/* v3-08-orbital-chase-paradox — Dark Space GLSL Gravity Well + Glowing Earth + Forward Burn Falls Behind vs Retro-Brake Docks */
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
  const T_BOOST = B.boost_wrong ? B.boost_wrong.start : 4.6;
  const T_SLOWER = B.higher_slower ? B.higher_slower.start : 9.4;
  const T_BRAKE = B.brake_catch ? B.brake_catch.start : 14.0;
  const T_LOOP = B.loop ? B.loop.start : 19.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060a14);
  scene.fog = new THREE.FogExp2(0x060a14, 0.015);

  const camera = new THREE.PerspectiveCamera(44, 1080 / 1920, 0.1, 140);
  const stage = V3Hud.createCinemaStage(scene, camera, {
    bloomStrength: 0.28,
    bloomRadius: 0.36,
    bloomThreshold: 0.86,
    envIntensity: 0.72,
    exposure: 1.0,
  });

  // ---------------- LIGHTING ----------------
  const sunKey = new THREE.DirectionalLight(0xfff1d6, 2.2);
  sunKey.position.set(6, 12, 9);
  scene.add(sunKey);

  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.7);
  cyanRim.position.set(-8, 6, -6);
  scene.add(cyanRim);

  const exhaustLight = new THREE.PointLight(0xf97316, 0, 6, 1.6);
  scene.add(exhaustLight);

  // ---------------- GLSL GRAVITY-WELL ORBITAL PLANE GRID ----------------
  const gridGeo = new THREE.PlaneGeometry(36, 26, 92, 68);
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
        float well = -2.0 / (r * r + 0.95);
        p.y += well + 0.04 * sin(r * 1.4 - uTime * 1.6);
        vWorld = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vWorld;
      void main() {
        vec2 cell = abs(fract(vWorld.xz * 0.90 - 0.5) - 0.5);
        float gx = smoothstep(0.055, 0.0, cell.x);
        float gz = smoothstep(0.055, 0.0, cell.y);
        float line = max(gx, gz);
        float dist = length(vWorld.xz);
        float fade = smoothstep(14.0, 2.0, dist);
        vec3 col = mix(vec3(0.08, 0.25, 0.48), vec3(0.22, 0.74, 0.97), clamp(-vWorld.y * 0.55, 0.0, 1.0));
        gl_FragColor = vec4(col, line * fade * 0.48);
      }
    `,
  });
  const spaceGrid = new THREE.Mesh(gridGeo, gridMat);
  spaceGrid.position.y = -0.75;
  scene.add(spaceGrid);

  // Subtle 3D Starfield
  const starN = 700;
  const starPos = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    starPos[i * 3 + 0] = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 44 - 22;
    starPos[i * 3 + 1] = (((Math.sin(i * 78.233) * 19341.13) % 1) - 0.2) * 28;
    starPos[i * 3 + 2] = -6 - Math.abs((Math.sin(i * 37.719) * 9134.2) % 1) * 28;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.085, transparent: true, opacity: 0.65 })));

  // ---------------- GLOWING EARTH IN CENTER ----------------
  const ORBIT_Y = 1.05;
  function makeEarthTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1d4ed8';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#22c55e';
    for (let k = 0; k < 22; k++) {
      g.beginPath();
      g.ellipse((k * 73) % 480 + 16, (k * 41) % 210 + 20, 26 + (k % 18), 14 + (k % 12), 0.3 * k, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(0.84, 36, 36),
    new THREE.MeshStandardMaterial({ map: makeEarthTex(), roughness: 0.44, metalness: 0.12 })
  );
  earth.position.set(0, ORBIT_Y, 0);
  scene.add(earth);

  const earthAtmo = new THREE.Mesh(
    new THREE.SphereGeometry(0.93, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, side: THREE.BackSide })
  );
  earthAtmo.position.copy(earth.position);
  scene.add(earthAtmo);

  // ---------------- ORBITAL PATH RINGS (ALL STRICTLY <= 2.35 RADIUS SO 100% INSIDE 9:16!) ----------------
  const R_REF = 1.82;
  const R_HIGH = 2.32;
  const R_LOW = 1.36;

  function makeOrbitRing(rad, col, op) {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.018, 10, 96),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op })
    );
    m.rotation.x = Math.PI / 2;
    m.position.y = ORBIT_Y;
    scene.add(m);
    return m;
  }
  const refOrbitRing = makeOrbitRing(R_REF, 0x38bdf8, 0.55);
  const highOrbitRing = makeOrbitRing(R_HIGH, 0xf97316, 0.0);
  const lowOrbitRing = makeOrbitRing(R_LOW, 0x22d3ee, 0.0);

  // ---------------- GOLD SPACE STATION ----------------
  const station = new THREE.Group();
  const stBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.52, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.26 })
  );
  stBody.rotation.z = Math.PI / 2;
  const stGoldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.032, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.2 })
  );
  stGoldRing.rotation.y = Math.PI / 2;
  stGoldRing.position.x = -0.26; // Aft docking port facing approaching Chaser!
  const solarMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.28, metalness: 0.7, roughness: 0.22 });
  const wing1 = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.018, 0.78), solarMat);
  const wing2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.56), solarMat);
  wing2.position.x = 0.18;
  station.add(stBody, stGoldRing, wing1, wing2);
  scene.add(station);

  // ---------------- BLUE CHASER CAPSULE + FORWARD & RETRO EXHAUST PLUMES ----------------
  const chaser = new THREE.Group();
  const chHull = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.12, 0.38, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.38, metalness: 0.72, roughness: 0.24 })
  );
  chHull.rotation.z = -Math.PI / 2; // Nose points toward +X in local frame
  const chPod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.13, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.25 })
  );
  chPod.rotation.z = Math.PI / 2;
  chPod.position.x = -0.22;
  chaser.add(chHull, chPod);

  // Aft Exhaust Cone (fires backward along -X when boosting forward!)
  const aftFlameMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending });
  const aftFlame = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.10, 0.56, 12), aftFlameMat);
  aftFlame.rotation.z = Math.PI / 2; // Tip points into engine, wide plume trails -X
  aftFlame.position.x = -0.56;
  chaser.add(aftFlame);

  // Forward Retro-Brake Plume (fires FORWARD out of nose +X!)
  const retroFlameMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending });
  const retroFlame = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.09, 0.52, 12), retroFlameMat);
  retroFlame.rotation.z = -Math.PI / 2;
  retroFlame.position.x = 0.44;
  chaser.add(retroFlame);

  // Dock lock pulse halo
  const dockHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.28, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  station.add(dockHalo);

  scene.add(chaser);

  // ---------------- DETERMINISTIC FRAME RENDERER ----------------
  window.draw = function (frameIndex) {
    const t = frameIndex / FPS;
    gridUniforms.uTime.value = t;
    earth.rotation.y = t * 0.16;

    // 1. Gold Station steady circular orbital angle (front-arc centered for clear visibility!)
    // Use omega_S = 0.42 rad/s, starting at -2.25 rad so at t=0 both are cleanly in front (+Z)!
    const omegaS = 0.42;
    const thetaS = -2.35 + t * omegaS;

    // 2. Chaser Orbital Radius & Relative Phase Gap (deltaTheta = thetaC - thetaS)
    let chRadius = R_REF;
    let deltaTheta = -0.46; // Trails ~26 deg behind Station
    let aftFire = 0;
    let retroFire = 0;
    let dockFlash = 0;

    if (t < T_BOOST) {
      // Dynamic Frame 0: Active chase trailing Station, engine flickering!
      deltaTheta = -0.46 + 0.06 * Math.sin(t * 2.4);
      aftFire = 0.45 + 0.35 * Math.max(0, Math.sin(t * 6.0));
    } else if (t < T_SLOWER) {
      // Act I Burn 1: Fire aft thrusters forward -> boosts UP to higher slower orbit (R_HIGH)!
      const u = easeInOutCubic((t - T_BOOST) / (T_SLOWER - T_BOOST));
      chRadius = R_REF + (R_HIGH - R_REF) * u;
      deltaTheta = -0.46 - 0.42 * u * u; // Starts drifting backward!
      aftFire = u < 0.72 ? 1.0 : (1 - u) * 3.5;
      highOrbitRing.material.opacity = 0.65 * clamp(u * 1.5, 0, 1);
    } else if (t < T_BRAKE) {
      // Higher orbit moves SLOWER: Chaser drifts much farther behind Station!
      const u = clamp((t - T_SLOWER) / (T_BRAKE - T_SLOWER), 0, 1);
      chRadius = R_HIGH;
      deltaTheta = -0.88 - 0.56 * u; // Falls way back to -1.44 rad (~83 deg behind!)
      highOrbitRing.material.opacity = 0.72;
    } else if (t < T_LOOP) {
      // Act II Retro-Brake: Fire brakes FORWARD -> drops to lower faster inner orbit -> overtakes -> climbs & DOCKS!
      const el = t - T_BRAKE;
      const dur = Math.max(3.2, T_LOOP - T_BRAKE);
      const u = clamp(el / dur, 0, 1);
      highOrbitRing.material.opacity = 0.72 * (1 - clamp(u * 2.2, 0, 1));
      lowOrbitRing.material.opacity = 0.78 * Math.sin(Math.min(1, u * 1.25) * Math.PI);

      if (u < 0.28) {
        // Phase A: Retro-brake drops R_HIGH -> R_LOW!
        const p = easeInOutCubic(u / 0.28);
        chRadius = R_HIGH - (R_HIGH - R_LOW) * p;
        deltaTheta = -1.44 + 0.14 * p;
        retroFire = 1.0;
      } else if (u < 0.76) {
        // Phase B: Zip fast along lower inner orbit, whipping around to catch Station!
        const p = easeInOutCubic((u - 0.28) / 0.48);
        chRadius = R_LOW;
        deltaTheta = -1.30 + 1.12 * p; // Closes rapidly to -0.18 rad!
        retroFire = 0.15;
      } else {
        // Phase C: Climb smoothly up from R_LOW to R_REF and DOCK cleanly onto Station aft port!
        const p = easeInOutCubic((u - 0.76) / 0.24);
        chRadius = R_LOW + (R_REF - R_LOW) * p;
        deltaTheta = -0.18 * (1 - p); // Reaches 0.00 -> DOCKED!
        aftFire = p < 0.75 ? 0.65 : 0.0;
        if (p > 0.85) dockFlash = 1.0 - (p - 0.85) / 0.15;
      }
    } else {
      // Loop: Docked smoothly together orbiting Earth!
      const el = t - T_LOOP;
      chRadius = R_REF;
      deltaTheta = 0.0;
      dockFlash = Math.max(0, 1 - el / 1.1);
      lowOrbitRing.material.opacity = 0.0;
      highOrbitRing.material.opacity = 0.0;
    }

    const thetaC = thetaS + deltaTheta;

    // Position Station & Chaser around Earth in XZ orbital plane at ORBIT_Y (counter-clockwise: x = R*cos, z = -R*sin)
    function orbitPos(r, ang) {
      return new THREE.Vector3(r * Math.cos(ang), ORBIT_Y, -r * Math.sin(ang));
    }
    const posS = orbitPos(R_REF, thetaS);
    const posC = orbitPos(chRadius, thetaC);

    station.position.copy(posS);
    // Tangent along counter-clockwise motion: dx = -sin(ang), dz = -cos(ang) -> yaw = ang + PI/2
    station.rotation.y = thetaS + Math.PI * 0.5;

    chaser.position.copy(posC);
    chaser.rotation.y = thetaC + Math.PI * 0.5;
    if (deltaTheta === 0.0) {
      // Snap docked right behind Station aft port!
      chaser.position.add(new THREE.Vector3(Math.sin(thetaS) * 0.34, 0, Math.cos(thetaS) * 0.34));
    }

    const flicker = 0.85 + 0.15 * Math.sin(t * 42);
    aftFlame.visible = aftFire > 0.05;
    aftFlameMat.opacity = aftFire * 0.90;
    aftFlame.scale.set(1, aftFire * flicker, 1);

    retroFlame.visible = retroFire > 0.05;
    retroFlameMat.opacity = retroFire * 0.90;
    retroFlame.scale.set(1, retroFire * flicker, 1);

    if (aftFire > 0.1 || retroFire > 0.1) {
      exhaustLight.position.copy(posC);
      exhaustLight.color.setHex(retroFire > aftFire ? 0x22d3ee : 0xf97316);
      exhaustLight.intensity = 10 * Math.max(aftFire, retroFire);
    } else {
      exhaustLight.intensity = 0;
    }

    dockHalo.visible = dockFlash > 0.02;
    dockHalo.material.opacity = dockFlash;
    const sc = 1 + (1 - dockFlash) * 2.0;
    dockHalo.scale.set(sc, sc, 1);

    // 3. Cinema Camera Choreography (orbits gently while keeping entire R_HIGH = 2.32 ring inside 10%..90%!)
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 0.90, 0);

    if (t < T_SLOWER) {
      const u = easeInOutCubic(t / T_SLOWER);
      camPos.set(0.0, 6.2 - u * 0.3, 12.8 - u * 0.4);
    } else if (t < T_BRAKE) {
      const u = easeInOutCubic((t - T_SLOWER) / (T_BRAKE - T_SLOWER));
      camPos.set(0.0, 5.9 + u * 0.5, 12.4 + u * 0.6);
    } else if (t < T_LOOP) {
      const u = easeInOutCubic((t - T_BRAKE) / (T_LOOP - T_BRAKE));
      camPos.set(0.0, 6.4 - u * 0.7, 13.0 - u * 0.8);
    } else {
      const u = easeOutCubic((t - T_LOOP) / (TOTAL_DUR - T_LOOP));
      camPos.set(0.0, 5.7 + u * 0.8, 12.2 + u * 1.2);
    }

    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // ---------------- COMPOSITE + MINIMALIST HUD ----------------
    stage.beginFrame(0.28);

    V3Hud.drawMutedHookBanner(stage, t, {
      line1: 'FIRE THRUSTERS TO CATCH',
      line2: 'WHY YOU FALL BEHIND?',
      accent: '#38BDF8',
      y: 195,
      fadeOutStart: 2.25,
      fadeOutEnd: 2.75,
    });

    if (t >= 2.8) {
      let title = 'ORBITAL SPEED';
      let val = '7.66 km/s';
      let col = '#38BDF8';
      if (t >= T_BOOST && t < T_BRAKE) {
        title = 'HIGHER ORBIT (SLOWER)';
        val = chRadius > 2.1 ? '6.78 km/s — LOSING!' : '7.12 km/s — RISING';
        col = '#F97316';
      } else if (t >= T_BRAKE && t < T_LOOP) {
        if (deltaTheta === 0.0) {
          title = 'RETRO-DOCK COMPLETE';
          val = 'DOCKED CLEANLY!';
          col = '#22D3EE';
        } else {
          title = 'LOWER ORBIT (FASTER)';
          val = chRadius < 1.55 ? '8.87 km/s — CATCHING!' : '7.85 km/s — CLIMBING';
          col = '#22D3EE';
        }
      } else if (t >= T_LOOP) {
        title = 'ORBITAL DOCKING';
        val = 'BRAKE TO CATCH!';
        col = '#FBBF24';
      }
      V3Hud.drawCornerReadout(stage, 'orbit-hud', title, val, col, 72, 208, clamp((t - 2.8) / 0.35, 0, 1));
    }

    // Single focal pin on Chaser placed cleanly away from Earth's disk
    const pinOy = posC.z > 0.2 ? 95 : -95;
    if (t >= T_BOOST && t < T_BRAKE) {
      V3Hud.drawCleanPin(stage, camera, posC.clone(), {
        id: 'pin-chaser-slow',
        label: 'BOOST = HIGHER & SLOWER',
        accent: '#F97316',
        ox: 0,
        oy: pinOy,
        minY: 360,
      });
    } else if (t >= T_BRAKE && t < T_LOOP) {
      V3Hud.drawCleanPin(stage, camera, posC.clone(), {
        id: 'pin-chaser-fast',
        label: deltaTheta === 0.0 ? 'DOCKED!' : 'BRAKE = LOWER & FASTER',
        accent: '#22D3EE',
        ox: 0,
        oy: pinOy,
        minY: 360,
      });
    } else if (t >= T_LOOP && t < T_LOOP + 1.8) {
      V3Hud.drawCleanPin(stage, camera, posS.clone(), {
        id: 'pin-docked',
        label: 'DOCKED CLEANLY!',
        accent: '#FBBF24',
        ox: 0,
        oy: posS.z > 0.2 ? 95 : -95,
        minY: 360,
      });
    }

    V3Hud.drawKineticCaptions(stage, t, phrases);
  };
};
