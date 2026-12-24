/* V2 Shared Three.js WebGL2 + 2D HUD Stage & Kinetic Caption Engine */
window.V2Hud = (function () {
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

  function createStage() {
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
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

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

    function beginFrame(scene, camera, vignetteAlpha) {
      layout.length = 0;
      renderer.render(scene, camera);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(glCanvas, 0, 0);

      const va = vignetteAlpha === undefined ? 0.36 : vignetteAlpha;
      if (va > 0) {
        const rg = ctx.createRadialGradient(W * 0.48, H * 0.45, W * 0.25, W * 0.5, H * 0.5, H * 0.65);
        rg.addColorStop(0, 'rgba(6, 10, 18, 0)');
        rg.addColorStop(1, `rgba(6, 10, 18, ${va})`);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
      window.LAYOUT = layout;
    }

    return { canvas, ctx, glCanvas, renderer, claim, beginFrame, layout, W, H, FONT_MAIN, FONT_MONO };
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
    ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.strokeText(text, x, y);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  function drawMutedHookBanner(stage, t, cfg) {
    // Crisp top hook active across muted scroll window t=0..2.85s
    const fadeOutStart = cfg.fadeOutStart || 2.35;
    const fadeOutEnd = cfg.fadeOutEnd || 2.85;
    if (t > fadeOutEnd) return;

    const alpha = t < fadeOutStart ? 1 : 1 - easeOutCubic((t - fadeOutStart) / (fadeOutEnd - fadeOutStart));
    if (alpha <= 0.02) return;

    const { ctx, claim } = stage;
    const cx = cfg.cx || 495;
    const pillY = cfg.y || 195;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Top tiny experiment tag pill
    ctx.font = `800 24px ${FONT_MONO}`;
    const tag = (cfg.tag || 'LIVE 3D PHYSICS TEST').toUpperCase();
    const tw = ctx.measureText(tag).width + 38;
    const px = cx - tw * 0.5;
    const py = pillY;
    ctx.fillStyle = 'rgba(10, 15, 28, 0.78)';
    roundRectPath(ctx, px, py, tw, 40, 20);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = cfg.accent || '#38BDF8';
    ctx.stroke();
    ctx.fillStyle = cfg.accent || '#38BDF8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, cx, py + 21);

    // Hero Hook Line 1 + Accent Line 2
    ctx.font = `900 56px ${FONT_MAIN}`;
    const line1 = cfg.line1 || 'CURVE vs STRAIGHT';
    const y1 = py + 84;
    drawStrokedText(ctx, line1, cx, y1, '#E8EEF8', '#050810', 16);

    ctx.font = `900 62px ${FONT_MAIN}`;
    const line2 = cfg.line2 || 'WHICH HITS FIRST?';
    const y2 = y1 + 66;
    drawStrokedText(ctx, line2, cx, y2, '#F2D450', '#050810', 18);

    const w1 = ctx.measureText(line1).width;
    const w2 = ctx.measureText(line2).width;
    const boxW = Math.min(820, Math.max(tw, w1, w2) + 28);
    claim('hook-banner', 'text', cx - boxW * 0.5, py - 4, boxW, (y2 + 34) - (py - 4));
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
    const cy = 1322;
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
      const pop = isLive ? 1 + 0.11 * easeOutBack((t - w.start) / 0.085) : 1.0;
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
        isLive ? '#F2D450' : '#E8EEF8',
        '#05080F',
        18
      );
      ctx.restore();

      cursorX += widths[i] + gap;
    }

    const boxW = Math.min(840, totalW + 40);
    claim('caption', 'text', cx - boxW * 0.5, cy - 48, boxW, 96);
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

  function drawWorldPill(stage, camera, worldPos, opts) {
    const pt = projectToScreen(worldPos, camera);
    if (!pt) return;
    const { ctx, claim } = stage;
    const ox = opts.ox || 0;
    const oy = opts.oy || -62;
    const accent = opts.accent || '#38BDF8';
    const sub = opts.sub || '';
    const title = opts.title || '';

    ctx.save();
    ctx.font = `900 28px ${FONT_MAIN}`;
    const wTitle = ctx.measureText(title).width;
    ctx.font = `700 22px ${FONT_MONO}`;
    const wSub = sub ? ctx.measureText(sub).width : 0;
    const pillW = Math.max(120, Math.max(wTitle, wSub) + 32);
    const pillH = sub ? 66 : 44;

    const rawX = pt.x + ox - pillW * 0.5;
    const minY = opts.minY !== undefined ? opts.minY : 190;
    let px = clamp(rawX, 70, 910 - pillW);
    let py = clamp(pt.y + oy - pillH * 0.5, minY, 1520 - pillH);

    // Keep clear of caption band [1245..1395]
    if (py + pillH > 1245 && py < 1395) {
      py = pt.y + oy < 1315 ? 1245 - pillH - 12 : 1405;
    }

    const alpha = opts.alpha === undefined ? 1 : clamp(opts.alpha, 0, 1);
    if (alpha <= 0.02) {
      ctx.restore();
      return;
    }
    ctx.globalAlpha = alpha;

    // Leader line + dot
    const anchorX = px + pillW * 0.5;
    const anchorY = py > pt.y ? py : py + pillH;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(anchorX, anchorY);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pill
    ctx.fillStyle = 'rgba(10, 16, 28, 0.84)';
    roundRectPath(ctx, px, py, pillW, pillH, 12);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = accent;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 26px ${FONT_MAIN}`;
    ctx.fillStyle = '#EBF2FC';
    ctx.fillText(title, px + pillW * 0.5, py + (sub ? 22 : pillH * 0.5 + 1));

    if (sub) {
      ctx.font = `700 20px ${FONT_MONO}`;
      ctx.fillStyle = accent;
      ctx.fillText(sub, px + pillW * 0.5, py + 47);
    }

    claim(opts.id || `pill-${title}`, 'text', px, py, pillW, pillH);
    ctx.restore();
  }

  return {
    createStage,
    buildCaptionPhrases,
    drawStrokedText,
    drawMutedHookBanner,
    drawKineticCaptions,
    drawWorldPill,
    projectToScreen,
    clamp,
    easeOutCubic,
    easeOutBack,
    roundRectPath,
    W,
    H,
    FONT_MAIN,
    FONT_MONO,
  };
})();
