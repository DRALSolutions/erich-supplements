/**
 * "Água colorida" (estilo ink reveal): simulação de fluido (WebGL2) que reage ao mouse/dedo.
 * A tinta é opaca e passa POR CIMA do texto marcado com [data-ink-text]:
 * onde ela cobre as letras, elas aparecem brancas.
 * Baseada no método "stable fluids": a cada quadro a velocidade é
 * transportada, ganha redemoinhos (vorticidade), vira incompressível
 * (pressão) e carrega a tinta. A tinta some aos poucos.
 *
 * Uso: const stop = startFluid(canvas, areaQueOuveOMouse); ... stop();
 */

// só verdes: a cor da marca e variações (mais escuro / mais claro)
const PALETTE: [number, number, number][] = [
  [0.05, 0.71, 0.01], // verde da marca
  [0.02, 0.5, 0.06], // verde escuro
  [0.2, 0.85, 0.08], // verde claro
  [0.03, 0.62, 0.03], // verde médio
];

const CONFIG = {
  simRes: 128,
  dyeRes: 720,
  pressureIters: 20,
  curl: 4, // redemoinhos (baixo = mancha mais "sólida")
  velDissipation: 2.2, // o movimento para rápido: a tinta fica perto do traço
  dyeDissipation: 1.3, // quanto tempo a tinta demora a sumir
  pressure: 0.8,
  radius: 0.03, // espessura do traço (%)
  force: 2600,
  intensity: 0.5, // quantidade de tinta por movimento
};

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 texel;
out vec2 vUv, vL, vR, vT, vB;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texel.x, 0.0);
  vR = vUv + vec2(texel.x, 0.0);
  vT = vUv + vec2(0.0, texel.y);
  vB = vUv - vec2(0.0, texel.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 o;
`;

const FRAG = {
  splat: `${HEAD}
uniform sampler2D uTarget; uniform float aspect, radius, cap; uniform vec3 color; uniform vec2 point;
void main() {
  vec2 p = vUv - point; p.x *= aspect;
  vec3 v = texture(uTarget, vUv).xyz + exp(-dot(p, p) / radius) * color;
  if (cap > 0.0) { float m = max(v.r, max(v.g, v.b)); if (m > cap) v *= cap / m; }
  o = vec4(v, 1.0);
}`,
  advect: `${HEAD}
uniform sampler2D uVelocity, uSource; uniform vec2 simTexel; uniform float dt, dissipation;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * simTexel;
  o = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,
  divergence: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x, R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y, B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  curl: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `${HEAD}
uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
void main() {
  float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x, B = texture(uCurl, vB).x, C = texture(uCurl, vUv).x;
  vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  f /= length(f) + 0.0001; f *= curl * C; f.y *= -1.0;
  vec2 v = texture(uVelocity, vUv).xy + f * dt;
  o = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`,
  pressure: `${HEAD}
uniform sampler2D uPressure, uDivergence;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4((L + R + B + T - texture(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${HEAD}
uniform sampler2D uPressure, uVelocity;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4(texture(uVelocity, vUv).xy - vec2(R - L, T - B), 0.0, 1.0);
}`,
  clear: `${HEAD}
uniform sampler2D uTexture; uniform float value;
void main() { o = value * texture(uTexture, vUv); }`,
  // tinta opaca com borda definida; letras cobertas ficam brancas (alfa pré-multiplicado)
  // tinta em degradê pela espessura: lima nas pontas finas -> verde da marca -> verde-escuro no miolo,
  // com um contorno fino mais escuro (efeito aquarela). Letras cobertas ficam brancas.
  display: `${HEAD}
uniform sampler2D uTexture, uText;
uniform vec2 texel;
float dens(vec2 uv) {
  vec3 c = max(texture(uTexture, uv).rgb, 0.0);
  return max(c.r, max(c.g, c.b));
}
void main() {
  float d = dens(vUv);
  float a = smoothstep(0.1, 0.15, d);
  vec3 lime = vec3(0.55, 0.95, 0.25);
  vec3 brand = vec3(0.047, 0.714, 0.008);
  vec3 deep = vec3(0.02, 0.33, 0.04);
  vec3 ink = mix(lime, brand, smoothstep(0.12, 0.35, d));
  ink = mix(ink, deep, smoothstep(0.45, 1.0, d));
  // contorno: perto da borda (vizinho sem tinta) escurece um pouco
  vec2 e = texel * 2.5;
  float mn = min(min(dens(vUv + vec2(e.x, 0.0)), dens(vUv - vec2(e.x, 0.0))),
                 min(dens(vUv + vec2(0.0, e.y)), dens(vUv - vec2(0.0, e.y))));
  float rim = 1.0 - smoothstep(0.1, 0.16, mn);
  ink = mix(ink, deep, rim * 0.6);
  float m = texture(uText, vUv).a;
  vec3 col = mix(ink, vec3(1.0), m);
  o = vec4(col * a, a);
}`,};

type Program = { prog: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type FBO = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type DoubleFBO = { read: FBO; write: FBO; swap: () => void };

export function startFluid(canvas: HTMLCanvasElement, area: HTMLElement): () => void {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return () => {};
  gl.getExtension("OES_texture_float_linear");

  // ---------- shaders ----------
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const make = (src: string): Program => {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, src));
    gl.bindAttribLocation(prog, 0, "aPos");
    gl.linkProgram(prog);
    const u: Program["u"] = {};
    const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(prog, i)!.name;
      u[name] = gl.getUniformLocation(prog, name);
    }
    return { prog, u };
  };
  let P: Record<keyof typeof FRAG, Program>;
  try {
    P = Object.fromEntries(Object.entries(FRAG).map(([k, src]) => [k, make(src)])) as typeof P;
  } catch (err) {
    console.warn("Água colorida desligada:", err);
    return () => {};
  }

  // quadrado que cobre a tela
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  // ---------- texturas ----------
  const createFBO = (w: number, h: number): FBO => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };
  const createDouble = (w: number, h: number): DoubleFBO => {
    const d = {
      read: createFBO(w, h),
      write: createFBO(w, h),
      swap() {
        [d.read, d.write] = [d.write, d.read];
      },
    };
    return d;
  };
  const free = (f: FBO) => {
    gl.deleteTexture(f.tex);
    gl.deleteFramebuffer(f.fbo);
  };

  let velocity: DoubleFBO, dye: DoubleFBO, pressure: DoubleFBO, divergence: FBO, curl: FBO;
  const sizeFor = (res: number) => {
    const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    return aspect >= 1
      ? [Math.round(res * aspect), res]
      : [res, Math.round(res / aspect)];
  };
  const allocate = () => {
    [velocity, dye, pressure].forEach((d) => d && (free(d.read), free(d.write)));
    [divergence, curl].forEach((f) => f && free(f));
    const [sw, sh] = sizeFor(CONFIG.simRes);
    const [dw, dh] = sizeFor(CONFIG.dyeRes);
    velocity = createDouble(sw, sh);
    pressure = createDouble(sw, sh);
    divergence = createFBO(sw, sh);
    curl = createFBO(sw, sh);
    dye = createDouble(dw, dh);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width === w && canvas.height === h && velocity) return false;
    canvas.width = w;
    canvas.height = h;
    allocate();
    return true;
  };

  // ---------- desenho ----------
  const program = (p: Program, texel: [number, number]) => {
    gl.useProgram(p.prog);
    gl.uniform2f(p.u.texel, texel[0], texel[1]);
    return p.u;
  };
  let unit = 0;
  const bind = (loc: WebGLUniformLocation | null, f: FBO) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.uniform1i(loc, unit++);
  };
  const blit = (target: FBO | null) => {
    if (target) {
      gl.viewport(0, 0, target.w, target.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    unit = 0;
  };

  const splat = (x: number, y: number, dx: number, dy: number, color: [number, number, number], size = 1) => {
    const aspect = canvas.width / canvas.height;
    const radius = ((CONFIG.radius * size) / 100) * (aspect > 1 ? aspect : 1);
    let u = program(P.splat, [1 / velocity.read.w, 1 / velocity.read.h]);
    bind(u.uTarget, velocity.read);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.point, x, y);
    gl.uniform3f(u.color, dx, dy, 0);
    gl.uniform1f(u.radius, radius);
    gl.uniform1f(u.cap, 0);
    blit(velocity.write);
    velocity.swap();

    u = program(P.splat, [1 / dye.read.w, 1 / dye.read.h]);
    bind(u.uTarget, dye.read);
    gl.uniform1f(u.aspect, aspect);
    gl.uniform2f(u.point, x, y);
    gl.uniform3f(u.color, ...color);
    gl.uniform1f(u.radius, radius);
    gl.uniform1f(u.cap, 1);
    blit(dye.write);
    dye.swap();
  };

  const step = (dt: number) => {
    const t: [number, number] = [1 / velocity.read.w, 1 / velocity.read.h];

    let u = program(P.curl, t);
    bind(u.uVelocity, velocity.read);
    blit(curl);

    u = program(P.vorticity, t);
    bind(u.uVelocity, velocity.read);
    bind(u.uCurl, curl);
    gl.uniform1f(u.curl, CONFIG.curl);
    gl.uniform1f(u.dt, dt);
    blit(velocity.write);
    velocity.swap();

    u = program(P.divergence, t);
    bind(u.uVelocity, velocity.read);
    blit(divergence);

    u = program(P.clear, t);
    bind(u.uTexture, pressure.read);
    gl.uniform1f(u.value, CONFIG.pressure);
    blit(pressure.write);
    pressure.swap();

    u = program(P.pressure, t);
    for (let i = 0; i < CONFIG.pressureIters; i++) {
      bind(u.uDivergence, divergence);
      bind(u.uPressure, pressure.read);
      blit(pressure.write);
      pressure.swap();
    }

    u = program(P.gradient, t);
    bind(u.uPressure, pressure.read);
    bind(u.uVelocity, velocity.read);
    blit(velocity.write);
    velocity.swap();

    u = program(P.advect, t);
    bind(u.uVelocity, velocity.read);
    bind(u.uSource, velocity.read);
    gl.uniform2f(u.simTexel, t[0], t[1]);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, CONFIG.velDissipation);
    blit(velocity.write);
    velocity.swap();

    u = program(P.advect, [1 / dye.read.w, 1 / dye.read.h]);
    bind(u.uVelocity, velocity.read);
    bind(u.uSource, dye.read);
    gl.uniform2f(u.simTexel, t[0], t[1]);
    gl.uniform1f(u.dt, dt);
    gl.uniform1f(u.dissipation, CONFIG.dyeDissipation);
    blit(dye.write);
    dye.swap();
  };

  const render = () => {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const u = program(P.display, [1 / canvas.width, 1 / canvas.height]);
    bind(u.uTexture, dye.read);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.uniform1i(u.uText, unit++);
    blit(null);
    gl.disable(gl.BLEND);
  };

  // ---------- máscara do texto (letras que ficam brancas sob a tinta) ----------
  const textTex = gl.createTexture()!;
  const maskCanvas = document.createElement("canvas");
  const buildTextMask = () => {
    const w = canvas.width;
    const h = canvas.height;
    maskCanvas.width = w;
    maskCanvas.height = h;
    const ctx = maskCanvas.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);
    const box = canvas.getBoundingClientRect();
    const sx = w / box.width;
    const sy = h / box.height;
    area.querySelectorAll<HTMLElement>("[data-ink-text]").forEach((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const el = node.parentElement!;
        const text = node.textContent ?? "";
        if (!text.trim() || el.closest("a, [data-ink-skip]")) continue;
        const cs = getComputedStyle(el);
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * sy}px ${cs.fontFamily}`;
        (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing =
          `${(parseFloat(cs.letterSpacing) || 0) * sx}px`;
        ctx.fillStyle = "#000";
        const range = document.createRange();
        // palavra por palavra, para respeitar as quebras de linha
        const re = /\S+/g;
        for (let m = re.exec(text); m; m = re.exec(text)) {
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const r = range.getBoundingClientRect();
          if (!r.width) continue;
          const word = cs.textTransform === "uppercase" ? m[0].toUpperCase() : m[0];
          const ascent = ctx.measureText(word).fontBoundingBoxAscent;
          ctx.fillText(word, (r.left - box.left) * sx, (r.top - box.top) * sy + ascent);
        }
      }
    });
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  // ---------- mouse / dedo ----------
  let colorIndex = 0;
  let colorT = 0;
  const currentColor = (): [number, number, number] => {
    const a = PALETTE[colorIndex % PALETTE.length];
    const b = PALETTE[(colorIndex + 1) % PALETTE.length];
    const k = colorT;
    return [0, 1, 2].map((i) => (a[i] + (b[i] - a[i]) * k) * CONFIG.intensity) as [number, number, number];
  };
  // amount: fração da tinta do ponto (pontos preenchidos no trajeto levam menos)
  const queue: { x: number; y: number; dx: number; dy: number; size?: number; amount?: number }[] = [];
  // distância máxima entre dois pontos de tinta (menor que a espessura do traço)
  const STEP = 0.008;
  let last: { x: number; y: number } | null = null;

  // ---------- letras empurradas pela água ----------
  // cada letra do título ([data-ink-char]) é uma mola: o mouse passando empurra e ela volta
  const chars = [...area.querySelectorAll<HTMLElement>("[data-ink-char]")];
  const off = chars.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
  const pointer = { x: -1e4, y: -1e4, dx: 0, dy: 0 };
  let lettersMoving = false;
  const updateLetters = (dt: number) => {
    if (!chars.length) return false;
    const R = 170; // raio de alcance do "empurrão" (px)
    const pdx = pointer.dx,
      pdy = pointer.dy;
    pointer.dx = pointer.dy = 0;
    const push = Math.hypot(pdx, pdy) > 0.5;
    // lê todas as posições antes de escrever (evita recalcular o layout a cada letra)
    const centers = push
      ? chars.map((el, i) => {
          const b = el.getBoundingClientRect();
          return [b.left + b.width / 2 - off[i].x, b.top + b.height / 2 - off[i].y];
        })
      : null;
    let moving = false;
    off.forEach((o, i) => {
      if (centers) {
        const ex = centers[i][0] - pointer.x,
          ey = centers[i][1] - pointer.y;
        const d = Math.hypot(ex, ey);
        if (d < R) {
          const f = (1 - d / R) ** 2;
          const k = Math.min(1, Math.hypot(pdx, pdy) / 12);
          o.vx += pdx * 6 * f + (ex / (d || 1)) * 150 * f * k;
          o.vy += pdy * 6 * f + (ey / (d || 1)) * 150 * f * k;
        }
      }
      // mola + amortecimento
      o.vx += (-70 * o.x - 9 * o.vx) * dt;
      o.vy += (-70 * o.y - 9 * o.vy) * dt;
      o.x = Math.max(-26, Math.min(26, o.x + o.vx * dt));
      o.y = Math.max(-26, Math.min(26, o.y + o.vy * dt));
      if (Math.abs(o.x) + Math.abs(o.y) + Math.abs(o.vx) * 0.02 + Math.abs(o.vy) * 0.02 > 0.15) moving = true;
      else o.x = o.y = o.vx = o.vy = 0;
    });
    chars.forEach((el, i) => {
      const o = off[i];
      // desloca a letra (a máscara branca acompanha porque lê a posição real)
      el.style.transform = o.x || o.y ? `translate(${o.x.toFixed(2)}px, ${o.y.toFixed(2)}px)` : "";
    });
    return moving;
  };

  const onMove = (e: PointerEvent) => {
    // o cursor andou de verdade na tela? Ao carregar a página, o layout muda embaixo do
    // cursor parado e o navegador dispara "pointermove" na mesma posição; como o canvas
    // mudou de lugar, isso virava um traço de tinta sem ninguém mexer o mouse.
    const moved = pointer.x > -1e3 && (e.clientX !== pointer.x || e.clientY !== pointer.y);
    if (pointer.x > -1e3) {
      pointer.dx += e.clientX - pointer.x;
      pointer.dy += e.clientY - pointer.y;
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      last = null;
      return;
    }
    if (last && moved) {
      const aspect = r.width / r.height;
      const lim = (v: number) => Math.max(-0.04, Math.min(0.04, v));
      const dx = lim((x - last.x) * aspect);
      const dy = lim(y - last.y);
      if (Math.abs(dx) + Math.abs(dy) > 0.0005) {
        // mouse rápido dá saltos maiores que a espessura do traço: sem preencher o caminho,
        // a tinta sai em bolinhas separadas. Espalha pontos ao longo do trajeto, com menos
        // tinta e força em cada um, para o traço ficar contínuo sem engrossar.
        const dist = Math.hypot((x - last.x) * aspect, y - last.y);
        const n = Math.min(32, Math.max(1, Math.ceil(dist / STEP)));
        const k = 1 / Math.sqrt(n);
        for (let i = 1; i <= n; i++) {
          const t = i / n;
          queue.push({
            x: last.x + (x - last.x) * t,
            y: last.y + (y - last.y) * t,
            dx: dx * k,
            dy: dy * k,
            amount: n > 1 ? Math.max(0.35, k * 1.6) : 1,
          });
        }
        // respingos pequenos voando para os lados
        const speed = Math.hypot(dx, dy);
        if (Math.random() < Math.min(0.5, speed * 12)) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 0.03 + Math.random() * 0.07;
          queue.push({
            x: x + Math.cos(ang) * dist * (r.height / r.width),
            y: y + Math.sin(ang) * dist,
            dx: dx * 0.3,
            dy: dy * 0.3,
            size: 0.04 + Math.random() * 0.08,
          });
        }
      }
    }
    last = { x, y };
    wake();
  };
  const onLeave = () => {
    last = null;
    pointer.x = pointer.y = -1e4;
    pointer.dx = pointer.dy = 0;
  };
  area.addEventListener("pointermove", onMove, { passive: true });
  area.addEventListener("pointerleave", onLeave);
  area.addEventListener("animationend", buildTextMask);

  // ---------- laço ----------
  let raf = 0;
  let running = false;
  let visible = true;
  let idle = 0;
  let prev = performance.now();
  let maskAt = 0;

  const loop = (now: number) => {
    const dt = Math.min((now - prev) / 1000, 1 / 30);
    prev = now;
    const wasMoving = lettersMoving;
    lettersMoving = updateLetters(dt);
    if (resize() || lettersMoving || wasMoving || now - maskAt > 700) {
      buildTextMask();
      maskAt = now;
    }
    if (lettersMoving) idle = 0;
    colorT += dt * 0.25;
    if (colorT >= 1) {
      colorT -= 1;
      colorIndex++;
    }
    while (queue.length) {
      const s = queue.shift()!;
      const a = s.amount ?? 1;
      const c = currentColor();
      splat(s.x, s.y, s.dx * CONFIG.force, s.dy * CONFIG.force, [c[0] * a, c[1] * a, c[2] * a], s.size);
      // a cor também anda com o traço (pinceladas longas ficam multicoloridas)
      colorT += 0.03 * a;
      if (colorT >= 1) {
        colorT -= 1;
        colorIndex++;
      }
      idle = 0;
    }
    step(dt);
    render();
    idle += dt;
    // para depois de ~6s sem mexer (a tinta já sumiu) para não gastar bateria
    if (visible && idle < 10) raf = requestAnimationFrame(loop);
    else running = false;
  };
  function wake() {
    if (running || !visible) return;
    running = true;
    buildTextMask(); // posições do texto já assentadas (depois de animações/rolagem)
    prev = performance.now();
    raf = requestAnimationFrame(loop);
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  io.observe(area);

  // máscara do texto: agora e quando as fontes carregarem
  resize();
  buildTextMask();
  document.fonts?.ready.then(buildTextMask);

  // refaz a máscara do texto depois da animação de entrada (a tinta só aparece quando o mouse mexe)
  const maskTimer = window.setTimeout(buildTextMask, 1300);

  return () => {
    cancelAnimationFrame(raf);
    chars.forEach((el) => (el.style.transform = ""));
    clearTimeout(maskTimer);
    io.disconnect();
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    area.removeEventListener("animationend", buildTextMask);
    // não "perde" o contexto: o React (modo dev) monta de novo no mesmo canvas
    [velocity, dye, pressure].forEach((d) => (free(d.read), free(d.write)));
    [divergence, curl].forEach(free);
    Object.values(P).forEach((p) => gl.deleteProgram(p.prog));
    gl.deleteTexture(textTex);
  };
}
