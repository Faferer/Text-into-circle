<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/Русский-1b1b29?style=flat-square" alt="Русский"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/English-16a34a?style=flat-square" alt="English"></a>
</p>

<p align="center">
  <img src="assets/readme-banner.png" alt="Krug: text and Markdown to round PNGs" width="100%">
</p>

<p align="center"><strong>Turns text and Markdown into round PNG images.</strong></p>
<p align="center">Chord-wrapped circle layout, MathJax formulas, automatic pagination, single static site that works offline.</p>

<p align="center">
  <a href="https://faferer.github.io/Text-into-circle/"><img src="https://img.shields.io/badge/GitHub%20Pages-open-16a34a?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/Faferer/Text-into-circle/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Faferer/Text-into-circle/ci.yml?branch=main&style=for-the-badge&logo=github&label=Tests&labelColor=14141f&color=16a34a" alt="CI Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-1b1b29?style=for-the-badge&labelColor=14141f" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-1b1b29?style=for-the-badge&logo=javascript&logoColor=white&labelColor=14141f" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/Offline-no%20CDN-1b1b29?style=for-the-badge&labelColor=14141f" alt="Offline">
  <a href="https://github.com/Faferer/Text-into-circle/issues/new/choose"><img src="https://img.shields.io/badge/Issues-open-1b1b29?style=for-the-badge&logo=github&logoColor=white&labelColor=14141f" alt="Issues"></a>
  <a href="https://boosty.to/faferer"><img src="https://img.shields.io/badge/Boosty-support-1b1b29?style=for-the-badge&logo=boosty&logoColor=white&labelColor=14141f" alt="Boosty"></a>
</p>

> **Krug** is a single static web page: paste text or load a `.md` file, and it lays out your content inside a circle and exports ready PNG pages. Files stay in your browser and are never uploaded.

> [!TIP]
> Try it online at **[faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/)**. For offline use, download the repository and open `index.html` (or `Круг.bat` on Windows).

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Formulas](#formulas)
- [Quick start](#quick-start)
- [Supported Markdown](#supported-markdown)
- [Settings and controls](#settings-and-controls)
- [Fonts](#fonts)
- [Project layout](#project-layout)
- [Development and tests](#development-and-tests)
- [Limitations](#limitations)
- [License and support](#license-and-support)

## Screenshots

| UI | Generated page |
|---|---|
| ![UI](assets/screenshot-app.png) | ![Round page](assets/screenshot-circle.png) |

## Features

The parser supports headings, bold, italic, strikethrough, inline code, code blocks, lists and task lists, blockquotes, tables, captioned images, and dividers. Lines fill each circle chord by chord, tables and images fit inside rectangular bounds, and overflow moves to the next page automatically.

Bundled MathJax renders inline (`$E = mc^2$`) and display (`$$\int_0^1 x^2\,dx$$`) TeX formulas into SVG paths drawn directly on canvas. Extensions such as `mhchem` (`\ce{H2O}`), `boldsymbol`, `cancel`, `color`, `bbox`, `unicode`, `physics`, and `mathtools` are included locally.

You can drag and drop `.md`, `.markdown`, `.txt`, images, `.zip` archives, or entire folders. Image references resolve by file name, so relative folders like `images/photo.png` do not break loading. Pages export individually as PNG or together as a ZIP at `1×`, `2×`, or `3×` scale.

All dependencies (MathJax, JSZip, Medeo fonts) sit in `vendor/`, with zero CDN requests and zero backend. It runs over `file://`, on GitHub Pages, or on any LAN static host.

## Formulas

```markdown
Inline: $E = mc^2$ and $\zeta = \frac{\eta U_0}{\varepsilon\varepsilon_0}$

Display:

$$ \int_0^1 x^2\,dx = \frac{1}{3} $$

Chemistry and edits: $\ce{H2O}$, $\cancel{x}$, $\boldsymbol{v}$, $\textcolor{#34d399}{y}$
```

`vendor/tex-svg.js` holds the full MathJax bundle (`tex-svg-full.js`) with all TeX packages baked in, so MathJax never attempts network fetches for extensions on GitHub Pages or offline. Unparseable expressions stay as raw `$...$` text without breaking page rendering.

## Quick start

1. **Online:** open [faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/).
2. **Windows offline:** download the repository and run `Круг.bat` to launch `index.html` in your default browser.
3. **Any other OS:** download the repository and open `index.html` directly; no build step or local server is needed.

## Supported Markdown

| Syntax | Result |
|---|---|
| `# …` … `###### …` | Headings with scaled font size |
| `**bold**`, `*italic*`, `~~strike~~` | Text emphasis |
| `` `code` `` and ```` ``` ```` blocks | Monospace with background pill |
| `- item`, `1. item`, `- [x] task` | Lists and checkboxes |
| `> quote` | Quote with vertical accent bar |
| `\| table \|` | Table with fitted column widths |
| `$E=mc^2$`, `$$\int_0^1$$` | Formulas (MathJax to SVG on canvas) |
| `![alt](file.png)` | Captioned image |
| `---` | Horizontal divider |

## Settings and controls

The sidebar lets you adjust diameter (`240–1200 px`), font size, line height, padding, border width, four colors (text, background, border, accent), typeface (`Medeo Sans`, `Medeo Serif`, `Medeo Mono`), alignment (`center`, `justify`, `left`), and transparent background outside the circle.

Changes regenerate automatically; `Ctrl + Enter` triggers generation immediately. Each page has a `PNG` button underneath, and the top bar exports all pages as a `ZIP` archive.

## Fonts

Includes the **Medeo** family (`Sans`, `Serif`, `Mono`) by DNF Studio under SIL OFL 1.1: [DNFDEVS/medeo-font](https://github.com/DNFDEVS/medeo-font). Files live in `vendor/fonts/` and load via `vendor/medeo.css`. Before layout begins, the app waits for `document.fonts.load()` and resets cached metrics so `measureText` matches the rendered glyphs.

## Project layout

```text
index.html            UI and script includes
styles.css            dark theme styling with green accent
js/markdown.js        Markdown parser
js/measure.js         text metrics, MathJax formulas, image loading
js/blocks.js          lists, tables, code, images
js/layout.js          circle layout (chord wrapping)
js/render.js          canvas page rendering
js/files.js           uploaded file storage
js/app.js             state, preview, export
assets/               README banner, icon and screenshots
vendor/               full MathJax bundle, JSZip, Medeo fonts
tests/smoke.mjs       Playwright formula and generation test
.github/              issue and PR templates, FUNDING.yml, CI
Круг.bat              Windows launcher
```

## Development and tests

There is no build step. To verify formulas and rendering in headless Chromium:

```bash
npm ci
npx playwright install chromium
npm test
```

The test starts a local HTTP server, blocks all external requests, and checks that 25 TeX formulas render with zero console errors or network requests.

## Limitations

- Math supports standard MathJax TeX syntax; unknown commands remain as raw text.
- GIFs and SVGs render as static images (first frame).
- Very tall tables scale down to fit one page rather than splitting across pages.
- Current text lives in the active browser tab only and is not saved across reloads.

## License and support

Licensed under **MIT** (see [LICENSE](LICENSE)). Third-party components are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Contribution guidelines are in [CONTRIBUTING.md](CONTRIBUTING.md), security reporting in [SECURITY.md](SECURITY.md).

Bug reports and feature requests belong in [GitHub Issues](https://github.com/Faferer/Text-into-circle/issues). Optional support via [Boosty](https://boosty.to/faferer).
