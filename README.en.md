<p align="center">
  <img src="assets/readme-banner.png" alt="Krug: text and Markdown to round PNGs" width="100%">
</p>

<p align="center">
  <a href="README.md">Русский</a> · <strong>English</strong> · <a href="https://faferer.github.io/Text-into-circle/">Open online</a> · <a href="https://github.com/Faferer/Text-into-circle/issues">Issues</a> · <a href="https://boosty.to/faferer">Boosty</a>
</p>

<p align="center">
  <a href="https://faferer.github.io/Text-into-circle/"><img src="https://img.shields.io/badge/GitHub%20Pages-online-16a34a?style=flat-square&labelColor=080d0b" alt="GitHub Pages"></a>
  <a href="https://github.com/Faferer/Text-into-circle/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Faferer/Text-into-circle/ci.yml?branch=main&style=flat-square&label=tests&labelColor=080d0b&color=16a34a" alt="CI Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0d1612?style=flat-square&labelColor=080d0b" alt="MIT License"></a>
</p>

Static web app that lays out text and Markdown inside a circle and exports ready PNG pages. Everything runs locally in your browser with no backend, no CDN requests, and no file uploads: try **[faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/)** or open `index.html` offline.

<table>
  <tr>
    <td width="66%" align="center">
      <img src="assets/screenshot-app.png" alt="Krug UI">
    </td>
    <td width="34%" align="center">
      <img src="assets/screenshot-circle.png" alt="Generated round PNG">
    </td>
  </tr>
</table>

## How it works

Lines wrap along circle chords, tables and images fit inside rectangular bounds, and overflow spills cleanly onto the next page. TeX expressions (`$E = mc^2$`, `$$\int_0^1 x^2\,dx$$`, `\ce{H2O}`, `\cancel{x}`) render through the bundled full MathJax SVG package (`vendor/tex-svg.js`) straight onto canvas with zero network calls.

Drag and drop `.md`, `.markdown`, `.txt`, standalone images, `.zip` archives, or entire folders. Image links in Markdown resolve by file name, so relative paths like `images/photo.png` work without editing.

## Quick start

- **Online:** [faferer.github.io/Text-into-circle](https://faferer.github.io/Text-into-circle/).
- **Windows offline:** download the repository and run `Круг.bat`.
- **Other OS:** open `index.html` directly in any modern browser; no build step required.

<details>
<summary>Supported Markdown, settings, and controls</summary>

| Syntax | Output |
|---|---|
| `# …` … `###### …` | Headings with scaled sizes |
| `**bold**`, `*italic*`, `~~strike~~` | Emphasis |
| `` `code` `` and ```` ``` ```` blocks | Monospace with tinted background |
| `- item`, `1. item`, `- [x] task` | Lists and task checkboxes |
| `> quote` | Vertical accent quote bar |
| `\| table \|` | Auto-fitted table columns |
| `$E=mc^2$`, `$$\int_0^1$$` | MathJax SVG formulas on canvas |
| `![alt](file.png)` | Captioned image |
| `---` | Divider |

Sidebar controls: diameter (`240–1200 px`), font size, line height, padding, border, four color pickers, typeface (`Medeo Sans`, `Medeo Serif`, `Medeo Mono`), alignment, and transparent outer background. `Ctrl + Enter` forces redraw; export individual `PNG` files or a `ZIP` archive at `1×`, `2×`, or `3×`.

</details>

## Fonts and layout

Bundled with the **Medeo** family (`Sans`, `Serif`, `Mono`) by DNF Studio under SIL OFL 1.1 ([DNFDEVS/medeo-font](https://github.com/DNFDEVS/medeo-font)). Before measuring text, the app awaits `document.fonts.load()` so canvas metrics match the rendered glyphs.

```text
index.html            UI markup
styles.css            dark theme with emerald green accent
js/                   Markdown parser, chord layout, MathJax, canvas render
vendor/               full MathJax bundle, JSZip, Medeo fonts
tests/smoke.mjs       Playwright offline check for 25 TeX formulas
assets/               banner, icon, screenshots
Круг.bat              Windows launcher
```

## Tests and limitations

```bash
npm ci
npx playwright install chromium
npm test
```

The smoke test serves `index.html` locally, aborts any external request, and renders 25 TeX extensions. Animated GIFs and SVGs render as static first frames, tall tables scale to fit a single page, and entered text is kept only in the active tab.

MIT License ([LICENSE](LICENSE)). Third-party notices in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md), contributing in [CONTRIBUTING.md](CONTRIBUTING.md), security in [SECURITY.md](SECURITY.md).
