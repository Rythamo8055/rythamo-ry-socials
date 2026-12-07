// Material 3 Expressive Shape, Wavy Progress, Dial & Wipe Primitives for HTML5 Canvas
// Works both in browser <script> tags and Node ESM imports via globalThis.M3.

globalThis.M3 = (() => {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const inv = (a, b, t) => clamp((t - a) / (b - a), 0, 1);
  const eo3 = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const eo4 = t => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
  const eoBack = t => {
    const x = clamp(t, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  /** Extract true transient peaks from a normalized audio envelope so visuals stay locked without jitter. */
  const beatPeak = (raw, threshold = 0.62) => clamp((clamp(raw, 0, 1) - threshold) / (1 - threshold), 0, 1);

  function traceRoundedPolygon(ctx, pts, rounding = 0.38) {
    const n = pts.length;
    if (n < 3) return;
    const radii = Array.isArray(rounding) ? rounding : new Array(n).fill(rounding);
    const cuts = [];
    for (let i = 0; i < n; i++) {
      const pPrev = pts[(i - 1 + n) % n];
      const pCur = pts[i];
      const pNext = pts[(i + 1) % n];
      const v1x = pPrev[0] - pCur[0], v1y = pPrev[1] - pCur[1];
      const v2x = pNext[0] - pCur[0], v2y = pNext[1] - pCur[1];
      const l1 = Math.hypot(v1x, v1y) || 1;
      const l2 = Math.hypot(v2x, v2y) || 1;
      const r = clamp(radii[i], 0, 0.49);
      const d1 = l1 * r, d2 = l2 * r;
      cuts.push([
        [pCur[0] + (v1x / l1) * d1, pCur[1] + (v1y / l1) * d1],
        pCur,
        [pCur[0] + (v2x / l2) * d2, pCur[1] + (v2y / l2) * d2],
      ]);
    }
    ctx.beginPath();
    ctx.moveTo(cuts[0][0][0], cuts[0][0][1]);
    for (let i = 0; i < n; i++) {
      const [s, v, e] = cuts[i];
      const nextS = cuts[(i + 1) % n][0];
      const c1x = s[0] + (2 / 3) * (v[0] - s[0]);
      const c1y = s[1] + (2 / 3) * (v[1] - s[1]);
      const c2x = e[0] + (2 / 3) * (v[0] - e[0]);
      const c2y = e[1] + (2 / 3) * (v[1] - e[1]);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, e[0], e[1]);
      ctx.lineTo(nextS[0], nextS[1]);
    }
    ctx.closePath();
  }

  function starPolygon(ctx, cx, cy, numPts, rOut, rIn, ro = 0.42, ri = 0.25, rotDeg = 0) {
    const pts = [];
    const radii = [];
    const offset = ((-90 + rotDeg) * Math.PI) / 180;
    for (let i = 0; i < numPts * 2; i++) {
      const ang = offset + (i * Math.PI) / numPts;
      const isOut = i % 2 === 0;
      const r = isOut ? rOut : rIn;
      pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
      radii.push(isOut ? ro : ri);
    }
    traceRoundedPolygon(ctx, pts, radii);
  }

  function cookie(ctx, cx, cy, r, sides = 9, rotDeg = 0) {
    const depth = sides <= 6 ? 0.78 : 0.85;
    starPolygon(ctx, cx, cy, sides, r, r * depth, 0.46, 0.38, rotDeg);
  }

  function sunny(ctx, cx, cy, r, very = false, rotDeg = 0) {
    if (very) starPolygon(ctx, cx, cy, 12, r, r * 0.74, 0.34, 0.22, rotDeg);
    else starPolygon(ctx, cx, cy, 8, r, r * 0.72, 0.40, 0.26, rotDeg);
  }

  function softBurst(ctx, cx, cy, r, rays = 10, rotDeg = 12) {
    starPolygon(ctx, cx, cy, rays, r, r * 0.62, 0.22, 0.36, rotDeg);
  }

  function clover(ctx, cx, cy, r, leaves = 4, rotDeg = 45) {
    const inner = leaves === 4 ? 0.56 : 0.68;
    starPolygon(ctx, cx, cy, leaves, r, r * inner, 0.49, 0.14, rotDeg);
  }

  function flower(ctx, cx, cy, r, petals = 8, rotDeg = 0) {
    starPolygon(ctx, cx, cy, petals, r, r * 0.64, 0.49, 0.12, rotDeg);
  }

  function arch(ctx, x, y, w, h, br = 44) {
    const rt = w / 2;
    const r = Math.min(br, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x, y + rt);
    ctx.arc(x + rt, y + rt, rt, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.closePath();
  }

  function squircle(ctx, x, y, w, h, r = 56) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function slanted(ctx, x, y, w, h, skew = 32, r = 34) {
    const pts = [[x + skew, y], [x + w, y], [x + w - skew, y + h], [x, y + h]];
    traceRoundedPolygon(ctx, pts, clamp(r / Math.min(w, h), 0, 0.25));
  }

  function gem(ctx, cx, cy, rx, ry, rotDeg = 0) {
    const ang = (rotDeg * Math.PI) / 180;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const raw = [
      [0, -ry], [rx * 0.88, -ry * 0.25], [rx, ry * 0.25],
      [0, ry], [-rx, ry * 0.25], [-rx * 0.88, -ry * 0.25],
    ];
    const pts = raw.map(([px, py]) => [cx + px * ca - py * sa, cy + px * sa + py * ca]);
    traceRoundedPolygon(ctx, pts, 0.35);
  }

  function puffy(ctx, cx, cy, rx, ry) {
    const raw = [
      [-0.55, -0.92], [0.0, -0.78], [0.55, -0.92],
      [0.96, -0.45], [0.86, 0.0], [0.96, 0.45],
      [0.55, 0.92], [0.0, 0.78], [-0.55, 0.92],
      [-0.96, 0.45], [-0.86, 0.0], [-0.96, -0.45],
    ];
    traceRoundedPolygon(ctx, raw.map(([px, py]) => [cx + px * rx, cy + py * ry]), 0.45);
  }

  function ghostish(ctx, cx, cy, w, h) {
    const hw = w / 2, hh = h / 2;
    const pts = [
      [cx - hw, cy + hh * 0.75],
      [cx - hw, cy - hh * 0.25],
      [cx - hw * 0.75, cy - hh * 0.85],
      [cx, cy - hh],
      [cx + hw * 0.75, cy - hh * 0.85],
      [cx + hw, cy - hh * 0.25],
      [cx + hw, cy + hh * 0.75],
      [cx + hw * 0.55, cy + hh * 0.98],
      [cx + hw * 0.22, cy + hh * 0.65],
      [cx, cy + hh * 0.98],
      [cx - hw * 0.22, cy + hh * 0.65],
      [cx - hw * 0.55, cy + hh * 0.98],
    ];
    traceRoundedPolygon(ctx, pts, 0.44);
  }

  function wavyBar(ctx, x, y, w, pct, activeCol, trackCol, opts = {}) {
    const { amp = 8, wavelength = 34, strokeW = 12, phase = 0 } = opts;
    const p = clamp(pct, 0.04, 1.0);
    const splitX = x + w * p;
    const activeW = Math.max(12, splitX - x - 10);
    const steps = Math.max(24, Math.floor(activeW / 3));

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = activeCol;
    ctx.lineWidth = strokeW;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const px = x + (activeW * i) / steps;
      const py = y + Math.sin(((px - x) * 2 * Math.PI) / wavelength + phase) * amp;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.lineWidth = Math.max(4, strokeW * 0.46);
    ctx.beginPath();
    ctx.moveTo(splitX, y - strokeW * 1.35);
    ctx.lineTo(splitX, y + strokeW * 1.35);
    ctx.stroke();

    const trackX = Math.min(x + w - 4, splitX + 10);
    if (trackX < x + w - 4) {
      ctx.strokeStyle = trackCol;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.moveTo(trackX, y);
      ctx.lineTo(x + w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Single-shot expanding M3 Cookie shockwave ring (progress 0->1). */
  function ringPulse(ctx, cx, cy, r0, r1, p, col, strokeW = 10, sides = 12, rotDeg = 0) {
    if (p <= 0 || p >= 1) return;
    const ep = eo3(p);
    const r = r0 + (r1 - r0) * ep;
    ctx.save();
    ctx.globalAlpha = (1 - ep) * 0.72;
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, strokeW * (1 - ep * 0.75));
    cookie(ctx, cx, cy, r, sides, rotDeg + ep * 16);
    ctx.stroke();
    ctx.restore();
  }

  /** 24-Bar M3 Expressive Radial Clock / Telemetry Dial. */
  function radialClock(ctx, cx, cy, r0, span, hours, p, peakPulse = 0, opts = {}) {
    const {
      nightCol = '#FF4D9E',
      peakCol = '#FFE066',
      dayCol = '#54E3FF',
      peakHour = 16,
      strokeW = 10.5,
      centerFont = '400 26px AntonLocal, sans-serif',
      centerLabel = 'IST',
    } = opts;
    const maxH = Math.max(...hours, 1);
    const ep = eo3(p);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = strokeW;
    for (let h = 0; h < hours.length; h++) {
      const sweep = clamp(ep * 24 - h * 0.45, 0, 1);
      if (sweep <= 0.01) continue;
      const v = hours[h];
      const ang = ((-90 + (h * 360) / hours.length) * Math.PI) / 180;
      const isNight = h >= 22 || h <= 4;
      const extra = isNight ? peakPulse * 0.14 : peakPulse * 0.04;
      const r1 = r0 + Math.max(0.12, v / maxH) * span * eo3(sweep) * (1 + extra);
      ctx.strokeStyle = h === peakHour ? peakCol : (isNight ? nightCol : dayCol);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
    text(ctx, centerLabel, cx, cy + 9, { font: centerFont, fill: '#FFFFFF' });
  }

  /** M3 Morph Iris Wipe transition helper; punches an M3 shape cutout over an offscreen plate. */
  function morphWipe(ctx, oCtx, w, h, cx, cy, r, sides, rotDeg, bgCol, ringCol, lineW = 10, shape = 'cookie') {
    oCtx.clearRect(0, 0, w, h);
    oCtx.fillStyle = bgCol;
    oCtx.fillRect(0, 0, w, h);

    oCtx.save();
    oCtx.globalCompositeOperation = 'destination-out';
    if (shape === 'clover') clover(oCtx, cx, cy, r, sides, rotDeg);
    else if (shape === 'flower') flower(oCtx, cx, cy, r, sides, rotDeg);
    else cookie(oCtx, cx, cy, r, sides, rotDeg);
    oCtx.fillStyle = '#fff';
    oCtx.fill();
    oCtx.restore();

    ctx.drawImage(oCtx.canvas, 0, 0, w, h);

    if (ringCol) {
      ctx.save();
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = lineW;
      if (shape === 'clover') clover(ctx, cx, cy, r + 4, sides, rotDeg);
      else if (shape === 'flower') flower(ctx, cx, cy, r + 4, sides, rotDeg);
      else cookie(ctx, cx, cy, r + 4, sides, rotDeg);
      ctx.stroke();
      ctx.restore();
    }
  }

  function shadowFill(ctx, fillStyle, blur = 28, dy = 14) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = dy;
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.restore();
  }

  function pill(ctx, x, y, w, h, fillStyle) {
    squircle(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  function chip(ctx, cx, cy, label, cw, ch, bg, fg, scale = 1, font = '900 15px MontBlack, sans-serif') {
    if (scale <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= clamp(scale, 0, 1);
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    pill(ctx, -cw / 2, -ch / 2, cw, ch, bg);
    text(ctx, label, 0, Math.round(ch * 0.13), { font, fill: fg });
    ctx.restore();
  }

  function shadowBox(ctx, drawShapeFn, cx, cy, scale, fillCol, drawTextFn, shadowBlur = 28, shadowDy = 14) {
    if (scale <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= clamp(scale, 0, 1);
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    drawShapeFn(ctx);
    shadowFill(ctx, fillCol, shadowBlur, shadowDy);
    drawTextFn(ctx);
    ctx.restore();
  }

  function text(ctx, str, x, y, {
    font = '900 40px MontBlack, sans-serif',
    fill = '#FFFFFF',
    align = 'center',
    baseline = 'alphabetic',
    tracking = '0px',
    alpha = 1,
  } = {}) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if ('letterSpacing' in ctx) ctx.letterSpacing = tracking;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  return {
    clamp, inv, eo3, eo4, eoBack, beatPeak,
    cookie, sunny, softBurst, clover, flower, arch, squircle, slanted, gem, puffy, ghostish,
    wavyBar, ringPulse, radialClock, morphWipe,
    shadowFill, pill, chip, shadowBox, text,
  };
})();
