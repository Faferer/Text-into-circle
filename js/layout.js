/* Раскладка контента по кругам.
   Каждая страница — круг; строки заполняются по хорде, блоки-картинки
   вписываются как прямоугольники в круг. */

(function (global) {
  'use strict';

  const mctx = document.createElement('canvas').getContext('2d');

  function widthWithFont(text, font) {
    mctx.font = font;
    return mctx.measureText(text).width;
  }

  function chordHalf(R, dy) {
    const v = R * R - dy * dy;
    return v > 0 ? Math.sqrt(v) : 0;
  }

  function bandSpan(CY, effR, y1, y2) {
    const dy = Math.max(Math.abs(y1 - CY), Math.abs(y2 - CY));
    return chordHalf(effR, dy);
  }

  /* Делит текстовый атом по ширине. */
  function splitAtom(atom, maxW) {
    if (atom.kind !== 'text') return null;
    if (atom.w <= maxW) return null;
    const chars = Array.from(atom.text);
    let cut = 0;
    for (let i = 1; i <= chars.length; i++) {
      if (widthWithFont(chars.slice(0, i).join(''), atom.font) > maxW) break;
      cut = i;
    }
    if (cut <= 0 || cut >= chars.length) return null;
    const head = chars.slice(0, cut).join('');
    const tail = chars.slice(cut).join('');
    return [
      { ...atom, text: head, w: widthWithFont(head, atom.font) },
      { ...atom, text: tail, w: widthWithFont(tail, atom.font) },
    ];
  }

  /* Уменьшает формулу-атом под доступную ширину строки.
     Без этого длинные инлайн-формулы не помещаются в круг и layout
     сдвигает строку далеко вниз к центру, оставляя огромный пробел. */
  function shrinkMathAtom(atom, maxW) {
    if (atom.kind !== 'math' || atom.w <= maxW || maxW <= 0) return null;
    const k = maxW / atom.w;
    return {
      ...atom,
      w: atom.w * k,
      h: atom.h * k,
      asc: atom.asc * k,
      desc: atom.desc * k,
    };
  }

  function layout(units, cfg) {
    const { size, padding, fontSize, lineHeight, align } = cfg;

    const SIZE = Math.round(size);
    const CX = SIZE / 2;
    const CY = SIZE / 2;
    const effR = Math.max(12, SIZE / 2 - padding);
    const lineBox = Math.round(fontSize * lineHeight);
    const top = CY - effR;
    const bottom = CY + effR;
    const maxChord = effR * 2;

    const pages = [];
    let page = { size: SIZE, items: [] };
    pages.push(page);
    let y = top;

    function newPage() {
      page = { size: SIZE, items: [] };
      pages.push(page);
      y = top;
    }

    /* прогресс потока храним в самом юните, чтобы перенос не начинал заново */
    for (const u of units) if (u.kind === 'flow') u.__ai = 0;

    let ui = 0;
    while (ui < units.length) {
      const unit = units[ui];

      if (unit.kind === 'gap') {
        if (bottom - y > unit.h) y += unit.h;
        ui++;
        continue;
      }

      /* ---------------- fixed ---------------- */
      if (unit.kind === 'fixed') {
        const before = unit.spaceBefore || 0;
        const after = unit.spaceAfter || 0;

        const natural = unit.fit(maxChord * 0.92, maxChord * 0.92, unit.prepared);
        if (!natural) { ui++; continue; }

        const placeAt = (cand) => {
          const availH = bottom - cand - after;
          if (availH < fontSize * 2) return null;
          const hWanted = Math.min(natural.h, availH);
          const half = chordHalf(
            effR,
            Math.max(Math.abs(cand - CY), Math.abs(cand + hWanted - CY))
          );
          const wAvail = Math.min(maxChord, half * 2);
          if (wAvail < fontSize * 3) return null;

          const fit = unit.fit(wAvail, availH, unit.prepared) || natural;
          const w = Math.min(fit.w, wAvail);
          const h = Math.min(fit.h, availH);
          const score = Math.min(
            natural.w > 0 ? w / natural.w : 1,
            natural.h > 0 ? h / natural.h : 1
          );
          return { cand, fit, w, h, score };
        };

        /* выбираем позицию: чем выше и чем крупнее — тем лучше,
           но читаемость (крупность) важнее */
        const runSearch = (minY) => {
          let best = null;
          const span = Math.max(1, bottom - minY);
          for (let cand = minY; cand <= bottom - fontSize * 2; cand += 2) {
            const p = placeAt(cand);
            if (!p) continue;
            const t = (cand - minY) / span;
            const objective = p.score - t * 0.45;
            if (!best || objective > best.objective) {
              best = { ...p, objective };
            }
          }
          return best;
        };

        const emptyPage = page.items.length === 0;
        /* на занятой странице не раздуваем блок в ущерб тексту:
           требуем, чтобы он был не крупнее половины круга */
        const chosen = runSearch(emptyPage ? top : y + before);

        if (!chosen) {
          if (page.items.length > 0) { newPage(); continue; }
          ui++;
          continue;
        }

        if (!emptyPage && chosen.h > maxChord * 0.55) {
          newPage();
          continue;
        }

        page.items.push({
          type: 'fixed',
          fit: chosen.fit,
          x: CX - chosen.w / 2,
          y: chosen.cand,
          w: chosen.w,
          h: chosen.h,
        });
        y = chosen.cand + chosen.h + after;
        ui++;
        continue;
      }

      /* ---------------- flow ---------------- */
      const atoms = unit.atoms;
      const indent = unit.indent || 0;
      const quoteBar = !!unit.quoteBar;
      const bullet = unit.bullet || null;
      const barW = quoteBar ? Math.max(2, Math.round(fontSize * 0.12)) : 0;
      const barGap = quoteBar ? Math.round(fontSize * 0.35) : 0;
      const bulletW = bullet ? fontSize * 0.95 : 0;
      const extraLeft = indent + barW + barGap + bulletW;

      const fresh = unit.__ai === 0;
      if (fresh) {
        const before = unit.spaceBefore || 0;
        if (before && bottom - y > before + lineBox) y += before;
      }

      let ai = unit.__ai;
      let firstLine = fresh;

      while (ai < atoms.length) {
        let y1 = y;
        let y2 = y + lineBox;

        if (y2 > bottom + 0.5) break;

        /* если полоса слишком узкая — спускаемся ниже */
        if (bandSpan(CY, effR, y1, y2) < fontSize * 0.6) { y += 1; continue; }

        /* первое слово строки не должно резаться: ищем полосу пошире.
           Искать имеет смысл только в верхней половине круга (до центра):
           ниже центр полоса только сужается, а длинный проход вниз давал
           огромные вертикальные пробелы. Формулы не двигаем — их ужимаем
           по фактической ширине строки (см. shrinkMathAtom). */
        const nextAtom = atoms[ai];
        if (nextAtom && nextAtom.kind === 'text' && y1 < CY) {
          let probeY = y1;
          const probeLimit = Math.min(bottom - lineBox, CY);
          while (probeY < probeLimit) {
            const avail = bandSpan(CY, effR, probeY, probeY + lineBox) * 2 - extraLeft;
            if (avail >= nextAtom.w) break;
            probeY += 2;
          }
          if (probeY > y1 && probeY <= probeLimit &&
              bandSpan(CY, effR, probeY, probeY + lineBox) * 2 - extraLeft >= nextAtom.w) {
            y = probeY;
            y1 = probeY;
            y2 = probeY + lineBox;
          }
        }

        /* Формула в начале пустой страницы: спускаемся к центру круга,
           где хорда шире, чтобы не ужимать её до нечитаемого размера.
           Выше текста на странице нет, поэтому это не создаёт пробел
           между строками. */
        if (nextAtom && nextAtom.kind === 'math' && page.items.length === 0 && y1 < CY) {
          const curAvail = bandSpan(CY, effR, y1, y2) * 2 - extraLeft;
          if (curAvail < nextAtom.w) {
            const targetW = Math.min(nextAtom.w, maxChord - extraLeft);
            const limit = Math.max(y1, Math.min(bottom - lineBox, CY - lineBox / 2));
            let probeY = y1;
            while (probeY < limit) {
              const avail = bandSpan(CY, effR, probeY, probeY + lineBox) * 2 - extraLeft;
              if (avail >= targetW) break;
              probeY = Math.min(limit, probeY + 2);
            }
            y = probeY;
            y1 = probeY;
            y2 = probeY + lineBox;
          }
        }

        const half = bandSpan(CY, effR, y1, y2);
        if (half < fontSize * 0.6) { y += 1; continue; }

        let left = CX - half + extraLeft;
        const right = CX + half;

        if (right - left < fontSize) {
          if (page.items.length === 0) { y += 1; continue; }
          break;
        }

        const lineAtoms = [];
        let x = left;
        let endedByBreak = false;

        while (ai < atoms.length) {
          const a = atoms[ai];

          if (a.kind === 'br') { ai++; endedByBreak = true; break; }

          if (a.kind === 'space') {
            if (!lineAtoms.length) { ai++; continue; }
            if (x + a.w > right) { ai++; continue; }
            lineAtoms.push({ atom: a, x });
            x += a.w;
            ai++;
            continue;
          }

          if (x + a.w <= right + 0.5) {
            lineAtoms.push({ atom: a, x });
            x += a.w;
            ai++;
            continue;
          }

          if (!lineAtoms.length) {
            const parts = splitAtom(a, right - x);
            if (parts) {
              lineAtoms.push({ atom: parts[0], x });
              x += parts[0].w;
              atoms[ai] = parts[1];
              break;
            }
            const shrunk = shrinkMathAtom(a, right - x);
            if (shrunk) {
              /* в нижней части круга хорда сужается: слишком сильное
                 ужатие читается хуже, чем перенос формулы на новую страницу */
              if (shrunk.w < a.w * 0.55 && page.items.length > 0 && y1 >= CY - lineBox) break;
              atoms[ai] = shrunk;
              lineAtoms.push({ atom: shrunk, x });
              x += shrunk.w;
              ai++;
              break;
            }
            lineAtoms.push({ atom: a, x });
            ai++;
            break;
          }
          break;
        }

        while (lineAtoms.length && lineAtoms[lineAtoms.length - 1].atom.kind === 'space') {
          lineAtoms.pop();
        }

        if (!lineAtoms.length) {
          if (page.items.length === 0) { y += 1; continue; }
          break;
        }

        const contentW = lineAtoms.reduce((s, it) => s + it.atom.w, 0);
        const isLast = ai >= atoms.length;
        let justifyExtra = 0;
        let lineLeft = left;
        const flushLeft = !!bullet || quoteBar;

        if (align === 'center' && !flushLeft) {
          lineLeft = CX - contentW / 2;
        } else if (align === 'justify' && !flushLeft) {
          /* последнюю строку абзаца по ширине не растягиваем */
          const spaces = lineAtoms.filter((it) => it.atom.kind === 'space').length;
          if (!isLast && !endedByBreak && spaces > 0 && right - left - contentW > 0) {
            justifyExtra = (right - left - contentW) / spaces;
          } else if (isLast) {
            lineLeft = CX - contentW / 2;
          }
        }

        let asc = 0;
        let desc = 0;
        for (const it of lineAtoms) {
          asc = Math.max(asc, it.atom.asc || 0);
          desc = Math.max(desc, it.atom.desc || 0);
        }
        const baseline = y1 + Math.round((lineBox - (asc + desc)) / 2) + asc;

        /* позиции атомов пересчитываем от финальной левой границы строки,
           иначе центрирование сдвигает item.x, но атомы остаются на старых x */
        const shift = lineLeft - (lineAtoms[0] ? lineAtoms[0].x : lineLeft);
        if (shift !== 0) {
          for (const it of lineAtoms) it.x += shift;
        }

        page.items.push({
          type: 'line',
          atoms: lineAtoms,
          x: lineLeft,
          y: baseline,
          right,
          justifyExtra,
          bullet: bullet && firstLine
            ? { text: bullet.text, x: CX - half + indent + barW + barGap, right: left - fontSize * 0.22 }
            : null,
          quoteBar: quoteBar ? { x: CX - half + indent * 0.2, w: barW, y1, y2 } : null,
        });

        firstLine = false;
        y = y1 + lineBox;
      }
      unit.__ai = ai;

      if (ai >= atoms.length) {
        y += (unit.spaceAfter || 0);
        ui++;
        continue;
      }

      if (page.items.length > 0) { newPage(); continue; }

      /* на пустой странице всё равно не влезает — ставим принудительно */
      const y1 = y;
      const half = Math.max(bandSpan(CY, effR, y1, y1 + lineBox), fontSize);
      let x2 = CX - half;
      const forced = [];
      while (ai < atoms.length && x2 < CX + half) {
        const a = atoms[ai];
        forced.push({ atom: a, x: x2 });
        x2 += a.w;
        ai++;
      }
      let fasc = 0;
      for (const it of forced) fasc = Math.max(fasc, it.atom.asc || 0);
      page.items.push({
        type: 'line',
        atoms: forced,
        x: CX - half,
        y: y1 + fasc,
        right: CX + half,
        justifyExtra: 0,
        bullet: null,
        quoteBar: null,
      });
      unit.__ai = ai;
      y = y1 + lineBox;
      if (ai >= atoms.length) { ui++; }
    }

    return pages.filter((p) => p.items.length > 0);
  }

  global.Layout = { layout, chordHalf, bandSpan };
})(window);
