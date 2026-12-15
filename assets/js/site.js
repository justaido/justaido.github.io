/* ==========================================================================
   amantayev — portfolio scripts
   Shared header / footer / contact panel are rendered from SITE below,
   so contact details only need to be edited here.
   Motion: GSAP (core) + Lenis, both from assets/js/vendor, loaded before this file.
   ========================================================================== */

/* language: Russian at the root, /kk/ and /en/ beside it (also decides the shared 404) */
const LANG = location.pathname.match(/^\/(kk|en)(\/|$)/)?.[1] ?? "ru";
const BASE = LANG === "ru" ? "" : `/${LANG}`;
const UI = {
  kk: { label: "KZ", nav: ["Жұмыстар", "Мұрағат", "Мен туралы"], contacts: "Байланыс", frame: "Кадр", statement: "Жанымыз сүйген сұлулық — әрбір ісімізде орын тапсын.", notFound: "Бет табылмады · Айдос Амантаев" },
  ru: { label: "RU", nav: ["Работы", "Архив", "Обо мне"], contacts: "Контакты", frame: "Кадр", statement: "Воплощай в делах ту красоту, которую любишь." },
  en: { label: "EN", nav: ["Work", "Vault", "About"], contacts: "Contacts", frame: "Frame", statement: "Let the beauty we love be what we do.", notFound: "Page not found · Aidos Amantayev" },
};
const T = UI[LANG];

const SITE = {
  name: "Amantayev",
  fullName: "Aidos Amantayev",
  copyright: "© Crafted by Claude · Directed by Aidos Amantayev · All rights reserved.",
  // The email is never written in plain text: `enc` is the value
  // reversed and base64-encoded, decoded only when a person clicks.
  // Encode in the browser console:  btoa([..."you@site.com"].reverse().join(""))
  links: [
    { label: "Email", protect: "mailto", enc: "bW9jLmxpYW1nQG9kaWF2ZXlhdG5hbWE=" },
    { label: "Instagram", href: "https://instagram.com/justaido" },
    { label: "Telegram", href: "https://t.me/justaido" },
  ],
  city: "Almaty, ALA, KZ",
  timeZone: "Asia/Almaty",
  offHours: [23, 6],   // red dot daily from 23:00 to 06:00 (Almaty), green otherwise
  statement: T.statement,
  nav: [
    { label: T.nav[0], href: `${BASE}/` },
    { label: T.nav[1], href: `${BASE}/vault/` },
    { label: T.nav[2], href: `${BASE}/about/` },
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

/* KZ / RU / EN: the same page in another language, never an automatic redirect */
function languageSwitch() {
  const path = location.pathname.replace(/^\/(kk|en)(?=\/|$)/, "") || "/";
  return `<div class="lang-switch">${Object.entries(UI).map(([code, { label }]) =>
    roll(label, {
      href: (code === "ru" ? "" : `/${code}`) + path,
      attrs: `lang="${code}" hreflang="${code}"` + (code === LANG ? ' aria-current="true"' : ""),
    })).join("")}</div>`;
}

/* the single 404.html carries its other languages in data-kk / data-en */
function localise404() {
  if (LANG === "ru" || !document.body.classList.contains("page-404")) return;
  document.documentElement.lang = LANG;
  document.title = T.notFound;
  $$(`[data-${LANG}]`).forEach(el => { el.textContent = el.dataset[LANG]; });
  $$(".nf-main a").forEach(a => a.setAttribute("href", BASE + a.getAttribute("href")));
}

/* ---------- chrome: header / footer / panel ---------- */
function renderChrome() {
  const here = location.pathname.replace(/index\.html$/, "");
  const header = $("[data-header]");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="header-inner">
        <a class="header-logo-link" href="${BASE}/" aria-label="Home"><img class="header-logo" src="${LOGO_SRC}?v=2612030230" alt="${SITE.name} logo"></a>
        <nav class="header-nav">
          ${SITE.nav.map(n => roll(n.label, { href: n.href, attrs: here === n.href ? 'aria-current="page"' : "" })).join("")}
          ${roll(T.contacts, { href: "#contact", attrs: 'data-panel="open" aria-haspopup="dialog"' })}
        </nav>
        <button class="menu-toggle roll" data-panel="open" aria-haspopup="dialog" aria-expanded="false"><span class="roll-clip"><span class="roll-text">Menu</span><span class="roll-text roll-clone" aria-hidden="true">Menu</span></span></button>
      </div>`;
  }

  // footer variants, set per page: data-footer="links" (contacts) · "clean" (empty) · "" (logo + credit)
  const footer = $("[data-footer]");
  if (footer) {
    const kind = footer.dataset.footer;
    footer.className = "site-footer";
    const place = `<div class="panel-time"><span>${SITE.city}</span><span class="panel-light is-on"></span><span data-clock></span></div>`;
    // "full": the same bottom as the menu: contacts and city/time, then credit and logo
    if (kind === "full") footer.innerHTML = `
      <div class="footer-divider"></div>
      <div class="footer-full">
        <div class="footer-full-links">${SITE.links.map(l => linkFor(l)).join("")}</div>
        <div class="footer-full-place">${place}</div>
        <div class="credit">${SITE.copyright}</div>
        <a class="footer-full-logo" href="${BASE}/" aria-label="Home"><img class="footer-logo" src="${LOGO_SRC}?v=2612030230" alt="${SITE.name} logo" loading="lazy"></a>
      </div>`;
    else footer.innerHTML = kind === "clean" ? "" : `
      <div class="footer-divider"></div>
      <div class="footer-row${kind === "links" ? " is-home" : ""}">
        ${kind === "links"
          ? `<div class="footer-links">${SITE.links.map(l => linkFor(l)).join("")}</div>`
          : `<div class="footer-brand">
               <a href="${BASE}/" aria-label="Home"><img class="footer-logo" src="${LOGO_SRC}?v=2612030230" alt="${SITE.name} logo" loading="lazy"></a>
               <div class="credit">${SITE.copyright}</div>
             </div>`}
      </div>`;
    if (kind === "clean") footer.style.height = "calc(80px + env(safe-area-inset-bottom))";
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
      <div class="panel-top" ${it}>${roll(SITE.fullName, { href: `${BASE}/`, cls: "panel-label" })}${languageSwitch()}<button class="roll" data-panel="close"><span class="roll-clip"><span class="roll-text">Close</span><span class="roll-text roll-clone" aria-hidden="true">Close</span></span></button></div>
      <div class="panel-pages">${SITE.nav.map(n => `<a class="panel-page" href="${n.href}" ${it}>${n.label}</a>`).join("")}</div>
      <p class="panel-statement" ${it}>${SITE.statement}</p>
      <div class="panel-bottom">
        <div class="panel-links">${SITE.links.map(l => linkFor(l, "small-link", it)).join("")}</div>
        <div class="panel-place">
          <div class="panel-time" ${it}><span>${SITE.city}</span><span class="panel-light is-on"></span><span data-clock></span></div>
        </div>
        <div class="panel-brand">
          <div class="credit" ${it}>${SITE.copyright}</div>
          <img class="footer-logo" src="${LOGO_SRC}?v=2612030230" alt="" ${it}>
        </div>
      </div>
    </div>`;
  document.body.appendChild(panel);
}

/* ---------- contact panel ----------
   layer -1 dark backdrop · layer 0 page · layer +1 menu.
   Open: the backdrop fades in while the page shrinks (as a picture, no reflow); the menu
   rises over it full-bleed and shrinks with the page to reveal the frame; then
   its contents drift in one after another. Close: the same timeline in reverse. */
function initPanel() {
  const shell = $(".page-shell");
  const root = $(".site-panel");
  const bd = $(".panel-backdrop", root);
  const card = $(".panel-card", root);
  const items = $$("[data-panel-item]", root);
  let open = false, tl = null, afterClose = null;

  const lock = on => {
    if (window.__lenis) on ? window.__lenis.stop() : window.__lenis.start();
    document.documentElement.style.overflow = on ? "hidden" : "";
  };
  const expanded = on => $$("[data-panel=open]").forEach(b => b.setAttribute("aria-expanded", on));
  const shown = () => items.filter(el => el.offsetParent !== null);
  const scaleFor = () => (innerWidth - (isMobile() ? 10 : 58) * 2) / innerWidth;

  function done() {
    tl = null;
    root.classList.remove("is-open");
    lock(false);
    shell.style.clipPath = "";
    bd.style.opacity = "";
    const g = G();
    if (g) g.set([shell, bd, card, ...items], { clearProps: "transform,opacity,transformOrigin" });
    const next = afterClose;
    afterClose = null;
    if (next) next();
  }

  function openPanel() {
    if (open) return;
    open = true;
    expanded(true);
    lock(true);
    // only the on-screen part of the page shrinks; nothing peeks out under the frame
    const below = Math.max(0, shell.offsetHeight - scrollY - innerHeight);
    shell.style.clipPath = `inset(${scrollY}px 0 ${below}px 0)`;
    root.classList.add("is-open");
    const g = G();
    if (!g) { bd.style.opacity = 1; return; }
    if (tl) tl.kill();
    const s = scaleFor(), mob = isMobile();
    g.set(shell, { transformOrigin: `50% ${scrollY + innerHeight / 2}px` });
    g.set(bd, { opacity: 0 });
    g.set(card, { y: innerHeight, scale: 1, transformOrigin: "50% 50%" });
    g.set(shown(), { y: 16, opacity: 0 });
    tl = g.timeline()
      .to(bd, { opacity: 1, duration: 1, ease: "power2.inOut" }, 0)
      .to(shell, { scale: s, opacity: .55, duration: 1, ease: "power3.inOut" }, 0)
      .to(card, { y: 0, duration: 1, ease: "power4.out" }, .05)
      .to(card, mob ? { scale: s, duration: 1, ease: "power3.inOut" } : {}, 0)
      .to(shown(), { y: 0, opacity: 1, duration: .9, ease: "power3.out", stagger: .045 }, .45);
    const c = $(".panel-top [data-panel=close]", root);
    c && c.focus({ preventScroll: true });
  }

  function closePanel() {
    if (!open) return;
    open = false;
    expanded(false);
    const g = G();
    if (!g || !tl) return done();
    // closing is the opening played backwards: same curves, mirrored order
    // played faster backwards: the open has a long staggered tail (menu items),
    // which in reverse would hold the menu on screen before it starts to leave
    tl.eventCallback("onReverseComplete", done);
    tl.timeScale(1.8).reverse();
  }

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-panel]");
    if (!t) return;
    e.preventDefault();
    t.dataset.panel === "open" ? openPanel() : closePanel();
  });
  // the name closes the menu first, then goes to the main page
  $(".panel-label", root).addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const home = e.currentTarget;
    afterClose = home.pathname === location.pathname
      ? () => (window.__lenis ? window.__lenis.scrollTo(0) : scrollTo({ top: 0, behavior: "smooth" }))
      : () => location.assign(home.href);
    closePanel();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePanel(); });
  if (location.hash === "#contact") openPanel();
}

/* ---------- local clock + availability light ----------
   Time is always Almaty time. The dot is green (available) except daily
   from 23:00 to 06:00 Almaty time, when it turns red (unavailable). */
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

/* ---------- anti-scraping: decode contacts only on a real click ---------- */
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

/* ---------- page intro / reveal ---------- */
function reveal() {
  const g = G();
  const header = $(".header-inner");
  const fades = $$(".reveal");
  const splits = $$("[data-split]");
  if (!g) {
    fades.forEach(el => el.classList.add("is-revealed"));
    splits.forEach(el => el.classList.add("is-split"));
    return 0;
  }
  g.fromTo(header, { opacity: 0 }, { opacity: 1, duration: .8, ease: "power2.out" });
  fades.forEach(el => el.classList.add("is-revealed"));
  g.fromTo(fades, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .08, delay: .1 });
  // project text: same motion as the menu items — each block drifts up and fades in, one after another
  splits.forEach(el => el.classList.add("is-split"));
  g.fromTo(splits, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .045, delay: .1 });
  // the moment the text has (mostly) settled — media waits for this
  return splits.length ? .1 + (splits.length - 1) * .045 + .6 : 0;
}

/* ---------- media & lower blocks: soft fade-up as they enter the screen ---------- */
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

/* ---------- preloader: a narrow blurred window sweeps across the logo ----------
   Each letter blurs in and straight back out, left to right, so only about
   three letters are visible at any moment. Plays on every page load. */
async function initPreloader() {
  const pl = $(".preloader");
  if (!pl) return;
  const g = G();
  if (!g) { pl.remove(); return; }
  window.__lenis && window.__lenis.stop();
  let paths = [];
  try {
    pl.innerHTML = await (await fetch(LOGO_SRC)).text();
    const el = pl.querySelector("svg");
    el.classList.add("preloader-logo");
    el.removeAttribute("width");
    el.removeAttribute("height");
    paths = $$("path", el)
      .map(p => { let x = 0; try { x = p.getBBox().x; } catch (_) {} return { p, x }; })
      .sort((a, b) => a.x - b.x)
      .map(o => o.p);
  } catch (_) { /* no logo: just fade the white away */ }
  const IN = .17, OUT = .17, STEP = .1;            // window ≈ (IN+OUT)/STEP ≈ 3 letters
  g.set(paths, { opacity: 0, filter: "blur(8px)" });
  const tl = g.timeline();
  paths.forEach((p, i) => {
    tl.to(p, { opacity: 1, filter: "blur(0px)", duration: IN, ease: "power1.out" }, i * STEP)
      .to(p, { opacity: 0, filter: "blur(8px)", duration: OUT, ease: "power1.in" }, i * STEP + IN);
  });
  await new Promise(resolve => {
    tl.call(() => {
      pl.classList.add("is-done");
      window.__lenis && window.__lenis.start();
      resolve();
      setTimeout(() => pl.remove(), 700);
    }, null, Math.max(0, tl.duration() - .1));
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

/* ---------- project page: Credits sit under Role on desktop, below the media on phones ---------- */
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

/* ---------- project page: first-screen alignment ---------- */
function initProjectLayout() {
  const col = $(".proj-media-col");
  if (!col) return;
  // desktop: push the first piece down so it sits on the bottom edge of the first screen
  const main = $(".proj-main"), info = $(".proj-info"), first = col.firstElementChild;
  const align = () => {
    if (isMobile()) { main.style.paddingTop = ""; return; }
    main.style.paddingTop = "0px";
    const top = main.getBoundingClientRect().top + scrollY;
    main.style.paddingTop = Math.max(60, innerHeight - 25 - Math.max(first ? first.offsetHeight : 0, info.offsetHeight) - top) + "px";
  };
  align();
  addEventListener("load", align);
  let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(align, 100); });
}

/* ---------- link spotlight: hovering a text link dims its neighbours ---------- */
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

/* ---------- smooth scroll (Lenis), driven by the GSAP ticker ---------- */
function initLenis() {
  if (reduceMotion || !window.Lenis) return;
  const lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, smoothWheel: true });
  window.__lenis = lenis;
  if (window.gsap) window.gsap.ticker.add(t => lenis.raf(t * 1000));
  else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
}

/* ---------- header: frosted backing after a little scroll ---------- */
function initHeaderBacking() {
  const h = $(".site-header");
  if (!h) return;
  const set = y => h.classList.toggle("is-scrolled", y > 8);
  set(scrollY);
  if (window.__lenis) window.__lenis.on("scroll", l => set(l.scroll));
  addEventListener("scroll", () => set(scrollY), { passive: true });
}

/* ---------- photo slider: autoplay + swipe, progress dots ---------- */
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

/* ---------- boot ---------- */
localise404();
renderChrome();
initProtected();
initPanel();
initClock();
initLenis();
initHeaderBacking();
initRows();
initCredits();
initProjectLayout();
initSliders();
initSpotlight();
initTransitions();
document.documentElement.classList.add("js"); // switches off the CSS fallback
initPreloader().then(() => { const textDone = reveal(); initInView(textDone); });
