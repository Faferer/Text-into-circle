/* Измерение текста, рендер формул (MathJax → canvas), загрузка картинок. */

(function (global) {
  'use strict';

  const FONT_STACKS = {
    serif: "'Medeo Serif', Georgia, 'Times New Roman', 'DejaVu Serif', serif",
    sans: "'Medeo Sans', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', sans-serif",
    mono: "'Medeo Mono', 'Cascadia Mono', Consolas, 'Courier New', monospace",
  };

  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');

  const widthCache = new Map();
  const mathCache = new Map();
  const imageCache = new Map();

  function fontString(style) {
    const parts = [];
    if (style.italic) parts.push('italic');
    parts.push(style.bold ? '700' : '400');
    parts.push(`${style.size}px`);
    parts.push(FONT_STACKS[style.family] || FONT_STACKS.serif);
    return parts.join(' ');
  }

  function textWidth(text, style) {
    const font = fontString(style);
    const key = font + '\u0001' + text;
    let w = widthCache.get(key);
    if (w === undefined) {
      measureCtx.font = font;
      w = measureCtx.measureText(text).width;
      if (widthCache.size > 40000) widthCache.clear();
      widthCache.set(key, w);
    }
    return w;
  }

  function metricsFor(style) {
    measureCtx.font = fontString(style);
    const m = measureCtx.measureText('Нхji|[]');
    return {
      asc: m.actualBoundingBoxAscent || style.size * 0.78,
      desc: m.actualBoundingBoxDescent || style.size * 0.24,
    };
  }

  /* ---------- формулы через MathJax (SVG-пути) ---------- */

  let mathHost = null;

  function ensureMathHost() {
    if (mathHost && document.body.contains(mathHost)) return mathHost;
    mathHost = document.createElement('div');
    Object.assign(mathHost.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      opacity: '0',
      pointerEvents: 'none',
      zIndex: '-1',
      fontFamily: FONT_STACKS.serif,
    });
    document.body.appendChild(mathHost);
    return mathHost;
  }

  function mathJaxReady() {
    if (!global.MathJax || !global.MathJax.startup) return Promise.resolve();
    return global.MathJax.startup.promise || Promise.resolve();
  }

  function rasterizeSvg(svgText, w, h, scale) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * scale));
        c.height = Math.max(1, Math.round(h * scale));
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c);
      };
      img.onerror = () => resolve(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    });
  }

  async function renderMath(tex, display, size, color, scale) {
    const dpr = scale || 2;
    const key = [tex, display ? 1 : 0, size, color, dpr].join('\u0001');
    if (mathCache.has(key)) return mathCache.get(key);

    await mathJaxReady();
    if (!global.MathJax || !global.MathJax.tex2svg) return null;

    const host = ensureMathHost();

    let node;
    try {
      node = global.MathJax.tex2svg(tex, { display: !!display, em: 16, ex: 8 });
    } catch (e) {
      return null;
    }

    node.style.fontSize = `${size}px`;
    node.style.color = color;
    node.style.display = 'inline-block';
    node.style.margin = '0';
    host.appendChild(node);

    const rect = node.getBoundingClientRect();
    const w = Math.max(4, rect.width);
    const h = Math.max(4, rect.height);

    const svgEl = node.querySelector('svg');
    if (!svgEl) { host.removeChild(node); return null; }

    /* вертикальная посадка: из style="vertical-align:-0.798ex" */
    let descPx = h * 0.25;
    const va = svgEl.getAttribute('style') || '';
    const vaMatch = va.match(/vertical-align:\s*(-?[\d.]+)ex/);
    const hEx = parseFloat(svgEl.getAttribute('height')) || 0;
    if (vaMatch && hEx > 0) {
      const exPx = h / hEx;
      descPx = Math.min(h, Math.abs(parseFloat(vaMatch[1])) * exPx);
    }

    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h));
    clone.removeAttribute('style');
    clone.setAttribute('fill', color);
    clone.setAttribute('color', color);

    /* currentColor в data-URL не разрешается — подменяем явно */
    let svgText = new XMLSerializer().serializeToString(clone);
    svgText = svgText.replace(/currentColor/g, color);

    host.removeChild(node);

    const canvas = await rasterizeSvg(svgText, w, h, dpr);
    if (!canvas) return null;

    const result = { canvas, w, h, asc: h - descPx, desc: descPx, dpr };
    mathCache.set(key, result);
    return result;
  }

  /* ---------- картинки ---------- */

  function resolver() {
    return global.FileStore || { resolveSrc: (s) => s };
  }

  function loadImage(src) {
    const resolved = resolver().resolveSrc(src);
    if (!resolved) return Promise.resolve(null);
    if (imageCache.has(resolved)) return imageCache.get(resolved);

    const p = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = resolved;
    });
    imageCache.set(resolved, p);
    return p;
  }

  /* ---------- атомы инлайн-строки ---------- */

  async function atomsFromInline(runs, style, opts) {
    const atoms = [];
    const accent = (opts && opts.accentColor) || '#e94560';

    for (const run of runs) {
      if (run.type === 'br') {
        atoms.push({ kind: 'br' });
        continue;
      }

      if (run.type === 'math') {
        const rendered = await renderMath(run.tex, run.display, style.size, style.color, 2);
        if (!rendered) {
          /* формулу отрисовать не удалось — показываем как текст */
          const fallback = { ...style, family: 'mono' };
          const fallbackText = run.display ? `$$${run.tex}$$` : `$${run.tex}$`;
          atoms.push({
            kind: 'text',
            text: fallbackText,
            w: textWidth(fallbackText, fallback),
            asc: metricsFor(fallback).asc,
            desc: metricsFor(fallback).desc,
            font: fontString(fallback),
            color: style.color,
            code: false,
            link: false,
            size: style.size,
          });
          continue;
        }
        atoms.push({
          kind: 'math',
          w: rendered.w,
          h: rendered.h,
          asc: rendered.asc,
          desc: rendered.desc,
          canvas: rendered.canvas,
        });
        continue;
      }

      const runStyle = {
        ...style,
        bold: !!run.bold,
        italic: !!run.italic,
        color: run.link ? accent : style.color,
      };

      if (run.code) {
        runStyle.family = 'mono';
        runStyle.size = Math.round(style.size * 0.94);
      }

      const m = metricsFor(runStyle);
      const words = String(run.text).split(/(\s+)/);

      for (const word of words) {
        if (!word) continue;

        if (/^\s+$/.test(word)) {
          atoms.push({
            kind: 'space',
            w: Math.max(style.size * 0.28, textWidth(word, runStyle)),
            asc: m.asc,
            desc: m.desc,
            soft: !!run.soft,
          });
          continue;
        }

        atoms.push({
          kind: 'text',
          text: word,
          w: textWidth(word, runStyle),
          asc: m.asc,
          desc: m.desc,
          font: fontString(runStyle),
          color: runStyle.color,
          code: !!run.code,
          link: !!run.link,
          size: runStyle.size,
        });
      }
    }

    while (atoms.length && atoms[0].kind === 'space') atoms.shift();
    while (atoms.length && atoms[atoms.length - 1].kind === 'space') atoms.pop();

    return atoms;
  }

  /* Загружает все начертания гарнитуры, чтобы метрики совпадали с отрисовкой.
     Без этого measureText считает по фолбэку, а canvas рисует уже подгруженным
     шрифтом — буквы наезжают друг на друга. */
  async function ensureFonts(family, size) {
    if (!document.fonts || !document.fonts.load) return;
    const stack = FONT_STACKS[family] || FONT_STACKS.serif;
    const first = stack.split(',')[0].trim();
    const px = Math.max(8, Math.round(size || 16));
    const variants = [
      `400 ${px}px ${first}`,
      `700 ${px}px ${first}`,
      `italic 400 ${px}px ${first}`,
      `italic 700 ${px}px ${first}`,
    ];
    try {
      await Promise.all(variants.map((v) => document.fonts.load(v)));
    } catch (e) {
      /* если шрифт недоступен, останется фолбэк */
    }
    await document.fonts.ready;

    /* после подгрузки шрифта старые замеры по фолбэку недействительны */
    widthCache.clear();
  }

  global.Measure = {
    fontString,
    metricsFor,
    textWidth,
    atomsFromInline,
    renderMath,
    loadImage,
    mathJaxReady,
    ensureFonts,
    FONT_STACKS,
  };
})(window);
