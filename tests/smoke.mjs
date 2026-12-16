import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

const FORMULAS = [
  ['basic', 'E=mc^2'],
  ['ams', '\\begin{align} a &= b \\\\ c &= d \\end{align}'],
  ['boldsymbol', '\\boldsymbol{x}'],
  ['cancel', '\\cancel{x}'],
  ['color', '\\color{red}{x}'],
  ['textcolor', '\\textcolor{red}{x}'],
  ['textcyr', '\\text{Привет}'],
  ['mhchem', '\\ce{H2O}'],
  ['pu', '\\pu{123 kJ}'],
  ['bbox', '\\bbox[red]{x}'],
  ['enclose', '\\enclose{circle}{x}'],
  ['unicode', '\\unicode{x2212}'],
  ['tag', 'x \\tag{1}'],
  ['matrix', '\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}'],
  ['cases', '\\begin{cases} x & x>0 \\\\ -x & x<0 \\end{cases}'],
  ['mathbb', '\\mathbb{R}'],
  ['physics', '\\dv{x}{t}'],
  ['braket', '\\braket{a|b}'],
  ['mathtools', '\\coloneqq'],
  ['extpfeil', '\\xrightarrow{a}'],
  ['textcomp', '\\textdegree'],
  ['upgreek', '\\upalpha'],
  ['verb', '\\verb|abc|'],
  ['html', '\\href{https://example.com}{x}'],
  ['colorbox', '\\colorbox{yellow}{x}'],
];

function startServer() {
  const server = http.createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400);
      res.end('bad request');
      return;
    }
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = path.resolve(ROOT, '.' + pathname);
    if (!file.startsWith(ROOT + path.sep)) {
      res.writeHead(403);
      res.end('forbidden');
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      res.writeHead(200, {
        'content-type': MIME[path.extname(file)] || 'application/octet-stream',
      });
      res.end(data);
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  const { server, port } = await startServer();
  const base = `http://127.0.0.1:${port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];
  const externalRequests = [];

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('requestfailed', (req) => failedRequests.push(req.url()));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base)) {
      route.continue();
    } else {
      externalRequests.push(url);
      route.abort();
    }
  });

  try {
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);

    const results = await page.evaluate(async (formulas) => {
      const ready = await Measure.mathJaxReady();
      const out = [];
      for (const [name, tex] of formulas) {
        let ok = false;
        try {
          ok = !!(await Measure.renderMath(tex, false, 17, '#e9e9f2', 2));
        } catch (err) {
          out.push({ name, ok: false, error: String(err && err.message ? err.message : err) });
          continue;
        }
        out.push({ name, ok });
      }
      return {
        out,
        version: window.MathJax && window.MathJax.version,
        hasTex2svg: !!(window.MathJax && window.MathJax.tex2svg),
        ready,
      };
    }, FORMULAS);

    const failed = results.out.filter((r) => !r.ok);
    assert(results.hasTex2svg, 'MathJax.tex2svg is not available');
    assert(
      failed.length === 0,
      `Failed formulas: ${failed.map((f) => f.name + (f.error ? ` (${f.error})` : '')).join(', ')}`
    );

    await page.fill(
      '#textInput',
      '# Проверка\n\n$\\ce{H2O}$, $\\cancel{x}$, $\\boldsymbol{v}$ и $\\int_0^1 x\\,dx$'
    );
    await page.click('#generate');
    await page.waitForFunction(
      () => /страниц/.test(document.getElementById('status').textContent),
      null,
      { timeout: 20000 }
    );

    const status = await page.textContent('#status');
    const canvases = await page.locator('.card-canvas').count();
    assert(!/Ошибка/.test(status), `Generation failed: ${status}`);
    assert(canvases > 0, 'No preview pages were rendered');

    /* Длинная инлайн-формула не должна ни вылезать за круг, ни оставлять
       огромный вертикальный пробел из-за поиска более широкой полосы. */
    const layoutIssues = await page.evaluate(async () => {
      await Measure.ensureFonts('sans', 17);
      const style = { size: 17, family: 'sans', color: '#e9e9f2', bold: false, italic: false };
      const opts = {
        dim: '#888', codeBg: '#222', tableLine: '#444', tableHead: '#333', accentColor: '#34d399',
      };
      const md = 'Текст перед длинной формулой, чтобы занять несколько строк. '
        + '$\\beta=4\\pi(D_1+D_2)(a_1+a_2)=8k_BT/(3\\eta)$, затем продолжение текста.';
      const blocks = MD.parse(md);
      const units = await Blocks.buildUnits(blocks, style, opts);
      const pages = Layout.layout(units, {
        size: 520, padding: 18, fontSize: 17, lineHeight: 1.55, align: 'center',
      });
      const issues = [];
      const lineBox = Math.round(17 * 1.55);
      for (const p of pages) {
        let prevBaseline = null;
        for (const it of p.items) {
          if (it.type !== 'line') continue;
          if (prevBaseline !== null && it.y - prevBaseline > lineBox * 2 + 4) {
            issues.push(`gap ${Math.round(it.y - prevBaseline)}px`);
          }
          prevBaseline = it.y;
          for (const e of it.atoms) {
            if (e.atom.kind !== 'space' && e.x + e.atom.w > it.right + 0.5) {
              issues.push(`overflow ${e.atom.kind} ${Math.round(e.atom.w)}px`);
            }
          }
        }
      }
      return issues;
    });
    assert(layoutIssues.length === 0, `Layout issues: ${layoutIssues.join(', ')}`);

    assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(' | ')}`);
    assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(' | ')}`);
    assert(failedRequests.length === 0, `Failed requests: ${failedRequests.join(' | ')}`);
    assert(
      externalRequests.length === 0,
      `Unexpected external requests: ${externalRequests.join(' | ')}`
    );

    console.log(
      `ok: MathJax ${results.version}, ${FORMULAS.length} formulas, status "${status}", zero external requests`
    );
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
