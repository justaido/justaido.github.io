/* 404 glitch: the digits are drawn to a canvas. Every so often everything below a random cut steps a few pixels
   aside and clicks back; now and then, once at a random moment, that cut also gets a liquid trail.
   The canvas setup started from "GLSL Glitch" by yoichi kobayashi,
   https://codepen.io/ykob/pen/GmEzoQ (MIT, see glitch-404.LICENSE.txt).
   The real text stays in the page for reading and as the fallback. */
(() => {
  const code = document.querySelector(".nf-code");
  const digits = code.firstElementChild;
  const text = digits.textContent.trim();
  const EDGE = 64;         // room left and right for the drag
  const BEAT = 1200;       // ms from one cut to the next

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

  /* one cut: where it is, which way it steps, and the trail (pull 0 = none) */
  let cut = { y: 0, way: 1, pull: 0, tail: 1 }, start = -BEAT, untilTrail = 1 + Math.floor(random(0, 4));
  function nextCut() {
    const trail = --untilTrail < 0;
    if (trail) untilTrail = Math.floor(random(3, 9));  // 3 to 8 plain cuts before the next one, so it reads as a single event
    cut = { y: random(.15, .85), way: random(0, 1) < .5 ? -1 : 1, pull: trail ? random(10, 18) : 0, tail: random(9, 20) };
  }
  const smooth = (a, b, v) => { const t = Math.min(Math.max((v - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

  const vertex = `attribute vec2 p; varying vec2 vUv;
    void main() { vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const fragment = `precision highp float;
    uniform vec2 resolution; uniform sampler2D map; uniform vec4 cut; uniform vec3 ink; varying vec2 vUv;
    void main() {
      /* cut: y from the top, step, pull of the trail, length of the trail. The trail is strongest at the cut and fades below it */
      float d = (1. - vUv.y) * resolution.y - cut.x;
      float shift = d < 0. ? 0. : cut.y + cut.z * exp(-d / cut.w);
      float v = texture2D(map, vec2(vUv.x - shift / resolution.x, vUv.y)).r;
      gl_FragColor = vec4(ink * v, v);
    }`;

  const source = document.createElement("canvas");
  const ctx = source.getContext("2d");
  let uResolution, uCut, uInk, dirty = true;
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
    uCut = gl.getUniformLocation(program, "cut");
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
    dirty = true;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (code.clientWidth + EDGE * 2 !== width || (innerHeight !== tall && innerWidth > innerHeight)) { fit(); draw(); }
    if (now - start >= BEAT) { start = now; nextCut(); }
    const scale = Math.sqrt(Math.max(height / 170, 1));  // a little bigger on large screens
    const t = (now - start) / BEAT;
    const step = t < .2 ? 4 : t < .4 ? 2 : 0;
    const pull = cut.pull * smooth(0, .12, t / .7) * (1 - smooth(.35, 1, t / .7));  // swells and settles in place
    const still = !step && !pull;
    if (still && !dirty) return;
    gl.uniform4f(uCut, cut.y * height, step * cut.way * scale, pull * cut.way * scale, cut.tail * scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    dirty = !still;  // one more frame puts the digits back
  }

  document.fonts.load(font(100), text).catch(() => {}).then(() => document.fonts.ready).then(() => {
    fit();
    addEventListener("resize", () => { if (!gl) fit(); });
    if (!gl || !setup()) return;
    code.appendChild(canvas);
    draw();
    code.classList.add("has-glitch");
    addEventListener("themechange", () => { gl.uniform3fv(uInk, inkColor()); dirty = true; });
    requestAnimationFrame(frame);
  });
})();
