/* ==========================================================================
   amantayev — portfolio scripts
   Shared header / footer / contact panel are rendered from SITE below,
   so contact details only need to be edited here.
   Motion: GSAP (core) + Lenis, both loaded from CDN before this file.
   ========================================================================== */

const SITE = {
  name: "Amantayev",
  fullName: "Aidos Amantayev",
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

  // footer variants, set per page: data-footer="links" (contacts) · "clean" (empty) · "" (logo + credit)
  const footer = $("[data-footer]");
  if (footer) {
    const kind = footer.dataset.footer;
    footer.className = "site-footer";
    footer.innerHTML = kind === "clean" ? "" : `
      <div class="footer-divider"></div>
      <div class="footer-row${kind === "links" ? " is-home" : ""}">
        ${kind === "links"
          ? `<div class="footer-links">${SITE.links.map(l => linkFor(l)).join("")}</div>`
          : `<div class="footer-brand">
               <a href="/" aria-label="Home"><img class="footer-logo" src="${LOGO_SRC}" alt="${SITE.name} logo" loading="lazy"></a>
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
      <div class="panel-top" ${it}><span class="panel-label">${SITE.fullName}</span><button class="roll" data-panel="close"><span class="roll-clip"><span class="roll-text">Close</span><span class="roll-text roll-clone" aria-hidden="true">Close</span></span></button></div>
      <div class="panel-pages">${SITE.nav.map(n => `<a class="panel-page" href="${n.href}" ${it}>${n.label}</a>`).join("")}</div>
      <p class="panel-statement" ${it}>${SITE.statement}</p>
      <div class="panel-divider"></div>
      <div class="panel-links">${SITE.links.map(l => linkFor(l, "small-link", it)).join("")}</div>
      <div class="panel-place">
        <div class="panel-text" ${it}>${SITE.city}</div>
        <div class="panel-time" ${it}><span class="panel-light is-on"></span><span data-clock></span></div>
      </div>
      <div class="panel-brand">
        <div class="credit" ${it}>${SITE.copyright}</div>
        <img class="footer-logo" src="${LOGO_SRC}" alt="" ${it}>
      </div>
    </div>`;
  document.body.appendChild(panel);
}

/* ---------- contact panel ----------
   layer -1 blue backdrop · layer 0 page · layer +1 menu.
   Open: blue fades in while the page shrinks (as a picture, no reflow); the menu
   rises over it full-bleed and shrinks with the page to reveal the frame; then
   its contents drift in one after another. Close: contents fade, the menu drops
   away in front, then the page settles back and the blue fades out. */
function initPanel() {
  const shell = $(".page-shell");
  const root = $(".site-panel");
  const bd = $(".panel-backdrop", root);
  const card = $(".panel-card", root);
  const line = $(".panel-divider", root);
  const items = $$("[data-panel-item]", root);
  let open = false, tl = null, unclip;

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
    if (g) g.set([shell, bd, card, line, ...items], { clearProps: "transform,opacity,transformOrigin" });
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
    g.set(line, { scaleX: 0, transformOrigin: "0% 50%" });
    g.set(shown(), { y: 16, opacity: 0 });
    tl = g.timeline()
      .to(bd, { opacity: 1, duration: 1, ease: "power2.inOut" }, 0)
      .to(shell, { scale: s, opacity: .55, duration: 1, ease: "power3.inOut" }, 0)
      .to(card, { y: 0, duration: 1, ease: "power4.out" }, .05)
      .to(card, mob ? { scale: s, duration: 1, ease: "power3.inOut" } : {}, 0)
      .to(line, { scaleX: 1, duration: 1, ease: "power3.out" }, .5)
      .to(shown(), { y: 0, opacity: 1, duration: .9, ease: "power3.out", stagger: .045 }, .45);
    const c = $(".panel-top [data-panel=close]", root);
    c && c.focus({ preventScroll: true });
  }

  function closePanel() {
    if (!open) return;
    open = false;
    expanded(false);
    const g = G();
    if (!g) return done();
    if (tl) tl.kill();
    tl = g.timeline({ onComplete: done })
      .to(items, { opacity: 0, duration: .25, ease: "power2.in" }, 0)
      .to(line, { scaleX: 0, transformOrigin: "100% 50%", duration: .5, ease: "power3.in" }, 0)
      .to(card, { y: innerHeight, duration: .7, ease: "power3.in" }, .1)       // menu leaves first, in front
      .to(shell, { scale: 1, opacity: 1, duration: 1, ease: "power3.inOut" }, .55)
      .to(bd, { opacity: 0, duration: 1, ease: "power2.inOut" }, .6);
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

/* ---------- split text into words (for a soft blur + fade reveal) ---------- */
function splitWords(el) {
  if (el._split) return el._split;
  const words = [];
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "sw";
          w.textContent = part;
          frag.appendChild(w);
          words.push(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("roll-clip")) {
        walk(n);
      }
    });
  };
  walk(el);
  el._split = words;
  return words;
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
    const words = splitWords(el);
    g.set(words, { opacity: 0, filter: "blur(10px)", y: 6 });
    el.classList.add("is-split");
    g.to(words, {
      opacity: 1, filter: "blur(0px)", y: 0,
      duration: 1.3, ease: "power2.out",
      stagger: Math.min(.04, 1 / words.length), delay: .15 + i * .08,
      clearProps: "filter,transform",
    });
  });
}

/* ---------- media & lower blocks: soft fade-up as they enter the screen ---------- */
function initInView() {
  const els = $$("[data-inview]");
  if (!els.length) return;
  // iframes / images fade in once their content has actually loaded
  $$("iframe, img", document.querySelector(".proj-media-col") || document.body).forEach(m => {
    if (!m.closest("[data-inview]")) return;
    m.classList.add("media-fade");
    const done = () => m.classList.add("is-loaded");
    if (m.tagName === "IMG" && m.complete && m.naturalWidth) done();
    else m.addEventListener("load", done, { once: true });
  });
  const g = G();
  if (!g || !window.IntersectionObserver) { els.forEach(el => { el.style.opacity = 1; }); return; }
  g.set(els, { opacity: 0, y: 40 });
  let queue = [], raf = 0;
  const flush = () => {
    raf = 0;
    queue.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    g.to(queue, { opacity: 1, y: 0, duration: 1.4, ease: "power3.out", stagger: .12 });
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
  els.forEach(el => io.observe(el));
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
  // plays on every page load (and so after every page-to-page transition)
  if (reduceMotion) { pl.remove(); return; }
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
      .forEach(({ p }, i) => { p.style.transitionDelay = `${i * 35}ms`; });
  } catch (_) { /* empty preloader still fades */ }
  await new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => pl.classList.add("is-in")));
    // fade in, then straight out — no hold
    setTimeout(() => pl.classList.add("is-out"), 900);
    setTimeout(() => { pl.classList.add("is-done"); window.__lenis && window.__lenis.start(); resolve(); }, 1150);
    setTimeout(() => pl.remove(), 1800);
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
initTransitions();
initPreloader().then(() => { reveal(); initInView(); });
