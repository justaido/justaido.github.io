/* 404 glitch: the digits are drawn to a canvas, and thin random stripes drag their edges like liquid.
   The idea of a stripe travelling from top to bottom comes from "GLSL Glitch" by yoichi kobayashi,
   https://codepen.io/ykob/pen/GmEzoQ (MIT, see glitch-404.LICENSE.txt).
   The real text stays in the page for reading and as the fallback. */
(() => {
  const code = document.querySelector(".nf-code");
  const digits = code.firstElementChild;
  const text = digits.textContent.trim();
  const MAX = 7, EDGE = 40;  // most stripes at once; room left and right for the drag

  const ink = document.createElement("canvas").getContext("2d");
  const font = size => {
    const s = getComputedStyle(code);
    return `${s.fontWeight} ${size}px ${s.fontFamily}`;
  };

  /* the digits themselves (not their side bearings) span the full width, unless the window is too low for that */
  const room = () => innerHeight - 72 - [".nf-main", ".nf-row"].reduce((sum, sel) => {
    const el = document.querySelector(sel), s = getComputedStyle(el);
    return sum + (sel === ".nf-row" ? el.offsetHeight + parseFloat(s.marginTop) : parseFloat(s.paddingBottom));
  }, 0) - 42;
  const inkColor = () => getComputedStyle(document.querySelector(".nf-main")).color.match(/[\d.]+/g).slice(0, 3).map(v => v / 255);
  let offset = 0, baseline = 0, width = 0, height = 0, tall = 0;
  function fit() {
    ink.font = font(100);
    const m = ink.measureText(text);
    tall = innerHeight;
    const size = 100 * Math.min(code.clientWidth / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), Math.max(room(), 120) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    offset = m.actualBoundingBoxLeft * size / 100;
    baseline = m.actualBoundingBoxAscent * size / 100;
    width = code.clientWidth + EDGE * 2;
    height = Math.ceil((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * size / 100);
    code.style.fontSize = `${size}px`;
    code.style.height = `${height}px`;
    digits.style.transform = `translateX(${offset}px)`;
  }

  const canvas = document.createElement("canvas");
  canvas.className = "nf-glitch";
  canvas.setAttribute("aria-hidden", "true");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = !still && canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });

  /* randomness from the operating system's entropy: no pattern, no repeats, no network */
  const pool = new Uint32Array(256);
  let used = pool.length;
  const random = (min, max) => {
    if (used === pool.length) { crypto.getRandomValues(pool); used = 0; }
    return min + (max - min) * pool[used++] / 4294967296;
  };

  /* one stripe: where it is, how fast it falls, how thick it is and how that breathes, how far it pulls */
  const spawn = y => ({
    y,
    speed: random(35, 210),
    thick: random(.5, 2.6),
    breathe: random(2, 11),
    phase: random(0, 6.283),
    pull: random(3.6, 16.5) * (random(0, 1) < .5 ? -1 : 1),
    sway: random(0, 1) < .35 ? random(4, 14) : 0  // some swing to both sides
  });
  let stripes = [], target = 2, nextTarget = 0;
  const data = new Float32Array(MAX * 3);
  /* usually 2 or 3 stripes, now and then 4 to 7 */
  const howMany = () => Math.floor(random(0, 1) < .8 ? random(2, 4) : random(4, MAX + 1));

  const vertex = `attribute vec2 p; varying vec2 vUv;
    void main() { vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const fragment = `precision highp float;
    uniform vec2 resolution; uniform sampler2D map; uniform vec3 stripes[${MAX}]; uniform vec3 ink; varying vec2 vUv;
    void main() {
      float y = (1. - vUv.y) * resolution.y;  /* from the top */
      float shift = 0.;
      for (int i = 0; i < ${MAX}; i++) {
        float d = y - stripes[i].x, t = stripes[i].y;
        /* soft front, long tail behind: the edge is pulled along instead of being cut off */
        float drag = d > 0. ? exp(-d * d / (t * t)) : exp(d / (t * 6.));
        shift += stripes[i].z * drag;
      }
      float v = texture2D(map, vec2(vUv.x - shift / resolution.x, vUv.y)).r;
      gl_FragColor = vec4(ink * v, v);
    }`;

  const source = document.createElement("canvas");
  const ctx = source.getContext("2d");
  let uResolution, uStripes, uInk;
  function setup() {
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    uResolution = gl.getUniformLocation(program, "resolution");
    uStripes = gl.getUniformLocation(program, "stripes");
    uInk = gl.getUniformLocation(program, "ink");
    return true;
  }

  /* copy the digits into the texture */
  function draw() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = source.width = Math.round(width * ratio);
    canvas.height = source.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.style.left = `${-EDGE}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    ctx.font = font(parseFloat(code.style.fontSize));
    ctx.fillStyle = "#fff";
    ctx.fillText(text, EDGE + offset, baseline);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uResolution, width, height);
    gl.uniform3fv(uInk, inkColor());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    target = howMany();
    stripes = Array.from({ length: MAX }, (_, i) => i < target ? spawn(random(0, height)) : null);
  }

  let last = 0;
  function frame(now) {
    if (code.clientWidth + EDGE * 2 !== width || (innerHeight !== tall && innerWidth > innerHeight)) { fit(); draw(); }
    const step = Math.min((now - last) / 1000, .05);
    last = now;
    const scale = Math.sqrt(Math.max(height / 170, 1));  // a little bigger on large screens
    if (now > nextTarget) {
      target = howMany();
      nextTarget = now + random(500, 1600);
    }
    stripes.forEach((s, i) => { if (s && s.y > height + 40) stripes[i] = null; });
    let alive = stripes.filter(Boolean).length;
    for (let i = 0; i < MAX && alive < target; i++) {
      if (!stripes[i]) { stripes[i] = spawn(random(-60, -4)); alive++; }
    }
    stripes.forEach((s, i) => {
      if (!s) { data.set([0, 1, 0], i * 3); return; }  // free slot: pulls nothing
      s.y += s.speed * scale * step;
      const wave = Math.sin(now / 1000 * s.breathe + s.phase);
      data[i * 3] = s.y;
      data[i * 3 + 1] = s.thick * scale * (1 + .6 * wave);
      data[i * 3 + 2] = s.pull * scale * (s.sway ? Math.sin(now / 1000 * s.sway + s.phase) : 1);
    });
    gl.uniform3fv(uStripes, data);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(frame);
  }

  document.fonts.load(font(100), text).catch(() => {}).then(() => document.fonts.ready).then(() => {
    fit();
    addEventListener("resize", () => { if (!gl) fit(); });
    if (!gl || !setup()) return;
    code.appendChild(canvas);
    draw();
    code.classList.add("has-glitch");
    addEventListener("themechange", () => gl.uniform3fv(uInk, inkColor()));
    requestAnimationFrame(frame);
  });
})();
