/* Минимальный, но аккуратный Markdown-парсер.
   Возвращает список блоков; инлайн-разметка разбирается отдельно. */

(function (global) {
  'use strict';

  const FRONT_MATTER = /^---\n[\s\S]*?\n---\n?/;

  function stripFrontMatter(src) {
    if (!src.startsWith('---')) return src;
    return src.replace(FRONT_MATTER, '');
  }

  /* ---------- inline ---------- */

  const MATH_TOKEN = '\u0000';

  function splitMath(text) {
    const store = [];
    const out = text.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, disp, inl) => {
      store.push(disp !== undefined
        ? { type: 'math', tex: disp.trim(), display: true }
        : { type: 'math', tex: inl.trim(), display: false });
      return MATH_TOKEN + (store.length - 1) + MATH_TOKEN;
    });
    return { text: out, store };
  }

  /* Разбор инлайн-разметки: **жирный**, *курсив*, `код`, ~~зачёркнутый~~, [ссылка](url) */
  function parseInline(raw) {
    const { text, store } = splitMath(raw);
    const runs = [];
    let buf = '';
    const st = { bold: 0, italic: 0, code: 0, strike: 0 };
    let link = null;

    const pushBuf = () => {
      if (buf) {
        runs.push({
          type: 'text',
          text: buf,
          bold: st.bold > 0,
          italic: st.italic > 0,
          code: st.code > 0,
          strike: st.strike > 0,
          link,
        });
        buf = '';
      }
    };

    /* одиночный * или _ — это разметка только на границе слова,
       иначе σ_ПИВ и C_S превращались бы в курсив */
    const isWordChar = (c) => !!c && /[\p{L}\p{N}]/u.test(c);

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];

      if (ch === MATH_TOKEN) {
        const end = text.indexOf(MATH_TOKEN, i + 1);
        const idx = Number(text.slice(i + 1, end));
        pushBuf();
        const m = store[idx];
        if (m) runs.push({ type: 'math', tex: m.tex, display: m.display });
        i = end;
        continue;
      }

      if (ch === '\\' && i + 1 < text.length) {
        buf += text[i + 1];
        i++;
        continue;
      }

      if (st.code) {
        if (ch === '`') {
          pushBuf();
          st.code = 0;
          continue;
        }
        buf += ch;
        continue;
      }

      if (text.startsWith('**', i) || text.startsWith('__', i)) {
        pushBuf();
        st.bold = st.bold ? 0 : 1;
        i++;
        continue;
      }

      if (ch === '`') {
        pushBuf();
        st.code = 1;
        continue;
      }

      if (text.startsWith('~~', i)) {
        pushBuf();
        st.strike = st.strike ? 0 : 1;
        i++;
        continue;
      }

      if (ch === '*' || ch === '_') {
        const prev = text[i - 1];
        const next = text[i + 1];
        const canOpen = !isWordChar(prev) || !isWordChar(next);
        if (ch === '_' && isWordChar(prev) && isWordChar(next)) {
          buf += ch;           /* внутри слова: обычный символ */
          continue;
        }
        if (!canOpen && !st.italic) {
          buf += ch;
          continue;
        }
        pushBuf();
        st.italic = st.italic ? 0 : 1;
        continue;
      }

      if (ch === '[' && !link) {
        const close = text.indexOf('](', i);
        if (close > -1) {
          const urlEnd = text.indexOf(')', close);
          if (urlEnd > -1) {
            pushBuf();
            const label = text.slice(i + 1, close);
            const url = text.slice(close + 2, urlEnd).trim();
            link = { url };
            runs.push({ type: 'text', text: label, bold: false, italic: false, code: false, strike: false, link });
            link = null;
            i = urlEnd;
            continue;
          }
        }
      }

      buf += ch;
    }
    pushBuf();

    return runs;
  }

  /* ---------- blocks ---------- */

  const RE = {
    fence: /^\s*(```+|~~~+)\s*([\w+-]*)\s*$/,
    heading: /^(#{1,6})\s+(.*?)\s*#*\s*$/,
    hr: /^\s{0,3}((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/,
    quote: /^\s{0,3}>\s?(.*)$/,
    list: /^(\s*)([-*+]|\d+[.)])\s+(.*)$/,
    image: /^\s*!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)\s*$/,
    tableSep: /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/,
    taskItem: /^\[([ xX])\]\s+(.*)$/,
  };

  function isTableStart(lines, i) {
    if (!lines[i] || lines[i].indexOf('|') === -1) return false;
    const next = lines[i + 1];
    if (!next) return false;
    return RE.tableSep.test(next) && next.indexOf('-') !== -1;
  }

  function splitRow(row) {
    let s = row.trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|')) s = s.slice(0, -1);
    const cells = [];
    let cur = '';
    let esc = false;
    for (const ch of s) {
      if (esc) { cur += ch; esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '|') { cells.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    cells.push(cur.trim());
    return cells;
  }

  function parseTable(lines, i) {
    const header = splitRow(lines[i]);
    const align = splitRow(lines[i + 1]).map((c) =>
      c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : 'left'
    );
    const rows = [];
    let j = i + 2;
    while (j < lines.length && lines[j].trim() && lines[j].indexOf('|') !== -1) {
      rows.push(splitRow(lines[j]));
      j++;
    }
    return { block: { type: 'table', header, align, rows }, next: j };
  }

  function parse(src) {
    const clean = stripFrontMatter(src.replace(/\r\n?/g, '\n'));
    const lines = clean.split('\n');
    const blocks = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (!line.trim()) { i++; continue; }

      const fence = line.match(RE.fence);
      if (fence) {
        const marker = fence[1];
        const lang = fence[2] || '';
        const body = [];
        i++;
        while (i < lines.length && !new RegExp('^\\s*' + marker[0] + '{3,}\\s*$').test(lines[i])) {
          body.push(lines[i]);
          i++;
        }
        i++;
        blocks.push({ type: 'code', lang, text: body.join('\n') });
        continue;
      }

      const heading = line.match(RE.heading);
      if (heading) {
        blocks.push({ type: 'heading', level: heading[1].length, inline: parseInline(heading[2]) });
        i++;
        continue;
      }

      if (RE.hr.test(line)) {
        blocks.push({ type: 'hr' });
        i++;
        continue;
      }

      const img = line.match(RE.image);
      if (img) {
        blocks.push({ type: 'image', alt: img[1], src: img[2], title: img[3] || '' });
        i++;
        continue;
      }

      if (/^\s*\$\$/.test(line)) {
        const buf = [];
        let rest = line.replace(/^\s*\$\$/, '');
        if (rest.trim().endsWith('$$') && rest.trim().length > 2) {
          blocks.push({ type: 'mathblock', tex: rest.trim().slice(0, -2).trim() });
          i++;
          continue;
        }
        if (rest.trim()) buf.push(rest);
        i++;
        while (i < lines.length) {
          const l = lines[i];
          const close = l.indexOf('$$');
          if (close !== -1) {
            buf.push(l.slice(0, close));
            i++;
            break;
          }
          buf.push(l);
          i++;
        }
        blocks.push({ type: 'mathblock', tex: buf.join('\n').trim() });
        continue;
      }

      if (isTableStart(lines, i)) {
        const { block, next } = parseTable(lines, i);
        blocks.push(block);
        i = next;
        continue;
      }

      if (RE.quote.test(line)) {
        const buf = [];
        let j = i;
        while (j < lines.length && RE.quote.test(lines[j])) {
          buf.push(lines[j].match(RE.quote)[1]);
          j++;
        }
        blocks.push({ type: 'quote', blocks: parse(buf.join('\n')) });
        i = j;
        continue;
      }

      if (RE.list.test(line)) {
        const items = [];
        let ordered = /\d/.test(line.match(RE.list)[2]);
        let j = i;
        while (j < lines.length) {
          const m = lines[j].match(RE.list);
          if (!m) {
            if (lines[j].trim() && items.length && /^\s{2,}\S/.test(lines[j])) {
              items[items.length - 1].inline.push({ type: 'text', text: ' ' });
              items[items.length - 1].inline.push(...parseInline(lines[j].trim()));
              j++;
              continue;
            }
            break;
          }
          const marker = m[2];
          let content = m[3];
          let task = null;
          const tm = content.match(RE.taskItem);
          if (tm) { task = tm[1].toLowerCase() === 'x'; content = tm[2]; }
          items.push({ inline: parseInline(content), task });
          j++;
        }
        if (!items.length) {
          blocks.push({ type: 'paragraph', inline: parseInline(line) });
          i++;
          continue;
        }
        blocks.push({ type: 'list', ordered, items });
        i = j;
        continue;
      }

      /* обычный абзац: собираем до пустой строки или начала другого блока */
      const buf = [];
      let j = i;
      while (j < lines.length) {
        const l = lines[j];
        if (!l.trim()) break;
        if (buf.length && (RE.fence.test(l) || RE.heading.test(l) || RE.hr.test(l) ||
            /^\s*\$\$/.test(l) || isTableStart(lines, j) || RE.quote.test(l))) break;
        buf.push(l);
        j++;
      }
      if (!buf.length) { i++; continue; }

      const inline = [];
      buf.forEach((l, idx) => {
        const hard = /\s{2,}$/.test(l) || /\\$/.test(l);
        const trimmed = l.replace(/\\$/, '').replace(/\s+$/, '');
        inline.push(...parseInline(trimmed));
        if (idx < buf.length - 1) {
          inline.push(hard ? { type: 'br' } : { type: 'text', text: ' ', soft: true });
        }
      });
      blocks.push({ type: 'paragraph', inline });
      i = j;
    }

    return blocks;
  }

  global.MD = { parse, parseInline, splitMath };
})(window);
