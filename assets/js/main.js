/* ==========================================================================
   Menu, home list and carousel, project pages, 404.
   Needs GSAP from /assets/js/vendor. Scrolling is the browser's own, nothing smooths it.
   ========================================================================== */
const IS_404 = document.body.classList.contains("page-404");
// the one 404.html serves every language, so there the address decides
const LANG = IS_404 ? location.pathname.match(/^\/(kk|en)(\/|$)/)?.[1] ?? "ru" : document.documentElement.lang;
const BASE = LANG === "ru" ? "/" : `/${LANG}/`;
const UI = {
  kk: { label: "KZ", work: "Жұмыстар", about: "Мен туралы", menu: "Мәзір", close: "Мәзірді жабу", dark: "Қараңғы режим", frame: "Кадр", split: "Кадрлардың ені", city: "Алматы" },
  ru: { label: "RU", work: "Работы", about: "Обо мне", menu: "Меню", close: "Закрыть меню", dark: "Тёмная тема", frame: "Кадр", split: "Ширина кадров", city: "Алматы" },
  en: { label: "EN", work: "Work", about: "About", menu: "Menu", close: "Close menu", dark: "Dark theme", frame: "Frame", split: "Frame width", city: "Almaty" },
};
const T = UI[LANG];
const SITE = {
  copyright: "© Crafted by Claude · Directed by Aidos Amantayev · All rights reserved.",
  links: [
    { label: "Email", href: "#", attrs: 'data-protect="mailto" data-enc="bW9jLmxpYW1nQG9kaWF2ZXlhdG5hbWE=" rel="nofollow"' },
    { label: "Instagram", href: "https://instagram.com/justaido", attrs: 'target="_blank" rel="noopener"' },
    { label: "Telegram", href: "https://t.me/justaido", attrs: 'target="_blank" rel="noopener"' },
  ],
  timeZone: "Asia/Almaty",
  offHours: [23, 6],
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const glide = reduceMotion ? "auto" : "smooth";  // only for jumps the page makes itself
const isMobile = () => innerWidth < 768;
const G = () => (!reduceMotion && window.gsap) || null;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- menu: lies under the page; the page slides left and uncovers it ---------- */
function initNav() {
  const shell = $(".page-shell"), root = document.documentElement;
  const here = location.pathname;
  const rest = IS_404 ? "" : here.replace(/^\/(?:(?:kk|en)\/)?/, "");
  let i = 0;
  const item = () => `style="--i:${i++}"`;
  const pages = [[T.work, BASE], [T.about, `${BASE}about/`]];

  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.id = "nav";
  nav.setAttribute("aria-label", T.menu);
  nav.innerHTML = `
    <div class="nav-pages focus-group">${pages.map(([label, href]) => `<div class="nav-item" ${item()}><a class="nav-page" href="${href}"${href === here ? ' aria-current="page"' : ""}>${label}</a></div>`).join("")}</div>
    <div class="nav-rule nav-item" ${item()}></div>
    <div class="nav-links focus-group">${SITE.links.map(l => `<div class="nav-item" ${item()}><a class="nav-link" href="${l.href}" ${l.attrs}>${l.label}</a></div>`).join("")}</div>
    <div class="nav-foot">
      <div class="nav-prefs nav-item" ${item()}><div class="nav-lang focus-group">${Object.entries(UI).map(([code, u]) => `<a href="/${code === "ru" ? "" : code + "/"}${rest}" lang="${code}" hreflang="${code}"${code === LANG ? ' aria-current="true"' : ""}>${u.label}</a>`).join("")}</div>
        <button class="theme" type="button" role="switch" aria-label="${T.dark}"><span class="theme-thumb"><svg viewBox="0 0 24 24"><mask id="bite"><rect width="24" height="24" fill="#fff"/><circle class="bite" cx="16.5" cy="8" r="7.4" fill="#000"/></mask><circle class="disc" cx="12" cy="12" r="9" fill="currentColor" mask="url(#bite)"/><g class="rays" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M12 1.8v2.6" transform="rotate(${a} 12 12)"/>`).join("")}</g></svg></span></button></div>
      <div class="nav-time nav-item" ${item()}><span>${T.city}</span><span class="panel-light is-on"></span><span data-clock></span></div>
      <div class="nav-credit nav-item" ${item()}>${SITE.copyright}</div>
    </div>`;
  const pill = document.createElement("button");
  pill.className = "pill";
  pill.type = "button";
  pill.setAttribute("aria-controls", "nav");
  pill.innerHTML = `<span class="pill-label"><span>${T.menu}</span></span><span class="pill-icon" aria-hidden="true"></span>`;
  const catcher = document.createElement("button");
  catcher.className = "nav-catch";
  catcher.type = "button";
  catcher.tabIndex = -1;
  catcher.setAttribute("aria-label", T.close);
  // pill first, so that the keyboard goes pill → menu → page
  document.body.prepend(pill, nav, catcher);

  const theme = $(".theme", nav), saved = root.dataset;
  const mark = () => theme.setAttribute("aria-checked", saved.theme !== "light");
  mark();
  theme.addEventListener("click", () => {
    const next = saved.theme === "light" ? "dark" : "light";
    const apply = () => { window.setTheme(next); bars(); mark(); dispatchEvent(new Event("themechange")); };
    try { localStorage.setItem("theme", next); } catch (_) { /* storage blocked: the choice lasts for this page */ }
    document.startViewTransition && !reduceMotion ? document.startViewTransition(apply) : apply();
  });

  let open = false, anim = null, state = 0;
  const label = () => { pill.setAttribute("aria-expanded", open); pill.setAttribute("aria-label", open ? T.close : T.menu); };
  label();

  // only the visible part of the page moves: a card cut out of it with clip-path
  const draw = () => {
    const inset = 10 * state, below = Math.max(0, shell.offsetHeight - scrollY - innerHeight);
    shell.style.transform = `translate3d(${-nav.offsetWidth * state}px, 0, 0)`;
    shell.style.clipPath = `inset(${scrollY + inset}px 0 ${below + inset}px 0 round ${28 * state}px)`;
  };
  // Safari paints its bars with the page's background: the menu's gray until the page has fully slid back
  const bars = () => {
    const on = nav.classList.contains("is-on");
    root.classList.toggle("nav-bars", on);
    $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue(on ? "--surface-high" : "--paper").trim();
  };
  const clear = () => { shell.style.transform = shell.style.clipPath = ""; nav.classList.remove("is-on"); bars(); };

  function toggle(on = !open) {
    if (on === open) return;
    open = on;
    label();
    root.classList.toggle("nav-open", open);
    shell.inert = open;
    if (open) { nav.classList.add("is-on"); bars(); }
    root.style.overflow = open ? "hidden" : "";
    anim && anim.kill();
    const g = G();
    const end = () => { if (!open) clear(); };
    if (!g) { state = +open; draw(); return end(); }
    const o = { s: state };
    anim = g.to(o, { s: +open, duration: open ? .75 : .55, ease: open ? "power4.out" : "power3.inOut", onUpdate: () => { state = o.s; draw(); }, onComplete: end });
  }
  pill.addEventListener("click", () => toggle());
  catcher.addEventListener("click", () => toggle(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && open) { toggle(false); pill.focus({ preventScroll: true }); } });
  addEventListener("resize", () => { if (open) draw(); });
  addEventListener("pageshow", e => { if (e.persisted) toggle(false); });
  document.addEventListener("click", e => { if (e.target.closest("[data-panel=open]")) { e.preventDefault(); toggle(true); } });
  // the page we are already on: close the menu and go to the top
  nav.addEventListener("click", e => {
    const a = e.target.closest("a.nav-page[aria-current]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    toggle(false);
    scrollTo({ top: 0, behavior: glide });
  });
}

/* ---------- home: the list and the carousel share one position ----------
   `target` is a place in the list (0…n-1). It comes from the scroll, or from the name
   under the pointer; `pos` follows it. Everything on the stage is drawn from `pos`. */
function initWork() {
  const work = $(".work");
  if (!work) return;
  const stage = $(".stage", work), reel = $(".reel", work), arrow = $(".arrow", work);
  const names = $$(".name", work), cards = $$(".card", work);
  const capText = $(".caption-text", work), openLink = $(".open", work);
  const n = names.length;
  const narrow = matchMedia("(max-width: 991px) and (max-aspect-ratio: 1/1)");
  // touch screens: the page just scrolls past the list, and a tap changes the project (.pin in main.css agrees)
  const touch = matchMedia("(max-width: 767px), (hover: none) and (pointer: coarse)");
  let picked = 0;
  let pos = 0, target = 0, hover = -1, spot = -1, shown = -1, playing = -1, rows = [], cardH = 0, rest = .4, drawn = -1, capTimer = 0;

  const measure = () => {
    work.style.height = touch.matches ? "" : `${stage.offsetHeight + (n - 1) * innerHeight * (narrow.matches ? .5 : .6)}px`;
    cardH = reel.clientWidth * 9 / 16;
    if (narrow.matches) cardH = Math.min(cardH, stage.offsetHeight * (stage.offsetHeight < 620 ? .235 : .27));
    stage.style.setProperty("--card-h", `${cardH}px`);
    rest = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rest"));
    const fs = parseFloat(getComputedStyle(names[0].parentElement.parentElement).fontSize);
    rows = names.map(a => a.parentElement.offsetTop + parseFloat(getComputedStyle(a).paddingTop) + fs * .53);
    drawn = -1;
  };
  const span = () => work.offsetHeight - stage.offsetHeight;
  // each project holds still for a moment before the next one comes
  const hold = t => { const i = Math.floor(t), f = clamp((t - i - .1) / .8, 0, 1); return i + f * f * (3 - 2 * f); };
  const fromScroll = () => touch.matches ? picked : hold(clamp((scrollY - work.offsetTop) / span(), 0, 1) * (n - 1));
  const topOf = i => touch.matches ? work.offsetTop : Math.round(work.offsetTop + span() * i / (n - 1));
  const pinned = () => scrollY >= work.offsetTop - 1 && scrollY <= work.offsetTop + span() + 1;
  const goTo = i => {
    // kept with this history entry, so the browser's Back returns to the same project
    if (touch.matches) { picked = i; history.replaceState({ picked }, ""); return; }
    scrollTo({ top: topOf(i), behavior: glide });
  };

  // The deck: the next projects wait under the front card and look out from below it. The deeper a card
  // lies, the further it is out of focus and in the dark. The front card lifts away upwards.
  const blurs = cards.map(() => 0), shades = cards.map(c => $(".shade", c));
  let moving = false;
  function draw() {
    const w = reel.clientWidth, h = cardH, small = narrow.matches;
    const step = h * (small ? .13 : .165), base = -h * (small ? .13 : .16);
    moving = false;
    cards.forEach((c, i) => {
      const d = i - pos, st = c.style;
      const o = d >= 0 ? clamp(3.7 - d, 0, 1) : clamp(1 + d * 1.25, 0, 1);
      if (!o) { st.visibility = "hidden"; return; }
      st.visibility = "";
      st.zIndex = n - i;
      st.opacity = o;
      st.transform = d >= 0
        ? `translate3d(0, ${base + d * step}px, ${-d * w * .11}px)`
        : `translate3d(0, ${base + d * h * .85}px, ${d * w * .1}px) rotateX(${-d * 34}deg)`;
      // focus follows depth; pointing at a card or a name brings that one into focus and softens the rest
      const deep = Math.max(d, 0), to = i === spot ? 0 : Math.min(deep * 2.2, 6) + (spot >= 0 ? 3 : 0);
      const near = Math.abs(to - blurs[i]) < .06;
      blurs[i] = near || reduceMotion ? to : lerp(blurs[i], to, .22);
      if (!near) moving = true;
      const px = Math.round(blurs[i] * 4) / 4;
      if (c.px !== px) { c.px = px; st.filter = px ? `blur(${px}px)` : ""; }
      shades[i].style.opacity = i === spot ? 0 : clamp(deep * .26, 0, .72);
    });
    const i0 = Math.min(n - 1, Math.floor(pos)), f = pos - i0;
    names.forEach((a, i) => { a.style.opacity = i === spot ? 1 : lerp(rest, 1, clamp(1 - Math.abs(i - pos) * 1.4, 0, 1)); });
    const j = Math.min(n - 1, i0 + 1);
    arrow.style.transform = `translate3d(0, ${lerp(rows[i0], rows[j], f)}px, 0) translateY(-50%)`;
    caption(Math.round(pos));
  }

  function caption(i) {
    if (i === shown) return;
    const first = shown < 0;
    shown = i;
    const a = names[i];
    names.forEach((el, k) => k === i ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current"));
    const fill = () => { capText.innerHTML = ""; capText.append(a.dataset.client + " "); const y = document.createElement("span"); y.textContent = a.dataset.year; capText.append(y); openLink.href = a.href; capText.classList.remove("is-out"); };
    clearTimeout(capTimer);
    if (first) return fill();
    capText.classList.add("is-out");
    capTimer = setTimeout(fill, 150);
    openLink.href = a.href;
  }

  // the clip of the middle card plays; it is not requested until its card has settled
  let settle = 0;
  const visible = () => { const r = work.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; };
  function play(i) {
    if (i === playing) return;
    if (playing >= 0) { const v = $("video", cards[playing]); cards[playing].classList.remove("is-playing"); v && v.pause(); }
    playing = i;
    clearTimeout(settle);
    if (i < 0 || reduceMotion) return;
    settle = setTimeout(() => {
      const v = $("video", cards[i]);
      if (!v) return;
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => { if (playing === i) cards[i].classList.add("is-playing"); else v.pause(); }).catch(() => {});
    }, 250);
  }

  let last = performance.now(), lastY = scrollY, movedAt = -1e4;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (scrollY !== lastY) { lastY = scrollY; movedAt = now; }
    const resting = now - movedAt > 140;
    const t = fromScroll();
    // at rest there is always exactly one project in the middle
    target = hover >= 0 ? hover : resting ? Math.round(t) : t;
    // the stage follows the scroll closely, rounding off the steps of a mouse wheel; a jump to a name is softer
    pos = reduceMotion ? target : lerp(target, pos, Math.exp(-dt * (resting || touch.matches ? 10 : 18)));
    if (Math.abs(target - pos) < .0008) pos = target;
    if (pos !== drawn || moving) { draw(); drawn = pos; }
    play(!document.hidden && visible() ? Math.round(target) : -1);
  }

  // pointing at a name turns the carousel to it; pointing at a card only brings it into focus
  const focusOn = (i, turn) => {
    spot = i;
    hover = turn ? i : -1;
    names.forEach((a, k) => a.classList.toggle("blurred", i >= 0 && k !== i));
      drawn = -1;
  };
  // The page scroll quietly moves to the project under the pointer. The stage is pinned, so nothing
  // jumps on screen, and the next turn of the wheel goes on from that project, not from an old place.
  const settleOn = i => {
    if (i < 0) return;
    if (touch.matches) { picked = i; return; }
    if (!pinned()) return;
    const top = topOf(i);
    if (Math.abs(scrollY - top) < 2) return;
    scrollTo(0, top);
    lastY = scrollY;
  };
  if (finePointer) {
    // after a scroll the pointer counts again only when the hand really moves it
    let armed = true, px = 0, py = 0;
    const live = e => {
      if (armed) return true;
      if (performance.now() - movedAt < 160 || Math.hypot(e.clientX - px, e.clientY - py) < 6) return false;
      return armed = true;
    };
    addEventListener("pointermove", e => { if (armed) { px = e.clientX; py = e.clientY; } }, { passive: true });
    addEventListener("wheel", e => {
      if (e.ctrlKey || !e.deltaY) return;
      if (hover >= 0) settleOn(hover);
      if (spot >= 0) focusOn(-1);
      armed = false;
      movedAt = performance.now();
    }, { passive: true, capture: true });
    names.forEach((a, i) => {
      a.addEventListener("pointermove", e => { if (live(e) && hover !== i) focusOn(i, true); });
      a.addEventListener("pointerleave", () => { if (hover !== i) return; settleOn(i); focusOn(-1); });
    });
    cards.forEach((c, i) => {
      c.addEventListener("pointermove", e => { if (live(e) && spot !== i) focusOn(i, false); });
      c.addEventListener("pointerleave", () => { if (spot === i) focusOn(-1); });
    });
  }
  names.forEach((a, i) => {
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) focusOn(i, true); });
    a.addEventListener("blur", () => { if (spot !== i) return; settleOn(i); focusOn(-1); });
  });
  // a press on a project that is not in the middle brings it there; on the middle one, opens it
  [names, cards].forEach(list => list.forEach((a, i) => a.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || i === Math.round(target)) return;
    e.preventDefault();
    e.stopPropagation();
    goTo(i);
  })));

  measure();
  // coming back from a project: land on that project
  const back = names.findIndex(a => a.dataset.slug === location.hash.slice(1));
  if (back >= 0) { picked = back; scrollTo(0, topOf(back)); }
  if (history.state && history.state.picked < n) picked = history.state.picked;
  pos = fromScroll();
  addEventListener("resize", measure);
  addEventListener("themechange", measure);
  document.fonts && document.fonts.ready.then(measure);
  requestAnimationFrame(tick);
}

/* ---------- project text: rises in, one block after another ---------- */
function reveal() {
  const g = G();
  const splits = $$("[data-split]"), fades = $$(".reveal");
  fades.forEach(el => el.classList.add("is-revealed"));
  splits.forEach(el => el.classList.add("is-split"));
  if (!g) return 0;
  if (fades.length) g.fromTo(fades, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .08 });
  if (splits.length) g.fromTo(splits, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .045 });
  return splits.length ? (splits.length - 1) * .045 + .5 : 0;
}

/* ---------- between pages: fade through the surface colour ---------- */
function initTransitions() {
  const g = G();
  const cover = document.createElement("div");
  cover.className = "page-cover";
  $(".page-shell").after(cover);
  // Safari keeps painting its bars in the colour of the last full-screen fixed element until that
  // element is gone, so the cover leaves the layout as soon as it has faded
  cover.hidden = !g;
  if (!g) return;
  g.fromTo(cover, { opacity: 1 }, { opacity: 0, duration: .5, ease: "power2.out", onComplete: () => { cover.hidden = true; } });
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.origin !== location.origin || a.pathname === location.pathname || a.getAttribute("href") === "#") return;
    e.preventDefault();
    cover.hidden = false;
    g.to(cover, { opacity: 1, duration: .3, overwrite: true, ease: "power2.in", onComplete: () => location.assign(a.href) });
  });
  addEventListener("pageshow", e => { if (e.persisted) { g.set(cover, { opacity: 0 }); cover.hidden = true; } });
}

/* ---------- initClock ---------- */
function initClock() {
  const clocks = $$("[data-clock]");
  const lights = $$(".panel-light");
  if (!clocks.length) return;
  const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: SITE.timeZone });
  const hourFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: SITE.timeZone });
  const tick = () => {
    const now = new Date();
    clocks.forEach(el => { el.textContent = fmt.format(now); });
    const h = parseInt(hourFmt.format(now), 10);
    const away = h >= SITE.offHours[0] || h < SITE.offHours[1];
    lights.forEach(light => {
      light.classList.toggle("is-on", !away);
      light.classList.toggle("is-off", away);
      light.title = away ? "Unavailable now" : "Available";
    });
  };
  tick();
  setInterval(tick, 15000);
}

/* ---------- initProtected ---------- */
function initProtected() {
  const decode = enc => [...atob(enc)].reverse().join("");
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-protect]");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    location.href = `mailto:${decode(a.dataset.enc)}`;
  }, true);
}

/* ---------- initInView ---------- */
function initInView(delay = 0) {
  const els = $$("[data-inview]");
  if (!els.length) return;
  // media: the light placeholder shows first, then the player/image fades in.
  // Iframes carry onload="this.dataset.loaded=1" in the HTML, so a load that
  // happens before this script runs is never missed; a 3s fallback covers the rest.
  // videos marked preload="none" start loading only when they get close to the screen
  const lazy = window.IntersectionObserver && new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      lazy.unobserve(e.target);
      e.target.play().catch(() => {});
    });
  }, { rootMargin: "50% 0px" });
  const showMedia = box => {
    $$("iframe, img, video", box).forEach(m => {
      const done = () => m.classList.add("is-loaded");
      if (m.tagName === "VIDEO" && m.preload === "none" && lazy) {
        // fade in with the poster, same timing as the other media
        const poster = new Image();
        poster.onload = poster.onerror = () => setTimeout(done, 150);
        poster.src = m.poster;
        return void lazy.observe(m);
      }
      if (m.tagName === "VIDEO") m.play().catch(() => {});
      if (m.dataset.loaded || (m.tagName === "IMG" && m.complete && m.naturalWidth) || (m.tagName === "VIDEO" && m.readyState >= 2)) return void setTimeout(done, 150);
      m.addEventListener(m.tagName === "VIDEO" ? "loadeddata" : "load", done, { once: true });
      setTimeout(done, 3000);
    });
  };
  const g = G();
  if (!g || !window.IntersectionObserver) { els.forEach(el => { el.style.opacity = 1; showMedia(el); }); return; }
  g.set(els, { opacity: 0, y: 16 });
  let queue = [], raf = 0;
  const flush = () => {
    raf = 0;
    queue.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    const batch = queue;
    g.to(batch, {
      opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .045,  // same as menu items
      onStart: () => batch.forEach((el, i) => setTimeout(() => showMedia(el), 350 + i * 45)),
    });
    queue = [];
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      queue.push(e.target);
    });
    if (queue.length && !raf) raf = requestAnimationFrame(flush);
  }, { rootMargin: "0px 0px -8% 0px", threshold: .05 });
  // media (videos, photos): after the text, they all come in one after another —
  // the first one first, the rest right behind it, without waiting for scroll.
  // Other blocks (credits, next project) still appear as they enter the screen.
  const media = els.filter(el => el.classList.contains("proj-media") || el.closest(".proj-media-col"));
  const rest = els.filter(el => !media.includes(el));
  setTimeout(() => {
    media.forEach((el, i) => setTimeout(() => {
      g.to(el, { opacity: 1, y: 0, duration: .9, ease: "power3.out" });
      setTimeout(() => showMedia(el), 350);
    }, i * 250));
    rest.forEach(el => io.observe(el));
  }, delay * 1000);
}

/* ---------- initSliders ---------- */
function initSliders() {
  $$("[data-slider]").forEach(root => {
    const track = $(".slider-track", root);
    const slides = [...track.children];
    const n = slides.length;
    if (n < 2) return;
    // clones at both ends make the loop seamless
    const first = slides[0].cloneNode(true), last = slides[n - 1].cloneNode(true);
    [first, last].forEach(c => c.setAttribute("aria-hidden", "true"));
    track.append(first);
    track.prepend(last);

    const nav = document.createElement("div");
    nav.className = "slider-dots";
    const dots = slides.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `${T.frame} ${i + 1}`);
      b.append(document.createElement("i"));
      b.addEventListener("click", () => go(i + 1));
      nav.append(b);
      return b;
    });
    root.append(nav);
    if (!reduceMotion) root.classList.add("is-auto");

    let pos = 1;
    const place = (animate, dx = 0) => {
      track.style.transition = animate && !reduceMotion ? "" : "none";
      track.style.transform = `translate3d(calc(${-pos * 100}% + ${dx}px), 0, 0)`;
    };
    const mark = () => dots.forEach((d, i) => d.classList.toggle("is-on", i === (pos - 1 + n) % n));
    const normalize = () => {
      if (pos !== 0 && pos !== n + 1) return;
      pos = pos === 0 ? n : 1;
      place(false);
      track.offsetWidth; // apply the jump before the next transition
    };
    const go = to => { pos = Math.max(0, Math.min(n + 1, to)); place(true); mark(); if (reduceMotion) normalize(); };
    const step = d => { normalize(); go(pos + d); };

    track.addEventListener("transitionend", e => { if (e.target === track) normalize(); });
    nav.addEventListener("animationend", () => step(1));

    let x0 = null, y0 = 0, dx = 0, t0 = 0, axis = "";
    root.addEventListener("pointerdown", e => {
      if (e.button || e.target.closest(".slider-dots")) return;
      normalize();
      x0 = e.clientX; y0 = e.clientY; dx = 0; axis = ""; t0 = e.timeStamp;
    });
    root.addEventListener("pointermove", e => {
      if (x0 === null) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!axis && Math.hypot(mx, my) > 6) {
        axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
        if (axis === "x") { root.setPointerCapture(e.pointerId); root.classList.add("is-held"); }
      }
      if (axis !== "x") return;
      dx = mx;
      place(false, dx);
    });
    const release = e => {
      if (x0 === null) return;
      x0 = null;
      root.classList.remove("is-held");
      if (axis !== "x") return;
      const flick = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > .35;
      if (Math.abs(dx) > root.clientWidth * .2 || (flick && Math.abs(dx) > 20)) go(pos + (dx < 0 ? 1 : -1));
      else place(true);
    };
    root.addEventListener("pointerup", release);
    root.addEventListener("pointercancel", release);

    // the timer only runs while the slider is on screen
    new IntersectionObserver(([e]) => root.classList.toggle("is-visible", e.isIntersecting), { threshold: .5 }).observe(root);

    place(false);
    mark();
  });
}

/* ---------- initSplits: two frames side by side share the row; dragging the line between them makes one larger, the other smaller ---------- */
function initSplits() {
  const MIN = 25, MAX = 75;  // the left frame's share of the row, %
  const SNAP = 20;  // px around the middle where the line clicks into place
  $$(".proj-row").forEach(row => {
    if (row.children.length !== 2) return;
    const bar = document.createElement("div");
    bar.className = "split";
    bar.tabIndex = 0;
    Object.entries({ role: "separator", "aria-orientation": "vertical", "aria-label": T.split, "aria-valuemin": MIN, "aria-valuemax": MAX }).forEach(([k, v]) => bar.setAttribute(k, v));
    let share = 50, grab = 0, timer = 0;
    const set = v => {
      share = clamp(v, MIN, MAX);
      row.style.setProperty("--split", share / 100);
      bar.setAttribute("aria-valuenow", Math.round(share));
    };
    const middle = () => { const r = bar.getBoundingClientRect(); return r.left + r.width / 2; };
    bar.addEventListener("pointerdown", e => {
      if (e.button) return;
      grab = e.clientX - middle();
      bar.setPointerCapture(e.pointerId);
      row.classList.add("is-held");
    });
    bar.addEventListener("pointermove", e => {
      if (!row.classList.contains("is-held")) return;
      const r = row.getBoundingClientRect(), gap = bar.offsetWidth;
      const off = e.clientX - grab - r.left - r.width / 2;  // px from the middle
      const to = Math.abs(off) < SNAP ? 50 : 50 + off / (r.width - gap) * 100;
      if ((to === 50) !== (share === 50)) {  // a quick glide into the middle and out of it
        row.classList.add("is-snap");
        clearTimeout(timer);
        timer = setTimeout(() => row.classList.remove("is-snap"), 160);
      }
      set(to);
    });
    bar.addEventListener("lostpointercapture", () => row.classList.remove("is-held"));
    bar.addEventListener("mousedown", e => e.preventDefault());  // or the browser starts dragging the photo itself
    bar.addEventListener("dblclick", () => set(50));
    bar.addEventListener("keydown", e => {
      const to = { ArrowLeft: share - 5, ArrowRight: share + 5, Home: MIN, End: MAX }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      set(to);
    });
    set(50);
    row.append(bar);
  });
}

/* ---------- initCredits ---------- */
function initCredits() {
  const credits = $(".proj-credits"), info = $(".proj-info"), end = $(".proj-end");
  if (!credits || !info || !end) return;
  const phone = matchMedia("(max-width: 767px)");
  const place = () => {
    if (phone.matches) return end.prepend(credits);
    // in the right column it appears together with the text
    if (credits.hasAttribute("data-inview")) {
      credits.removeAttribute("data-inview");
      credits.setAttribute("data-split", "");
      credits.removeAttribute("style");
      if ($("[data-split].is-split")) credits.classList.add("is-split");
    }
    info.append(credits);
  };
  place();
  phone.addEventListener("change", place);
}

/* ---------- project page: the text stays beside the media; a text taller than the window scrolls to its end first ---------- */
function initProjectLayout() {
  const info = $(".proj-info");
  if (!info) return;
  const place = () => info.style.setProperty("--stick", `${Math.min(parseFloat(getComputedStyle($(".sub")).paddingTop), innerHeight - info.offsetHeight - 32)}px`);
  place();
  new ResizeObserver(place).observe(info);
  addEventListener("resize", place);
}

/* ---------- project pages: scrolling down folds the menu button to its icon, so it stays off the text ---------- */
function initPill() {
  if (!$(".sub")) return;
  let from = scrollY;
  addEventListener("scroll", () => {
    if (document.documentElement.classList.contains("nav-open")) return;
    if (scrollY > 40 && scrollY > from + 4) document.documentElement.classList.add("pill-small");
    // at the very end the page can spring back a little; that is not a scroll up
    else if (scrollY <= 40 || (scrollY < from - 4 && document.documentElement.scrollHeight - innerHeight - scrollY > 120)) document.documentElement.classList.remove("pill-small");
    from = scrollY;
  }, { passive: true });
}

/* ---------- a wave of the accent colour, letter by letter ---------- */
/* wraps the letters in <span class="c">, numbered from `i`; words stay whole */
function splitLetters(el, i = 0) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), texts = [];
  while (walk.nextNode()) if (walk.currentNode.data.trim()) texts.push(walk.currentNode);
  texts.forEach(node => {
    const all = document.createElement("span");
    all.setAttribute("aria-hidden", "true");
    // a non-breaking space inside a word group stays a real space
    all.innerHTML = node.data.split(/([ \n]+)/).map(word => word.trim()
      ? `<span class="w">${[...word].map(c => c === "\u00a0" ? "&nbsp;" : `<span class="c" style="--i:${i++}">${c}</span>`).join("")}</span>`
      : word && " ").join("");
    node.replaceWith(all);
  });
  return i;
}
const plainText = el => el.textContent.replace(/\s+/g, " ").trim();

/* headlines are written by the wave once, when the page opens */
function initWave() {
  if (reduceMotion) return;
  $$(".lead h1, .nf-text").forEach(el => {
    el.setAttribute("aria-label", plainText(el));
    splitLetters(el);
    el.classList.add("is-wave");
  });
}

/* About, "open to new projects": the same wave runs through the line every 6 seconds while it is on screen */
function initSweep() {
  const row = $(".exp-open");
  if (!row || reduceMotion) return;
  const cells = $$(":scope > div", row);
  row.setAttribute("aria-label", cells.map(plainText).join(", "));
  cells.reduce((i, cell) => splitLetters(cell, i), 0);
  let seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .5 }).observe(row);
  const run = () => {
    row.classList.remove("is-sweep");
    if (seen && !document.hidden) requestAnimationFrame(() => row.classList.add("is-sweep"));
  };
  setTimeout(run, 1500);
  setInterval(run, 6000);
}

/* 404.html carries its other languages in data-kk / data-en */
function localise404() {
  if (!IS_404 || LANG === "ru") return;
  document.documentElement.lang = LANG;
  $$(`[data-${LANG}]`).forEach(el => { el.textContent = el.dataset[LANG]; });
  document.title = `${$(".nf-text").textContent} · Aidos Amantayev`;
  $(".nf-link").href = BASE;
}

/* ---------- the lower edge of the window: content melts into a blur ----------
   Two thin layers, not a full-screen filter. They are removed from rendering whenever
   nothing can pass under them: on the pinned stage, at the end of the page, in the menu. */
function initEdge() {
  if (IS_404) return;
  // desktop only: on phones and tablets the page simply ends at the edge of the screen
  if (matchMedia("(max-width: 767px), (hover: none) and (pointer: coarse)").matches) return;
  const edge = document.createElement("div");
  edge.className = $(".proj-info") ? "edge is-media" : "edge";
  edge.setAttribute("aria-hidden", "true");
  edge.innerHTML = "<i></i><i></i>";
  $(".page-shell").after(edge);
  const work = $(".work"), root = document.documentElement;
  let off = null;
  const set = () => {
    const end = root.scrollHeight - innerHeight - scrollY < 90;
    const stage = work && scrollY > work.offsetTop - innerHeight * .28;
    const now = !!(end || stage);
    if (now !== off) edge.classList.toggle("is-off", off = now);
  };
  set();
  addEventListener("scroll", set, { passive: true });
  // speed guard: time the first frames of real scrolling; if they are slow, drop the blur for this visit
  const plain = () => edge.classList.add("is-plain");
  let slow = null;
  try { slow = sessionStorage.getItem("slow-blur"); } catch (_) { /* storage blocked */ }
  if (slow) plain();
  else {
    const times = [];
    let last = 0, seen = scrollY, still = 0;
    const probe = now => {
      if (scrollY !== seen && !off) { if (last) times.push(now - last); last = now; seen = scrollY; still = 0; }
      else { last = 0; if (++still > 20) return void addEventListener("scroll", start, { once: true, passive: true }); }
      if (times.length < 45) return void requestAnimationFrame(probe);
      if (times.sort((a, b) => a - b)[22] > 24) { plain(); try { sessionStorage.setItem("slow-blur", "1"); } catch (_) { /* storage blocked */ } }
    };
    const start = () => { last = 0; still = 0; seen = scrollY; requestAnimationFrame(probe); };
    addEventListener("scroll", start, { once: true, passive: true });
  }
  addEventListener("resize", set);
}

/* ---------- initSpotlight ---------- */
function initSpotlight() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const groupOf = a => {
    let g = a.parentElement;
    for (let i = 0; g && i < 4; i++, g = g.parentElement) if (g.querySelectorAll(".roll").length > 1) return g;
    return null;
  };
  const on = a => { const g = groupOf(a); if (!g) return; a.classList.add("is-spot"); g.classList.add("roll-spot"); };
  const off = a => { a.classList.remove("is-spot"); const g = groupOf(a); if (g && !g.querySelector(".is-spot")) g.classList.remove("roll-spot"); };
  const pick = e => e.target.closest && e.target.closest(".roll");
  document.addEventListener("pointerover", e => { const a = pick(e); if (a && !a.contains(e.relatedTarget)) on(a); });
  document.addEventListener("pointerout", e => { const a = pick(e); if (a && !a.contains(e.relatedTarget)) off(a); });
  document.addEventListener("focusin", e => { const a = pick(e); if (a && a.matches(":focus-visible")) on(a); });
  document.addEventListener("focusout", e => { const a = pick(e); if (a) off(a); });
}

/* ---------- boot ---------- */
localise404();
initWave();
initSweep();
initNav();
initProtected();
initClock();
initTransitions();
document.documentElement.classList.add("js");
initWork();
initEdge();
initPill();
initCredits();
initProjectLayout();
initSliders();
initSplits();
initSpotlight();
initInView(reveal());
