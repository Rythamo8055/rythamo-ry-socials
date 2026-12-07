// Fast Quarter-Resolution Frosted Acrylic & Micro-Grain Layer for M3 Vector Shapes

globalThis.FrostedM3 = (() => {
  let smallCanvas = null;
  let smallCtx = null;
  let blurCanvas = null;
  let blurCtx = null;
  let grainCanvas = null;

  function getGrainTile(size = 256, alphaMax = 48) {
    if (grainCanvas) return grainCanvas;
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = grainCanvas.height = size;
    const gctx = grainCanvas.getContext('2d');
    const img = gctx.createImageData(size, size);
    let s = 0x517cc1b7;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd() > 0.5 ? 255 : 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = Math.round((rnd() * 0.7 + rnd() * 0.3) * alphaMax);
    }
    gctx.putImageData(img, 0, 0);
    return grainCanvas;
  }

  /**
   * Quarter-resolution blur pass: visually identical to ~40px full-res blur, 16x faster for 30fps renders.
   */
  function makeBlurSurface(srcCanvas, W, H, blurPx = 10, saturate = 1.32) {
    const sw = Math.max(64, Math.round(W * 0.25));
    const sh = Math.max(64, Math.round(H * 0.25));
    if (!smallCanvas) {
      smallCanvas = document.createElement('canvas');
      smallCtx = smallCanvas.getContext('2d');
      blurCanvas = document.createElement('canvas');
      blurCtx = blurCanvas.getContext('2d');
    }
    if (smallCanvas.width !== sw || smallCanvas.height !== sh) {
      smallCanvas.width = blurCanvas.width = sw;
      smallCanvas.height = blurCanvas.height = sh;
    }
    smallCtx.clearRect(0, 0, sw, sh);
    smallCtx.drawImage(srcCanvas, 0, 0, sw, sh);

    blurCtx.save();
    blurCtx.clearRect(0, 0, sw, sh);
    blurCtx.filter = `blur(${blurPx}px) saturate(${saturate})`;
    blurCtx.drawImage(smallCanvas, -12, -12, sw + 24, sh + 24);
    blurCtx.restore();
    return blurCanvas;
  }

  function drawFrostedShape(ctx, blurSurface, W, H, traceFn, opts = {}) {
    const {
      tint = 'rgba(255,255,255,0.12)',
      rimStart = 'rgba(255,255,255,0.88)',
      rimEnd = 'rgba(255,255,255,0.12)',
      rimWidth = 2.6,
      shadowCol = 'rgba(4,6,18,0.42)',
      shadowBlur = 46,
      shadowDy = 22,
      grainAlpha = 0.26,
      refractDx = 24,
      refractDy = -18,
      refractScale = 1.07,
      grainStep = 0,
    } = opts;

    // 1. Cast elevated ambient drop shadow
    ctx.save();
    ctx.shadowColor = shadowCol;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = shadowDy;
    traceFn(ctx);
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fill();
    ctx.restore();

    // 2. Refractive frosted interior
    ctx.save();
    traceFn(ctx);
    ctx.clip();
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.translate(W / 2 + refractDx, H / 2 + refractDy);
    ctx.scale(refractScale, refractScale);
    ctx.drawImage(blurSurface, -W / 2, -H / 2, W, H);
    ctx.restore();

    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, W, H);

    // 3. Tactile surface grain (shifts cleanly on stepped grain beats)
    const gPat = ctx.createPattern(getGrainTile(256, 52), 'repeat');
    if (gPat.setTransform && typeof DOMMatrix !== 'undefined' && grainStep) {
      gPat.setTransform(new DOMMatrix().translate((grainStep * 47) % 256, (grainStep * 31) % 256));
    }
    ctx.globalAlpha = grainAlpha;
    ctx.fillStyle = gPat;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 4. Specular rim bevel
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, rimStart);
    grad.addColorStop(0.55, 'rgba(255,255,255,0.28)');
    grad.addColorStop(1, rimEnd);
    traceFn(ctx);
    ctx.strokeStyle = grad;
    ctx.lineWidth = rimWidth;
    ctx.stroke();
    ctx.restore();
  }

  function sampleContourPoint(theta, kind, rx, ry) {
    const c = Math.cos(theta), s = Math.sin(theta);
    if (kind === 'cookie12') { const r = 0.90 + 0.10 * Math.cos(12 * theta); return [c * rx * r, s * ry * r]; }
    if (kind === 'clover4') { const r = 0.77 + 0.23 * Math.cos(4 * theta); return [c * rx * r, s * ry * r]; }
    if (kind === 'burst10') { const r = 0.80 + 0.20 * Math.cos(10 * theta); return [c * rx * r, s * ry * r]; }
    if (kind === 'puffy') { const r = 0.92 + 0.08 * Math.cos(4 * theta + 0.78); return [c * rx * r, s * ry * r]; }
    if (kind === 'squircle') {
      const p = 4.5, r = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), -1 / p);
      return [c * rx * r, s * ry * r];
    }
    return [c * rx, s * ry];
  }

  /** Trace an interpolated M3 silhouette path for frosted refraction or crisp strokes. */
  function traceMorphContour(ctx, fromSpec, toSpec, p) {
    const { eio3, lerp } = globalThis.M3Story;
    const ep = eio3(p);
    const cx = lerp(fromSpec.cx, toSpec.cx, ep);
    const cy = lerp(fromSpec.cy, toSpec.cy, ep);
    const rx = lerp(fromSpec.rx, toSpec.rx, ep);
    const ry = lerp(fromSpec.ry, toSpec.ry, ep);
    const rot = lerp(fromSpec.rot || 0, toSpec.rot || 0, ep) * (Math.PI / 180);
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const th = (i / 120) * Math.PI * 2;
      const [ax, ay] = sampleContourPoint(th + rot, fromSpec.kind, rx, ry);
      const [bx, by] = sampleContourPoint(th + rot, toSpec.kind, rx, ry);
      const px = cx + lerp(ax, bx, ep), py = cy + lerp(ay, by, ep);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return { cx, cy, rx, ry };
  }

  function maskedSplitLine(ctx, str, x, cy, p, opts = {}) {
    const { clamp, eo4 } = globalThis.M3;
    const { lerp } = globalThis.M3Story;
    if (p <= 0.01) return;
    const {
      size = 136,
      col = '#FFFFFF',
      wStart = 200,
      wEnd = 900,
      trackStart = 10,
      trackEnd = -6,
      fromTop = false,
      align = 'left',
      maxW = 1000,
      fontFamily = 'ArchivoVar, sans-serif',
    } = opts;
    const ep = eo4(p);
    const wght = Math.round(lerp(wStart, wEnd, ep));
    const trk = lerp(trackStart, trackEnd, ep);
    const slide = (1 - ep) * (fromTop ? -size * 1.1 : size * 1.1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, cy - size * 0.58, maxW + 400, size * 1.16);
    ctx.clip();
    ctx.globalAlpha = clamp(ep * 1.5, 0, 1);
    ctx.font = `${wght} ${size}px ${fontFamily}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${trk.toFixed(1)}px`;
    ctx.fillStyle = col;
    ctx.fillText(str, x, cy + slide);
    ctx.restore();
  }

  return { makeBlurSurface, drawFrostedShape, traceMorphContour, maskedSplitLine };
})();
