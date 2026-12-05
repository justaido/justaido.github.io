/* 404: soft, slow WebGL glitch over a cut-out figure; reacts to touch and cursor.
   The head becomes a rounded mass of melting streaks, so the face is not readable. */
(() => {
  const canvas = document.querySelector("[data-glitch]");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return;                       // no WebGL: the textured dark page stays
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = 8;                           // length of the touch trail

  const vert = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";
  const frag = `
  precision highp float;
  uniform sampler2D img;
  uniform vec2 res, centre;      // centre: where the head sits, device px from top-left
  uniform float size, time, unit; // size: side of the photo in px; unit: device px per css px
  uniform vec3 touch[${N}];      // x, y, strength

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
  }

  void main(){
    vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
    const vec2 HEAD = vec2(.46, .31);
    vec2 uv = (px - centre) / size + HEAD;

    // finger: the picture shatters into small blocks around it, then settles
    float hit = 0.;
    for (int i = 0; i < ${N}; i++) {
      float d = length(px - touch[i].xy) / (unit * 85.);
      hit = max(hit, touch[i].z * exp(-d * d));
    }
    vec2 cell = floor(px / (unit * 7.));
    vec2 scatter = vec2(hash(cell + floor(time * 9.)), hash(cell.yx - floor(time * 9.))) - .5;
    uv += scatter * hit * .16;

    // horizontal bands of uneven height, sliding gently
    float row = floor(uv.y * 38. + noise(vec2(uv.y * 17., 3.)) * 1.6);
    float slide = noise(vec2(row * 7.31, time * .45)) - .5;
    float gate = smoothstep(.35, .75, noise(vec2(row * 3.17, time * .22 + 9.)));
    float upper = 1. - smoothstep(.55, .85, uv.y);
    uv.x += slide * gate * mix(.025, .17, upper) + slide * hit * .12;

    // rounded head mass, ragged at the rim
    float rag = (noise(vec2(uv.x * 70., uv.y * 9. - time * .35)) - .5) * .55
              + (noise(vec2(uv.x * 22., uv.y * 5. + time * .2)) - .5) * .4;
    vec2 q = abs((uv - HEAD - vec2(0., .01)) / vec2(.215, .235));
    float r = pow(pow(q.x, 2.4) + pow(q.y, 2.4), 1. / 2.4) + rag * .75;
    float head = 1. - smoothstep(.72, 1.12, r);

    // vertical melt: thin columns slowly dripping
    float col = noise(vec2(uv.x * 140., time * .12)) * .6 + noise(vec2(uv.x * 31., time * .17 + 4.)) * .4;
    vec2 warp = vec2((noise(uv * 11. + time * .16) - .5) * .2,
                     (col - .5) * .27 + (noise(uv * 6. - time * .13) - .5) * .14);
    vec4 body = texture2D(img, uv);
    vec4 melt = texture2D(img, uv + warp);

    float streak = noise(vec2(uv.x * 150. + noise(uv * 22.) * 5., uv.y * 34. - time * .6));
    float patchy = noise(uv * vec2(34., 15.) + vec2(0., -time * .24));
    float tone = smoothstep(.34, .72, streak * .5 + patchy * .5);
    float headTone = mix(.09, .56, tone) + (melt.r - .5) * .16 * melt.a;

    float bodyTone = body.r * mix(.2, .52, smoothstep(.34, .52, uv.y) * (1. - smoothstep(.54, .68, uv.y)));
    float fade = 1. - smoothstep(.68, .98, uv.y);
    float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
    // above the collar only the generated mass is drawn, never the photo itself
    float photo = body.a * smoothstep(.5, .6, uv.y + (noise(vec2(uv.x * 40., time * .2)) - .5) * .08);

    float alpha = max(photo * .85, head * .96) * fade * inside;
    float g = mix(bodyTone, headTone, head);
    g += hit * (hash(cell + floor(time * 14.)) - .45) * .35;
    gl_FragColor = vec4(vec3(clamp(g, 0., 1.)) * alpha, alpha);
  }`;

  const compile = (type, code) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = name => gl.getUniformLocation(program, name);
  const U = { res: u("res"), centre: u("centre"), size: u("size"), time: u("time"), unit: u("unit"), touch: u("touch[0]") };

  let dpr = 1, trail = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth, h = canvas.clientHeight, mob = w < 768;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.centre, canvas.width * (mob ? .52 : .66), canvas.height * (mob ? .47 : .43));
    gl.uniform1f(U.size, Math.min(h * (mob ? 1 : 1.12), w * (mob ? 2.1 : 1)) * dpr);
    gl.uniform1f(U.unit, dpr);
  };

  const add = (x, y) => {
    const box = canvas.getBoundingClientRect();
    trail.unshift({ x: (x - box.left) * dpr, y: (y - box.top) * dpr, born: performance.now() });
    trail.length = Math.min(trail.length, N);
  };
  let lastMove = 0;
  const move = (x, y) => { if (performance.now() - lastMove > 45) { lastMove = performance.now(); add(x, y); } };
  const touch = e => [...e.touches].forEach(t => move(t.clientX, t.clientY));
  addEventListener("touchstart", e => { lastMove = 0; touch(e); }, { passive: true });
  addEventListener("touchmove", touch, { passive: true });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") move(e.clientX, e.clientY); });
  addEventListener("pointerdown", e => { if (e.pointerType === "mouse") add(e.clientX, e.clientY); });

  const data = new Float32Array(N * 3);
  const draw = now => {
    data.fill(0);
    trail.forEach((t, i) => data.set([t.x, t.y, Math.max(0, 1 - (now - t.born) / 1100)], i * 3));
    gl.uniform3fv(U.touch, data);
    gl.uniform1f(U.time, (now / 1000) % 600);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    resize();
    addEventListener("resize", () => { resize(); if (still) draw(0); });
    if (still) return draw(0);
    let last = 0;
    const loop = now => {
      requestAnimationFrame(loop);
      if (now - last < 32) return;       // 30 fps is enough for this slow motion
      last = now;
      draw(now);
    };
    requestAnimationFrame(loop);
  };
  img.src = canvas.dataset.glitch;
})();
