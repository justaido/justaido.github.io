/* Material 3 Expressive test version of the portfolio.
   One page, several screens, addressed by the hash:
   #/ · #/frames · #/about · #/<project>, with kk/ or en/ in front for the other languages.
   Texts and media come from content.js, which is built from the live pages. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const expanded = matchMedia("(min-width: 840px)");
const token = name => getComputedStyle(root).getPropertyValue(name).trim();
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const icon = name => `<svg class="i" viewBox="0 -960 960 960" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

const UI = {
  ru: { label: "RU", work: "Работы", frames: "Кадры", about: "Обо мне", contacts: "Контакты", open: "Открыть проект", back: "Назад", prev: "Предыдущий", next: "Следующий", close: "Закрыть", theme: "Светлая или тёмная тема", language: "Язык", filter: "Роль в проекте", shape: "Сменить форму", city: "Алматы" },
  kk: { label: "KZ", work: "Жұмыстар", frames: "Кадрлар", about: "Мен туралы", contacts: "Байланыс", open: "Жобаны ашу", back: "Артқа", prev: "Алдыңғы", next: "Келесі", close: "Жабу", theme: "Ашық немесе қараңғы режим", language: "Тіл", filter: "Жобадағы рөл", shape: "Пішінді ауыстыру", city: "Алматы" },
  en: { label: "EN", work: "Work", frames: "Frames", about: "About", contacts: "Contacts", open: "Open project", back: "Back", prev: "Previous", next: "Next", close: "Close", theme: "Light or dark theme", language: "Language", filter: "Role in the project", shape: "Change the shape", city: "Almaty" },
};
const LANG_ORDER = ["kk", "ru", "en"];

/* what each project looks like here: cover, where its subject stands (0–1 across), its button shape */
const I = "/assets/img/";
const LOOK = {
  "halal-lifestyle": { cover: I + "sean-omen/01.jpg", x: .42, shape: "sunny" },
  "zhannat-seni-sagyndy": { cover: I + "zhannat/loop3.jpg", x: .5, shape: "arch" },
  "tsikly-lektsiy": { cover: I + "video-lectures/01.jpg", x: .5, shape: "cookie4" },
  "allanyn-korkem-esimderinin-qazynalary": { cover: I + "kersheyev/02.jpg", x: .51, shape: "softburst" },
  "sura-da-bil": { cover: I + "sura-da-bil/loop2.jpg", x: .3, shape: "clover4" },
  "trust-no-one": { cover: I + "alen/loop3.jpg", x: .58, shape: "gem" },
  "paygambarym-zhuregimde": { cover: I + "payghambarym/loop.jpg", x: .54, shape: "cookie12" },
};
/* the frames of projects that have no photos of their own */
const EXTRA_FRAMES = {
  "zhannat-seni-sagyndy": [I + "zhannat/loop3.jpg", I + "zhannat/loop2.jpg"],
  "trust-no-one": [I + "alen/loop3.jpg", I + "alen/loop.jpg"],
};
const CONTACTS = [
  { label: "Email", icon: "mail-fill", enc: "bW9jLmxpYW1nQG9kaWF2ZXlhdG5hbWE=" }, // reversed + base64, decoded on click
  { label: "Instagram", icon: "photo_camera-fill", href: "https://instagram.com/justaido" },
  { label: "Telegram", icon: "send-fill", href: "https://t.me/justaido" },
];

/* ---------- route ---------- */
let route = {}, lang = "ru", t = UI.ru, C = CONTENT.ru;
let focus = 0;                 // project in focus in the home carousel
const scrolls = {};            // remembered scroll position per screen
const project = slug => C.projects.find(p => p.slug === slug);
const link = (path = "", l = lang) => `#/${l === "ru" ? "" : l + "/"}${path}`;

function parse() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const l = parts[0] in UI ? parts.shift() : "ru";
  const path = parts[0] || "";
  const known = ["", "frames", "about"].includes(path) || CONTENT[l].projects.some(p => p.slug === path);
  return { lang: l, path: known ? path : "", screen: !known || !path ? "work" : ["frames", "about"].includes(path) ? path : "project" };
}

let themeTimer;
function setTheme(slug) {
  root.dataset.theme = slug;
  clearTimeout(themeTimer);   // the browser's own bars follow once the colour has settled
  themeTimer = setTimeout(() => { $('meta[name="theme-color"]').content = getComputedStyle($("#bar")).backgroundColor; }, 450);
}

/* ---------- shell ---------- */
function shell() {
  const here = route.path;
  $("#bar").innerHTML = `
    <a class="logo" href="${link()}" aria-label="amantayev."></a>
    <div class="bar-end">
      <div class="langs label-l" role="group" aria-label="${t.language}">${LANG_ORDER.map(l =>
        `<a href="${link(here, l)}" lang="${l}" data-lang${l === lang ? ' aria-current="true"' : ""}><span class="state">${UI[l].label}</span></a>`).join("")}</div>
      <button class="icon-btn state" id="mode" aria-label="${t.theme}">${icon(isDark() ? "light_mode" : "dark_mode")}</button>
    </div>`;
  const tabs = [["", "work", "movie"], ["frames", "frames", "photo_library"], ["about", "about", "person"]];
  $("#nav").innerHTML = tabs.map(([path, key, i]) => {
    const on = route.screen === key || (key === "work" && route.screen === "project");
    return `<a href="${link(path)}"${on ? ' aria-current="page"' : ""}><span class="pill">${icon(i)}${icon(i + "-fill")}</span>${t[key]}</a>`;
  }).join("");
  $("#fab").innerHTML = `
    <div class="fab-menu" id="fab-menu">${CONTACTS.map((c, n) =>
      `<a class="state title-m" style="--n:${n}" href="${c.href || "#"}"${c.enc ? ` data-enc="${c.enc}" rel="nofollow"` : ' target="_blank" rel="noopener"'}>${icon(c.icon)}${c.label}</a>`).join("")}</div>
    <button class="fab state" id="fab-btn" aria-label="${t.contacts}" aria-expanded="false" aria-controls="fab-menu">${icon("chat-fill")}${icon("close")}</button>`;
  $("#fab").classList.remove("is-open");
}
const isDark = () => root.dataset.mode ? root.dataset.mode === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
function contacts(open) {
  $("#fab").classList.toggle("is-open", open);
  $("#fab-btn").setAttribute("aria-expanded", open);
  if (open) $("#fab-menu a").focus({ preventScroll: true });
}

/* ---------- carousel ----------
   A native horizontal scroller drives the position; every item is a full-size frame seen
   through a mask whose width depends on the distance to the item in focus. */
const slideHtml = (item, attrs = "", tag = "div") => `<${tag} class="slide" ${attrs}><div class="art"><img src="${item.src}" alt="${esc(item.label || "")}" draggable="false" decoding="sync">${item.clip ? `<video src="${item.clip}" muted loop playsinline preload="none" aria-hidden="true"></video>` : ""}</div></${tag}>`;
const carouselHtml = slides => `<div class="carousel"><div class="track"><div class="stage">${slides}</div></div></div>`;

function carousel(el, { xs, start = 0, bleed = false, onfocus }) {
  const track = $(".track", el), stage = $(".stage", el), items = $$(".slide", el), n = items.length, GAP = 8;
  let W, L, S, M, step, current = -1, frame = 0, timer;
  const lerp = (a, b, k) => a + (b - a) * k;

  function draw() {
    frame = 0;
    const p = Math.max(0, Math.min(n - 1, el.scrollLeft / step));
    const total = W >= 700 ? W : L + (n - 1) * (S + GAP);          // wide: every item is always visible
    const base = items.map((_, i) => { const d = Math.abs(i - p); return d < 1 ? M : lerp(M, S, Math.min(1, d - 1)); });
    const spare = total - base.reduce((a, b) => a + b, 0) - GAP * (n - 1);
    const widths = base.map((b, i) => b + spare * Math.max(0, 1 - Math.abs(i - p)));
    const lefts = []; widths.reduce((x, w, i) => (lefts[i] = x, x + w + GAP), 0);
    const i0 = Math.floor(p), i1 = Math.min(n - 1, i0 + 1);
    const centre = lerp(lefts[i0] + widths[i0] / 2, lefts[i1] + widths[i1] / 2, p - i0);
    const inset = bleed && W < 700 ? EDGE() : 0;   // a full-width carousel starts on the page margin
    const shift = Math.max(-inset, Math.min(total - W + inset, centre - W / 2));
    items.forEach((item, i) => {
      const w = widths[i], hide = Math.max(0, (L - w) / 2), k = Math.min(1, w / L);
      item.style.transform = `translateX(${lefts[i] - hide - shift}px)`;
      item.style.clipPath = `inset(0 ${hide}px round ${Math.min(28, w / 2)}px)`;
      item.firstElementChild.style.transform = `translateX(${(.5 - xs[i]) * L * (1 - k) * .9}px)`;
    });
    const now = Math.round(p);
    if (now !== current) {
      const from = current; current = now;
      items.forEach((it, i) => it.toggleAttribute("data-on", i === now));
      onfocus?.(now, from);
      $$("video", el).forEach(v => { v.classList.remove("on"); v.pause(); });
      clearTimeout(timer);
      const v = $("video", items[now]);
      if (v && !calm) timer = setTimeout(() => v.play().then(() => v.classList.add("on")).catch(() => {}), 700);
    }
  }
  const EDGE = () => parseFloat(token("--edge"));
  function layout() {
    const keep = current < 0 ? start : current;
    W = el.clientWidth;
    if (!W) return;
    const wide = W >= 700;
    S = wide ? 56 : 40; M = wide ? Math.min(140, W * .11) : 40;
    L = wide ? W - M - (n - 2) * S - (n - 1) * GAP : W - 2 * (S + GAP);
    step = wide ? L * .6 : L;
    stage.style.width = W + "px"; track.style.width = W + (n - 1) * step + "px";
    items.forEach(i => { i.style.width = L + "px"; });
    $$(".snap", track).forEach(s => s.remove());
    items.forEach((_, i) => { const s = document.createElement("i"); s.className = "snap"; s.style.cssText = `left:${i * step}px;width:${W}px`; track.append(s); });
    el.scrollTo({ left: keep * step, behavior: "instant" });
    draw();
  }
  const to = i => el.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * step, behavior: calm ? "instant" : "smooth" });
  el.addEventListener("scroll", () => { frame ||= requestAnimationFrame(draw); }, { passive: true });
  el.addEventListener("click", e => {
    const i = items.indexOf(e.target.closest(".slide"));
    if (i >= 0 && i !== current) { e.preventDefault(); e.stopPropagation(); to(i); }
  });
  el.addEventListener("focusin", e => { const i = items.indexOf(e.target); if (i >= 0 && i !== current && e.target.matches(":focus-visible")) to(i); });
  el.addEventListener("keydown", e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); to(current + d); items[Math.max(0, Math.min(n - 1, current + d))].focus?.({ preventScroll: true }); }
  });
  const ro = new ResizeObserver(() => { if (el.isConnected) { if (el.clientWidth !== W) layout(); } else ro.disconnect(); });
  layout();
  ro.observe(el);
  return { item: i => items[i] };
}

/* ---------- screens ---------- */
const screens = {
  work(main) {
    const slides = C.projects.map(p => slideHtml({ src: LOOK[p.slug].cover, label: `${p.name}: ${p.title}`, clip: `media/${p.slug}.mp4` }, `href="${link(p.slug)}" data-slug="${p.slug}" aria-label="${esc(`${p.title}, ${p.name}`)}"`, "a")).join("");
    const count = {};
    C.projects.forEach(p => p.roles.forEach(r => { count[r] = (count[r] || 0) + 1; }));
    const roles = Object.keys(count).filter(r => count[r] > 1);
    main.className = "home";
    main.innerHTML = `
      <h1 class="intro headline-l" tabindex="-1">${esc(C.intro)}</h1>
      ${carouselHtml(slides)}
      <div class="caption" aria-live="polite">
        <h2 class="display-l"></h2>
        <p class="meta title-l"></p>
        <a class="go state" aria-label="${t.open}">${icon("arrow_forward")}</a>
      </div>
      <div class="section">
        <h2 class="headline-l">${t.work}</h2>
        <div class="chips label-l" role="group" aria-label="${t.filter}">${roles.map(r => `<button class="chip" aria-pressed="false" data-role="${esc(r)}"><span class="state">${icon("check")}${esc(r)}</span></button>`).join("")}</div>
      </div>
      <div class="list" id="list"></div>`;
    const caption = $(".caption", main), title = $("h2", caption), meta = $(".meta", caption), go = $(".go", caption);
    const write = i => {
      const p = C.projects[i];
      title.textContent = p.title;
      title.classList.toggle("is-long", p.title.length > 24);
      meta.innerHTML = `<span>${esc(p.name)}</span><span>${p.year}</span>`;
      go.href = link(p.slug); go.dataset.slug = p.slug;
    };
    const c = carousel($(".carousel", main), {
      xs: C.projects.map(p => LOOK[p.slug].x), start: focus, bleed: true,
      onfocus(i, from) {
        focus = i;
        const slug = C.projects[i].slug;
        setTheme(slug);
        go.style.clipPath = `var(--shape-${LOOK[slug].shape})`;
        go.style.rotate = "0deg";
        if (from < 0 || calm) return write(i);
        // shared axis: old words leave, new ones arrive from the side of travel and gain weight
        const dir = Math.sign(i - from);
        [title, meta].forEach(el => {
          el.getAnimations().forEach(a => a.cancel());
          el.animate({ opacity: [1, 0] }, { duration: 80, fill: "forwards" }).finished.then(a => {
            a.cancel(); write(focus);
            el.animate({ opacity: [0, 1] }, { duration: 210, easing: "linear" });
            el.animate({ translate: [`${dir * 56}px 0`, "0 0"], ...(el === title && { fontWeight: [300, 600] }) }, { duration: parseFloat(token("--slow-spatial-ms")), easing: spring("--slow-spatial-ease") });
          }).catch(() => {});
        });
      },
    });
    list();
    main.morphFrom = slug => { const i = C.projects.findIndex(p => p.slug === slug); return i === focus ? c.item(i) : null; };
  },

  project(main) {
    const i = C.projects.findIndex(p => p.slug === route.path), p = C.projects[i], next = C.projects[(i + 1) % C.projects.length];
    focus = i;
    main.className = "project";
    main.innerHTML = `
      <article>
        <header class="hero">
          <div class="cover"><img src="${LOOK[p.slug].cover}" alt="" decoding="sync" style="object-position:${LOOK[p.slug].x * 100}% 50%"></div>
          <div class="hero-text">
            <a class="icon-btn state" href="${link()}" data-back aria-label="${t.back}">${icon("arrow_back")}</a>
            <div><h1 class="display-l" tabindex="-1">${esc(p.title)}</h1>${p.titleOrig ? `<p class="orig title-m" lang="kk">${esc(p.titleOrig)}</p>` : ""}</div>
            <div class="facts title-m"><p>${esc(p.client)}${p.clientOrig ? `<br><span class="body-m" lang="kk">${esc(p.clientOrig)}</span>` : ""}</p><p>${p.year}</p></div>
          </div>
        </header>
        <div class="panes">
          <div class="media">${p.media.map((m, n) => shot(m, n)).join("")}</div>
          <div class="support">
            <section class="body-l">${p.text.map(x => `<p>${esc(x)}</p>`).join("")}</section>
            <section class="more"><h2 class="label-l">${C.labels.role}</h2><p>${esc(p.role)}</p>
              <h2 class="label-l" style="margin-top:24px">${C.labels.links}</h2>
              <ul class="links label-l">${p.links.map(l => `<li><a class="state" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}${icon("north_east")}</a></li>`).join("")}</ul></section>
          </div>
        </div>
      </article>
      <a class="next state" data-theme="${next.slug}" data-slug="${next.slug}" href="${link(next.slug)}">
        <div class="cover"><img src="${LOOK[next.slug].cover}" alt="" loading="lazy" decoding="async" style="object-position:${LOOK[next.slug].x * 100}% 50%"></div>
        <div><p class="label-l">${C.labels.next}</p><p class="display-s">${esc(next.title)}</p></div>
        <span class="go" style="clip-path:var(--shape-${LOOK[next.slug].shape})">${icon("arrow_forward")}</span>
      </a>`;
    const prev = C.projects[(i + C.projects.length - 1) % C.projects.length];
    $("#toolbar").innerHTML = `
      <a class="icon-btn state" href="${link()}" data-back aria-label="${t.back}">${icon("arrow_back")}</a>
      <a class="icon-btn state" href="${link(prev.slug)}" data-dir="prev" aria-label="${t.prev}">${icon("chevron_left")}</a>
      <a class="icon-btn state" href="${link(next.slug)}" data-dir="next" aria-label="${t.next}">${icon("chevron_right")}</a>`;
    setTheme(p.slug);
    $$(".gallery .carousel", main).forEach(el => carousel(el, { xs: $$(".slide", el).map(() => .5) }));
    $$("iframe", main).forEach(f => f.addEventListener("load", () => f.previousElementSibling?.remove(), { once: true }));
    reveal(main);
    main.morphFrom = () => $(".hero .cover", main);
  },

  frames(main) {
    const frames = allFrames();
    main.className = "";
    main.innerHTML = `<h1 class="headline-l" tabindex="-1">${t.frames}</h1><div class="frames">${frames.map((f, i) => {
      const block = Math.floor(i / 5), big = i % 5 === 0;
      return `<button class="frame enter${big ? " big" : ""}${big && block % 2 ? " end" : ""}" data-frame="${i}"><img src="${f.src}" alt="${esc(f.label)}" loading="lazy"></button>`;
    }).join("")}</div>`;
    setTheme(C.projects[focus].slug);
    reveal(main);
  },

  about(main) {
    const a = C.about;
    main.className = "about";
    main.innerHTML = `
      <h1 class="sr" tabindex="-1">${esc(a.title)}</h1>
      <div class="about-top">
        <div class="portrait"><button id="portrait" aria-label="${t.shape}"><img src="${a.photo}" alt="${esc(C.intro.split(" — ")[0])}"></button></div>
        <div class="about-text body-l">${a.text.map((x, i) => `<p${i ? "" : ' class="headline-l"'}>${esc(x)}</p>`).join("")}</div>
      </div>
      <div class="about-grid">
        <div class="list">${a.jobs.map((j, i) => {
          const body = `<span><span class="title-m">${esc(j.role)}</span><br><span class="sub body-m">${esc(j.studio)}${j.orig ? ` · <span lang="kk">${esc(j.orig)}</span>` : ""}</span></span><span class="years label-l">${esc(j.years)}${i ? "" : icon("chat-fill")}</span>`;
          return i ? `<div class="row job">${body}</div>` : `<button class="row job state" data-contacts>${body}</button>`;
        }).join("")}</div>
        <div class="about-side">
          <section class="about-tools"><h2 class="label-l">${esc(a.toolsLabel)}</h2><ul class="tags label-l">${a.tools.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
          <section class="about-tools"><h2 class="label-l">${esc(a.appLabel)}</h2><ul class="links label-l"><li><a class="state" href="${esc(a.app.href)}" target="_blank" rel="noopener">${esc(a.app.label)}${icon("north_east")}</a></li></ul></section>
        </div>
      </div>
      <footer class="foot body-m"><span>${t.city}, <span id="clock"></span></span><span>© Crafted by Claude · Directed by Aidos Amantayev · All rights reserved.</span></footer>`;
    setTheme(C.projects[focus].slug);
    clock();
  },
};

const active = new Set();
const shown = () => C.projects.filter(p => [...active].every(r => p.roles.includes(r)));
function list() {
  $("#list").innerHTML = shown().map(p => `
    <a class="row state" data-theme="${p.slug}" data-slug="${p.slug}" href="${link(p.slug)}">
      <span class="thumb"><img src="${LOOK[p.slug].cover}" alt="" loading="lazy" decoding="async" style="object-position:${LOOK[p.slug].x * 100}% 50%"></span>
      <span><span class="title-l">${esc(p.title)}</span><br><span class="sub body-m">${esc(p.name)}<span class="year-s"> · ${p.year}</span></span></span>
      <span class="year title-m">${p.year}</span>
    </a>`).join("");
  $$(".chip").forEach(c => c.setAttribute("aria-pressed", active.has(c.dataset.role)));
}

function shot(m, n) {
  const box = (inner, cls = "") => `<div class="shot enter ${cls}" style="--ar:${m.ar}">${inner}</div>`;
  if (m.type === "row") return `<div class="pair">${m.items.map(x => shot(x, 1)).join("")}</div>`;
  if (m.type === "youtube") return box(`<span class="loader"></span><iframe src="${esc(m.src)}" title="${esc(m.label)}" loading="${n ? "lazy" : "eager"}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`);
  if (m.type === "slider") return box(carouselHtml(m.items.map(x => slideHtml(x)).join("")), "gallery");
  if (m.type === "video") return box(`<video src="${m.src}" poster="${m.poster}" muted loop playsinline preload="none" aria-label="${esc(m.label)}"></video>`);
  return box(`<img src="${m.src}" alt="${esc(m.label)}" loading="lazy">`);
}

/* stills of every project, dealt out in turn so that neighbours come from different projects */
function allFrames() {
  const piles = C.projects.map(p => {
    const flat = p.media.flatMap(m => m.items || [m]).filter(m => m.type !== "video" && m.type !== "youtube").map(m => ({ src: m.src, label: m.label, slug: p.slug }));
    return flat.concat((EXTRA_FRAMES[p.slug] || []).map(src => ({ src, label: p.title, slug: p.slug })));
  });
  const out = [];
  while (piles.some(p => p.length)) piles.forEach(p => { if (p.length) out.push(p.shift()); });
  return out;
}

/* ---------- motion helpers ---------- */
const spring = name => CSS.supports("transition-timing-function", "linear(0, 1)") ? token(name) : "cubic-bezier(.2, 0, 0, 1)";
const seen = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  if (target.matches("video")) return isIntersecting && !calm ? target.play().catch(() => {}) : target.pause();
  if (isIntersecting) { target.classList.add("in"); seen.unobserve(target); }
}), { rootMargin: "0px 0px -4% 0px" });
const reveal = main => $$(".enter, .shot > video", main).forEach(el => seen.observe(el));

function clock() {
  const el = $("#clock");
  if (el) el.textContent = new Date().toLocaleTimeString("en-US", { timeZone: "Asia/Almaty", hour: "numeric", minute: "2-digit" });
}
setInterval(clock, 15000);

/* ---------- navigation ---------- */
function render() {
  const main = $("#screen");
  root.lang = lang; root.dataset.screen = route.screen;
  shell();
  screens[route.screen](main);
  const p = project(route.path);
  document.title = `${p ? p.title : route.screen === "work" ? C.intro : t[route.screen]}${route.screen === "work" ? "" : " · " + C.intro.split(" — ")[0]}`;
}

let origin = null, direction = null;   // set by the click that caused the navigation
function navigate() {
  const was = route, wasLang = lang;
  route = parse(); lang = route.lang; t = UI[lang]; C = CONTENT[lang];
  if (was.screen === route.screen && was.path === route.path && wasLang === lang) return;
  const main = $("#screen"), sameScreen = was.path === route.path && was.screen === route.screen;
  if (was.screen) scrolls[was.path] = scrollY;
  if (wasLang !== lang) active.clear();
  const back = was.screen === "project" && route.screen === "work" && !origin;
  const top = sameScreen ? scrollY : back ? scrolls[""] || 0 : 0;

  // the element that turns into the next screen
  let from = origin;
  if (was.screen === "project" && route.screen === "work") from = scrollY < innerHeight * .7 ? main.morphFrom?.(was.path) : null;
  const kind = sameScreen ? "through" : from && (route.screen === "project" || back) ? "container" : direction || "through";
  origin = direction = null;

  const swap = () => {
    if (kind === "container") from.style.viewTransitionName = "";
    if (viewer.open) viewer.close();
    render();
    scrollTo({ top, behavior: "instant" });
    onscroll();
    const to = kind === "container" && main.morphFrom?.(was.path);
    if (to) to.style.viewTransitionName = "cover";
    if (was.screen && !sameScreen) $("h1", main)?.focus({ preventScroll: true });
  };
  if (!was.screen || !document.startViewTransition || calm) return swap();
  root.dataset.go = kind;
  if (kind === "container") from.style.viewTransitionName = "cover";
  const vt = document.startViewTransition(swap);
  vt.finished.finally(() => { $$("[style*='view-transition-name']").forEach(e => { e.style.viewTransitionName = ""; }); });
}

/* ---------- frame viewer ---------- */
const viewer = $("#viewer");
let shownFrame = 0, viewed = [];
function drawFrame(i, dir = 0) {
  shownFrame = (i + viewed.length) % viewed.length;
  const f = viewed[shownFrame], p = project(f.slug);
  focus = C.projects.indexOf(p);
  setTheme(f.slug);
  viewer.setAttribute("aria-label", p.title);
  viewer.innerHTML = `
    <div class="viewer-top"><button class="icon-btn state" data-close aria-label="${t.close}">${icon("close")}</button><div><p class="title-m">${esc(p.title)}</p><p class="body-m">${esc(p.name)} · ${p.year}</p></div></div>
    <div class="viewer-img"><img src="${f.src}" alt="${esc(f.label)}" decoding="sync"></div>
    <div class="viewer-act"><button class="icon-btn tonal state" data-step="-1" aria-label="${t.prev}">${icon("chevron_left")}</button><a class="btn label-l state" href="${link(f.slug)}">${t.open}</a><button class="icon-btn tonal state" data-step="1" aria-label="${t.next}">${icon("chevron_right")}</button></div>`;
  if (dir && !calm) $("img", viewer).animate({ translate: [`${dir * 64}px 0`, "0 0"], opacity: [0, 1] }, { duration: parseFloat(token("--slow-spatial-ms")), easing: spring("--slow-spatial-ease") });
}
function morphViewer(before, change, after) {
  if (!document.startViewTransition || calm) return change();
  root.dataset.go = "container";
  if (before) before.style.viewTransitionName = "cover";
  document.startViewTransition(() => {
    if (before) before.style.viewTransitionName = "";
    change();
    const el = after(); if (el) el.style.viewTransitionName = "cover";
  }).finished.finally(() => { const el = after(); if (el) el.style.viewTransitionName = ""; });
}
const tile = () => $(`[data-frame="${shownFrame}"]`);
function openFrame(button) {
  viewed = allFrames();
  morphViewer(button, () => { drawFrame(+button.dataset.frame); viewer.showModal(); }, () => $(".viewer-img img"));
}
function closeFrame() {
  if (!viewer.open) return;
  morphViewer($(".viewer-img img"), () => {
    viewer.close();
    tile()?.classList.add("in");
    tile()?.scrollIntoView({ block: "nearest", behavior: "instant" });
    tile()?.focus({ preventScroll: true });
  }, tile);
}
viewer.addEventListener("cancel", e => { e.preventDefault(); closeFrame(); });
viewer.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) drawFrame(shownFrame + d, d); });
let touchX = null;
viewer.addEventListener("pointerdown", e => { touchX = e.target.closest(".viewer-img") ? e.clientX : null; });
viewer.addEventListener("pointerup", e => {
  if (touchX === null) return;
  const d = e.clientX - touchX; touchX = null;
  if (Math.abs(d) > 48) drawFrame(shownFrame - Math.sign(d), -Math.sign(d));
});

/* ---------- events ---------- */
const PORTRAIT = ["cookie9", "sunny", "clover8", "pentagon", "arch", "cookie4", "gem", "clover4"];
document.addEventListener("click", e => {
  const el = e.target.closest("a, button");
  if (!e.target.closest("#fab") && !el?.matches("[data-contacts]") && $("#fab").classList.contains("is-open")) contacts(false);
  if (!el) return;
  if (el.dataset.enc) { e.preventDefault(); location.href = "mailto:" + [...atob(el.dataset.enc)].reverse().join(""); return; }
  if (el.id === "fab-btn") return contacts(!$("#fab").classList.contains("is-open"));
  if (el.matches("[data-contacts]")) return contacts(true);
  if (el.id === "mode") {
    root.dataset.mode = isDark() ? "light" : "dark";
    try { localStorage.setItem("material-mode", root.dataset.mode); } catch {}
    el.innerHTML = icon(isDark() ? "light_mode" : "dark_mode");
    return setTheme(root.dataset.theme);
  }
  if (el.id === "portrait") {
    const n = (PORTRAIT.indexOf(el.dataset.shape || PORTRAIT[0]) + 1) % PORTRAIT.length;
    el.dataset.shape = PORTRAIT[n]; el.style.clipPath = `var(--shape-${PORTRAIT[n]})`;
    return;
  }
  if (el.matches(".chip")) {
    active.has(el.dataset.role) ? active.delete(el.dataset.role) : active.clear() ?? active.add(el.dataset.role);
    if (!document.startViewTransition || calm) return list();
    const name = () => $$("#list .row").forEach(r => { r.style.viewTransitionName = "row-" + r.dataset.slug; });
    root.dataset.go = "list"; name();
    document.startViewTransition(() => { list(); name(); }).finished.finally(() => $$("#list .row").forEach(r => { r.style.viewTransitionName = ""; }));
    return;
  }
  if (el.dataset.frame) return openFrame(el);
  if (el.matches("[data-close]")) return closeFrame();
  if (el.dataset.step) return drawFrame(shownFrame + +el.dataset.step, +el.dataset.step);
  if (el.matches(".btn") && viewer.open) { viewer.close(); return; }
  if (el.dataset.dir) { direction = el.dataset.dir; return; }
  if (el.dataset.slug) origin = el.matches(".go") ? $(".slide[data-on]") : el.matches(".slide") ? el : $(".cover, .thumb", el);
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#fab").classList.contains("is-open")) { contacts(false); $("#fab-btn").focus(); } });
document.addEventListener("pointerdown", e => {
  const el = e.target.closest(".state");
  if (!el || calm) return;
  const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  const s = document.createElement("span");
  s.className = "ripple"; s.style.cssText = `left:${x}px;top:${y}px;width:${d}px;height:${d}px`;
  el.append(s);
  s.animate({ transform: ["translate(-50%, -50%) scale(.1)", "translate(-50%, -50%) scale(1)"] }, { duration: 450, easing: "cubic-bezier(.2, 0, 0, 1)", fill: "forwards" });
  const end = () => s.animate({ opacity: [.14, 0] }, { duration: 300, delay: 120, fill: "forwards" }).finished.then(() => s.remove());
  addEventListener("pointerup", end, { once: true }); addEventListener("pointercancel", end, { once: true });
});

let lastY = 0;
function onscroll() {
  const y = scrollY;
  const bar = $("#bar"), was = bar.classList.contains("is-scrolled");
  bar.classList.toggle("is-scrolled", y > 8);
  if (was !== y > 8) setTheme(root.dataset.theme);
  if (Math.abs(y - lastY) > 6) { $("#toolbar").classList.toggle("is-away", y > lastY && y > 200 && y + innerHeight < document.body.scrollHeight - 80); lastY = y; }
  $(".portrait")?.style.setProperty("--turn", (y * .12).toFixed(1));
}
addEventListener("scroll", onscroll, { passive: true });
addEventListener("hashchange", navigate);

try { const m = localStorage.getItem("material-mode"); if (m) root.dataset.mode = m; } catch {}
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
navigate();
