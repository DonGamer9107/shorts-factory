/* V3 Cinema Three.js PBR (RoomEnvironment) + UnrealBloom EffectComposer + Minimalist Typography Engine */
window.V3Hud = (function () {
  const W = 1080;
  const H = 1920;
  const FONT_MAIN = '"Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';
  const FONT_MONO = '"Consolas", "DejaVu Sans Mono", monospace';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function easeOutCubic(u) {
    const t = clamp(u, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(u) {
    const t = clamp(u, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(u) {
    const t = clamp(u, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function createCinemaStage(scene, camera, opts) {
    const cfg = opts || {};
    const canvas = document.getElementById('c');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const glCanvas = document.createElement('canvas');
    glCanvas.width = W;
    glCanvas.height = H;
    const renderer = new THREE.WebGLRenderer({
      canvas: glCanvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = cfg.exposure !== undefined ? cfg.exposure : 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Multi-bounce HDR RoomEnvironment IBL reflections across all PBR metals/glass
    if (cfg.useEnv !== false && THREE.PMREMGenerator && THREE.RoomEnvironment) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = cfg.envIntensity !== undefined ? cfg.envIntensity : 0.72;
    }

    // HDR EffectComposer + UnrealBloomPass + OutputPass
    let composer = null;
    if (cfg.useBloom !== false && THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.OutputPass) {
      const rt = new THREE.WebGLRenderTarget(W, H, {
        type: THREE.HalfFloatType,
        samples: 4,
      });
      composer = new THREE.EffectComposer(renderer, rt);
      composer.setPixelRatio(1);
      composer.setSize(W, H);
      composer.addPass(new THREE.RenderPass(scene, camera));
      const bloom = new THREE.UnrealBloomPass(
        new THREE.Vector2(W, H),
        cfg.bloomStrength !== undefined ? cfg.bloomStrength : 0.34,
        cfg.bloomRadius !== undefined ? cfg.bloomRadius : 0.42,
        cfg.bloomThreshold !== undefined ? cfg.bloomThreshold : 0.82
      );
      composer.addPass(bloom);
      composer.addPass(new THREE.OutputPass());
    }

    const layout = [];
    function claim(id, kind, x, y, w, h) {
      layout.push({
        id,
        kind,
        x: Math.round(x),
        y: Math.round(y),
        w: Math.round(w),
        h: Math.round(h),
      });
    }

    function beginFrame(vignetteAlpha) {
      layout.length = 0;
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(glCanvas, 0, 0);

      const va = vignetteAlpha === undefined ? 0.28 : vignetteAlpha;
      if (va > 0) {
        const rg = ctx.createRadialGradient(W * 0.48, H * 0.46, W * 0.28, W * 0.5, H * 0.5, H * 0.68);
        rg.addColorStop(0, 'rgba(6, 9, 16, 0)');
        rg.addColorStop(1, `rgba(6, 9, 16, ${va})`);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
      window.LAYOUT = layout;
    }

    return { canvas, ctx, renderer, composer, claim, beginFrame, layout, W, H, FONT_MAIN, FONT_MONO };
  }

  function buildCaptionPhrases(words, endPad) {
    const phrases = [];
    if (!words || !words.length) return phrases;
    let cur = [];
    let chars = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const nextLen = chars + w.text.length + (cur.length ? 1 : 0);
      const prev = cur.length ? cur[cur.length - 1] : null;
      const beatChanged = prev && prev.beat && w.beat && prev.beat !== w.beat;
      const punctEnd = prev && /[.!?,;—:]$/.test(prev.text);
      if (cur.length > 0 && (cur.length >= 3 || nextLen > 16 || beatChanged || punctEnd)) {
        phrases.push({ words: cur, start: cur[0].start, end: w.start });
        cur = [];
        chars = 0;
      }
      cur.push(w);
      chars += w.text.length + (cur.length > 1 ? 1 : 0);
    }
    if (cur.length) {
      phrases.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end + (endPad || 0.45) });
    }
    return phrases;
  }

  function drawStrokedText(ctx, text, x, y, fill, stroke, lineW) {
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.80)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.strokeText(text, x, y);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  function drawMutedHookBanner(stage, t, cfg) {
    const fadeOutStart = cfg.fadeOutStart || 2.35;
    const fadeOutEnd = cfg.fadeOutEnd || 2.85;
    if (t > fadeOutEnd) return;
    const alpha = t < fadeOutStart ? 1 : 1 - easeOutCubic((t - fadeOutStart) / (fadeOutEnd - fadeOutStart));
    if (alpha <= 0.02) return;

    const { ctx, claim } = stage;
    const cx = cfg.cx || 495;
    const y0 = cfg.y || 195;
    const accent = cfg.accent || '#38BDF8';

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Minimalist hairline accent bar instead of heavy UI pill box
    ctx.fillStyle = accent;
    roundRectPath(ctx, cx - 72, y0, 144, 6, 3);
    ctx.fill();

    ctx.font = `900 58px ${FONT_MAIN}`;
    const line1 = cfg.line1 || '';
    const y1 = y0 + 54;
    drawStrokedText(ctx, line1, cx, y1, '#EEF4FF', '#050810', 18);

    ctx.font = `900 64px ${FONT_MAIN}`;
    const line2 = cfg.line2 || '';
    const y2 = y1 + 68;
    drawStrokedText(ctx, line2, cx, y2, '#F2D450', '#050810', 20);

    const w1 = ctx.measureText(line1).width;
    const w2 = ctx.measureText(line2).width;
    const boxW = Math.min(820, Math.max(220, w1, w2) + 28);
    claim('hook-banner', 'text', cx - boxW * 0.5, y0, boxW, (y2 + 36) - y0);
    ctx.restore();
  }

  function drawKineticCaptions(stage, t, phrases) {
    if (!phrases || !phrases.length) return;
    let active = null;
    for (let i = 0; i < phrases.length; i++) {
      if (t >= phrases[i].start && t <= phrases[i].end) {
        active = phrases[i];
        break;
      }
    }
    if (!active) return;

    const { ctx, claim } = stage;
    const cx = 490;
    const cy = 1320;
    const fontSize = 62;
    const gap = 18;

    ctx.save();
    ctx.font = `900 ${fontSize}px ${FONT_MAIN}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const widths = active.words.map((w) => ctx.measureText(w.text).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, active.words.length - 1);
    let cursorX = cx - totalW * 0.5;

    for (let i = 0; i < active.words.length; i++) {
      const w = active.words[i];
      const isLive = t >= w.start && t <= w.end;
      const pop = isLive ? 1 + 0.12 * easeOutBack((t - w.start) / 0.085) : 1.0;
      const wordCx = cursorX + widths[i] * 0.5;

      ctx.save();
      ctx.translate(wordCx, cy);
      ctx.scale(pop, pop);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drawStrokedText(
        ctx,
        w.text,
        0,
        0,
        isLive ? '#F2D450' : '#EEF4FF',
        '#04070D',
        20
      );
      ctx.restore();

      cursorX += widths[i] + gap;
    }

    const boxW = Math.min(840, totalW + 44);
    claim('caption', 'text', cx - boxW * 0.5, cy - 50, boxW, 100);
    ctx.restore();
  }

  function projectToScreen(vec3, camera) {
    const v = vec3.clone().project(camera);
    if (v.z > 1) return null;
    return {
      x: (v.x * 0.5 + 0.5) * W,
      y: (-v.y * 0.5 + 0.5) * H,
    };
  }

  // Ultra-clean zero-box 3D anchor callout (pure glowing dot + thin leader + crisp stroked label)
  function drawCleanPin(stage, camera, worldPos, opts) {
    const pt = projectToScreen(worldPos, camera);
    if (!pt) return;
    const { ctx, claim } = stage;
    const alpha = opts.alpha === undefined ? 1 : clamp(opts.alpha, 0, 1);
    if (alpha <= 0.03) return;

    const ox = opts.ox || 0;
    const oy = opts.oy || -70;
    const accent = opts.accent || '#38BDF8';
    const label = opts.label || '';
    const minY = opts.minY !== undefined ? opts.minY : 190;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 32px ${FONT_MAIN}`;
    const lw = ctx.measureText(label).width;
    const tx = clamp(pt.x + ox, 85 + lw * 0.5, 895 - lw * 0.5);
    let ty = clamp(pt.y + oy, minY + 24, 1500);
    if (ty > 1235 && ty < 1410) {
      ty = pt.y + oy < 1320 ? 1215 : 1430;
    }

    // Leader line + dot
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(tx, ty + (ty < pt.y ? 20 : -20));
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawStrokedText(ctx, label, tx, ty, accent, '#04070D', 12);

    claim(opts.id || `pin-${label}`, 'text', tx - lw * 0.5 - 10, ty - 22, lw + 20, 44);
    ctx.restore();
  }

  // Sleek corner numeric HUD readout (strictly inside top-left safe zone or custom coords)
  function drawCornerReadout(stage, id, title, valueText, accent, x, y, alpha) {
    const a = alpha === undefined ? 1 : clamp(alpha, 0, 1);
    if (a <= 0.02) return;
    const { ctx, claim } = stage;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    ctx.font = `800 22px ${FONT_MONO}`;
    const w1 = ctx.measureText(title).width;
    drawStrokedText(ctx, title, x, y, '#CBD5E1', '#04070D', 8);

    ctx.font = `900 44px ${FONT_MAIN}`;
    const w2 = ctx.measureText(valueText).width;
    drawStrokedText(ctx, valueText, x, y + 26, accent, '#04070D', 14);

    claim(id, 'text', x - 4, y - 4, Math.max(w1, w2) + 12, 78);
    ctx.restore();
  }

  // Interactive mind-game target reticle (stays clear of caption band 1235..1410)
  function drawTargetReticle(stage, t, cfg) {
    const start = cfg.start || 0;
    const end = cfg.end || 99;
    if (t < start || t > end) return;
    const { ctx, claim } = stage;
    const fadeIn = easeOutCubic((t - start) / 0.25);
    const fadeOut = t > end - 0.25 ? 1 - easeOutCubic((t - (end - 0.25)) / 0.25) : 1;
    const alpha = clamp(Math.min(fadeIn, fadeOut), 0, 1);
    if (alpha <= 0.02) return;

    const cx = cfg.x || 500;
    let cy = cfg.y || 920;
    if (cy > 1190 && cy < 1425) cy = 1140;
    const accent = cfg.accent || '#F43F5E';
    const label = cfg.label || 'DOUBLE-TAP TARGET';
    const pulse = 1 + 0.08 * Math.sin(t * 14);
    const rOuter = (cfg.radius || 54) * pulse;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -t * 48;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter * 0.45, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    // Crosshair ticks
    const tick = 14;
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (rOuter - 8), cy + Math.sin(ang) * (rOuter - 8));
      ctx.lineTo(cx + Math.cos(ang) * (rOuter + tick), cy + Math.sin(ang) * (rOuter + tick));
      ctx.stroke();
    }

    ctx.font = `900 28px ${FONT_MAIN}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ly = clamp(cy - rOuter - 28, 220, 1185);
    const lw = ctx.measureText(label).width;
    drawStrokedText(ctx, label, cx, ly, '#F8FAFC', '#04070D', 10);
    claim(cfg.id || 'target-reticle', 'text', cx - lw * 0.5 - 10, ly - 20, lw + 20, 40);
    ctx.restore();
  }

  // Broadcast-safe interactive Like / Comment / Subscribe cue pill during outro loop
  function drawEndAskPill(stage, t, cfg) {
    const start = cfg.start || 0;
    const end = cfg.end || 999;
    if (t < start || t > end) return;
    const { ctx, claim } = stage;
    const u = easeOutBack((t - start) / 0.28);
    const alpha = clamp(easeOutCubic((t - start) / 0.18), 0, 1);
    if (alpha <= 0.02) return;

    const cx = cfg.cx || 490;
    const cy = cfg.cy || 1445; // Safely below y=1320 captions & above y=1580 Shorts bar
    const parts = [
      { txt: cfg.likeText || 'DOUBLE-TAP LIKE', col: '#F43F5E' },
      { txt: cfg.commentText || 'COMMENT A / B', col: '#38BDF8' },
      { txt: cfg.subText || 'SUB FOR NEXT', col: '#F2D450' },
    ];

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 25px ${FONT_MAIN}`;
    const padX = 18;
    const gap = 12;
    const widths = parts.map((p) => ctx.measureText(p.txt).width + padX * 2);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
    const scale = clamp(0.86 + 0.14 * u, 0.85, 1.05);

    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    let cursorX = -totalW * 0.5;
    for (let i = 0; i < parts.length; i++) {
      const pw = widths[i];
      const ph = 46;
      ctx.fillStyle = 'rgba(7, 11, 20, 0.82)';
      roundRectPath(ctx, cursorX, -ph * 0.5, pw, ph, 23);
      ctx.fill();
      ctx.strokeStyle = parts[i].col;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = parts[i].col;
      ctx.fillText(parts[i].txt, cursorX + pw * 0.5, 1);
      cursorX += pw + gap;
    }

    const hitW = Math.min(860, totalW * scale + 12);
    claim(cfg.id || 'end-ask-pill', 'text', cx - hitW * 0.5, cy - 28, hitW, 56);
    ctx.restore();
  }

  // Non-glare expanding impact shock ring on climax beat
  function drawImpactRing(stage, t, tHit, cfg) {
    const dt = t - tHit;
    if (dt < 0 || dt > 0.65) return;
    const u = dt / 0.65;
    const { ctx } = stage;
    const cx = (cfg && cfg.x) || 540;
    const cy = (cfg && cfg.y) || 920;
    const r = ((cfg && cfg.r0) || 40) + easeOutCubic(u) * ((cfg && cfg.rMax) || 420);
    const alpha = (1 - u) * 0.62;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = (cfg && cfg.color) || '#38BDF8';
    ctx.lineWidth = 8 * (1 - u * 0.7);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  return {
    createCinemaStage,
    buildCaptionPhrases,
    drawStrokedText,
    drawMutedHookBanner,
    drawKineticCaptions,
    drawCleanPin,
    drawCornerReadout,
    drawTargetReticle,
    drawEndAskPill,
    drawImpactRing,
    projectToScreen,
    clamp,
    easeOutCubic,
    easeInOutCubic,
    easeOutBack,
    roundRectPath,
    W,
    H,
    FONT_MAIN,
    FONT_MONO,
  };
})();
