# Портфолио Айдоса Амантаева
Режиссёр, продюсер и креативный директор. Алматы.
Сайт: https://justaido.github.io

## Устройство
HTML, CSS, JavaScript. Хостинг: GitHub Pages.
- `index.html`: главная
- `<проект>/index.html`: страницы проектов
- `about/`, `vault/`: «Обо мне», «Архив»
- `assets/css/site.css`: стили
- `assets/js/site.js`: шапка, меню, подвал, анимации
- `assets/img/`: фото и видео

## Языки
Русский: `/`, казахский: `/kk/`, английский: `/en/`. Русские страницы — источник; `kk/` и `en/` не редактируются вручную.
- тексты: `i18n/kk.json`, `i18n/en.json`
- после любой правки страницы: `python3 tools/i18n.py` (собирает `kk/`, `en/` и `sitemap.xml`)
- тексты шапки и меню: `UI` в `assets/js/site.js`

## Тестовая версия (Material Design)
Адрес: `/material/`. Доступна только по прямой ссылке: `noindex`, нет в меню и в `sitemap.xml`. Основной сайт её не использует.
- `material/app.css`, `material/app.js`: экраны, анимации
- `material/content.js`: тексты и медиа, собираются с основных страниц: `python3 tools/material/content.py` (после `i18n.py`)
- `material/tokens.css`, `material/icons.js`: цвета, пружины, формы и значки: `npm install && npm run build` в `tools/material/`
- удалить версию: удалить папки `material/` и `tools/material/`
