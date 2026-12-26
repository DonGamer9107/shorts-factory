/* v4_roblox.js — Procedural Blocky 3D Stud Textures, Articulated R6 Toy Avatars, Facial Expressions & Block-Shatter Kit */
window.V4Roblox = (function () {
  function makeStudTexture(hexColor, repeatX, repeatY, opts) {
    const cfg = opts || {};
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');

    g.fillStyle = hexColor;
    g.fillRect(0, 0, size, size);

    // Subtle tile seam
    g.strokeStyle = cfg.seamColor || 'rgba(0, 0, 0, 0.16)';
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, size - 3, size - 3);

    // Classic 4x4 circular raised stud embossing
    const cells = cfg.cells || 2;
    const step = size / cells;
    for (let ix = 0; ix < cells; ix++) {
      for (let iy = 0; iy < cells; iy++) {
        const cx = (ix + 0.5) * step;
        const cy = (iy + 0.5) * step;
        const r = step * 0.27;

        // Drop shadow bottom-right
        g.fillStyle = 'rgba(0, 0, 0, 0.22)';
        g.beginPath();
        g.arc(cx + 3, cy + 4, r, 0, Math.PI * 2);
        g.fill();

        // Main stud fill slightly brighter than base
        g.fillStyle = 'rgba(255, 255, 255, 0.13)';
        g.beginPath();
        g.arc(cx, cy, r, 0, Math.PI * 2);
        g.fill();

        // Crisp bevel ring
        g.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(cx, cy, r - 1.5, Math.PI * 0.9, Math.PI * 1.9);
        g.stroke();

        g.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        g.beginPath();
        g.arc(cx, cy, r - 1.5, -Math.PI * 0.1, Math.PI * 0.9);
        g.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    return tex;
  }

  function makeFaceTexture(mood, headHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = headHex || '#f5cd30';
    g.fillRect(0, 0, 256, 256);

    g.fillStyle = '#111827';
    g.strokeStyle = '#111827';
    g.lineCap = 'round';
    g.lineJoin = 'round';

    if (mood === 'oof' || mood === 'dizzy') {
      // Classic X _ X knocked-out eyes
      g.lineWidth = 11;
      [[82, 108], [174, 108]].forEach(([ex, ey]) => {
        g.beginPath(); g.moveTo(ex - 16, ey - 16); g.lineTo(ex + 16, ey + 16); g.stroke();
        g.beginPath(); g.moveTo(ex + 16, ey - 16); g.lineTo(ex - 16, ey + 16); g.stroke();
      });
      // Squiggly O mouth
      g.beginPath();
      g.arc(128, 174, 18, 0, Math.PI * 2);
      g.stroke();
    } else if (mood === 'shocked') {
      // Wide scared eyes + raised brows + tall O mouth
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(84, 110, 20, 24, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(172, 110, 20, 24, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#111827';
      g.beginPath(); g.arc(84, 112, 9, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(172, 112, 9, 0, Math.PI * 2); g.fill();
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(64, 72); g.lineTo(102, 82); g.stroke();
      g.beginPath(); g.moveTo(192, 72); g.lineTo(154, 82); g.stroke();
      g.beginPath(); g.ellipse(128, 172, 17, 22, 0, 0, Math.PI * 2); g.fill();
    } else if (mood === 'determined') {
      // Angled fierce brows + oval eyes + smirk
      g.beginPath(); g.ellipse(86, 114, 11, 16, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(170, 114, 11, 16, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 10;
      g.beginPath(); g.moveTo(64, 84); g.lineTo(104, 96); g.stroke();
      g.beginPath(); g.moveTo(192, 84); g.lineTo(152, 96); g.stroke();
      g.lineWidth = 8;
      g.beginPath(); g.arc(128, 152, 28, 0.25, Math.PI * 0.85); g.stroke();
    } else {
      // Classic cheerful blocky smile (:D)
      g.beginPath(); g.ellipse(88, 108, 10, 16, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(168, 108, 10, 16, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 9;
      g.beginPath(); g.arc(128, 146, 32, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeShirtTexture(shirtHex, accentHex, badgeText) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = shirtHex || '#0d69ac';
    g.fillRect(0, 0, 256, 256);

    // Subtle pocket collar + horizontal stripe
    g.fillStyle = accentHex || '#f5cd30';
    g.fillRect(0, 118, 256, 34);
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.fillRect(92, 0, 72, 22);

    if (badgeText) {
      g.fillStyle = '#0f172a';
      g.font = '900 32px Arial Black, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(badgeText, 128, 136);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Create articulated R6-proportion blocky avatar (feet rest at y = 0 in local group!)
  function createBlockAvatar(opts) {
    const cfg = opts || {};
    const headHex = cfg.headColor || '#f5cd30';
    const torsoHex = cfg.torsoColor || '#0d69ac';
    const legHex = cfg.legColor || '#70953c';
    const accentHex = cfg.accentColor || '#f5cd30';
    const badge = cfg.badge || '';

    const root = new THREE.Group();
    const scale = cfg.scale || 1.0;
    root.scale.setScalar(scale);

    const matSkin = new THREE.MeshStandardMaterial({ color: headHex, roughness: 0.35, metalness: 0.08 });
    const matLegs = new THREE.MeshStandardMaterial({ color: legHex, roughness: 0.42, metalness: 0.05 });
    const shirtTex = makeShirtTexture(torsoHex, accentHex, badge);
    const matTorsoSide = new THREE.MeshStandardMaterial({ color: torsoHex, roughness: 0.40, metalness: 0.08 });
    const matTorsoFront = new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.38, metalness: 0.08 });

    const faceTexMap = {
      smile: makeFaceTexture('smile', headHex),
      shocked: makeFaceTexture('shocked', headHex),
      determined: makeFaceTexture('determined', headHex),
      oof: makeFaceTexture('oof', headHex),
    };
    const matFace = new THREE.MeshStandardMaterial({ map: faceTexMap[cfg.mood || 'smile'], roughness: 0.32, metalness: 0.05 });

    // Torso (y: 1.0 -> 2.0)
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 1.0, 0.52),
      [matTorsoSide, matTorsoSide, matTorsoSide, matTorsoSide, matTorsoFront, matTorsoFront]
    );
    torso.position.y = 1.5;
    torso.castShadow = true;
    torso.receiveShadow = true;
    root.add(torso);

    // Classic cylindrical/blocky rounded R6 head (y: 2.02 -> 2.66) + top stud nub
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.64, 24), matSkin);
    head.position.y = 2.34;
    head.castShadow = true;
    const facePlate = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.50), matFace);
    facePlate.position.set(0, 0, 0.365);
    head.add(facePlate);
    const topStud = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), matSkin);
    topStud.position.y = 0.35;
    head.add(topStud);

    // Optional cap / headband
    if (cfg.capColor) {
      const matCap = new THREE.MeshStandardMaterial({ color: cfg.capColor, roughness: 0.36, metalness: 0.12 });
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.78), matCap);
      crown.position.set(0, 0.34, 0);
      head.add(crown);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.36), matCap);
      brim.position.set(0, 0.24, 0.44);
      head.add(brim);
    }
    root.add(head);

    // Articulated Limbs pivoted at shoulders (y=1.96) & hips (y=1.0)
    const armGeo = new THREE.BoxGeometry(0.46, 0.98, 0.46);
    armGeo.translate(0, -0.44, 0);
    const leftArm = new THREE.Mesh(armGeo, matSkin);
    leftArm.position.set(-0.75, 1.94, 0);
    leftArm.castShadow = true;
    const rightArm = new THREE.Mesh(armGeo, matSkin);
    rightArm.position.set(0.75, 1.94, 0);
    rightArm.castShadow = true;
    root.add(leftArm, rightArm);

    const legGeo = new THREE.BoxGeometry(0.48, 1.0, 0.50);
    legGeo.translate(0, -0.50, 0);
    const leftLeg = new THREE.Mesh(legGeo, matLegs);
    leftLeg.position.set(-0.26, 1.0, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(legGeo, matLegs);
    rightLeg.position.set(0.26, 1.0, 0);
    rightLeg.castShadow = true;
    root.add(leftLeg, rightLeg);

    // 12-part R6 "Oof" pop burst group (hidden until triggered!)
    const popGroup = new THREE.Group();
    popGroup.visible = false;
    const popParts = [];
    const popColors = [headHex, torsoHex, legHex, accentHex, '#ef4444'];
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.34, 0.34),
        new THREE.MeshStandardMaterial({ color: popColors[i % popColors.length], roughness: 0.32 })
      );
      m.castShadow = true;
      popGroup.add(m);
      const ang = (i / 12) * Math.PI * 2;
      popParts.push({
        mesh: m,
        vx: Math.cos(ang) * (2.6 + (i % 3) * 1.1),
        vy: 3.5 + (i % 4) * 1.4,
        vz: Math.sin(ang) * (2.6 + (i % 2) * 1.2),
        rx: (i % 2 === 0 ? 1 : -1) * 7.5,
        ry: (i % 3 === 0 ? 1 : -1) * 6.2,
      });
    }
    root.add(popGroup);

    function setMood(m) {
      if (faceTexMap[m]) {
        matFace.map = faceTexMap[m];
      }
    }

    function animateRun(phase, amp) {
      const a = amp === undefined ? 0.72 : amp;
      const s = Math.sin(phase);
      leftArm.rotation.x = s * a;
      rightArm.rotation.x = -s * a;
      leftLeg.rotation.x = -s * a * 1.08;
      rightLeg.rotation.x = s * a * 1.08;
      torso.position.y = 1.5 + Math.abs(Math.cos(phase)) * 0.06;
      head.position.y = 2.34 + Math.abs(Math.cos(phase)) * 0.06;
    }

    function animateFlail(t) {
      leftArm.rotation.x = -2.6 + Math.sin(t * 16) * 0.45;
      rightArm.rotation.x = -2.6 - Math.sin(t * 16) * 0.45;
      leftArm.rotation.z = 0.45;
      rightArm.rotation.z = -0.45;
      leftLeg.rotation.x = Math.sin(t * 20) * 0.65;
      rightLeg.rotation.x = -Math.sin(t * 20) * 0.65;
    }

    function setPopTime(uSeconds) {
      if (uSeconds <= 0) {
        torso.visible = head.visible = leftArm.visible = rightArm.visible = leftLeg.visible = rightLeg.visible = true;
        popGroup.visible = false;
        return;
      }
      torso.visible = head.visible = leftArm.visible = rightArm.visible = leftLeg.visible = rightLeg.visible = false;
      popGroup.visible = true;
      for (let i = 0; i < popParts.length; i++) {
        const p = popParts[i];
        p.mesh.position.set(
          p.vx * uSeconds,
          Math.max(-1.5, 1.4 + p.vy * uSeconds - 0.5 * 11.5 * uSeconds * uSeconds),
          p.vz * uSeconds
        );
        p.mesh.rotation.set(p.rx * uSeconds, p.ry * uSeconds, p.rx * 0.5 * uSeconds);
      }
    }

    return {
      root,
      torso,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      setMood,
      animateRun,
      animateFlail,
      setPopTime,
    };
  }

  function makeSkyDome(topHex, midHex, botHex) {
    const geo = new THREE.SphereGeometry(95, 32, 20);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(topHex || 0x1d4ed8) },
        uMid: { value: new THREE.Color(midHex || 0x38bdf8) },
        uBot: { value: new THREE.Color(botHex || 0xbae6fd) },
      },
      vertexShader: [
        'varying vec3 vW;',
        'void main() {',
        '  vec4 w = modelMatrix * vec4(position, 1.0);',
        '  vW = position;',
        '  gl_Position = projectionMatrix * viewMatrix * w;',
        '}',
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uTop;',
        'uniform vec3 uMid;',
        'uniform vec3 uBot;',
        'varying vec3 vW;',
        'void main() {',
        '  float h = clamp(normalize(vW).y, -0.2, 1.0);',
        '  vec3 col = h < 0.18 ? mix(uBot, uMid, smoothstep(-0.2, 0.18, h)) : mix(uMid, uTop, smoothstep(0.18, 0.85, h));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}',
      ].join('\n'),
    });
    return new THREE.Mesh(geo, mat);
  }

  function makeBlockyClouds(count, yBase, spread) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9, metalness: 0.0 });
    for (let i = 0; i < (count || 8); i++) {
      const ang = (i / (count || 8)) * Math.PI * 2;
      const dist = (spread || 38) + (i % 3) * 8;
      const cl = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(7.5, 2.2, 4.2), mat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 3.6), mat);
      b2.position.set(1.2, 1.2, 0);
      cl.add(b1, b2);
      cl.position.set(Math.cos(ang) * dist, (yBase || 22) + (i % 3) * 3.5, Math.sin(ang) * dist);
      cl.rotation.y = ang + Math.PI * 0.5;
      g.add(cl);
    }
    return g;
  }

  return {
    makeStudTexture,
    makeFaceTexture,
    makeShirtTexture,
    createBlockAvatar,
    makeSkyDome,
    makeBlockyClouds,
  };
})();
