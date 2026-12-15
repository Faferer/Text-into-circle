<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/Русский-16a34a?style=flat-square" alt="Русский"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/English-1b1b29?style=flat-square" alt="English"></a>
</p>

<p align="center">
  <img src="assets/readme-banner.png" alt="Круг: текст и Markdown в круглые PNG" width="100%">
</p>

<p align="center"><strong>Превращает текст и Markdown в круглые PNG-картинки.</strong></p>
<p align="center">Текст обтекает круг, формулы рендерит MathJax, лишнее переносится на следующую страницу. Один статический сайт, работает офлайн.</p>

<p align="center">
  <a href="https://faferer.github.io/Text-into-circle/"><img src="https://img.shields.io/badge/GitHub%20Pages-открыть-16a34a?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/Faferer/Text-into-circle/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Faferer/Text-into-circle/ci.yml?branch=main&style=for-the-badge&logo=github&label=Tests&labelColor=14141f&color=16a34a" alt="CI Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-1b1b29?style=for-the-badge&labelColor=14141f" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-1b1b29?style=for-the-badge&logo=javascript&logoColor=white&labelColor=14141f" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/Offline-no%20CDN-1b1b29?style=for-the-badge&labelColor=14141f" alt="Offline">
  <a href="https://github.com/Faferer/Text-into-circle/issues/new/choose"><img src="https://img.shields.io/badge/Issues-open-1b1b29?style=for-the-badge&logo=github&logoColor=white&labelColor=14141f" alt="Issues"></a>
  <a href="https://boosty.to/faferer"><img src="https://img.shields.io/badge/Boosty-поддержать-1b1b29?style=for-the-badge&logo=boosty&logoColor=white&labelColor=14141f" alt="Boosty"></a>
</p>

> **Круг** работает как статическая веб-страница: вставьте текст или загрузите `.md`, приложение уложит содержимое внутрь круга и отдаст готовый PNG. Файлы обрабатываются локально в браузере и никуда не отправляются.

> [!TIP]
> Онлайн-версия доступна на **[faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/)**. Для полностью автономной работы скачайте репозиторий и откройте `index.html` или `Круг.bat`.

## Содержание

- [Скриншоты](#скриншоты)
- [Возможности](#возможности)
- [Формулы](#формулы)
- [Быстрый старт](#быстрый-старт)
- [Поддерживаемый Markdown](#поддерживаемый-markdown)
- [Настройки и управление](#настройки-и-управление)
- [Шрифты](#шрифты)
- [Структура проекта](#структура-проекта)
- [Разработка и тесты](#разработка-и-тесты)
- [Ограничения](#ограничения)
- [Лицензия и поддержка](#лицензия-и-поддержка)

## Скриншоты

| Интерфейс | Готовая страница |
|---|---|
| ![Интерфейс](assets/screenshot-app.png) | ![Круглая страница](assets/screenshot-circle.png) |

## Возможности

Приложение разбирает Markdown целиком: заголовки, жирный, курсив, зачёркивание, код, списки с чек-боксами, цитаты, таблицы, картинки с подписями и разделители. Строки укладываются по хорде круга, таблицы и картинки вписываются как прямоугольники, а текст, который не поместился, автоматически уходит на следующую страницу.

Встроенный MathJax рендерит инлайн-формулы (`$E = mc^2$`) и выключные блоки (`$$\int_0^1 x^2\,dx$$`) в SVG-пути и рисует их на canvas. Расширения `mhchem` (`\ce{H2O}`), `boldsymbol`, `cancel`, `color`, `bbox`, `unicode`, `physics` и `mathtools` уже включены в локальный бандл.

Можно перетащить в окно `.md`, `.markdown`, `.txt`, отдельные картинки, `.zip`-архив или папку целиком. Картинки из Markdown ищутся по имени файла, поэтому путь вроде `images/photo.png` менять не нужно. Готовые страницы скачиваются по одной в PNG или общим ZIP-архивом в масштабе `1×`, `2×` или `3×`.

Всё необходимое (MathJax, JSZip, шрифты) лежит в `vendor/`, поэтому сайт не делает ни одного запроса к CDN и работает по `file://`, на GitHub Pages и в локальной сети.

## Формулы

```markdown
Инлайн: $E = mc^2$ и $\zeta = \frac{\eta U_0}{\varepsilon\varepsilon_0}$

Блок:

$$ \int_0^1 x^2\,dx = \frac{1}{3} $$

Химия и правки: $\ce{H2O}$, $\cancel{x}$, $\boldsymbol{v}$, $\textcolor{#34d399}{y}$
```

В `vendor/tex-svg.js` лежит полный бандл MathJax (`tex-svg-full.js`). Все TeX-пакеты уже внутри этого файла: MathJax не пытается докачивать расширения из сети, поэтому формулы стабильно работают на GitHub Pages и без интернета. Если формулу не удаётся разобрать, приложение выводит её исходный текст `$...$` и продолжает рендер страницы.

## Быстрый старт

1. **В браузере:** откройте [faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/).
2. **На Windows офлайн:** скачайте репозиторий и запустите `Круг.bat`, он откроет `index.html` в браузере по умолчанию.
3. **На другой ОС:** скачайте репозиторий и откройте `index.html` напрямую, сборка и сервер не нужны.

## Поддерживаемый Markdown

| Разметка | Результат |
|---|---|
| `# …` … `###### …` | Заголовки с уменьшением кегля |
| `**жирный**`, `*курсив*`, `~~зачёркнутый~~` | Выделение текста |
| `` `код` `` и блоки ```` ``` ```` | Моноширинный шрифт с подложкой |
| `- пункт`, `1. пункт`, `- [x] задача` | Списки и чек-боксы |
| `> цитата` | Цитата с вертикальной чертой |
| `\| таблица \|` | Таблица с подгонкой ширины колонок |
| `$E=mc^2$`, `$$\int_0^1$$` | Формулы (MathJax в SVG на canvas) |
| `![alt](file.png)` | Картинка с подписью |
| `---` | Горизонтальный разделитель |

## Настройки и управление

На панели слева меняются диаметр (`240–1200 px`), кегль, интерлиньяж, внутренний отступ, толщина рамки, четыре цвета (текст, фон, рамка, акцент), гарнитура (`Medeo Sans`, `Medeo Serif`, `Medeo Mono`), выравнивание (`по центру`, `по ширине`, `по левому краю`) и прозрачный фон за пределами круга.

Настройки применяются автоматически, `Ctrl + Enter` принудительно запускает генерацию. Под каждой страницей есть кнопка скачивания одного PNG, сверху справа доступна выгрузка всех страниц в `ZIP`.

## Шрифты

В комплект входит гарнитура **Medeo** (`Sans`, `Serif`, `Mono`) от DNF Studio под лицензией SIL OFL 1.1: [DNFDEVS/medeo-font](https://github.com/DNFDEVS/medeo-font). Файлы лежат в `vendor/fonts/` и подключаются через `vendor/medeo.css`. Перед раскладкой приложение дожидается загрузки начертаний через `document.fonts.load()` и сбрасывает кэш метрик, чтобы `measureText` считал ширину именно по Medeo.

## Структура проекта

```text
index.html            интерфейс и подключение скриптов
styles.css            оформление (тёмная тема с зелёным акцентом)
js/markdown.js        парсер Markdown
js/measure.js         измерение текста, формулы MathJax, загрузка картинок
js/blocks.js          блоки: списки, таблицы, код, картинки
js/layout.js          укладка по кругу (переносы по хорде)
js/render.js          отрисовка страниц на canvas
js/files.js           хранилище загруженных файлов (.md, .zip, папки)
js/app.js             состояние, превью, экспорт
assets/               баннер, иконка и скриншоты для README
vendor/               полный бандл MathJax, JSZip, шрифты Medeo
tests/smoke.mjs       Playwright-проверка формул и генерации
.github/              шаблоны issue и PR, FUNDING.yml, CI
Круг.bat              быстрый запуск на Windows
```

## Разработка и тесты

Проект работает без сборщика. Чтобы прогнать проверку формул и генерации в headless Chromium:

```bash
npm ci
npx playwright install chromium
npm test
```

Тест поднимает локальный HTTP-сервер, блокирует внешние запросы и проверяет, что все 25 тестовых формул TeX рендерятся без сетевых обращений и ошибок в консоли.

## Ограничения

- Поддерживается синтаксис TeX из стандартного набора MathJax; неподдерживаемые команды остаются обычным текстом.
- GIF и SVG вставляются как обычные статичные изображения (первый кадр).
- Очень длинные таблицы сжимаются по кеглю, чтобы уместиться на одной странице.
- Текст хранится только в текущей вкладке браузера и не сохраняется между перезагрузками.

## Лицензия и поддержка

Код распространяется по лицензии **MIT** (см. [LICENSE](LICENSE)), сторонние библиотеки и их лицензии перечислены в [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Правила участия описаны в [CONTRIBUTING.md](CONTRIBUTING.md), политика безопасности в [SECURITY.md](SECURITY.md).

Вопросы и баги принимаются в [GitHub Issues](https://github.com/Faferer/Text-into-circle/issues), поддержать автора можно на [Boosty](https://boosty.to/faferer).
