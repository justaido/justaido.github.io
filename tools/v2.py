#!/usr/bin/env python3
"""Build the second version of the portfolio in /v2/ (RU), /v2/kk/ and /v2/en/.

It reads the finished pages of the current site and never writes to them:
texts, media and links stay in one place. Run after tools/i18n.py:
    python3 tools/v2.py <version>      (YYMMDDhhmm, Almaty time)
"""
import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VERSION = sys.argv[1] if len(sys.argv) > 1 else sys.exit("give a version, e.g. 2612260100")
OPEN = {"ru": "Смотреть", "kk": "Көру", "en": "View"}
HOME = {"ru": "Айдос Амантаев", "kk": "Айдос Амантаев", "en": "Aidos Amantayev"}
ARROW = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" '
         'stroke-linejoin="round"><path d="M3 12h18M13.5 4.5 21 12l-7.5 7.5"/></svg>')
SCRIPTS = f"""  <script src="/assets/js/vendor/lenis-1.3.30.min.js" defer></script>
  <script src="/assets/js/vendor/gsap-3.15.1.min.js" defer></script>
  <script src="/v2/v2.js?v={VERSION}" defer></script>
"""


def source(lang, page):
    return (ROOT / ("" if lang == "ru" else lang) / page / "index.html").read_text(encoding="utf-8")


def head(text, lang, page):
    """The current page's head: unlisted, dark, with the v2 styles on top."""
    out = text.split("</head>")[0]
    out = re.sub(r'\n  <link rel="alternate"[^>]*>', "", out)
    out = re.sub(r'\n  <script type="application/ld\+json">.*?</script>', "", out, flags=re.S)
    out = re.sub(r'\n  <meta (?:property="og:|name="twitter:)[^>]*>', "", out)
    out = out.replace('content="#f5f5f7"', 'content="#0b0b0c"')
    out = out.replace('initial-scale=1">', 'initial-scale=1, viewport-fit=cover">\n  <meta name="robots" content="noindex, nofollow">')
    return out.rstrip() + f'\n  <script src="/v2/theme.js?v={VERSION}"></script>\n  <link rel="stylesheet" href="/v2/v2.css?v={VERSION}">\n</head>\n'


def projects(home):
    rows = re.findall(r'<a class="project-row reveal" href="[^"]*?/([^/"]+)/".*?</a>', home, re.S)
    for slug, block in zip(rows, re.findall(r'<a class="project-row.*?</a>', home, re.S)):
        client, name, year = re.findall(r'class="project-name">(.*?)</div>', block)
        yield slug, client, name.replace(" ﷺ", "\u00a0ﷺ"), year


def build_home(lang, base):
    text = source(lang, "")
    name, role = re.search(r"<h1>(.*?)</h1>", text)[1].split(" — ")
    count = iter(range(99))
    glue = lambda s: re.sub(r"(?<= )и ", "и\u00a0", s)  # never leave "и" at the end of a line
    words = lambda s: " ".join(f'<span class="w" style="--i:{next(count)}">{w}</span>' for w in glue(s).split(" "))
    names, cards = [], []
    for i, (slug, client, title, year) in enumerate(projects(text)):
        href = f"{base}{slug}/"
        names.append(f'          <li><a class="name" href="{href}" data-slug="{slug}" data-client="{client}" data-year="{year}">{title}</a></li>')
        clip = f'<video data-src="/v2/media/{slug}.mp4" muted loop playsinline preload="none"></video>' if (ROOT / f"v2/media/{slug}.mp4").exists() else ""
        cards.append(f'          <a class="card" href="{href}" tabindex="-1"><img src="/v2/media/{slug}.jpg?v={VERSION}" alt="" width="1280" height="720" draggable="false">{clip}<i class="shade"></i></a>')
    return head(text, lang, "") + f"""<body>
  <div class="page-shell">
    <main>
      <section class="lead">
        <h1>{words(name)} <span class="role">{words(role)}</span></h1>
      </section>
      <section class="work">
        <div class="stage">
          <div class="reel" aria-hidden="true">
{chr(10).join(cards)}
          </div>
          <div class="names">
            <span class="arrow" aria-hidden="true">{ARROW}</span>
            <ul>
{chr(10).join(names)}
            </ul>
          </div>
          <div class="caption"><div class="caption-text"></div><a class="open" href="#">{OPEN[lang]}</a></div>
        </div>
      </section>
    </main>
  </div>

{SCRIPTS}</body>
</html>
"""


def build_page(lang, base, page):
    text = source(lang, page)
    body = text.split("</head>")[1]
    body = re.sub(r'\n  <div class="preloader"[^>]*></div>', "", body)
    body = re.sub(r"\n\s*<footer data-footer[^>]*></footer>", "", body)
    body = body.replace("<header data-header></header>", f'<header><a class="home-link" href="{base}">{HOME[lang]}</a></header>')
    body = body.replace('<div class="page-shell">', '<div class="page-shell sub">')
    old = "/" if lang == "ru" else f"/{lang}/"
    body = re.sub(rf'href="{old}(?!assets/|v2/)([^"]*)"', lambda m: f'href="{base}{m[1]}"', body)
    # "to the main page" returns to this project in the list
    if page != "about/":
        body = re.sub(rf'(class="roll small-link" href="{base})"', rf'\1#{page.strip("/")}"', body)
    body = re.sub(r'  <script src=.*?</script>\n', "", body)
    body = re.sub(r"(?<=\w) ﷺ", "\u00a0ﷺ", body)  # the sign never starts a line, it stays with the name
    body = body.replace("</body>", SCRIPTS + "</body>")
    return head(text, lang, page) + body.lstrip()


def main():
    slugs = [p[0] for p in projects(source("ru", ""))]
    for lang in ("ru", "kk", "en"):
        base = "/v2/" if lang == "ru" else f"/v2/{lang}/"
        out = {"": build_home(lang, base), **{f"{p}/": build_page(lang, base, f"{p}/") for p in [*slugs, "about"]}}
        for page, text in out.items():
            target = ROOT / base.strip("/") / page / "index.html"
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(text, encoding="utf-8")
    print(f"built /v2/: {len(slugs) + 2} pages in 3 languages")


if __name__ == "__main__":
    main()
