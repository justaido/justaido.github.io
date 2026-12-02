/* ==========================================================================
   amantayev — portfolio scripts
   Shared header / footer / contact panel are rendered from SITE below,
   so contact details only need to be edited here.
   ========================================================================== */

const SITE = {
  name: "Amantayev",
  copyright: "\u00a9 Crafted by Claude \u00b7 Directed by Aidos Amantayev \u00b7 All rights reserved.",
  // Email / phone are never written in plain text: `enc` is the address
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
  tz: "GMT+5",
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
const isTouch = matchMedia("(hover: none)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function linkFor(l, cls) {
  if (l.protect) return roll(l.label, { href: "#", cls, attrs: `data-protect="${l.protect}" data-enc="${l.enc}" rel="nofollow"` });
  return roll(l.label, { href: l.href, cls });
}

function roll(label, { href, cls = "small-link", attrs = "" } = {}) {
  const tag = href ? "a" : "span";
  const h = href ? ` href="${href}"` : "";
  const ext = href && /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "";
  return `<${tag} class="roll ${cls}"${h}${ext} ${attrs}><span class="roll-clip"><span class="roll-text">${label}</span><span class="roll-text roll-clone" aria-hidden="true">${label}</span></span></${tag}>`;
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

  const panel = document.createElement("div");
  panel.className = "site-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "Contact");
  panel.innerHTML = `
    <div class="panel-catch" data-panel="close"></div>
    <button class="panel-x" data-panel="close" aria-label="Close"></button>
    <div class="panel-card">
      <div class="panel-top"><span class="panel-label">Contact</span><button class="roll" data-panel="close"><span class="roll-clip"><span class="roll-text">Close</span><span class="roll-text roll-clone" aria-hidden="true">Close</span></span></button></div>
      <div class="panel-pages">${SITE.nav.map(n => roll(n.label, { href: n.href, cls: "" })).join("")}</div>
      <p class="panel-statement">${SITE.statement}</p>
      <div class="panel-divider"></div>
      <div class="panel-links">${SITE.links.map(l => linkFor(l)).join("")}</div>
      <div class="panel-place">
        <div class="panel-text">${SITE.city}</div>
        <div class="panel-time"><span class="panel-light is-on"></span><span data-clock></span></div>
      </div>
      <div class="panel-brand">
        <div class="panel-text">${SITE.copyright}</div>
        <img class="footer-logo" src="${LOGO_SRC}" alt="">
      </div>
    </div>`;
  document.body.appendChild(panel);
}

/* ---------- contact panel ---------- */
function initPanel() {
  const open = () => {
    const shell = $(".page-shell");
    if (shell) {
      // scale around the current viewport centre so the page "steps back" in place
      shell.style.setProperty("--shell-origin", `${scrollY + innerHeight / 2}px`);
      const inset = innerWidth < 768 ? 10 : 58;
      shell.style.setProperty("--shell-scale", ((innerWidth - inset * 2) / innerWidth).toFixed(4));
    }
    document.body.classList.add("panel-open");
    $$(".menu-toggle").forEach(b => b.setAttribute("aria-expanded", "true"));
    window.__lenis && window.__lenis.stop();
  };
  const close = () => {
    document.body.classList.remove("panel-open");
    $$(".menu-toggle").forEach(b => b.setAttribute("aria-expanded", "false"));
    window.__lenis && window.__lenis.start();
  };
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-panel]");
    if (!t) return;
    e.preventDefault();
    t.dataset.panel === "open" ? open() : close();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  if (location.hash === "#contact") open();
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

/* ---------- preloader: handwritten logo fades in, then out ---------- */
async function initPreloader() {
  const pl = $(".preloader");
  if (!pl) return Promise.resolve();
  // show the intro once per browser session
  if (sessionStorage.getItem("introSeen") || reduceMotion) {
    pl.remove();
    return Promise.resolve();
  }
  sessionStorage.setItem("introSeen", "1");
  try {
    const svg = await (await fetch(LOGO_SRC)).text();
    pl.innerHTML = svg;
    const el = pl.querySelector("svg");
    el.classList.add("preloader-logo");
    el.removeAttribute("width");
    el.removeAttribute("height");
    // stagger each letter (path) left-to-right
    const paths = $$("path", el)
      .map(p => { let x = 0; try { x = p.getBBox().x; } catch (_) {} return { p, x }; })
      .sort((a, b) => a.x - b.x);
    paths.forEach(({ p }, i) => { p.style.transitionDelay = `${i * 70}ms`; });
  } catch (_) { /* keep empty preloader */ }
  return new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => pl.classList.add("is-in")));
    setTimeout(() => pl.classList.add("is-out"), 2100);
    setTimeout(() => { pl.classList.add("is-done"); resolve(); }, 2500);
    setTimeout(() => pl.remove(), 3600);
  });
}

/* ---------- reveal (staggered fade-up) ---------- */
function reveal() {
  const items = $$(".reveal");
  items.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 14) * 70}ms`;
    requestAnimationFrame(() => el.classList.add("is-revealed"));
  });
}

/* ---------- home: hover colour + cursor-follow preview ---------- */
function initRows() {
  const rows = $$(".project-row");
  if (!rows.length || isTouch) return;
  const wrap = document.createElement("div");
  wrap.className = "row-preview-wrap";
  const img = document.createElement("img");
  img.className = "row-preview";
  img.alt = "";
  wrap.appendChild(img);
  document.body.appendChild(wrap);

  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf;
  const loop = () => {
    cx += (x - cx) * 0.18;
    cy += (y - cy) * 0.18;
    wrap.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    raf = requestAnimationFrame(loop);
  };
  addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });

  rows.forEach(row => {
    if (row.dataset.color) row.style.setProperty("--row-color", row.dataset.color);
    if (row.dataset.ink) row.style.setProperty("--row-ink", row.dataset.ink);
    if (row.dataset.preview) { const pre = new Image(); pre.src = row.dataset.preview; }
    row.addEventListener("mouseenter", e => {
      if (!row.dataset.preview) return;
      img.src = row.dataset.preview;
      cx = x = e.clientX; cy = y = e.clientY;
      cancelAnimationFrame(raf); loop();
      img.classList.add("is-on");
    });
    row.addEventListener("mouseleave", () => { img.classList.remove("is-on"); });
  });
}

/* ---------- project media: YouTube as silent looping "gif" ---------- */
function initYouTube() {
  const boxes = $$(".proj-media[data-yt]");
  if (!boxes.length) return;

  // click → open the full video on YouTube
  boxes.forEach(b => {
    b.addEventListener("click", () => window.open(`https://www.youtube.com/watch?v=${b.dataset.yt}`, "_blank", "noopener"));
    b.style.cursor = "pointer";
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
    const player = new YT.Player(mount, {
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
            // wait for YouTube's title overlay to fade before revealing
            clearTimeout(box._t);
            box._t = setTimeout(() => box.classList.add("is-playing"), 1800);
          } else if (e.data === YT.PlayerState.ENDED) {
            e.target.seekTo(start); e.target.playVideo();
          }
        },
      },
    });
    players.set(box, player);
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const p = players.get(en.target);
      if (en.isIntersecting) {
        if (!p) create(en.target);
        else p.playVideo && p.playVideo();
      } else if (p && p.pauseVideo) {
        p.pauseVideo();
      }
    });
  }, { rootMargin: "200px 0px" });

  window.onYouTubeIframeAPIReady = () => boxes.forEach(b => io.observe(b));
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(s);
}

/* ---------- smooth scroll (Lenis, like the reference) ---------- */
function initLenis() {
  if (reduceMotion || isTouch || !window.Lenis) return;
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  window.__lenis = lenis;
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* ---------- anti-scraping: decode contacts only on a real click ---------- */
function initProtected() {
  const decode = enc => [...atob(enc)].reverse().join("");
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-protect]");
    if (!a) return;
    e.preventDefault();
    const value = decode(a.dataset.enc);
    const kind = a.dataset.protect;
    if (kind === "wa") window.open(`https://wa.me/${value}`, "_blank", "noopener");
    else if (kind === "tel") location.href = `tel:+${value}`;
    else location.href = `mailto:${value}`;
  });
}

/* ---------- boot ---------- */
renderChrome();
initProtected();
initPanel();
initClock();
initRows();
initLenis();
initPreloader().then(() => { reveal(); initYouTube(); });
