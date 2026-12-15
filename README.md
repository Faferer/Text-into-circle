<p align="center">
  <img src="assets/readme-banner.png" alt="Круг: текст и Markdown в круглые PNG" width="100%">
</p>

<p align="center">
  <strong>Русский</strong> · <a href="README.en.md">English</a> · <a href="https://faferer.github.io/Text-into-circle/">Открыть онлайн</a> · <a href="https://github.com/Faferer/Text-into-circle/issues">Issues</a> · <a href="https://boosty.to/faferer">Boosty</a>
</p>

<p align="center">
  <a href="https://faferer.github.io/Text-into-circle/"><img src="https://img.shields.io/badge/GitHub%20Pages-online-16a34a?style=flat-square&labelColor=080d0b" alt="GitHub Pages"></a>
  <a href="https://github.com/Faferer/Text-into-circle/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Faferer/Text-into-circle/ci.yml?branch=main&style=flat-square&label=tests&labelColor=080d0b&color=16a34a" alt="CI Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0d1612?style=flat-square&labelColor=080d0b" alt="MIT License"></a>
</p>

Статический веб-генератор, который укладывает текст и Markdown внутрь круга и отдаёт готовые PNG. Вся обработка идёт локально в браузере без сервера, CDN и загрузки файлов в сеть: откройте **[faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/)** или запустите `index.html` локально.

<table>
  <tr>
    <td width="66%" align="center">
      <img src="assets/screenshot-app.png" alt="Интерфейс Круга">
    </td>
    <td width="34%" align="center">
      <img src="assets/screenshot-circle.png" alt="Готовая круглая страница">
    </td>
  </tr>
</table>

## Как это работает

Строки заполняют окружность по хорде, таблицы и изображения вписываются внутрь доступной области, а всё, что не уместилось, переносится на следующую страницу. Формулы TeX (`$E = mc^2$` и блоки `$$\int_0^1 x^2\,dx$$`) рендерятся встроенным полным бандлом MathJax (`vendor/tex-svg.js`) в SVG-пути и рисуются на canvas, поэтому математика, химия (`\ce{H2O}`) и правки (`\cancel{x}`) работают без интернета.

Перетаскивание поддерживает `.md`, `.markdown`, `.txt`, отдельные картинки, `.zip`-архивы и целые папки. Ссылки на изображения внутри Markdown находятся по имени файла, поэтому путь вида `images/photo.png` менять не нужно.

## Быстрый старт

- **Онлайн:** [faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/).
- **Windows офлайн:** скачайте репозиторий и запустите `Круг.bat`.
- **Другая ОС:** откройте `index.html` в браузере напрямую, сборка не нужна.

<details>
<summary>Поддерживаемый Markdown, настройки и управление</summary>

| Разметка | Результат |
|---|---|
| `# …` … `###### …` | Заголовки с уменьшением кегля |
| `**жирный**`, `*курсив*`, `~~зачёркнутый~~` | Выделение текста |
| `` `код` `` и блоки ```` ``` ```` | Моноширинный шрифт с подложкой |
| `- пункт`, `1. пункт`, `- [x] задача` | Списки и чек-боксы |
| `> цитата` | Цитата с вертикальной чертой |
| `\| таблица \|` | Таблица с подгонкой колонок |
| `$E=mc^2$`, `$$\int_0^1$$` | Формулы (MathJax в SVG на canvas) |
| `![alt](file.png)` | Картинка с подписью |
| `---` | Горизонтальный разделитель |

Настройки слева: диаметр (`240–1200 px`), кегль, интерлиньяж, отступ, рамка, четыре цвета (текст, фон, рамка, акцент), гарнитура (`Medeo Sans`, `Medeo Serif`, `Medeo Mono`), выравнивание и прозрачный фон вне круга. `Ctrl + Enter` перерисовывает сразу, экспорт доступен по одной странице (`PNG`) или архивом (`ZIP`) в масштабе `1×`, `2×` и `3×`.

</details>

## Шрифты и структура

В комплекте идёт гарнитура **Medeo** (`Sans`, `Serif`, `Mono`) от DNF Studio по лицензии SIL OFL 1.1 ([DNFDEVS/medeo-font](https://github.com/DNFDEVS/medeo-font)). Перед вёрсткой приложение дожидается `document.fonts.load()`, чтобы ширина текста считалась по реальным метрикам Medeo.

```text
index.html            разметка интерфейса
styles.css            тёмная тема с зелёным акцентом
js/                   парсер Markdown, укладка по хорде, MathJax, canvas-рендер
vendor/               полный бандл MathJax, JSZip, шрифты Medeo
tests/smoke.mjs       Playwright-тест 25 формул и генерации без сети
assets/               баннер, иконка и скриншоты
Круг.bat              запуск на Windows
```

## Проверка и ограничения

```bash
npm ci
npx playwright install chromium
npm test
```

Тест поднимает локальный сервер, блокирует внешние запросы и проверяет рендер 25 расширений TeX. Из ограничений: GIF и SVG рисуются как статичное изображение (первый кадр), слишком высокие таблицы сжимаются в одну страницу, а введённый текст живёт только в текущей вкладке.

Код под лицензией **MIT** ([LICENSE](LICENSE)), сторонние компоненты перечислены в [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md), правила участия в [CONTRIBUTING.md](CONTRIBUTING.md), политика безопасности в [SECURITY.md](SECURITY.md).
