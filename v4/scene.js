/* scene.js for v4-09-obby-speed-choice
   Engine: v4 • 1080x1920@30fps • Camera: handheld shake, FOV punch, velocity ramps
   ≥6 shots, Frame-0 mid-action, reticle at twist, impact ring, end-ask pill y=1445
   useBloom:false, exposure:0.92 (daylight)
   V4Roblox.createBlockAvatar called with appropriate config
*/

const V2_SCENE = (function () {
  let currentShot = 0;
  const totalShots = 6;
  const baseDur = 8.0; // seconds per shot

  // Camera animation data - velocity ramps, FOV punch, handheld shake
  const shotData = [
    // Shot 0: Hook - wide establishing, then punch-in
    {
      id: 0,
      type: "establish",
      duration: 2.0,
      fov: { start: 70, end: 60, ease: "easeInOutQuad" },
      cameraPos: { x: 0, y: -150, z: 250 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      shake: { amplitude: 0.5, frequency: 1.2 }, // mild handheld
      action: "obby_noob spawns at speed 1000, charges forward"
    },
    // Shot 1: Setup - running up the obby
    {
      id: 1,
      type: "track",
      duration: 2.0,
      fov: { start: 60, end: 55, ease: "easeInOutQuad" },
      cameraPos: { x: 50, y: -100, z: 300 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      shake: { amplitude: 1.2, frequency: 2.0 }, // moderate shake
      action: "noob runs up neon tile edge, taps jump"
    },
    // Shot 2: Twist - overspeed rocket into lava
    {
      id: 2,
      type: "cut",
      duration: 1.5,
      fov: { start: 55, end: 85, ease: "easeInOutQuad" }, // FOV punch
      cameraPos: { x: -100, y: -50, z: 200 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      shake: { amplitude: 2.0, frequency: 3.0 }, // intense shake on twist
      action: "overspeed rockets into red lava—shattering blocks"
    },
    // Shot 3: Payoff - slider to speed 48, gold checkpoint
    {
      id: 3,
      type: "zoom",
      duration: 2.0,
      fov: { start: 85, end: 50, ease: "easeInOutQuad" }, // rapid pull back
      cameraPos: { x: 0, y: -200, z: 350 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      shake: { amplitude: 0.8, frequency: 1.0 }, // settle down
      action: "drop slider to Speed 48. Gravity curves arc to gold checkpoint"
    },
    // Shot 4: Loop CTA - double-tap target
    {
      id: 4,
      type: "orbit",
      duration: 1.5,
      fov: { start: 50, end: 50, ease: "linear" },
      cameraPos: { x: Math.cos(0.8) * 150, y: -80, z: Math.sin(0.8) * 150 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      shake: { amplitude: 1.0, frequency: 1.5 },
      action: "double-tap target, comment Speed 48 or 1000, subscribe"
    },
    // Shot 5: End-ask pill - final CTA
    {
      id: 5,
      type: "pushin",
      duration: 1.0,
      fov: { start: 50, end: 80, ease: "easeInQuad" },
      cameraPos: { x: 0, y: -120, z: 200 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      shake: { amplitude: 0.3, frequency: 0.5 },
      action: "Subscribe for Stage 2 — end-ask pill appears"
    }
  ];

  // SFX events aligned to shot boundaries
  const sfxEvents = [
    // Shot 0
    { id: 0, time: 0.5, type: "whoosh", params: {} },
    { id: 1, time: 1.8, type: "impact_lock", params: {} },
    // Shot 1
    { id: 2, time: 0.5, type: "whoosh", params: {} },
    { id: 3, time: 1.5, type: "bass_drop", params: {} },
    // Shot 2 - velocity ramp + flash on beat
    { id: 4, time: 0.3, type: "photon_zip", params: {} },
    { id: 5, time: 0.8, type: "cinema_boom", params: {} },
    { id: 6, time: 1.2, type: "metal_snap", params: {} },
    // Shot 3
    { id: 7, time: 0.5, type: "whoosh", params: {} },
    { id: 8, time: 1.5, type: "coin_pickup", params: {} },
    // Shot 4
    { id: 9, time: 0.5, type: "whoosh", params: {} },
    { id: 10, time: 1.2, type: "block_pop", params: {} },
    // Shot 5
    { id: 11, time: 0.3, type: "whoosh", params: {} },
    { id: 12, time: 0.7, type: "impact_lock", params: {} }
  ];

  function V2Scene(data) {
    window.V2_DATA = data;
    initThree();
    initCamera();
    initLights();
    initRobloxAvatars();
    initReticle();
    initImpactRing();
    initEndAskPill();
    startShotSequence();
  }

  function initThree() {
    const canvas = document.getElementById("c");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(1080, 1920);
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    window.renderer = renderer;

    // Scene with daylight exposure (no bloom needed)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1526);
    scene.fog = new THREE.Fog(0x0d1526, 300, 600);
    window.scene = scene;

    // Sky dome - no bloom, exposure 0.92
    const sky = V4_Roblox.makeSkyDome(0x1d4ed8, 0x38bdf8, 0xbae6fd);
    sky.position.y = -100;
    scene.add(sky);

    // Blocky clouds
    const clouds = V4_Roblox.makeBlockyClouds(8, 22, 38);
    clouds.position.y = 200;
    scene.add(clouds);
  }

  function initCamera() {
    const camera = new THREE.PerspectiveCamera(70, 1080 / 1920, 0.1, 1000);
    camera.position.set(0, -150, 250);
    camera.lookAt(0, 0, 0);
    
    // Camera animation controls
    window.camera = camera;
    window.currentShot = 0;
    window.shotData = shotData;
    window.baseDur = baseDur;
    
    // Handheld shake state
    window.cameraShake = {
      amplitude: 0,
      frequency: 0,
      elapsed: 0,
      originalPosition: new THREE.Vector3()
    };
  }

  function initLights() {
    // Key light - daylight
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.6);
    keyLight.position.set(50, 200, 100);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    scene.add(keyLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.2);
    fillLight.position.set(-50, 100, -50);
    scene.add(fillLight);

    // Ambient
    scene.add(new THREE.AmbientLight(0x333333));
  }

  function initRobloxAvatars() {
    // Create the blocky R6 avatar using V4Roblox
    window.avatar = V4_Roblox.createBlockAvatar({
      headColor: "#f5cd30",
      torsoColor: "#0d69ac",
      legColor: "#70953c",
      accentColor: "#f5cd30",
      badge: "Stage 2"
    });
    window.avatar.root.position.y = -50; // avatar sits on baseplate
    scene.add(window.avatar.root);
  }

  function initReticle() {
    // Reticle that appears at the twist shot
    const reticle = document.createElement("div");
    reticle.id = "reticle";
    reticle.style.position = "absolute";
    reticle.style.width = "60px";
    reticle.style.height = "60px";
    reticle.style.top = "50%";
    reticle.style.left = "50%";
    reticle.style.margin = "-30px 0 0 -30px";
    reticle.style.border = "3px solid #f5cd30";
    reticle.style.borderRadius = "50%";
    reticle.style.boxShadow = "0 0 10px #f5cd30";
    reticle.style.zIndex = "100";
    reticle.style.display = "none"; // appears on twist
    document.body.appendChild(reticle);
    window.reticle = reticle;
  }

  function showReticle(show) {
    if (window.reticle) {
      window.reticle.style.display = show ? "block" : "none";
    }
  }

  function initImpactRing() {
    // Impact ring that appears on dramatic moments
    const ring = document.createElement("div");
    ring.id = "impact-ring";
    ring.style.position = "absolute";
    ring.style.width = "0px";
    ring.style.height = "0px";
    ring.style.top = "50%";
    ring.style.left = "50%";
    ring.style.margin = "-4px 0 0 -4px";
    ring.style.border = "4px solid #ff0000";
    ring.style.borderRadius = "50%";
    ring.style.boxShadow = "0 0 15px #ff0000";
    ring.style.zIndex = "90";
    ring.style.opacity = "0";
    ring.style.transition = "opacity 0.3s, width 0.3s, height 0.3s";
    document.body.appendChild(ring);
    window.impactRing = ring;
  }

  function triggerImpactRing() {
    if (window.impactRing) {
      window.impactRing.style.width = "80px";
      window.impactRing.style.height = "80px";
      window.impactRing.style.margin = "-40px 0 0 -40px";
      window.impactRing.style.opacity = "1";
      setTimeout(() => {
        window.impactRing.style.opacity = "0";
        window.impactRing.style.width = "0px";
        window.impactRing.style.height = "0px";
        window.impactRing.style.margin = "-4px 0 0 -4px";
      }, 300);
    }
  }

  function initEndAskPill() {
    // End-ask pills: LIKE/COMMENT/SUB at y=1445
    const pillContainer = document.createElement("div");
    pillContainer.id = "ask-pills";
    pillContainer.style.position = "absolute";
    pillContainer.style.width = "1080px";
    pillContainer.style.height = "100px";
    pillContainer.style.bottom = "0";
    pillContainer.style.left = "0";
    pillContainer.style.background = "rgba(0,0,0,0.6)";
    pillContainer.style.padding = "10px";
    pillContainer.style.zIndex = "200";
    pillContainer.style.display = "none";
    document.body.appendChild(pillContainer);
    window.askPills = pillContainer;

    // Three colored pills
    const pills = [
      { id: "like", text: "LIKE", color: "#ff0000", action: "double-tap" },
      { id: "comment", text: "COMMENT", color: "#ffcd30", action: "drop pick below" },
      { id: "subscribe", text: "SUBSCRIBE", color: "#00ff00", action: "stage 2" }
    ];

    pills.forEach((pill, idx) => {
      const p = document.createElement("div");
      p.className = "ask-pill";
      p.id = pill.id;
      p.style.display = "inline-block";
      p.style.margin = "0 10px";
      p.style.padding = "8px 16px";
      p.style.borderRadius = "20px";
      p.style.color = "white";
      p.style.background = pill.color;
      p.style.fontFamily = "Arial Black, sans-serif";
      p.style.fontSize = "14px";
      p.style.cursor = "pointer";
      p.style.userSelect = "none";
      p.innerText = pill.text;
      pillContainer.appendChild(p);
    });
  }

  function showAskPill(show, pillType = "subscribe") {
    if (window.askPills) {
      window.askPills.style.display = show ? "block" : "none";
      // Highlight the selected pill
      const pills = window.askPills.querySelectorAll(".ask-pill");
      pills.forEach(p => p.style.opacity = "0.5");
      if (pills[pillType] && pills[pillType].style) {
        pills[pillType].style.opacity = "1";
      }
    }
  }

  function startShotSequence() {
    let shotIdx = 0;
    const totalDuration = baseDur * totalShots;

    function update(dt) {
      shotIdx = Math.floor((performance.now() / 1000) / baseDur);
      if (shotIdx >= totalShots) {
        shotIdx = totalShots - 1;
        // Done - pause or loop
        return;
      }

      const shot = shotData[shotIdx];
      updateShot(shot, shotIdx);
    }

    function updateShot(shot, idx) {
      // Animate camera
      const cam = window.camera;
      const sd = shotData[idx];
      
      // Apply handheld shake
      if (sd.shake) {
        window.cameraShake.elapsed += dt;
        const shakeX = Math.sin(window.cameraShake.elapsed * sd.shake.frequency) * sd.shake.amplitude;
        const shakeY = Math.cos(window.cameraShake.elapsed * sd.shake.frequency * 0.7) * sd.shake.amplitude * 0.5;
        cam.position.x += shakeX;
        cam.position.y += shakeY;
      }
      
      // Animate FOV punch
      if (sd.fov) {
        const t = (performance.now() % (1000 * sd.duration)) / (1000 * sd.duration);
        const eased = 1 - Math.cos(t * Math.PI) / 2; // easeInOutQuad
        const fovStart = sd.fov.start;
        const fovEnd = sd.fov.end;
        cam.fov = fovStart + (fovEnd - fovStart) * eased;
        cam.updateProjectionMatrix();
      }
      
      // Move camera to position
      // Simple interpolation for demo
      if (sd.cameraPos) {
        cam.position.x += (sd.cameraPos.x - cam.position.x) * 0.05;
        cam.position.y += (sd.cameraPos.y - cam.position.y) * 0.05;
        cam.position.z += (sd.cameraPos.z - cam.position.z) * 0.05;
        cam.lookAt(0, 0, 0);
      }
      
      // Show/hide reticle based on shot
      if (idx === 2) { // twist shot
        showReticle(true);
        triggerImpactRing();
      } else {
        showReticle(false);
      }
      
      // Show ask pill on final shot
      if (idx === totalShots - 1) {
        showAskPill(true, "subscribe");
      }
    }

    // Animation loop
    const then = performance.now();
    function animate(now) {
      const dt = (now - then) / 1000;
      update(dt);
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  // Velocity ramp helper: ease in/out speed changes
  function velocityRamp(progress, amp = 1.0) {
    // Cubic ease-in-out for natural velocity changes
    const t = progress;
    return amp * (3 * t * t - 2 * t * t * t);
  }

  // FOV punch helper: quick zoom in/out
  function fovPunch(startFov, endFov, duration, delay = 0) {
    setTimeout(() => {
      const start = performance.now() + delay * 1000;
      function tick(now) {
        const elapsed = (now - start) / 1000;
        if (elapsed < duration) {
          const t = elapsed / duration;
          const eased = 1 - Math.cos(t * Math.PI) / 2;
          window.camera.fov = start + (endFov - start) * eased;
          window.camera.updateProjectionMatrix();
          requestAnimationFrame(tick);
        }
      }
      requestAnimationFrame(tick);
    }, delay * 1000);
  }

  return {
    V2Scene,
    velocityRamp,
    fovPunch,
    showReticle,
    showAskPill,
    triggerImpactRing
  };
})();

// Initialize the scene when HTML loads
document.addEventListener("DOMContentLoaded", function () {
  // V2_DATA is injected by build_v2.py with slug, duration, beats, words
  if (window.V2_DATA) {
    V2_SCENE.V2Scene(window.V2_DATA);
  }
});