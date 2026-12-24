/* Engine of the two test versions (/test/a/ and /test/b/).
   Address: #/ · #/about · #/<project>, with kk/ or en/ in front for the other languages.
   Texts and media lists come from content.js, built from the live pages by tools/test/content.py. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const A = root.dataset.version === "a";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tall = matchMedia("(orientation: portrait)");
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const UI = {
  kk: { label: "KZ", about: "Мен туралы", contacts: "Байланыс", language: "Тіл", version: "Нұсқа" },
  ru: { label: "RU", about: "Обо мне", contacts: "Контакты", language: "Язык", version: "Версия" },
  en: { label: "EN", about: "About", contacts: "Contacts", language: "Language", version: "Version" },
};
/* [A: dark tone of the film, B: colour field, B: ink], taken from each project's footage */
const COLOUR = {
  "halal-lifestyle": ["#1b1417", "#2b67a8", "#f3f8ff"],
  "zhannat-seni-sagyndy": ["#1c1206", "#e3a857", "#2a1600"],
  "tsikly-lektsiy": ["#0b131b", "#16263c", "#e9eff7"],
  "allanyn-korkem-esimderinin-qazynalary": ["#101418", "#d8d7d2", "#1b1b1a"],   // the white studio
  "sura-da-bil": ["#1d0f0a", "#a3361d", "#fff1ea"],
  "trust-no-one": ["#000000", "#0b0b0b", "#f2f2f2"],
  "paygambarym-zhuregimde": ["#140b07", "#0c6f7c", "#ecfcff"],
};
const PLAIN = A ? ["#000000", "#ffffff"] : ["#f5f5f7", "#1d1d1f"];
const paint = slug => slug ? (A ? [COLOUR[slug][0], "#ffffff"] : COLOUR[slug].slice(1)) : PLAIN;
const vars = slug => { const [bg, ink] = paint(slug); return `--bg:${bg};--ink:${ink}`; };
const CONTACTS = [
  { label: "Email", enc: "bW9jLmxpYW1nQG9kaWF2ZXlhdG5hbWE=" }, // reversed + base64, decoded on click
  { label: "Instagram", href: "https://instagram.com/justaido" },
  { label: "Telegram", href: "https://t.me/justaido" },
];
const contactLinks = () => CONTACTS.map(c => `<a href="${c.href || "#"}"${c.enc ? ` data-enc="${c.enc}" rel="nofollow"` : ' target="_blank" rel="noopener"'}>${c.label}</a>`).join("");

/* ---------- route ---------- */
let route = {}, lang = "ru", C = CONTENT.ru, t = UI.ru;
let home = null;      // controller of the home stage while it is on screen
let at = 0;           // panel in view on the home screen
let carried = null;   // the playing video that travels from one screen to the next
const link = (path = "", l = lang) => `#/${l === "ru" ? "" : l + "/"}${path}`;
const indexOf = slug => C.projects.findIndex(p => p.slug === slug);

function parse() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const l = parts[0] in UI ? parts.shift() : "ru";
  const path = parts[0] === "about" || CONTENT[l].projects.some(p => p.slug === parts[0]) ? parts[0] : "";
  return { lang: l, path, screen: !path ? "home" : path === "about" ? "about" : "project" };
}

/* ---------- film ---------- */
/* phones get frames cut upright from the footage; the wide frame of B is always landscape */
const cut = name => `../media/${name}-${A && tall.matches ? "p" : "l"}`;
const film = name => `<div class="film" data-film="${name}"><video poster="${cut(name)}.jpg" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video></div>`;
function run(box, on) {
  const v = $("video", box);
  if (!v) return;
  if (on && !calm) {
    if (!v.src) v.src = cut(box.dataset.film) + ".mp4";
    if (v.paused) v.play().catch(() => {});
  } else if (!v.paused) v.pause();
}

/* the largest size at which the longest word fits the line and all lines fit the height */
function fit(el, max, height, min = 26) {
  let size = max;
  do { el.style.fontSize = size + "px"; size -= Math.max(1, size * .03); }
  while (size > min && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > height));
}

/* ---------- home ---------- */
function panel(name, title, meta, { href, slug, tag = "a", heading = "h2" } = {}) {
  return `<${tag} class="panel" ${href ? `href="${href}"` : ""} ${slug ? `data-slug="${slug}"` : ""} style="${vars(slug)}">
    ${A ? film(name) : ""}
    <span class="strip" aria-hidden="true">${esc(title)}</span>
    <div class="words"><div class="box"><${heading} class="title" ${heading === "h1" ? 'tabindex="-1"' : ""}>${esc(title)}</${heading}></div>${A ? "" : film(name)}<div class="meta">${meta.map(m => `<span>${esc(m)}</span>`).join("")}</div></div>
  </${tag}>`;
}
const projectPanel = p => panel(p.slug, p.title, [p.name, p.year], { href: link(p.slug), slug: p.slug });
const sizePanel = el => {
  const title = $(".title", el), box = $(".box", el), wide = innerWidth >= 840;
  if (A) fit(title, wide ? Math.min(168, innerWidth * .115) : 72, el.clientHeight * (wide ? .6 : .46));
  else {
    const pad = parseFloat(getComputedStyle(box).paddingTop);
    fit(title, wide ? Math.min(220, innerWidth * .15) : 108, box.clientHeight - pad - 16);
  }
};

function homeScreen(main) {
  const [name, roles] = C.intro.split(" — ");
  const end = `<section class="panel end" style="${vars()}"><span class="strip" aria-hidden="true">${t.contacts}</span><div class="words"><div class="box"><h2 class="title contacts">${contactLinks()}</h2></div><p class="meta">© Crafted by Claude · Directed by Aidos Amantayev · All rights reserved.</p></div></section>`;
  const count = C.projects.length + 2;
  main.className = "";
  main.innerHTML = `<div class="stage">${panel("opening", name, [roles[0].toUpperCase() + roles.slice(1)], { tag: "section", heading: "h1" })}${C.projects.map(projectPanel).join("")}${end}</div>${'<div class="stop"></div>'.repeat(count)}`;
  const panels = $$(".panel", main), stop = $(".stop", main), stage = $(".stage", main);
  let H, step, peek, shown = -1, frame = 0;

  function draw() {
    frame = 0;
    const p = clamp(scrollY / step, 0, count - 1);
    panels.forEach((el, i) => {
      const d = i - p, reach = A ? 1 : 2;
      const on = d > -1 && d < reach;
      el.style.visibility = on ? "visible" : "hidden";
      const box = $(".film", el);
      if (box) run(box, on && (A || d < .98));
      if (!on) return;
      const words = $(".words", el);
      if (A) {
        // a cut: the next frame wipes up over the current one while both films drift
        el.style.clipPath = d > 0 ? `inset(${d * 100}% 0 0 0)` : "none";
        if (box) box.style.transform = `translateY(${d > 0 ? d * 22 : d * 10}%)`;
        words.style.transform = `translateY(${d > 0 ? d * H * .5 : d * H * .16}px)`;
        words.style.opacity = d < 0 ? clamp(1 + d * 2.4, 0, 1) : 1;
      } else {
        // sheets: the strip at the bottom edge rises and becomes the page
        el.style.transform = `translateY(${d <= 0 ? 0 : d <= 1 ? (H - peek) * d : H - peek + peek * (d - 1)}px)`;
        $(".strip", el).style.opacity = clamp((d - .72) / .2, 0, 1);
        words.style.opacity = d > 0 ? clamp((.96 - d) / .3, 0, 1) : 1;
        words.style.transform = d > 0 ? `translateY(${d * 48}px)` : "none";
      }
    });
    const now = Math.round(p);
    if (now !== shown) {
      shown = at = now;
      const [bg, ink] = paint(panels[now].dataset.slug);
      dress(bg, ink);
    }
    if (!A) corner();
  }
  function layout() {
    H = stage.clientHeight; step = stop.offsetHeight;
    peek = A ? 0 : probePeek();
    panels.forEach(sizePanel);
    draw();
  }
  const probePeek = () => { const e = document.createElement("i"); e.style.cssText = "position:absolute;height:var(--peek)"; stage.append(e); const h = e.offsetHeight; e.remove(); return h; };
  home = {
    layout, panels,
    scroll() { frame ||= requestAnimationFrame(draw); },
    go(i, smooth) { scrollTo({ top: i * step, behavior: smooth && !calm ? "smooth" : "instant" }); if (!smooth) draw(); },
  };
}

/* browser chrome and the corner button follow the colour on screen */
function dress(bg, ink) {
  root.style.setProperty("--bg", bg); root.style.setProperty("--ink", ink);
  $('meta[name="theme-color"]').content = bg;
  corner();
}
/* the corner button is white over film and takes the ink of the colour field elsewhere */
function corner() {
  const el = $("#corner"), r = el.getBoundingClientRect();
  if (A) return el.style.setProperty("--corner", "#fff");
  const under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find(e => !el.contains(e) && e.closest("main"));
  const image = under?.closest(".film, .shot, .portrait");
  el.classList.toggle("over", !!image);
  el.style.setProperty("--corner", image ? "#fff" : getComputedStyle(under || root).getPropertyValue("--ink"));
}

/* ---------- project ---------- */
function shot(m) {
  if (m.type === "row") return `<div class="pair">${m.items.map(shot).join("")}</div>`;
  if (m.type === "slider") return `<div class="reel" tabindex="0" role="group" aria-label="${esc(m.label)}">${m.items.map(x => shot({ ...x, type: "image", ar: m.ar })).join("")}</div>`;
  const inner = m.type === "youtube"
    ? `<iframe src="${esc(m.src)}" title="${esc(m.label)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : m.type === "video" ? `<video src="${m.src}" poster="${m.poster}" muted loop playsinline preload="none" aria-label="${esc(m.label)}"></video>`
    : `<img src="${m.src}" alt="${esc(m.label)}" loading="lazy">`;
  return `<div class="shot" style="--ar:${m.ar}">${inner}</div>`;
}
function projectScreen(main) {
  const i = indexOf(route.path), p = C.projects[i], next = C.projects[(i + 1) % C.projects.length];
  at = i + 1;
  main.className = "project";
  main.innerHTML = `
    <div class="film lead" data-film="${p.slug}">${$("video", document.createRange().createContextualFragment(film(p.slug))).outerHTML}</div>
    <div class="story">
      <div><h1 class="title" tabindex="-1">${esc(p.title)}</h1>${p.titleOrig ? `<p class="orig" lang="kk">${esc(p.titleOrig)}</p>` : ""}</div>
      <div class="text">${p.text.map(x => `<p>${esc(x)}</p>`).join("")}</div>
      <div><p>${esc(p.role)}</p><p>${esc(p.client)}${p.clientOrig ? ` · <span lang="kk">${esc(p.clientOrig)}</span>` : ""}</p><p>${p.year}</p></div>
    </div>
    <div class="shots">${p.media.map(shot).join("")}</div>
    <div class="credits">${p.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>
    <div class="next">${projectPanel(next)}</div>`;
  const lead = $(".lead", main);
  if (carried?.name === p.slug) $("video", lead).replaceWith(carried.video);
  run(lead, true);
  if (innerWidth < 840) fit($(".story .title", main), 56, innerHeight * .3);
  sizePanel($(".next .panel", main));
  $$(".shot, .film", main).forEach(el => seen.observe(el));
}

function aboutScreen(main) {
  const a = C.about;
  main.className = "about";
  main.innerHTML = `
    <div class="portrait"><img src="${a.photo}" alt="${esc(C.intro.split(" — ")[0])}"></div>
    <div class="story"><h1 class="big" tabindex="-1">${esc(a.text[0])}</h1><div class="text">${a.text.slice(1).map(x => `<p>${esc(x)}</p>`).join("")}</div></div>
    <ul class="jobs">${a.jobs.map(j => `<li><span class="role">${esc(j.role)}</span><span>${esc(j.years)}</span><span class="studio">${esc(j.studio)}</span></li>`).join("")}</ul>
    <div class="plain"><p>${esc(a.tools.join(", "))}</p><a href="${esc(a.app.href)}" target="_blank" rel="noopener">${esc(a.app.label)}</a><div class="contacts">${contactLinks()}</div></div>`;
}

const seen = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  if (target.matches(".film")) return run(target, isIntersecting);
  if (isIntersecting) target.classList.add("in");
  const v = target.firstElementChild;
  if (v.matches("video")) isIntersecting && !calm ? v.play().catch(() => {}) : v.pause();
}), { rootMargin: "8% 0px" });

/* ---------- menu ---------- */
function drawMenu() {
  const items = [...C.projects.map(p => [p.slug, p.title]), ["about", t.about]];
  $("#menu").innerHTML = `
    <button class="close">Close</button>
    <ul class="list">${items.map(([path, title], n) => `<li><a style="--n:${n}" href="${link(path)}">${esc(title)}</a></li>`).join("")}</ul>
    <div class="rows">
      <div class="row" style="--n:9"><div class="on">${contactLinks()}</div></div>
      <div class="row" style="--n:10">
        <div role="group" aria-label="${t.language}">${Object.entries(UI).map(([l, u]) => `<a href="${link(route.path, l)}" lang="${l}"${l === lang ? ' aria-current="true"' : ""}>${u.label}</a>`).join("")}</div>
        <div role="group" aria-label="${t.version}">${["a", "b"].map(v => `<a href="../${v}/${link(route.path)}"${v === root.dataset.version ? ' aria-current="true"' : ""}>${v.toUpperCase()}</a>`).join("")}</div>
      </div>
    </div>`;
}
function menu(open) {
  const el = $("#menu");
  if (open) drawMenu();
  el.classList.toggle("open", open); el.inert = !open;
  $("#screen").inert = open;
  root.style.overflow = open ? "hidden" : "";
  if (open) $(".close", el).focus({ preventScroll: true }); else $("#corner").focus({ preventScroll: true });
}

/* ---------- navigation ---------- */
function render() {
  const main = $("#screen");
  root.lang = lang; home = null;
  root.classList.toggle("is-home", route.screen === "home");
  ({ home: homeScreen, project: projectScreen, about: aboutScreen })[route.screen](main);
  const name = C.intro.split(" — ")[0];
  document.title = route.screen === "home" ? C.intro : `${route.screen === "about" ? t.about : C.projects[indexOf(route.path)].title} · ${name}`;
  $("#corner").textContent = route.screen === "home" ? "Menu" : "Close";
}

let origin = null;   // the panel that was pressed
function navigate() {
  const was = route, wasLang = lang;
  route = parse(); lang = route.lang; C = CONTENT[lang]; t = UI[lang];
  if (was.path === route.path && wasLang === lang && was.screen) return;
  const menuOpen = $("#menu").classList.contains("open"), top = was.path === route.path ? scrollY : 0;
  let from = origin; origin = null;
  if (was.screen === "project" && route.screen === "home" && scrollY < innerHeight) from = $("#screen");
  const grow = from && !menuOpen && (was.screen === "project" || route.screen === "project");
  const named = (box, on) => {
    const parts = box && [[$(".film", box), "film"], [$(".title", box), "title"]];
    parts?.forEach(([el, n]) => { if (el) el.style.viewTransitionName = on ? n : ""; });
  };
  const swap = () => {
    named(grow && from, false);
    const box = grow && $(".film", from), v = box && $("video", box);
    carried = v?.src ? { name: box.dataset.film, video: v } : null;
    if (menuOpen) menu(false);
    const place = at;
    render();
    if (route.screen === "home") {
      const v2 = carried && $(`.stage [data-film="${carried.name}"] video`);
      if (v2) v2.replaceWith(carried.video);
      home.layout(); home.go(place);
    } else {
      scrollTo({ top, behavior: "instant" });
      dress(...paint(route.screen === "project" ? route.path : ""));
    }
    if (grow) named(route.screen === "home" ? home.panels[at] : $("#screen"), true);
    if (was.screen && !menuOpen) $("h1", $("#screen"))?.focus({ preventScroll: true });
  };
  if (!was.screen || !document.startViewTransition || calm || menuOpen) return swap();
  named(grow && from, true);
  document.startViewTransition(swap).finished.finally(() => $$("[style*='view-transition-name']").forEach(e => { e.style.viewTransitionName = ""; }));
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("a, button");
  if (!el) return;
  if (el.dataset.enc) { e.preventDefault(); location.href = "mailto:" + [...atob(el.dataset.enc)].reverse().join(""); return; }
  if (el.id === "corner") {
    if (route.screen === "home") return menu(true);
    location.hash = link();
    return;
  }
  if (el.matches("#menu .close")) return menu(false);
  if (el.matches("#menu a[href^='#']") && el.getAttribute("href") === (location.hash || "#/")) { e.preventDefault(); return menu(false); }
  if (el.dataset.slug) {
    // in B the strip belongs to the next panel: a tap on it moves on, it does not open
    const i = home ? home.panels.indexOf(el) : -1;
    if (i >= 0 && i !== at) { e.preventDefault(); return home.go(i, true); }
    origin = el;
  }
});
document.addEventListener("keydown", e => {
  const open = $("#menu").classList.contains("open");
  if (e.key === "Escape") return open ? menu(false) : route.screen !== "home" ? (location.hash = link()) : null;
  const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (d && home && !open) { e.preventDefault(); home.go(clamp(at + d, 0, home.panels.length - 1), true); }
});
let waiting = 0;
addEventListener("scroll", () => {
  if (home) home.scroll();
  else waiting ||= requestAnimationFrame(() => { waiting = 0; corner(); });
}, { passive: true });
let width = innerWidth;
addEventListener("resize", () => {
  if (home) { const i = at; home.layout(); if (innerWidth !== width) home.go(i); }
  else if (innerWidth !== width) $$(".next .panel").forEach(sizePanel);
  width = innerWidth;
});
addEventListener("hashchange", navigate);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
/* titles are measured, so the font has to be there first */
document.fonts.load('500 72px "Medeo Sans"').catch(() => {}).then(navigate);
