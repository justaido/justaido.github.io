/* ==========================================================================
   amantayev — portfolio scripts
   Shared header / footer / contact panel are rendered from SITE below,
   so contact details only need to be edited here.
   Motion: GSAP (core) + Lenis, both loaded from CDN before this file.
   ========================================================================== */

const SITE = {
  name: "Amantayev",
  copyright: "© Crafted by Claude · Directed by Aidos Amantayev · All rights reserved.",
  // Email / phone are never written in plain text: `enc` is the value
  // reversed and base64-encoded, decoded only when a person clicks.
  // Encode in the browser console:  btoa([..."you@site.com"].reverse().join(""))
  links: [
    { label: "Email", protect: "mailto", enc: "bW9jLmxpYW1nQG9kaWF2ZXlhdG5hbWE=" },
    { label: "WhatsApp", protect: "wa", enc: "OTkwMDA2NjYwNzc=" },
    { label: "Instagram", href: "https://instagram.com/justaido" },
    { label: "Telegram", href: "https://t.me/justaido" },
  ],
  city: "Almaty, KZ",
  timeZone: "Asia/Almaty",
  tz: "ALA",
  statement: "Have a story, a project, or just want to say salam? Let’s talk.",
  nav: [
    { label: "Work", href: "/" },
    { label: "Vault", href: "/vault/" },
    { label: "About", href: "/about/" },
  ],
};

const LOGO_SRC = "/assets/logo.svg";

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => innerWidth < 768;
const G = () => (!reduceMotion && window.gsap) || null;

function roll(label, { href, cls = "small-link", attrs = "" } = {}) {
  const tag = href ? "a" : "span";
  const h = href ? ` href="${href}"` : "";
  const ext = href && /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "";
  return `<${tag} class="roll ${cls}"${h}${ext} ${attrs}><span class="roll-clip"><span class="roll-text">${label}</span><span class="roll-text roll-clone" aria-hidden="true">${label}</span></span></${tag}>`;
}
function linkFor(l, cls, extra = "") {
  if (l.protect) return roll(l.label, { href: "#", cls, attrs: `data-protect="${l.protect}" data-enc="${l.enc}" rel="nofollow" ${extra}` });
  return roll(l.label, { href: l.href, cls, attrs: extra });
}

/* ---------- chrome: header / footer / panel ---------- */
function renderChrome() {
  const here = location.pathname.replace(/index\.html$/, "");
  const header = $("[data-header]");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="header-inner">
        <a class="header-logo-link" href="/" aria-label="Home"><img class="header-logo" src="${LOGO_SRC}" alt="${SITE.name} logo"></a>
        <nav class="header-nav">
          ${SITE.nav.map(n => roll(n.label, { href: n.href, attrs: here === n.href ? 'aria-current="page"' : "" })).join("")}
          ${roll("Contact", { href: "#contact", attrs: 'data-panel="open" aria-haspopup="dialog"' })}
        </nav>
        <button class="menu-toggle roll" data-panel="open" aria-haspopup="dialog" aria-expanded="false"><span class="roll-clip"><span class="roll-text">Menu</span><span class="roll-text roll-clone" aria-hidden="true">Menu</span></span></button>
      </div>`;
  }

  const footer = $("[data-footer]");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="footer-divider"></div>
      <div class="footer-row">
        <div class="footer-brand">
          <a href="/" aria-label="Home"><img class="footer-logo" src="${LOGO_SRC}" alt="${SITE.name} logo" loading="lazy"></a>
          <div class="footer-copyright">${SITE.copyright}</div>
        </div>
        <div class="footer-links">${SITE.links.map(l => linkFor(l)).join("")}</div>
      </div>`;
  }

  const it = 'data-panel-item';
  const panel = document.createElement("div");
  panel.className = "site-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "Contact");
  panel.innerHTML = `
    <div class="panel-backdrop"></div>
    <div class="panel-catch" data-panel="close"></div>
    <button class="panel-x" data-panel="close" aria-label="Close"></button>
    <div class="panel-card">
      <div class="panel-top" ${it}><span class="panel-label"><span class="only-desk">Contact</span><span class="only-mob">Menu</span></span><button class="roll" data-panel="close"><span class="roll-clip"><span class="roll-text">Close</span><span class="roll-text roll-clone" aria-hidden="true">Close</span></span></button></div>
      <div class="panel-pages">${SITE.nav.map(n => roll(n.label, { href: n.href, attrs: it })).join("")}</div>
      <p class="panel-statement" ${it}>${SITE.statement}</p>
      <div class="panel-divider"></div>
      <div class="panel-links">${SITE.links.map(l => linkFor(l, "small-link", it)).join("")}</div>
      <div class="panel-place">
        <div class="panel-text" ${it}>${SITE.city}</div>
        <div class="panel-time" ${it}><span class="panel-light is-on"></span><span data-clock></span></div>
      </div>
      <div class="panel-brand">
        <div class="panel-text" ${it}>${SITE.copyright}</div>
        <img class="footer-logo" src="${LOGO_SRC}" alt="" ${it}>
      </div>
    </div>`;
  document.body.appendChild(panel);
}

/* ---------- contact panel (slides up; page steps back) ---------- */
function initPanel() {
  const shell = $(".page-shell");
  const root = $(".site-panel");
  const bd = $(".panel-backdrop", root);
  const card = $(".panel-card", root);
  const line = $(".panel-divider", root);
  const items = $$("[data-panel-item]", root);
  let open = false, tl = null;

  const lock = on => {
    if (window.__lenis) on ? window.__lenis.stop() : window.__lenis.start();
    document.documentElement.style.overflow = on ? "hidden" : "";
  };
  const expanded = on => $$("[data-panel=open]").forEach(b => b.setAttribute("aria-expanded", on));
  const visible = () => items.filter(el => el.offsetParent !== null);

  function reset() {
    tl = null;
    root.classList.remove("is-open");
    document.body.classList.remove("panel-open");
    lock(false);
    const g = G();
    if (g) g.set([shell, bd, card, line, ...items], { clearProps: "transform,opacity,transformOrigin" });
  }

  function openPanel() {
    if (open) return;
    open = true;
    expanded(true);
    lock(true);
    root.classList.add("is-open");
    document.body.classList.add("panel-open");
    const g = G();
    if (!g) return;
    if (tl) tl.kill();
    const cardTop = card.getBoundingClientRect().top;
    g.set(shell, { transformOrigin: `50% ${scrollY + innerHeight / 2}px` });
    g.set(bd, { opacity: 0 });
    g.set(card, { y: innerHeight - cardTop });
    g.set(line, { scaleX: 0, transformOrigin: "0% 50%" });
    g.set(visible(), { y: 16, opacity: 0 });
    tl = g.timeline()
      .to(bd, { opacity: 1, duration: .6, ease: "power2.out" }, 0)
      .to(shell, isMobile() ? { opacity: 0, duration: .5, ease: "power2.out" } : { scale: .92, opacity: .55, duration: .9, ease: "power3.inOut" }, 0)
      .to(card, { y: 0, duration: 1, ease: "power4.out" }, .1)
      .to(line, { scaleX: 1, duration: .9, ease: "power3.out" }, .45)
      .to(visible(), { y: 0, opacity: 1, duration: .7, ease: "power3.out", stagger: .035 }, .4);
    const c = $(".panel-top [data-panel=close]", root);
    c && c.focus({ preventScroll: true });
  }

  function closePanel() {
    if (!open) return;
    open = false;
    expanded(false);
    const g = G();
    if (!g) return reset();
    if (tl) tl.kill();
    const cardTop = card.getBoundingClientRect().top;
    tl = g.timeline({ onComplete: reset })
      .to(items, { opacity: 0, duration: .25, ease: "power2.in" }, 0)
      .to(line, { scaleX: 0, transformOrigin: "100% 50%", duration: .6, ease: "power3.in" }, 0)
      .to(card, { y: innerHeight - cardTop, duration: .7, ease: "power3.in" }, .05)
      .to(shell, { scale: 1, opacity: 1, duration: .8, ease: "power3.inOut" }, .1)
      .to(bd, { opacity: 0, duration: .5, ease: "power2.in" }, .4);
  }

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-panel]");
    if (!t) return;
    e.preventDefault();
    t.dataset.panel === "open" ? openPanel() : closePanel();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePanel(); });
  if (location.hash === "#contact") openPanel();
}

/* ---------- local clock ---------- */
function initClock() {
  const el = $("[data-clock]");
  if (!el) return;
  const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: SITE.timeZone });
  const tick = () => { el.textContent = `${fmt.format(new Date())} ${SITE.tz}`; };
  tick();
  setInterval(tick, 15000);
}

/* ---------- anti-scraping: decode contacts only on a real click ---------- */
function initProtected() {
  const decode = enc => [...atob(enc)].reverse().join("");
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-protect]");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const value = decode(a.dataset.enc);
    const kind = a.dataset.protect;
    if (kind === "wa") window.open(`https://wa.me/${value}`, "_blank", "noopener");
    else if (kind === "tel") location.href = `tel:+${value}`;
    else location.href = `mailto:${value}`;
  }, true);
}

/* ---------- split text: letters rise out of a mask ---------- */
function splitLetters(el) {
  if (el._split) return el._split;
  const chars = [];
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(word => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "sw";
          [...word].forEach(ch => {
            const m = document.createElement("span");
            m.className = "sm";
            const c = document.createElement("span");
            c.className = "sc";
            c.textContent = ch;
            m.appendChild(c);
            w.appendChild(m);
            chars.push(c);
          });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("roll-clip")) {
        walk(n);
      }
    });
  };
  el.setAttribute("aria-label", el.textContent.trim());
  walk(el);
  el._split = chars;
  return chars;
}

/* ---------- page intro / reveal ---------- */
function reveal() {
  const g = G();
  const header = $(".header-inner");
  const fades = $$(".reveal");
  const splits = $$("[data-split]");
  if (!g) {
    fades.forEach(el => el.classList.add("is-revealed"));
    splits.forEach(el => el.classList.add("is-split"));
    return;
  }
  g.fromTo(header, { opacity: 0 }, { opacity: 1, duration: .8, ease: "power2.out" });
  fades.forEach(el => el.classList.add("is-revealed"));
  g.fromTo(fades, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .08, delay: .1 });
  splits.forEach((el, i) => {
    const chars = splitLetters(el);
    g.set(chars, { yPercent: 105 });
    el.classList.add("is-split");
    g.fromTo(chars, { yPercent: 105 }, {
      yPercent: 0, duration: .9, ease: "power3.out",
      stagger: Math.min(.012, .6 / chars.length), delay: .15 + i * .06,
    });
  });
}

/* ---------- leaving: white fade, then navigate ---------- */
function initTransitions() {
  const g = G();
  if (!g) return;
  let cover;
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.closest("[data-panel]")) return;
    if (a.getAttribute("href") === "#") return e.preventDefault();
    if (a.origin !== location.origin || !/^https?:$/.test(a.protocol)) return;
    if (a.pathname === location.pathname && !a.hash) {
      e.preventDefault();
      window.__lenis ? window.__lenis.scrollTo(0, { duration: 1.2 }) : scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (a.pathname === location.pathname) return;
    e.preventDefault();
    if (!cover) {
      cover = document.createElement("div");
      cover.className = "page-cover";
      document.body.appendChild(cover);
    }
    g.to(cover, { opacity: 1, duration: .35, ease: "sine.inOut", onComplete: () => location.assign(a.href) });
  });
  addEventListener("pageshow", e => { if (e.persisted && cover) g.set(cover, { opacity: 0 }); });
}

/* ---------- preloader: handwritten logo fades in, then out ---------- */
async function initPreloader() {
  const pl = $(".preloader");
  if (!pl) return;
  if (sessionStorage.getItem("introSeen") || reduceMotion) { pl.remove(); return; }
  sessionStorage.setItem("introSeen", "1");
  window.__lenis && window.__lenis.stop();
  try {
    pl.innerHTML = await (await fetch(LOGO_SRC)).text();
    const el = pl.querySelector("svg");
    el.classList.add("preloader-logo");
    el.removeAttribute("width");
    el.removeAttribute("height");
    $$("path", el)
      .map(p => { let x = 0; try { x = p.getBBox().x; } catch (_) {} return { p, x }; })
      .sort((a, b) => a.x - b.x)
      .forEach(({ p }, i) => { p.style.transitionDelay = `${i * 70}ms`; });
  } catch (_) { /* empty preloader still fades */ }
  await new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => pl.classList.add("is-in")));
    setTimeout(() => pl.classList.add("is-out"), 2100);
    setTimeout(() => { pl.classList.add("is-done"); window.__lenis && window.__lenis.start(); resolve(); }, 2500);
    setTimeout(() => pl.remove(), 3600);
  });
}

/* ---------- home: hover colour + cursor-follow preview ---------- */
function initRows() {
  const rows = $$(".project-row");
  rows.forEach(row => {
    if (row.dataset.color) row.style.setProperty("--row-color", row.dataset.color);
    if (row.dataset.ink) row.style.setProperty("--row-ink", row.dataset.ink);
  });
  if (!rows.length || !finePointer) return;
  const wrap = document.createElement("div");
  wrap.className = "row-preview-wrap";
  const img = document.createElement("img");
  img.className = "row-preview";
  img.alt = "";
  wrap.appendChild(img);
  document.body.appendChild(wrap);

  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
  const loop = () => {
    cx += (x - cx) * .18;
    cy += (y - cy) * .18;
    wrap.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    raf = requestAnimationFrame(loop);
  };
  addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });

  rows.forEach(row => {
    if (row.dataset.preview) { const pre = new Image(); pre.src = row.dataset.preview; }
    row.addEventListener("mouseenter", e => {
      if (!row.dataset.preview) return;
      img.src = row.dataset.preview;
      cx = x = e.clientX; cy = y = e.clientY;
      cancelAnimationFrame(raf); loop();
      img.classList.add("is-on");
    });
    row.addEventListener("mouseleave", () => { img.classList.remove("is-on"); cancelAnimationFrame(raf); });
  });
}

/* ---------- project page: media fade-in + first-screen alignment ---------- */
function initProjectLayout() {
  const col = $(".proj-media-col");
  if (!col) return;
  $$(".proj-img", col).forEach(im => {
    const done = () => im.classList.add("is-loaded");
    im.complete && im.naturalWidth ? done() : im.addEventListener("load", done, { once: true });
  });
  // desktop: push the first piece down so it sits on the bottom edge of the first screen
  const main = $(".proj-main"), info = $(".proj-info"), first = col.firstElementChild;
  const align = () => {
    if (isMobile()) { main.style.paddingTop = ""; return; }
    main.style.paddingTop = "0px";
    const top = main.getBoundingClientRect().top + scrollY;
    main.style.paddingTop = Math.max(60, innerHeight - 25 - Math.max(first.offsetHeight, info.offsetHeight) - top) + "px";
  };
  align();
  addEventListener("load", align);
  let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(align, 100); });
}

/* ---------- project page: media column stretches with scroll speed ---------- */
function initStretch() {
  const g = G();
  const col = $(".proj-media-col");
  if (!g || !col) return;
  const AMOUNT = .25, SPEED = 50;
  const state = { s: 1 };
  let last = null, lt = 0, dir = 1, rest;
  const render = () => {
    const r = col.getBoundingClientRect();
    // anchor on the screen edge we're moving away from, clamped to the column
    const edge = dir > 0 ? 0 : innerHeight;
    const origin = Math.max(0, Math.min(r.height, edge - r.top));
    col.style.transformOrigin = `50% ${origin}px`;
    col.style.transform = `scaleY(${state.s})`;
  };
  const to = g.quickTo(state, "s", { duration: .8, ease: "power4", onUpdate: render });
  const onScroll = y => {
    const now = performance.now(), dt = now - lt;
    lt = now;
    if (last === null || dt > 200) { last = y; return; }
    const v = Math.max(-1, Math.min(1, (y - last) / Math.max(dt, 4) * 16.667 / SPEED));
    last = y;
    if (v > .03) dir = 1; else if (v < -.03) dir = -1;
    to(1 + Math.abs(v) * AMOUNT);
    clearTimeout(rest);
    rest = setTimeout(() => to(1), 120);
  };
  if (window.__lenis) window.__lenis.on("scroll", l => onScroll(l.animatedScroll));
  else addEventListener("scroll", () => onScroll(scrollY), { passive: true });
}

/* ---------- project media: YouTube as a silent looping "gif" ---------- */
function initYouTube() {
  const boxes = $$(".proj-media[data-yt]");
  if (!boxes.length) return;
  boxes.forEach(b => {
    b.addEventListener("click", () => window.open(`https://www.youtube.com/watch?v=${b.dataset.yt}`, "_blank", "noopener"));
  });
  if (reduceMotion) return;

  const players = new Map();
  const create = box => {
    if (players.has(box)) return;
    const host = document.createElement("div");
    host.className = "yt-host";
    const mount = document.createElement("div");
    host.appendChild(mount);
    box.appendChild(host);
    const id = box.dataset.yt;
    const start = parseInt(box.dataset.start || "0", 10);
    players.set(box, new YT.Player(mount, {
      videoId: id,
      host: "https://www.youtube-nocookie.com",
      playerVars: {
        autoplay: 1, mute: 1, controls: 0, loop: 1, playlist: id, start,
        playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3,
        disablekb: 1, fs: 0, cc_load_policy: 0,
      },
      events: {
        onReady: e => { e.target.mute(); e.target.playVideo(); },
        onStateChange: e => {
          if (e.data === YT.PlayerState.PLAYING) {
            clearTimeout(box._t);
            box._t = setTimeout(() => box.classList.add("is-playing"), 1800);
          } else if (e.data === YT.PlayerState.ENDED) {
            e.target.seekTo(start); e.target.playVideo();
          }
        },
      },
    }));
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const p = players.get(en.target);
      if (en.isIntersecting) { if (!p) create(en.target); else p.playVideo && p.playVideo(); }
      else if (p && p.pauseVideo) p.pauseVideo();
    });
  }, { rootMargin: "200px 0px" });
  window.onYouTubeIframeAPIReady = () => boxes.forEach(b => io.observe(b));
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(s);
}

/* ---------- smooth scroll (Lenis), driven by the GSAP ticker ---------- */
function initLenis() {
  if (reduceMotion || !window.Lenis) return;
  const lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, smoothWheel: true });
  window.__lenis = lenis;
  if (window.gsap) window.gsap.ticker.add(t => lenis.raf(t * 1000));
  else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
}

/* ---------- boot ---------- */
renderChrome();
initProtected();
initPanel();
initClock();
initLenis();
initRows();
initProjectLayout();
initStretch();
initTransitions();
initPreloader().then(() => { reveal(); initYouTube(); });
