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
PAGES = ["", "halal-lifestyle/", "zhannat-seni-sagyndy/", "tsikly-lektsiy/", "allanyn-korkem-esimderinin-qazynalary/",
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


# ---------- structured data (JSON-LD) for search engines and AI assistants ----------
# Built from each page's own markup after translation, so every language describes itself.
LD = re.compile(r'\n  <script type="application/ld\+json">.*?</script>', re.S)
PERSON_ID = f"{SITE}/#person"
SAME_AS = ["https://instagram.com/justaido", "https://t.me/justaido"]
NAMES = ["Aidos Amantayev", "Айдос Амантаев", "Амантаев Айдос"]
ORGS = {"Нұр-Мүбарак Қоры", "Molda Academy"}  # other clients are people
CITY = {"ru": "Алматы", "kk": "Алматы", "en": "Almaty"}


def strip_tags(value):
    return html.unescape(re.sub(r"<[^>]+>", "", value)).replace("\u00a0", " ").strip()


def field(source, label):
    match = re.search(rf">{label}</dt><dd[^>]*>(.*?)</dd>", source, re.S)
    if not match:
        return None, None
    value = match[1]
    orig = re.search(r'<span class="orig"[^>]*>(.*?)</span>', value)
    value = re.sub(r'<span class="orig"[^>]*>.*?</span>', "", value)
    return strip_tags(value), strip_tags(orig[1]) if orig else None


def meta(source, name):
    match = re.search(rf'<meta name="{name}" content="([^"]*)"', source)
    return html.unescape(match[1]) if match else None


def labels(lang):
    if lang == "ru":
        return {k: k for k in ("Клиент", "Проект", "Год", "Роль", "Ссылки")}
    return {k: LANGS[lang]["text"][k] for k in ("Клиент", "Проект", "Год", "Роль", "Ссылки")}


def person(lang):
    job = "Режиссёр, продюсер и креативный директор"
    name = "Айдос Амантаев"
    if lang != "ru":
        job, name = LANGS[lang]["text"][job], LANGS[lang]["text"][name]
    return {"@type": "Person", "@id": PERSON_ID, "name": name,
            "alternateName": [n for n in NAMES if n != name], "jobTitle": job,
            "address": {"@type": "PostalAddress", "addressLocality": CITY[lang], "addressCountry": "KZ"},
            "knowsLanguage": ["kk", "ru", "en"],
            "url": f"{SITE}/", "image": f"{SITE}/assets/img/about/aidos.jpg", "sameAs": SAME_AS}


def structured(source, page, lang):
    url = f"{SITE}/{'' if lang == 'ru' else lang + '/'}{page}"
    if page == "":
        data = [{"@context": "https://schema.org", "@type": "WebSite", "@id": f"{SITE}/#site", "url": url,
                 "name": strip_tags(re.search(r"<title>(.*?)</title>", source)[1]),
                 "inLanguage": lang, "author": {"@id": PERSON_ID}},
                {"@context": "https://schema.org", **person(lang)}]
    elif page == "about/":
        data = {"@context": "https://schema.org", "@type": "ProfilePage", "url": url, "inLanguage": lang,
                "mainEntity": {**person(lang), "description": meta(source, "description")}}
    elif page == "vault/":
        return None
    else:
        L = labels(lang)
        h1 = re.search(rf">{L['Проект']}</dt><dd><h1[^>]*>(.*?)</h1>", source, re.S)[1]
        orig = re.search(r'<span class="orig"[^>]*>(.*?)</span>', h1)
        title = strip_tags(re.sub(r'<span class="orig"[^>]*>.*?</span>', "", h1))
        client, client_orig = field(source, L["Клиент"])
        year, _ = field(source, L["Год"])
        role, _ = field(source, L["Роль"])
        links = re.findall(r'<a class="roll small-link" href="(https://[^"]+)"', source.split('class="proj-credits"')[1].split('class="proj-next"')[0])
        work_links = [u for u in links if "list=" in u or "watch" in u]
        client_links = [u for u in links if u not in work_links]
        client_raw = client_orig or client
        publisher = {"@type": "Organization" if client_raw in ORGS else "Person", "name": client}
        if client_orig:
            publisher["alternateName"] = client_orig
        if client_links:
            publisher["sameAs"] = client_links
        data = {"@context": "https://schema.org", "@type": "CreativeWork", "url": url, "inLanguage": lang,
                "name": title, "description": meta(source, "description"),
                "dateCreated": year.split("–")[0],
                "creator": {"@type": "Role", "roleName": role, "creator": {"@id": PERSON_ID, "@type": "Person", "name": person(lang)["name"]}},
                "publisher": publisher}
        if orig:
            data["alternateName"] = strip_tags(orig[1])
        video = re.search(r'youtube-nocookie\.com/embed/([\w-]+)[^"]*" title="([^"]*)"', source)
        if video:
            data["associatedMedia"] = {"@type": "MediaObject", "name": html.unescape(video[2]),
                                       "contentUrl": f"https://www.youtube.com/watch?v={video[1]}"}
        if work_links:
            data["sameAs"] = work_links
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"))


def with_ld(source, page, lang):
    source = LD.sub("", source)
    data = structured(source, page, lang)
    if data is None:
        return source
    data = data.replace("</", "<\\/")
    return source.replace("\n</head>", f'\n  <script type="application/ld+json">{data}</script>\n</head>', 1)


def key_of(value):
    """The dictionaries use plain spaces; pages may hold non-breaking ones."""
    return html.unescape(value.strip()).replace("\u00a0", " ")


def glue(value):
    """ﷺ never starts a line: it stays with the name before it."""
    return re.sub(r"(?<=\w) ﷺ", "\u00a0ﷺ", value)


def translate(source, page, lang):
    strings = LANGS[lang]
    missing = []
    source = LD.sub("", source)

    def look_up(value):
        key = key_of(value)
        if not CYRILLIC.search(key) or key in strings["keep"]:
            return None
        found = strings["text"].get(key) or strings["originals"].get(key)
        if found is None:
            missing.append(key)
        return found

    def text(match):
        tag, value = match[1], match[2]
        key = key_of(value)
        found = look_up(value)
        if found is None:
            return match[0]
        out = html.escape(found if "<title" in tag else glue(found), quote=False)
        if key in strings["originals"] and any(name in tag for name in NAME_CLASSES):
            out += f'<span class="orig" lang="kk">{value.strip()}</span>'
        return tag + value.replace(value.strip(), out)

    def attribute(match):
        found = look_up(match[2])
        return match[0] if found is None else f'{match[1]}="{html.escape(found)}"'

    source = re.sub(r"(<[^<>]*>)([^<>]+)(?=<)", text, source)
    source = re.sub(r'\b(alt|aria-label|title|content|data-client)="([^"]*)"', attribute, source)
    if missing:
        sys.exit(f"{lang} {page or 'index'}: no translation for\n  " + "\n  ".join(sorted(set(missing))))

    source = source.replace('<html lang="ru">', f'<html lang="{lang}">')
    source = re.sub(r'href="/(?!assets/|en/|kk/)', f'href="/{lang}/', source)  # internal links keep the language
    source = source.replace(f'property="og:url" content="{SITE}/', f'property="og:url" content="{SITE}/{lang}/')
    return with_ld(source, page, lang)


def main():
    for page in PAGES:
        path = ROOT / page / "index.html"
        source = with_ld(with_alternates(path.read_text(encoding="utf-8"), page), page, "ru")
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
