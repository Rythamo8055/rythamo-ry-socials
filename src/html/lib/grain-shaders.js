// Reusable WebGL2 Animated Grained Gradient Shader Engine (6 tactile modes)
// Backwards-compatible with static calls renderField(ctx, W, H, mode, seed)
// and animated calls renderField(ctx, W, H, mode, { time, pulse, grainFps, seed }).

globalThis.GrainShaders = (() => {
  const VERT = `#version 300 es
    in vec2 a_pos;
    out vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const COMMON = `#version 300 es
    precision highp float;
    in vec2 v_uv;
    uniform vec2 u_res;
    uniform float u_seed;
    uniform float u_time;
    uniform float u_grainSeed;
    uniform float u_pulse;
    uniform int u_mode;
    out vec4 outColor;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec2 hash22(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.xx + p3.yz) * p3.zy);
    }

    float triNoise(vec2 px, float seedOff) {
      float a = hash12(px + seedOff);
      float b = hash12(px + seedOff + 19.37);
      return (a - b);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash12(i);
      float b = hash12(i + vec2(1.0, 0.0));
      float c = hash12(i + vec2(0.0, 1.0));
      float d = hash12(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 5; i++) {
        v += amp * vnoise(p);
        p = rot * p * 2.04 + 13.7;
        amp *= 0.5;
      }
      return v;
    }

    float bayer8(vec2 px) {
      int x = int(mod(px.x, 8.0));
      int y = int(mod(px.y, 8.0));
      int m = 0;
      for (int bit = 2; bit >= 0; bit--) {
        int bx = (x >> bit) & 1;
        int by = (y >> bit) & 1;
        int xorv = bx ^ by;
        m = (m << 2) | (xorv << 1) | bx;
      }
      return (float(m) + 0.5) / 64.0;
    }

    float softLobe(vec2 p, vec2 c, vec2 r) {
      vec2 d = (p - c) / r;
      return exp(-dot(d, d));
    }

    vec3 renderLovableBloom(vec2 uv, vec2 px) {
      float aspect = u_res.y / max(u_res.x, 1.0);
      vec2 p = vec2(uv.x, uv.y * aspect);
      vec2 flow = vec2(cos(u_time * 0.35), sin(u_time * 0.28)) * 0.14;
      float w1 = fbm(p * 2.1 + u_seed + flow);
      float w2 = fbm(p * 3.5 - u_seed + vec2(w1 * 1.4, -w1 * 0.9) - flow * 0.7);
      vec2 q = p + vec2(w1 - 0.5, w2 - 0.5) * 0.19;

      vec2 drift = vec2(sin(u_time * 0.45) * 0.06, cos(u_time * 0.38) * 0.05);
      vec3 base = vec3(0.032, 0.036, 0.068);
      float lBlue = softLobe(q, vec2(0.28, 0.36 * aspect / 1.25) - drift * 0.6, vec2(0.44, 0.44));
      float lSky  = softLobe(q, vec2(0.56, 0.44 * aspect / 1.25) + drift * 0.8, vec2(0.34, 0.28));
      float lCoral= softLobe(q, vec2(0.64, 0.24 * aspect / 1.25) + drift, vec2(0.38, 0.30));
      float lPink = softLobe(q, vec2(0.36, 0.16 * aspect / 1.25) - drift * 0.9, vec2(0.34, 0.24));
      float lCream= softLobe(q, vec2(0.58, 0.20 * aspect / 1.25) + drift * 0.5, vec2(0.20, 0.16));

      vec3 col = base;
      col = mix(col, vec3(0.09, 0.23, 0.96), clamp(lBlue * 1.15, 0.0, 1.0));
      col = mix(col, vec3(0.22, 0.72, 0.99), clamp(lSky * (0.85 + u_pulse * 0.12), 0.0, 1.0));
      col = mix(col, vec3(1.00, 0.31, 0.17), clamp(lCoral * (0.98 + u_pulse * 0.10), 0.0, 1.0));
      col = mix(col, vec3(0.95, 0.24, 0.58), clamp(lPink * 0.92, 0.0, 1.0));
      col += vec3(1.00, 0.93, 0.80) * clamp(lCream * (0.72 + u_pulse * 0.18), 0.0, 0.88);

      float coarse = triNoise(floor(px * 0.5), u_grainSeed + 1.1);
      float fine = triNoise(px, u_grainSeed + 7.3);
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      float weight = 0.065 + 0.085 * (1.0 - abs(lum * 2.0 - 1.0));
      col += (coarse * 0.55 + fine * 0.65) * weight;
      return clamp(col, 0.0, 1.0);
    }

    vec3 renderRisoDither(vec2 uv, vec2 px) {
      float aspect = u_res.y / max(u_res.x, 1.0);
      vec2 p = vec2(uv.x, uv.y * aspect);
      float field1 = fbm(p * 2.4 + vec2(0.3 + u_time * 0.22, 0.7 - u_time * 0.15));
      float blueMask = smoothstep(0.26, 0.78, sin((uv.x * 0.85 + uv.y * 0.65) * 3.1 + field1 * 2.2 + u_time * 0.5) * 0.5 + 0.5);
      vec2 oCent = vec2(0.76 - sin(u_time * 0.55) * 0.08, 0.56 * aspect / 1.25 + cos(u_time * 0.45) * 0.06);
      float orangeMask = softLobe(p + (field1 - 0.5) * 0.14, oCent, vec2(0.46, 0.52));

      vec2 cell = floor(px / 2.6);
      float bayer = bayer8(cell);
      float paperNoise = hash12(px * 0.85 + u_grainSeed * 0.05) * 0.12 - 0.06;
      float jitter = (hash12(cell + u_grainSeed * 0.2 + 4.1) - 0.5) * (0.16 + u_pulse * 0.08);

      float inkB = step(bayer + jitter, clamp(blueMask * (0.90 + u_pulse * 0.12), 0.0, 1.0));
      float inkO = step(fract(bayer + 0.37 + u_pulse * 0.10) + jitter * 0.8, clamp(orangeMask * 1.06, 0.0, 1.0));

      vec3 paper = vec3(0.957, 0.937, 0.902) + paperNoise * 0.45;
      vec3 cobalt = vec3(0.086, 0.235, 1.000);
      vec3 vermilion = vec3(1.000, 0.265, 0.102);

      vec3 col = paper;
      col = mix(col, col * mix(vec3(1.0), cobalt * 1.08, 0.88), inkB * 0.92);
      col = mix(col, col * mix(vec3(1.0), vermilion * 1.06, 0.92), inkO * 0.90);
      col += triNoise(px, u_grainSeed + 9.2) * 0.035;
      return clamp(col, 0.0, 1.0);
    }

    vec3 renderLiquidHalation(vec2 uv, vec2 px) {
      float aspect = u_res.y / max(u_res.x, 1.0);
      vec2 p = vec2(uv.x, uv.y * aspect);
      float t = u_time * 0.25;
      float wA = fbm(p * 2.6 + vec2(1.7 + t, 2.3 - t * 0.6));
      float wB = fbm(p * 3.2 + vec2(wA * 1.9, -wA * 1.4) + 5.2 + vec2(-t * 0.4, t * 0.5));
      float centerFocus = softLobe(p, vec2(0.54, 0.68 * aspect / 1.25), vec2(0.46, 0.44));
      float ribbon = exp(-pow(abs(wB - 0.50) * 6.8, 2.0)) * (0.35 + 0.85 * centerFocus);
      float rimCyan = exp(-pow(abs(wB - 0.38) * 8.2, 2.0)) * (0.30 + 0.75 * centerFocus);

      vec3 col = vec3(0.022, 0.036, 0.028);
      col = mix(col, vec3(0.055, 0.145, 0.105), clamp(wA * 0.65, 0.0, 0.7));
      col += vec3(0.76, 0.96, 0.20) * clamp(ribbon * (0.82 + u_pulse * 0.18), 0.0, 0.90);
      col += vec3(0.11, 0.78, 0.92) * clamp(rimCyan * (0.72 + u_pulse * 0.16), 0.0, 0.80);
      col += vec3(0.95, 0.28, 0.16) * pow(clamp(ribbon, 0.0, 1.0), 3.4) * 0.24;

      vec2 filmCell = floor(px * 0.75);
      float g = triNoise(filmCell, u_grainSeed + 4.4) * 0.65 + triNoise(px, u_grainSeed + 8.8) * 0.50;
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      float mid = 0.068 + 0.115 * (1.0 - abs(lum * 2.0 - 1.0));
      col += vec3(g * mid);
      return clamp(col, 0.0, 0.96);
    }

    vec3 renderWarmFrostAura(vec2 uv, vec2 px) {
      float aspect = u_res.y / max(u_res.x, 1.0);
      vec2 p = vec2(uv.x, uv.y * aspect);
      float warp = fbm(p * 2.0 + 3.4 + u_time * 0.18);
      vec2 q = p + (warp - 0.5) * 0.15;
      vec2 drift = vec2(sin(u_time * 0.42) * 0.05, cos(u_time * 0.34) * 0.04);

      vec3 alabaster = vec3(0.965, 0.941, 0.910);
      float lButter = softLobe(q, vec2(0.46, 0.70 * aspect / 1.25) - drift * 0.5, vec2(0.38, 0.32));
      float lPeach  = softLobe(q, vec2(0.62, 0.54 * aspect / 1.25) + drift, vec2(0.36, 0.30));
      float lRose   = softLobe(q, vec2(0.38, 0.44 * aspect / 1.25) - drift * 0.8, vec2(0.34, 0.30));
      float lIris   = softLobe(q, vec2(0.68, 0.32 * aspect / 1.25) + drift * 0.7, vec2(0.34, 0.28));

      vec3 col = alabaster;
      col = mix(col, vec3(1.000, 0.875, 0.610), clamp(lButter * 0.82, 0.0, 0.9));
      col = mix(col, vec3(1.000, 0.435, 0.335), clamp(lPeach * (0.86 + u_pulse * 0.08), 0.0, 0.92));
      col = mix(col, vec3(0.975, 0.245, 0.555), clamp(lRose * 0.78, 0.0, 0.88));
      col = mix(col, vec3(0.560, 0.450, 1.000), clamp(lIris * 0.74, 0.0, 0.86));

      float micro = triNoise(px, u_grainSeed + 11.2);
      float speck = step(0.968, hash12(px + u_grainSeed + 2.7)) * 0.065;
      col += micro * 0.068 - speck;
      float vig = length((uv - 0.5) * vec2(1.0, 1.15));
      col -= vig * vig * 0.06;
      return clamp(col, 0.0, 1.0);
    }

    vec3 renderMezzotintStipple(vec2 uv, vec2 px) {
      float aspect = u_res.y / max(u_res.x, 1.0);
      vec2 p = vec2(uv.x, uv.y * aspect);
      float radial = 1.0 - clamp(length((p - vec2(0.5, 0.54 * aspect / 1.25)) * vec2(1.15, 0.95)), 0.0, 1.25);
      float w = fbm(p * 3.0 + 7.1 + u_time * 0.24);
      float val = clamp(pow(radial, 1.25) + (w - 0.5) * 0.22 + u_pulse * 0.08, 0.0, 1.0);

      mat2 rot37 = mat2(0.7986, 0.6018, -0.6018, 0.7986);
      vec2 rx1 = px / 4.4;
      vec2 rx2 = (rot37 * px) / 3.7;
      vec2 g1 = floor(rx1), f1 = fract(rx1) - 0.5;
      vec2 g2 = floor(rx2), f2 = fract(rx2) - 0.5;
      float d1 = length(f1 - (hash22(g1 + u_grainSeed * 0.1) - 0.5) * 0.84);
      float d2 = length(f2 - (hash22(g2 + u_grainSeed * 0.1 + 17.3) - 0.5) * 0.84);
      float th = 0.07 + val * 0.48;
      float m1 = 1.0 - smoothstep(th - 0.12, th + 0.12, d1);
      float m2 = 1.0 - smoothstep(th - 0.14, th + 0.14, d2);
      float dotMask = max(m1, m2 * 0.85);

      vec3 cDeep = vec3(0.068, 0.028, 0.140);
      vec3 cViolet = vec3(0.415, 0.180, 1.000);
      vec3 cAmber = vec3(1.000, 0.620, 0.110);
      vec3 cBone = vec3(0.985, 0.955, 0.895);

      vec3 smoothCol = mix(cDeep, cViolet, smoothstep(0.05, 0.55, val));
      smoothCol = mix(smoothCol, cAmber, smoothstep(0.45, 0.82, val));
      smoothCol = mix(smoothCol, cBone, smoothstep(0.78, 1.0, val));

      vec3 inkTint = mix(cViolet * 1.18, cBone, smoothstep(0.35, 0.90, val));
      vec3 col = mix(smoothCol * 0.52, max(smoothCol, inkTint), dotMask * 0.88);
      col += triNoise(px, u_grainSeed + 14.5) * 0.072;
      return clamp(col, 0.0, 1.0);
    }

    vec3 renderThermalBrushed(vec2 uv, vec2 px) {
      float aspect = u_res.y / max(u_res.x, 1.0);
      vec2 p = vec2(uv.x, uv.y * aspect);
      float streak = fbm(vec2(px.x * 0.008 - u_time * 0.35, px.y * 0.11));
      float sweep = fbm(p * 2.5 + vec2(streak * 0.45, u_time * 0.22));
      vec2 hDrift = vec2(sin(u_time * 0.5) * 0.07, cos(u_time * 0.4) * 0.05);
      float heat = clamp(
        softLobe(p + (sweep - 0.5) * 0.16, vec2(0.68, 0.36 * aspect / 1.25) + hDrift, vec2(0.42, 0.45)) * (1.15 + u_pulse * 0.18) +
        softLobe(p, vec2(0.32, 0.68 * aspect / 1.25) - hDrift, vec2(0.34, 0.38)) * 0.58,
        0.0, 1.25
      );

      vec3 col = vec3(0.035, 0.045, 0.115);
      col = mix(col, vec3(0.240, 0.110, 0.630), smoothstep(0.05, 0.42, heat));
      col = mix(col, vec3(1.000, 0.160, 0.480), smoothstep(0.35, 0.74, heat));
      col = mix(col, vec3(1.000, 0.675, 0.175), smoothstep(0.64, 0.96, heat));
      col = mix(col, vec3(1.000, 0.965, 0.800), smoothstep(0.90, 1.18, heat));

      float brush = (streak - 0.5) * 0.12;
      float silver = triNoise(px, u_grainSeed + 21.3) * 0.075;
      col += vec3(brush * 1.1, brush * 0.85, brush * 0.7) + silver;
      return clamp(col, 0.0, 1.0);
    }

    void main() {
      vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
      vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
      vec3 col = vec3(0.0);

      if (u_mode == 0) col = renderLovableBloom(uv, px);
      else if (u_mode == 1) col = renderRisoDither(uv, px);
      else if (u_mode == 2) col = renderLiquidHalation(uv, px);
      else if (u_mode == 3) col = renderWarmFrostAura(uv, px);
      else if (u_mode == 4) col = renderMezzotintStipple(uv, px);
      else col = renderThermalBrushed(uv, px);

      outColor = vec4(col, 1.0);
    }
  `;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile failed');
    }
    return sh;
  }

  let glCanvas = null, gl = null, prog = null;
  let uRes = null, uSeed = null, uTime = null, uGrainSeed = null, uPulse = null, uMode = null;

  function ensureGL(W, H) {
    if (!glCanvas) {
      glCanvas = document.createElement('canvas');
      glCanvas.width = W;
      glCanvas.height = H;
      gl = glCanvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
      if (!gl) throw new Error('WebGL2 unavailable');
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, COMMON);
      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed');
      }
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uRes = gl.getUniformLocation(prog, 'u_res');
      uSeed = gl.getUniformLocation(prog, 'u_seed');
      uTime = gl.getUniformLocation(prog, 'u_time');
      uGrainSeed = gl.getUniformLocation(prog, 'u_grainSeed');
      uPulse = gl.getUniformLocation(prog, 'u_pulse');
      uMode = gl.getUniformLocation(prog, 'u_mode');
    }
    if (glCanvas.width !== W || glCanvas.height !== H) {
      glCanvas.width = W;
      glCanvas.height = H;
    }
  }

  function renderField(targetCtx, W, H, modeIndex, seedOrOpts = 1.73) {
    const opts = typeof seedOrOpts === 'object' && seedOrOpts !== null
      ? seedOrOpts
      : { seed: Number(seedOrOpts) || 1.73, time: 0, pulse: 0, grainFps: 12 };
    const seed = opts.seed ?? 1.73;
    const time = opts.time ?? 0;
    const pulse = opts.pulse ?? 0;
    const grainFps = opts.grainFps ?? 12;
    const grainSeed = grainFps > 0 ? seed + Math.floor(time * grainFps) * 1.37 : seed;

    ensureGL(W, H);
    gl.viewport(0, 0, W, H);
    gl.useProgram(prog);
    gl.uniform2f(uRes, W, H);
    gl.uniform1f(uSeed, seed);
    gl.uniform1f(uTime, time);
    gl.uniform1f(uGrainSeed, grainSeed);
    gl.uniform1f(uPulse, pulse);
    gl.uniform1i(uMode, modeIndex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    targetCtx.drawImage(glCanvas, 0, 0, W, H);
  }

  return { renderField };
})();
