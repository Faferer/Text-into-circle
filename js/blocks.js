/* Превращает блоки Markdown в единицы раскладки:
   flow (текст, льётся построчно) и fixed (картинка/таблица/код — прямоугольник). */

(function (global) {
  'use strict';

  const M = global.Measure;

  const HEAD_SCALE = { 1: 1.55, 2: 1.32, 3: 1.16, 4: 1.04, 5: 0.98, 6: 0.94 };

  function pad(n) { return n; }

  /* ---------- перенос строк для fixed-блоков ---------- */

  function wrapToLines(text, style, maxW) {
    const words = String(text).split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (M.textWidth(test, style) <= maxW || !cur) {
        if (!cur && M.textWidth(w, style) > maxW) {
          /* очень длинное слово — режем по символам */
          let chunk = '';
          for (const ch of w) {
            if (M.textWidth(chunk + ch, style) > maxW && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else chunk += ch;
          }
          cur = chunk;
        } else cur = test;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function wrapChars(text, style, maxW) {
    const out = [];
    let cur = '';
    for (const ch of text) {
      if (ch === '\t') ch;
      if (M.textWidth(cur + ch, style) > maxW && cur) {
        out.push(cur);
        cur = ch;
      } else cur += ch;
    }
    out.push(cur);
    return out;
  }

  /* ---------- код ---------- */

  function codeUnit(block, style, opts) {
    const baseStyle = {
      size: Math.max(9, Math.round(style.size * 0.86)),
      family: 'mono',
      color: style.color,
      bold: false,
      italic: false,
    };
    const lh = 1.5;
    const padX = Math.round(baseStyle.size * 0.7);
    const padY = Math.round(baseStyle.size * 0.55);
    const lineH = Math.round(baseStyle.size * lh);
    const rawLines = block.text.replace(/\t/g, '    ').split('\n');

    return {
      kind: 'fixed',
      spaceBefore: style.size * 0.5,
      spaceAfter: style.size * 0.5,
      fit(maxW) {
        const inner = Math.max(40, maxW - padX * 2);
        let lines = [];
        for (const l of rawLines) {
          if (M.textWidth(l, baseStyle) <= inner) lines.push(l);
          else lines.push(...wrapChars(l, baseStyle, inner));
        }
        const contentW = Math.min(inner, Math.max(...lines.map((l) => M.textWidth(l, baseStyle)), 10));
        const w = contentW + padX * 2;
        const h = lines.length * lineH + padY * 2;
        return {
          w, h,
          draw(ctx, x, y) {
            ctx.save();
            ctx.fillStyle = opts.codeBg;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x, y, w, h, 6);
            else ctx.rect(x, y, w, h);
            ctx.fill();
            ctx.fillStyle = style.color;
            ctx.font = M.fontString(baseStyle);
            ctx.textBaseline = 'alphabetic';
            lines.forEach((line, i) => {
              ctx.fillText(line, x + padX, y + padY + (i + 0.78) * lineH);
            });
            ctx.restore();
          },
        };
      },
    };
  }

  /* ---------- таблица ---------- */

  function tableUnit(block, style, opts) {
    return {
      kind: 'fixed',
      spaceBefore: style.size * 0.5,
      spaceAfter: style.size * 0.5,
      fit(maxW, maxH) {
        const cols = Math.max(block.header.length, ...block.rows.map((r) => r.length), 1);
        const limitH = Math.max(80, (maxH || 900) * 0.95);

        for (let scale = 1; scale >= 0.5; scale -= 0.06) {
          const fs = Math.max(8, Math.round(style.size * scale));
          const cell = { size: fs, family: style.family, color: style.color, bold: false, italic: false };
          const head = { ...cell, bold: true };
          const padX = Math.max(3, Math.round(fs * 0.45));
          const padY = Math.round(fs * 0.32);
          const lineH = Math.round(fs * 1.3);

          /* естественная ширина колонки */
          const natural = [];
          for (let c = 0; c < cols; c++) {
            let w = M.textWidth(block.header[c] || '', head);
            for (const r of block.rows) w = Math.max(w, M.textWidth(r[c] || '', cell));
            natural.push(Math.ceil(w) + padX * 2);
          }

          let total = natural.reduce((a, b) => a + b, 0);
          let widths = natural.slice();

          if (total > maxW) {
            /* сжимаем пропорционально, но не уже 3 em на колонку */
            const minW = fs * 3;
            const flexible = natural.reduce((a, b) => a + Math.max(0, b - minW), 0);
            const fixedPart = total - flexible;
            const freeSpace = Math.max(0, maxW - fixedPart);
            const k = flexible > 0 ? Math.min(1, freeSpace / flexible) : 0;
            widths = natural.map((w) => Math.max(minW, Math.round(minW + (w - minW) * k)));
            total = widths.reduce((a, b) => a + b, 0);
          }

          const buildRow = (cells, st) => {
            const wrapped = [];
            for (let c = 0; c < cols; c++) {
              const avail = Math.max(8, widths[c] - padX * 2);
              wrapped.push(wrapToLines(cells[c] || '', st, avail));
            }
            const lines = Math.max(...wrapped.map((w) => w.length), 1);
            return { wrapped, lines, h: lines * lineH + padY * 2 };
          };

          const headRow = buildRow(block.header, head);
          const bodyRows = block.rows.map((r) => buildRow(r, cell));
          const h = headRow.h + bodyRows.reduce((a, r) => a + r.h, 0);

          if (h > limitH && scale > 0.52) continue;

          return {
            w: total, h,
            draw(ctx, x, y) {
              ctx.save();
              let cy = y;
              const drawRow = (row, st, bg) => {
                if (bg) {
                  ctx.fillStyle = bg;
                  ctx.fillRect(x, cy, total, row.h);
                }
                ctx.fillStyle = style.color;
                ctx.font = M.fontString(st);
                ctx.textBaseline = 'alphabetic';
                let cx = x;
                row.wrapped.forEach((linesArr, c) => {
                  linesArr.forEach((line, li) => {
                    ctx.fillText(line, cx + padX, cy + padY + (li + 0.78) * lineH);
                  });
                  cx += widths[c];
                });
                ctx.strokeStyle = opts.tableLine;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x, cy + row.h + 0.5);
                ctx.lineTo(x + total, cy + row.h + 0.5);
                ctx.stroke();
                cy += row.h;
              };

              drawRow(headRow, head, opts.tableHead);
              bodyRows.forEach((r) => drawRow(r, cell, null));

              ctx.strokeStyle = opts.tableLine;
              ctx.lineWidth = 1;
              ctx.strokeRect(x + 0.5, y + 0.5, total - 1, h - 1);
              ctx.restore();
            },
          };
        }

        return { w: maxW, h: 20, draw() {} };
      },
    };
  }

  /* ---------- картинка ---------- */

  function imageUnit(block, style, opts) {
    return {
      kind: 'fixed',
      spaceBefore: style.size * 0.5,
      spaceAfter: style.size * 0.6,
      caption: block.alt,
      async prepare() {
        return M.loadImage(block.src);
      },
      fit(maxW, maxH, img) {
        if (!img || !img.naturalWidth) {
          return {
            w: maxW, h: 40,
            draw(ctx, x, y) {
              ctx.save();
              ctx.fillStyle = opts.tableHead;
              ctx.beginPath();
              if (ctx.roundRect) ctx.roundRect(x, y, maxW, 40, 6);
              ctx.fill();
              ctx.fillStyle = opts.dim;
              ctx.font = M.fontString({ size: style.size * 0.85, family: 'sans', color: opts.dim });
              ctx.textBaseline = 'middle';
              const label = block.alt ? `нет изображения: ${block.alt}` : 'нет изображения';
              ctx.fillText(label.slice(0, 60), x + 10, y + 20);
              ctx.restore();
            },
          };
        }
        const capH = block.alt ? Math.round(style.size * 1.5) : 0;
        const availH = Math.max(60, Math.min(maxH, 1600) - capH);
        /* вписываем в доступную полосу, допускаем увеличение мелких картинок */
        const scale = Math.min(maxW / img.naturalWidth, availH / img.naturalHeight, 2.4);
        const w = Math.max(24, img.naturalWidth * scale);
        const h = Math.max(24, img.naturalHeight * scale);
        const totalH = h + capH;

        return {
          w, h: totalH,
          draw(ctx, x, y) {
            ctx.save();
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x, y, w, h, 8);
            else ctx.rect(x, y, w, h);
            ctx.clip();
            ctx.drawImage(img, x, y, w, h);
            ctx.restore();

            if (block.alt) {
              ctx.save();
              ctx.fillStyle = opts.dim;
              ctx.font = M.fontString({ size: Math.round(style.size * 0.82), family: 'sans', color: opts.dim, italic: true });
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillText(block.alt, x + w / 2, y + h + style.size * 0.35);
              ctx.restore();
            }
          },
        };
      },
    };
  }

  /* ---------- горизонтальная линия ---------- */

  function ruleUnit(style) {
    return {
      kind: 'fixed',
      spaceBefore: style.size * 0.5,
      spaceAfter: style.size * 0.5,
      fit(maxW) {
        return {
          w: maxW, h: 2,
          draw(ctx, x, y) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y + 1);
            ctx.lineTo(x + maxW, y + 1);
            ctx.stroke();
            ctx.restore();
          },
        };
      },
    };
  }

  /* ---------- блок-формула ---------- */

  function mathBlockUnit(block, style, opts) {
    let rendered = null;
    return {
      kind: 'fixed',
      spaceBefore: style.size * 0.55,
      spaceAfter: style.size * 0.55,
      async prepare() {
        rendered = await M.renderMath(block.tex, true, Math.round(style.size * 1.1), style.color, 2);
      },
      fit(maxW) {
        if (!rendered) {
          return {
            w: Math.min(maxW, style.size * 8), h: style.size * 1.4,
            draw(ctx, x, y) {
              ctx.save();
              ctx.fillStyle = opts.dim;
              ctx.font = M.fontString({ size: style.size * 0.85, family: 'mono', color: opts.dim });
              ctx.textBaseline = 'middle';
              ctx.fillText('формула не отрисована', x, y + style.size * 0.7);
              ctx.restore();
            },
          };
        }
        const scale = Math.min(1, maxW / rendered.w);
        const w = rendered.w * scale;
        const h = rendered.h * scale;
        return {
          w, h,
          draw(ctx, x, y) {
            ctx.drawImage(rendered.canvas, x, y, w, h);
          },
        };
      },
    };
  }

  /* ---------- построение ---------- */

  async function buildUnits(blocks, style, opts) {
    const units = [];

    const addFlow = (atoms, extra) => {
      if (!atoms.length) return;
      units.push(Object.assign({ kind: 'flow', atoms }, extra));
    };

    const handle = async (list, mods) => {
      for (const b of list) {
        switch (b.type) {
          case 'heading': {
            const k = HEAD_SCALE[b.level] || 1;
            const hs = { ...style, size: Math.round(style.size * k), bold: true };
            const atoms = await M.atomsFromInline(b.inline, hs, opts);
            if (atoms.length) {
              addFlow(atoms, {
                spaceBefore: style.size * (b.level === 1 ? 0.9 : 0.65),
                spaceAfter: style.size * 0.35,
                scale: k,
              });
            }
            break;
          }
          case 'paragraph': {
            const atoms = await M.atomsFromInline(b.inline, style, opts);
            addFlow(atoms, { spaceAfter: style.size * 0.42 });
            break;
          }
          case 'quote': {
            const qStyle = { ...style, color: opts.dim };
            const inner = await buildUnits(b.blocks, qStyle, opts);
            for (const u of inner) {
              u.quoteBar = true;
              if (u.kind === 'flow') {
                u.indent = (mods.indent || 0) + style.size * 0.55;
                u.spaceBefore = Math.max(u.spaceBefore || 0, style.size * 0.25);
                u.spaceAfter = Math.max(u.spaceAfter || 0, style.size * 0.25);
              }
              units.push(u);
            }
            break;
          }
          case 'list': {
            const indent = (mods.indent || 0) + style.size * 0.55;
            for (let idx = 0; idx < b.items.length; idx++) {
              const item = b.items[idx];
              let prefix;
              if (item.task !== null && item.task !== undefined) {
                prefix = item.task ? '☑' : '☐';
              } else {
                prefix = b.ordered ? `${idx + 1}.` : '•';
              }
              const atoms = await M.atomsFromInline(item.inline, style, opts);
              if (!atoms.length) continue;
              addFlow(atoms, {
                indent,
                bullet: { text: prefix, ordered: b.ordered },
                spaceAfter: style.size * 0.26,
              });
            }
            units.push({ kind: 'gap', h: style.size * 0.18 });
            break;
          }
          case 'code':
            units.push(codeUnit(b, style, opts));
            break;
          case 'table':
            units.push(tableUnit(b, style, opts));
            break;
          case 'image':
            units.push(imageUnit(b, style, opts));
            break;
          case 'hr':
            units.push(ruleUnit(style));
            break;
          case 'mathblock':
            units.push(mathBlockUnit(b, style, opts));
            break;
          default:
            break;
        }
      }
    };

    await handle(blocks, {});

    /* подготовка fixed-блоков (картинки/формулы) */
    await Promise.all(units.map(async (u) => {
      if (u.kind === 'fixed' && u.prepare) u.prepared = await u.prepare();
    }));

    return units;
  }

  global.Blocks = { buildUnits };
})(window);
