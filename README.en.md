<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/🇷🇺%20Русский-16a34a?style=flat-square" alt="Русский"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/🇬🇧%20English-1f2937?style=flat-square" alt="English"></a>
</p>

<p align="center">
  <img src="assets/readme-banner.svg" alt="Krug — text and Markdown to round PNGs" width="100%">
</p>

<p align="center"><strong>Turns text and Markdown into round PNG images.</strong></p>
<p align="center">Text wraps smoothly around a circle · MathJax formulas · overflow flows to the next page · one static site, fully offline.</p>

<p align="center">
  <a href="https://faferer.github.io/Text-into-circle/"><img src="https://img.shields.io/badge/GitHub%20Pages-open-16a34a?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/Faferer/Text-into-circle/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Faferer/Text-into-circle/ci.yml?branch=main&style=for-the-badge&logo=github&label=Tests" alt="CI Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-f7df1e?style=for-the-badge&logo=javascript&logoColor=000" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/MathJax-3.2.2-0f172a?style=for-the-badge" alt="MathJax 3.2.2">
  <img src="https://img.shields.io/badge/Offline-no%20CDN-16a34a?style=for-the-badge" alt="Offline">
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/%F0%9F%87%B7%F0%9F%87%BA_Русский-16a34a?style=for-the-badge" alt="Русский"></a>
  <a href="https://github.com/Faferer/Text-into-circle/issues/new/choose"><img src="https://img.shields.io/badge/%F0%9F%90%9B_Issue-334155?style=for-the-badge&logo=github&logoColor=white" alt="Issue"></a>
  <a href="https://boosty.to/faferer"><img src="https://img.shields.io/badge/Boosty-Support-F15F2C?style=for-the-badge&logo=boosty&logoColor=white" alt="Boosty"></a>
</p>

> **Krug** is not an editor or a SaaS — it is a single static site. Paste text or load a
> `.md` file, the app lays it out inside a circle and gives you a ready PNG. Files stay in
> your browser and are never uploaded.

> [!TIP]
> Try it online: **[faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/)**.
> For offline use, download the repository and open `index.html` (or `Круг.bat` on Windows).

## Screenshots

| UI | Generated page |
|---|---|
| ![UI](assets/screenshot-app.png) | ![Round page](assets/screenshot-circle.png) |

## Features

- **Full Markdown.** Headings, bold, italic, strikethrough, inline code and code blocks,
  lists and task lists, quotes, tables, captioned images and horizontal rules.
- **TeX formulas.** Inline `$E = mc^2$` and display `$$\int_0^1 x^2\,dx$$` are rendered by
  MathJax 3.2.2 into SVG paths and drawn onto the canvas. `\ce{H2O}`, `\boldsymbol`,
  `\cancel`, `\color`, `\bbox`, `\unicode` and other extensions are bundled.
- **Circle layout.** Lines fill the circle chord by chord, images and tables fit as
  rectangles, and anything that does not fit flows onto the next page automatically.
- **Files and folders.** Drag and drop `.md`, `.markdown`, `.txt`, images, `.zip` archives or
  a whole folder. Markdown image paths resolve by file name, so `images/photo.png` is optional.
- **Tunable style.** Diameter 240–1200 px, font size, line height, padding, border, four
  colors, Medeo Sans / Serif / Mono, alignment and transparent background outside the circle.
- **Export.** Download individual PNG pages or all pages as a ZIP; 1×, 2× or 3× scale.
- **Fully offline.** MathJax, JSZip and fonts live in `vendor/`: no CDN requests, no
  telemetry, no server. Works from `file://`, on GitHub Pages and on a local network.
- **Live preview.** Settings apply automatically; `Ctrl + Enter` regenerates.

## Formulas

```markdown
Inline: $E = mc^2$ and $\zeta = \frac{\eta U_0}{\varepsilon\varepsilon_0}$

Display:

$$ \int_0^1 x^2\,dx = \frac{1}{3} $$

Chemistry and edits: $\ce{H2O}$, $\cancel{x}$, $\boldsymbol{v}$, $\textcolor{#e94560}{y}$
```

`vendor/tex-svg.js` is the full MathJax 3.2.2 bundle (`tex-svg-full.js`). Every TeX package
(`ams`, `boldsymbol`, `mhchem`, `cancel`, `color`, `bbox`, `unicode`, `physics`, `mathtools`
and the rest) is already inside, so MathJax never tries to fetch extensions from a CDN —
formulas work offline and on GitHub Pages. If a formula still cannot be parsed, the app
keeps its raw `$...$` text and continues rendering the page.

## Quick start

**Online:** open [faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/).

**Windows:** double-click `Круг.bat` to open the default browser.

**Manual:** download the repository and open `index.html` in any modern browser. No build or
installation step is needed: it is plain HTML, CSS and JavaScript.

## Supported Markdown

| Syntax | Result |
|---|---|
| `# …` … `###### …` | headings (scaled font size) |
| `**bold**`, `*italic*`, `~~strike~~` | emphasis |
| `` `code` `` and ```` ``` ```` blocks | monospace with background |
| `- item`, `1. item`, `- [x] task` | lists and checkboxes |
| `> quote` | vertical accent bar |
| `\| table \|` | table with fitted columns |
| `$E=mc^2$`, `$$\int_0^1$$` | formulas (MathJax → SVG → canvas) |
| `![alt](file.png)` | captioned image |
| `---` | divider |

## Settings

- diameter, font size, line height, padding, border width;
- text, background, border and accent colors;
- typeface: Medeo Sans / Medeo Serif / Medeo Mono;
- alignment: center / justify / left;
- transparent background outside the circle;
- export scale 1×, 2× or 3×.

## Fonts

Bundled typeface: **Medeo** (Sans, Serif, Mono) by DNF Studio under SIL Open Font License
1.1: [DNFDEVS/medeo-font](https://github.com/DNFDEVS/medeo-font). Files live in
`vendor/fonts/` and are connected through `vendor/medeo.css`.

## Controls

- `Ctrl + Enter` — generate;
- settings apply automatically when changed;
- `PNG` under a page — download one page;
- `Скачать всё (ZIP)` — download all pages as an archive.

## Project layout

```text
index.html            UI and script includes
styles.css            styling
js/markdown.js        Markdown parser
js/measure.js         text metrics, MathJax formulas, image loading
js/blocks.js          lists, tables, code, images
js/layout.js          circle layout (chord wrapping)
js/render.js          canvas page rendering
js/files.js           uploaded file storage
js/app.js             state, preview, export
assets/               README banner, icon and screenshots
vendor/               MathJax (full SVG bundle), JSZip, Medeo fonts
tests/smoke.mjs       Playwright formula and generation test
.github/              issue and PR templates, FUNDING.yml
Круг.bat              Windows launcher
```

## Development and tests

There is no build step. To verify formulas and rendering in headless Chromium:

```bash
npm ci
npx playwright install chromium
npm test
```

The test serves `index.html` over local HTTP, checks that all TeX extensions render without
external requests or console errors, then generates a page with formulas.

## Limitations

- Math supports the TeX syntax that MathJax understands; unsupported commands stay as raw text.
- GIFs and SVGs are inserted as regular images (first frame).
- Very long tables shrink to fit instead of splitting across pages.
- Projects are not persisted between reloads: text lives only in the current tab.

## License and credits

Code is released under the **MIT** license — see [LICENSE](LICENSE). Third-party components
and their licenses are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution rules and [SECURITY.md](SECURITY.md)
for vulnerability reports.

## Support

- [Boosty](https://boosty.to/faferer)
- [GitHub Issues](https://github.com/Faferer/Text-into-circle/issues)
