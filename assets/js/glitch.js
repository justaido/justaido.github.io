/* 404: the portrait from "About", torn into moving bands */
(() => {
  const canvas = document.querySelector("[data-glitch]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const S = 720;
  const make = () => Object.assign(document.createElement("canvas"), { width: S, height: S });
  const base = make(), melt = make();
  const b = base.getContext("2d"), m = melt.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, z) => a + Math.random() * (z - a);
  canvas.width = canvas.height = S;

  const img = new Image();
  img.onload = () => {
    b.drawImage(img, 0, 0, S, S);
    // fade the studio wall into the page colour
    b.globalCompositeOperation = "destination-in";
    b.setTransform(1, 0, 0, 1.45, S * .47, S * .53);
    const g = b.createRadialGradient(0, 0, S * .12, 0, 0, S * .41);
    g.addColorStop(0, "#000");
    g.addColorStop(.55, "rgba(0,0,0,.75)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    b.fillStyle = g;
    b.fillRect(-S, -S, S * 2, S * 2);

    const columns = [];
    for (let x = S * .22; x < S * .72;) {
      const w = Math.round(rnd(2, 6));
      columns.push({ x: Math.round(x), w, phase: rnd(0, 6.28), len: rnd(.2, 1) });
      x += w;
    }
    let bands = [], next = 0;
    const shuffle = () => {
      bands = [];
      for (let y = 0; y < S;) {
        const h = Math.round(rnd(10, 28));
        const hit = y > S * .06 && y < S * .76;
        bands.push({ y, h, dx: Math.random() < (hit ? .75 : .3) ? rnd(-1, 1) * (hit ? 55 : 14) : 0 });
        y += h;
      }
    };

    const draw = t => {
      // the face drips upwards, column by column
      m.clearRect(0, 0, S, S);
      m.drawImage(base, 0, 0);
      const top = S * .1, h = S * .46;
      for (const c of columns) {
        const lift = (28 + 70 * c.len) * (.55 + .45 * Math.sin(t / 650 + c.phase));
        m.globalAlpha = .85;
        m.drawImage(base, c.x, top + lift, c.w, h, c.x, top, c.w, h);
      }
      m.globalAlpha = 1;
      ctx.clearRect(0, 0, S, S);
      for (const s of bands) ctx.drawImage(melt, 0, s.y, S, s.h, s.dx, s.y, S, s.h);
    };

    shuffle();
    if (still) return draw(0);
    let visible = true, last = 0;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    const loop = t => {
      requestAnimationFrame(loop);
      if (!visible || t - last < 70) return;   // ~14 fps: stepped, like a broken signal
      last = t;
      if (t > next) { shuffle(); next = t + rnd(90, 520); }
      draw(t);
    };
    requestAnimationFrame(loop);
  };
  img.src = canvas.dataset.glitch;
})();
