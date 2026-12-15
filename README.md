<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/🇷🇺%20Русский-16a34a?style=flat-square" alt="Русский"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇬🇧%20English-1f2937?style=flat-square" alt="English"></a>
</p>

<p align="center">
  <img src="assets/readme-banner.svg" alt="Круг — текст и Markdown в круглые PNG" width="100%">
</p>

<p align="center"><strong>Превращает текст и Markdown в круглые PNG-картинки.</strong></p>
<p align="center">Текст плавно обтекает круг · формулы MathJax · лишнее уезжает на следующую страницу · один статический сайт, работает офлайн.</p>

<p align="center">
  <a href="https://faferer.github.io/Text-into-circle/"><img src="https://img.shields.io/badge/GitHub%20Pages-открыть-16a34a?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/Faferer/Text-into-circle/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Faferer/Text-into-circle/ci.yml?branch=main&style=for-the-badge&logo=github&label=Tests" alt="CI Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-f7df1e?style=for-the-badge&logo=javascript&logoColor=000" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/MathJax-3.2.2-0f172a?style=for-the-badge" alt="MathJax 3.2.2">
  <img src="https://img.shields.io/badge/Offline-no%20CDN-16a34a?style=for-the-badge" alt="Offline">
</p>

<p align="center">
  <a href="README.en.md"><img src="https://img.shields.io/badge/%F0%9F%87%AC%F0%9F%87%A7_English-1f2937?style=for-the-badge" alt="English README"></a>
  <a href="https://github.com/Faferer/Text-into-circle/issues/new/choose"><img src="https://img.shields.io/badge/%F0%9F%90%9B_Issue-334155?style=for-the-badge&logo=github&logoColor=white" alt="Issue"></a>
  <a href="https://boosty.to/faferer"><img src="https://img.shields.io/badge/Boosty-%D0%9F%D0%BE%D0%B4%D0%B4%D0%B5%D1%80%D0%B6%D0%B0%D1%82%D1%8C-F15F2C?style=for-the-badge&logo=boosty&logoColor=white" alt="Boosty"></a>
</p>

> **Круг** — не редактор и не онлайн-сервис, а один статический сайт: вставьте текст или
> загрузите `.md`, приложение уложит его внутрь круга и отдаст готовый PNG. Файлы
> обрабатываются прямо в браузере и никуда не отправляются.

> [!TIP]
> Быстрее всего попробовать онлайн: **[faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/)**.
> Для полностью офлайн-работы скачайте репозиторий и откройте `index.html` или `Круг.bat`.

## Скриншоты

| Интерфейс | Готовая страница |
|---|---|
| ![Интерфейс](assets/screenshot-app.png) | ![Круглая страница](assets/screenshot-circle.png) |

## Возможности

- **Markdown целиком.** Заголовки, жирный, курсив, зачёркивание, инлайн-код и блоки кода,
  списки и чек-боксы, цитаты, таблицы, картинки с подписями и разделители.
- **Формулы TeX.** Инлайн `$E = mc^2$` и блочные `$$\int_0^1 x^2\,dx$$` рендерятся через
  MathJax 3.2.2 в SVG-пути и вставляются в canvas. Поддержка `\ce{H2O}`, `\boldsymbol`,
  `\cancel`, `\color`, `\bbox`, `\unicode` и других расширений уже в комплекте.
- **Укладка по кругу.** Строки заполняются по хорде, картинки и таблицы вписываются как
  прямоугольники, а всё, что не поместилось, автоматически переносится на следующую страницу.
- **Файлы и папки.** Перетащите `.md`, `.markdown`, `.txt`, картинки, `.zip` или целую папку.
  Картинка из Markdown находится по имени файла — путь `images/photo.png` не обязателен.
- **Гибкая настройка.** Диаметр 240–1200 px, кегль, интерлиньяж, отступ, рамка, четыре цвета,
  гарнитура Medeo Sans / Serif / Mono, выравнивание и прозрачный фон вне круга.
- **Экспорт.** Скачивание PNG по одной странице и архивом ZIP; масштаб 1×, 2× или 3×.
- **Полностью офлайн.** MathJax, JSZip и шрифты лежат в `vendor/`: ни одного запроса к CDN,
  телеметрии и сервера. Работает по `file://`, на GitHub Pages и в домашней сети.
- **Живое превью.** Настройки применяются автоматически, `Ctrl + Enter` запускает генерацию.

## Формулы

```markdown
Инлайн: $E = mc^2$ и $\zeta = \frac{\eta U_0}{\varepsilon\varepsilon_0}$

Блок:

$$ \int_0^1 x^2\,dx = \frac{1}{3} $$

Химия и правки: $\ce{H2O}$, $\cancel{x}$, $\boldsymbol{v}$, $\textcolor{#e94560}{y}$
```

В `vendor/tex-svg.js` лежит полный бандл MathJax 3.2.2 (`tex-svg-full.js`). Все TeX-пакеты
(`ams`, `boldsymbol`, `mhchem`, `cancel`, `color`, `bbox`, `unicode`, `physics`, `mathtools`
и остальные) уже внутри файла: MathJax не пытается докачивать расширения с CDN, поэтому
формулы не ломаются на GitHub Pages и работают без интернета. Если формула всё же не
разбирается, приложение показывает её исходный текст `$...$`, не прерывая генерацию.

## Быстрый старт

**Онлайн:** откройте [faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/).

**Windows:** двойной клик по `Круг.bat` — откроется браузер по умолчанию.

**Вручную:** скачайте репозиторий и откройте `index.html` в любом современном браузере.
Сборка и установка не нужны: это статический HTML, CSS и JavaScript.

## Что можно загрузить

- **`.md` / `.markdown` / `.txt`** — текст с разметкой;
- **картинки** (`![подпись](файл.png)`) — подхватываются по имени файла;
- **`.zip`** — архив с `.md` и картинками внутри;
- **папку целиком** — кнопка «Папка» или перетаскивание.

Если в Markdown написано `![схема](images/dees.png)`, достаточно, чтобы файл с таким именем
был среди загруженных — путь искать не нужно.

## Поддерживаемый Markdown

| Разметка | Что делает |
|---|---|
| `# …` … `###### …` | заголовки (с уменьшением кегля) |
| `**жирный**`, `*курсив*`, `~~зачёркнутый~~` | выделение |
| `` `код` `` и блоки ```` ``` ```` | моноширинный, с подложкой |
| `- пункт`, `1. пункт`, `- [x] задача` | списки и чек-боксы |
| `> цитата` | с вертикальной чертой |
| `\| таблица \|` | таблица с подгонкой колонок |
| `$E=mc^2$`, `$$\int_0^1$$` | формулы (MathJax → SVG → canvas) |
| `![alt](file.png)` | картинка с подписью |
| `---` | разделитель |

## Настройки

- диаметр, кегль, интерлиньяж, отступ, рамка;
- цвета текста, фона, рамки и акцента;
- гарнитура: Medeo Sans / Medeo Serif / Medeo Mono;
- выравнивание: по центру / по ширине / по левому краю;
- прозрачный фон вне круга;
- экспорт в 1×, 2× или 3×.

## Шрифты

В комплекте — гарнитура **Medeo** (Sans, Serif, Mono) от DNF Studio, лицензия
SIL Open Font License 1.1: [DNFDEVS/medeo-font](https://github.com/DNFDEVS/medeo-font).

Файлы лежат в `vendor/fonts/`, подключены через `vendor/medeo.css`. Это вариативные WOFF2:
один файл покрывает веса 100–900, курсив — отдельным файлом. Sans и Mono поддерживают
кириллицу и латиницу.

Перед раскладкой приложение догружает начертания через `document.fonts.load()` и сбрасывает
кэш метрик. Без этого `measureText` считал бы по фолбэку, а рисовал бы уже Medeo — буквы
наезжали бы друг на друга.

## Управление

- `Ctrl + Enter` — сгенерировать;
- настройки применяются автоматически при изменении;
- `PNG` под каждой страницей — скачать одну;
- `Скачать всё (ZIP)` — все страницы архивом.

## Структура

```text
index.html            интерфейс и подключение скриптов
styles.css            оформление
js/markdown.js        парсер Markdown
js/measure.js         измерение текста, формулы MathJax, загрузка картинок
js/blocks.js          блоки: списки, таблицы, код, картинки
js/layout.js          укладка по кругу (переносы по хорде)
js/render.js          отрисовка страниц на canvas
js/files.js           хранилище загруженных файлов
js/app.js             состояние, превью, экспорт
assets/               баннер, иконка и скриншоты для README
vendor/               MathJax (полный SVG-бандл), JSZip, шрифты Medeo
tests/smoke.mjs       Playwright-проверка формул и генерации
.github/              шаблоны issue и PR, FUNDING.yml
Круг.bat              запуск на Windows
```

## Разработка и тесты

Приложение не требует сборки. Для проверки формул и генерации в headless Chromium:

```bash
npm ci
npx playwright install chromium
npm test
```

Тест открывает `index.html` через локальный HTTP-сервер, проверяет, что все TeX-расширения
рендерятся без внешних запросов и ошибок консоли, затем генерирует страницу с формулами.

## Ограничения

- Математика поддерживает синтаксис TeX, который понимает MathJax; формулы с
  неподдерживаемыми командами остаются как исходный текст.
- Гифки и SVG-картинки вставляются как обычные изображения (первый кадр).
- Очень длинные таблицы сжимаются по кеглю, а не разрываются между страницами.
- Приложение не сохраняет проекты между перезагрузками: текст живёт только в текущей вкладке.

## Лицензия и зависимости

Код проекта распространяется по лицензии **MIT** — см. [LICENSE](LICENSE).
Сторонние компоненты и их лицензии перечислены в
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
Правила участия — в [CONTRIBUTING.md](CONTRIBUTING.md), сообщения об уязвимостях — в
[SECURITY.md](SECURITY.md).

## Поддержать

- [Boosty](https://boosty.to/faferer)
- [GitHub Issues](https://github.com/Faferer/Text-into-circle/issues)
