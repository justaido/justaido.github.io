#!/usr/bin/env python3
"""The review address /v2/ now only forwards to the main site.

Writes one small forwarding page per former /v2/ page. Run once; again only if an address changes.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://justaido.github.io"

for path in (ROOT / "v2").rglob("index.html"):
    page = path.parent.relative_to(ROOT / "v2").as_posix()
    target = "/" if page == "." else f"/{page}/"
    path.write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url={target}">
  <link rel="canonical" href="{SITE}{target}">
  <title>Aidos Amantayev</title>
  <style>html {{ background: #0b0b0c; }} a {{ color: #ff5a36; }}</style>
</head>
<body><a href="{target}">{SITE}{target}</a></body>
</html>
''', encoding="utf-8")
