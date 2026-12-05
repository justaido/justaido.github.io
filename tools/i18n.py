#!/usr/bin/env python3
"""Build the English and Kazakh pages from the Russian ones.

The Russian pages are the source. Strings come from i18n/en.json and i18n/kk.json.
Run after every change to a page:  python3 tools/i18n.py
It stops if a page has Russian or Kazakh text that has no translation.
"""
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://justaido.github.io"
PAGES = ["", "halal-lifestyle/", "zhannat-seni-sagyndy/", "videouroki/", "allanyn-korkem-esimderinin-qazynalary/",
         "sura-da-bil/", "trust-no-one/", "paygambarym-zhuregimde/", "about/", "vault/"]
IN_SITEMAP = [p for p in PAGES if p != "vault/"]
CYRILLIC = re.compile("[Ѐ-ӿ]")
LANGS = {code: json.loads((ROOT / f"i18n/{code}.json").read_text(encoding="utf-8")) for code in ("kk", "en")}
# project and about pages show the Kazakh original under a translated name; the home page does not
NAME_CLASSES = ("proj-v", "exp-cell-studio")


def alternates(page):
    links = [("ru", f"{SITE}/{page}")] + [(code, f"{SITE}/{code}/{page}") for code in LANGS] + [("x-default", f"{SITE}/{page}")]
    return "".join(f'\n  <link rel="alternate" hreflang="{lang}" href="{url}">' for lang, url in links)


def with_alternates(source, page):
    source = re.sub(r'\n  <link rel="alternate" hreflang="[^"]*" href="[^"]*">', "", source)
    return re.sub(r'(<meta name="viewport"[^>]*>)', lambda m: m[1] + alternates(page), source, count=1)


def translate(source, page, lang):
    strings = LANGS[lang]
    missing = []

    def look_up(value):
        key = html.unescape(value.strip())
        if not CYRILLIC.search(key) or key in strings["keep"]:
            return None
        found = strings["text"].get(key) or strings["originals"].get(key)
        if found is None:
            missing.append(key)
        return found

    def text(match):
        tag, value = match[1], match[2]
        key = html.unescape(value.strip())
        found = look_up(value)
        if found is None:
            return match[0]
        out = html.escape(found, quote=False)
        if key in strings["originals"] and any(name in tag for name in NAME_CLASSES):
            out += f'<span class="orig" lang="kk">{value.strip()}</span>'
        return tag + value.replace(value.strip(), out)

    def attribute(match):
        found = look_up(match[2])
        return match[0] if found is None else f'{match[1]}="{html.escape(found)}"'

    source = re.sub(r"(<[^<>]*>)([^<>]+)(?=<)", text, source)
    source = re.sub(r'\b(alt|aria-label|title|content)="([^"]*)"', attribute, source)
    if missing:
        sys.exit(f"{lang} {page or 'index'}: no translation for\n  " + "\n  ".join(sorted(set(missing))))

    source = source.replace('<html lang="ru">', f'<html lang="{lang}">')
    source = re.sub(r'href="/(?!assets/|en/|kk/)', f'href="/{lang}/', source)  # internal links keep the language
    source = source.replace(f'property="og:url" content="{SITE}/', f'property="og:url" content="{SITE}/{lang}/')
    return source.replace("/assets/img/og.png", f"/assets/img/og-{lang}.png")


def main():
    for page in PAGES:
        path = ROOT / page / "index.html"
        source = with_alternates(path.read_text(encoding="utf-8"), page)
        path.write_text(source, encoding="utf-8")
        for lang in LANGS:
            target = ROOT / lang / page / "index.html"
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(translate(source, page, lang), encoding="utf-8")

    urls = "".join(f"  <url><loc>{SITE}/{prefix}{page}</loc></url>\n" for prefix in ("", *(f"{code}/" for code in LANGS)) for page in IN_SITEMAP)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n", encoding="utf-8")
    print(f"built {len(PAGES)} pages for: {', '.join(LANGS)}")


if __name__ == "__main__":
    main()
