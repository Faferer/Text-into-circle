/* Отрисовка страниц раскладки на canvas.
   Рисуем в два прохода: сначала все подложки (фон кода, цитаты, подчёркивания),
   затем текст. Иначе подложка следующего атома перекрывает уже нарисованные буквы. */

(function (global) {
  'use strict';

  function hexToRgba(hex, alpha) {
    const h = String(hex).replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function roundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  /* подложки: цитаты, фон инлайн-кода, подчёркивания ссылок */
  function drawBackgrounds(ctx, page, cfg) {
    const accentColor = cfg.accentColor;

    for (const item of page.items) {
      if (item.type !== 'line') continue;

      if (item.quoteBar) {
        const bar = item.quoteBar;
        const bh = bar.y2 - bar.y1;
        ctx.save();
        ctx.fillStyle = hexToRgba(accentColor, 0.5);
        ctx.beginPath();
        roundRect(ctx, bar.x, bar.y1, bar.w, bh, bar.w / 2);
        ctx.fill();
        ctx.restore();
      }

      /* код: подряд идущие моноширинные атомы объединяем в один прямоугольник */
      let run = null;

      const flushRun = () => {
        if (!run) return;
        const padX = run.size * 0.18;
        const padY = run.size * 0.1;
        ctx.save();
        ctx.fillStyle = hexToRgba(accentColor, 0.14);
        ctx.beginPath();
        roundRect(
          ctx,
          run.left - padX,
          run.top - padY,
          run.right - run.left + padX * 2,
          run.bottom - run.top + padY * 2,
          3
        );
        ctx.fill();
        ctx.restore();
        run = null;
      };

      for (const entry of item.atoms) {
        const a = entry.atom;
        if (a.kind === 'text' && a.code) {
          const top = item.y - (a.asc || 0);
          const bottom = item.y + (a.desc || 0);
          if (!run) {
            run = { left: entry.x, right: entry.x + a.w, top, bottom, size: a.size };
          } else {
            run.right = entry.x + a.w;
          }
        } else {
          flushRun();
        }
      }
      flushRun();

      for (const entry of item.atoms) {
        const a = entry.atom;
        if (a.kind === 'text' && a.link) {
          ctx.save();
          ctx.strokeStyle = hexToRgba(accentColor, 0.75);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(entry.x, item.y + 2.5);
          ctx.lineTo(entry.x + a.w, item.y + 2.5);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  /* текст, формулы и нетекстовые блоки */
  function drawContent(ctx, page, cfg) {
    const textColor = cfg.textColor;

    for (const item of page.items) {
      if (item.type === 'fixed') {
        const sx = item.w / (item.fit.w || 1);
        const sy = item.h / (item.fit.h || 1);
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.scale(sx, sy);
        item.fit.draw(ctx, 0, 0);
        ctx.restore();
        continue;
      }

      if (item.bullet) {
        const first = item.atoms.find((e) => e.atom.font);
        ctx.save();
        ctx.fillStyle = textColor;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'right';
        ctx.font = first ? first.atom.font : "400 16px Georgia, 'Times New Roman', serif";
        ctx.fillText(item.bullet.text, item.bullet.right || item.bullet.x, item.y);
        ctx.restore();
      }

      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';

      /* позиции атомов уже абсолютные (layout пересчитал их под выравнивание) */
      let extra = 0;

      for (const entry of item.atoms) {
        const a = entry.atom;
        const dx = entry.x + extra;

        if (a.kind === 'space') {
          extra += item.justifyExtra || 0;
          continue;
        }

        if (a.kind === 'math') {
          ctx.drawImage(a.canvas, dx, item.y - a.asc, a.w, a.h);
          continue;
        }

        if (a.kind === 'text') {
          ctx.fillStyle = a.color;
          ctx.font = a.font;
          ctx.fillText(a.text, dx, item.y);
        }
      }
    }
  }

  function renderPage(page, cfg) {
    const SIZE = page.size;
    const bgColor = cfg.bgColor;
    const borderColor = cfg.borderColor;
    const borderWidth = cfg.borderWidth;
    const transparent = cfg.transparent;
    const pixelRatio = cfg.pixelRatio || 1;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(SIZE * pixelRatio);
    canvas.height = Math.round(SIZE * pixelRatio);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const CX = SIZE / 2;
    const CY = SIZE / 2;
    const R = SIZE / 2;

    if (!transparent) {
      ctx.fillStyle = bgColor;
      ctx.beginPath();
      ctx.arc(CX, CY, R, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, Math.max(1, R - borderWidth / 2 - 0.5), 0, Math.PI * 2);
    ctx.clip();

    drawBackgrounds(ctx, page, cfg);
    drawContent(ctx, page, cfg);

    ctx.restore();

    if (borderWidth > 0) {
      ctx.save();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.beginPath();
      ctx.arc(CX, CY, R - borderWidth / 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    return canvas;
  }

  global.Render = { renderPage, hexToRgba };
})(window);
