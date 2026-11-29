/* Приложение: состояние, файлы, генерация, превью, экспорт. */

(function (global) {
  'use strict';

  const FileStore = global.FileStore;

  /* ---------- DOM ---------- */

  const $ = (id) => document.getElementById(id);

  const el = {
    textInput: $('textInput'),
    mdMode: $('mdMode'),
    openFiles: $('openFiles'),
    openFolder: $('openFolder'),
    filePicker: $('filePicker'),
    folderPicker: $('folderPicker'),
    dropZone: $('dropZone'),
    fileList: $('fileList'),
    size: $('size'),
    fontSize: $('fontSize'),
    lineHeight: $('lineHeight'),
    padding: $('padding'),
    borderWidth: $('borderWidth'),
    textColor: $('textColor'),
    bgColor: $('bgColor'),
    borderColor: $('borderColor'),
    accentColor: $('accentColor'),
    fontFamily: $('fontFamily'),
    align: $('align'),
    transparent: $('transparent'),
    generate: $('generate'),
    downloadZip: $('downloadZip'),
    pixelRatio: $('pixelRatio'),
    preview: $('preview'),
    status: $('status'),
  };

  const outputs = {
    size: $('sizeOut'),
    fontSize: $('fontSizeOut'),
    lineHeight: $('lineHeightOut'),
    padding: $('paddingOut'),
    borderWidth: $('borderWidthOut'),
  };

  const files = []; // { name, kind }
  let pages = null;

  /* ---------- утилиты ---------- */

  function setStatus(text) {
    el.status.textContent = text;
  }

  function renderFileList() {
    el.fileList.innerHTML = '';
    files.forEach((f, i) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.innerHTML = `<b></b><button title="Убрать">×</button>`;
      chip.querySelector('b').textContent = f.name;
      chip.querySelector('button').addEventListener('click', () => {
        files.splice(i, 1);
        renderFileList();
      });
      el.fileList.appendChild(chip);
    });
  }

  function baseName(path) {
    return path.split('/').pop();
  }

  function isMarkdown(name) {
    return /\.(md|markdown|txt)$/i.test(name);
  }

  function isImage(name) {
    return /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(name);
  }

  /* ---------- загрузка файлов ---------- */

  async function handleFiles(list, fromFolder) {
    const arr = Array.from(list);
    if (!arr.length) return;

    const mdFiles = [];

    for (const file of arr) {
      const name = file.webkitRelativePath || file.name;

      if (/\.zip$/i.test(name)) {
        await handleZip(file);
        continue;
      }

      if (isImage(name)) {
        FileStore.add(baseName(name), file);
        files.push({ name: baseName(name), kind: 'image', path: name });
        continue;
      }

      if (isMarkdown(name)) {
        mdFiles.push({ file, name });
        continue;
      }
    }

    for (const { file, name } of mdFiles) {
      const text = await file.text();
      if (mdFiles.length === 1 && !el.textInput.value.trim()) {
        el.textInput.value = text;
      } else if (mdFiles.length === 1) {
        el.textInput.value = text;
      } else {
        el.textInput.value += (el.textInput.value ? '\n\n' : '') + text;
      }
      files.push({ name: baseName(name), kind: 'md', path: name });
    }

    renderFileList();

    if (mdFiles.length) {
      setStatus(`Загружено файлов: ${files.length}`);
      generate();
    }
  }

  async function handleZip(file) {
    if (!global.JSZip) return;
    try {
      const zip = await global.JSZip.loadAsync(file);
      const entries = Object.values(zip.files).filter((e) => !e.dir);
      const texts = [];

      for (const entry of entries) {
        if (isImage(entry.name)) {
          const blob = await entry.async('blob');
          FileStore.add(entry.name, blob);
          files.push({ name: entry.name, kind: 'image', path: entry.name });
        } else if (isMarkdown(entry.name)) {
          texts.push({ name: entry.name, text: await entry.async('string') });
        }
      }

      for (const t of texts) {
        el.textInput.value += (el.textInput.value ? '\n\n' : '') + t.text;
        files.push({ name: baseName(t.name), kind: 'md', path: t.name });
      }
    } catch (e) {
      setStatus('Не удалось прочитать архив');
    }
  }

  /* ---------- drag & drop ---------- */

  function bindDrop() {
    const zone = el.dropZone;
    let depth = 0;

    ['dragenter', 'dragover'].forEach((ev) => {
      document.addEventListener(ev, (e) => {
        e.preventDefault();
        if (ev === 'dragenter') depth++;
        zone.classList.add('hot');
      });
    });

    ['dragleave', 'drop'].forEach((ev) => {
      document.addEventListener(ev, (e) => {
        e.preventDefault();
        if (ev === 'dragleave') depth = Math.max(0, depth - 1);
        if (ev === 'drop') depth = 0;
        if (depth === 0) zone.classList.remove('hot');
      });
    });

    document.addEventListener('drop', async (e) => {
      e.preventDefault();
      const items = e.dataTransfer.items;
      const collected = [];

      const walk = async (entry) => {
        if (!entry) return;
        if (entry.isFile) {
          await new Promise((res) => entry.file((f) => {
            if (entry.fullPath) {
              try { Object.defineProperty(f, 'webkitRelativePath', { value: entry.fullPath.replace(/^\//, '') }); } catch (err) { /* ignore */ }
            }
            collected.push(f);
            res();
          }));
        } else if (entry.isDirectory) {
          const reader = entry.createReader();
          const readBatch = () => new Promise((res) => reader.readEntries(async (batch) => {
            if (!batch.length) return res();
            for (const b of batch) await walk(b);
            res(await readBatch());
          }));
          await readBatch();
        }
      };

      if (items && items.length && items[0].webkitGetAsEntry) {
        const entries = [];
        for (const item of items) {
          const entry = item.webkitGetAsEntry();
          if (entry) entries.push(entry);
        }
        for (const en of entries) await walk(en);
      } else {
        collected.push(...e.dataTransfer.files);
      }

      if (collected.length) handleFiles(collected);
    });
  }

  /* ---------- настройки ---------- */

  function bindSliders() {
    const pairs = [
      ['size', 'px'], ['fontSize', 'px'], ['lineHeight', ''], ['padding', 'px'], ['borderWidth', 'px'],
    ];
    for (const [key, suffix] of pairs) {
      const input = el[key];
      const out = outputs[key];
      const sync = () => { out.textContent = input.value + suffix; };
      input.addEventListener('input', sync);
      sync();
    }
  }

  function readSettings() {
    return {
      size: Number(el.size.value),
      padding: Number(el.padding.value),
      fontSize: Number(el.fontSize.value),
      lineHeight: Number(el.lineHeight.value),
      align: el.align.value,
      fontFamily: el.fontFamily.value,
      textColor: el.textColor.value,
      bgColor: el.bgColor.value,
      borderColor: el.borderColor.value,
      borderWidth: Number(el.borderWidth.value),
      accentColor: el.accentColor.value,
      transparent: el.transparent.checked,
      pixelRatio: Number(el.pixelRatio.value),
    };
  }

  function styleFrom(settings) {
    return {
      size: settings.fontSize,
      family: settings.fontFamily,
      color: settings.textColor,
      bold: false,
      italic: false,
    };
  }

  function themeOpts(settings) {
    const hex = settings.bgColor;
    return {
      dim: mixColor(settings.textColor, settings.bgColor, 0.42),
      codeBg: mixColor(settings.textColor, settings.bgColor, 0.86),
      tableLine: mixColor(settings.textColor, settings.bgColor, 0.78),
      tableHead: mixColor(settings.textColor, settings.bgColor, 0.90),
      accentColor: settings.accentColor,
    };
  }

  function mixColor(fg, bg, bgWeight) {
    const parse = (c) => {
      const h = c.replace('#', '');
      const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
      const n = parseInt(f, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const a = parse(fg);
    const b = parse(bg);
    const out = a.map((v, i) => Math.round(v * (1 - bgWeight) + b[i] * bgWeight));
    return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
  }

  /* ---------- генерация ---------- */

  let busy = false;

  async function generate() {
    if (busy) return;
    const raw = el.textInput.value;
    if (!raw.trim()) {
      setStatus('Нет текста');
      return;
    }

    busy = true;
    el.generate.disabled = true;
    el.generate.textContent = 'Генерация…';
    setStatus('Раскладка…');

    try {
      const settings = readSettings();
      const style = styleFrom(settings);
      const opts = themeOpts(settings);

      /* формулы рендерятся через MathJax — ждём его готовности */
      await Measure.mathJaxReady();

      /* ждём загрузку всех начертаний, иначе метрики считаются по фолбэку
         и уже нарисованный текст наезжает сам на себя */
      await Measure.ensureFonts(settings.fontFamily, settings.fontSize);

      const blocks = el.mdMode.checked
        ? MD.parse(raw)
        : [{ type: 'paragraph', inline: MD.parseInline(raw.replace(/\n{2,}/g, '\n\n')) }];

      const units = await Blocks.buildUnits(blocks, style, opts);

      /* уступаем кадру, чтобы интерфейс успел перерисовать статус,
         но не зависим от requestAnimationFrame (в фоне он может не сработать) */
      await new Promise((resolve) => {
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        requestAnimationFrame(finish);
        setTimeout(finish, 50);
      });

      const pagesData = Layout.layout(units, {
        size: settings.size,
        padding: settings.padding,
        fontSize: settings.fontSize,
        lineHeight: settings.lineHeight,
        align: settings.align,
      });

      const canvases = pagesData.map((p) => Render.renderPage(p, settings));
      pages = canvases;
      renderPreview(canvases, settings);
      el.downloadZip.disabled = canvases.length === 0;
      setStatus(`${canvases.length} ${plural(canvases.length, 'страница', 'страницы', 'страниц')}`);
    } catch (err) {
      console.error(err);
      global.__lastError = err;
      setStatus('Ошибка: ' + err.message);
    } finally {
      busy = false;
      el.generate.disabled = false;
      el.generate.textContent = 'Сгенерировать';
    }
  }

  function plural(n, one, few, many) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function renderPreview(canvases, settings) {
    el.preview.innerHTML = '';

    if (!canvases.length) {
      el.preview.innerHTML = `<div class="placeholder"><div class="placeholder-ring"></div>
        <p>Ничего не поместилось</p><p class="sub">Уменьшите шрифт или увеличьте диаметр</p></div>`;
      return;
    }

    const maxThumb = 420;
    canvases.forEach((canvas, i) => {
      const card = document.createElement('div');
      card.className = 'card';

      const thumb = document.createElement('canvas');
      const scale = Math.min(1, maxThumb / settings.size);
      thumb.width = Math.round(settings.size * scale);
      thumb.height = Math.round(settings.size * scale);
      const tctx = thumb.getContext('2d');
      tctx.imageSmoothingQuality = 'high';
      tctx.drawImage(canvas, 0, 0, thumb.width, thumb.height);
      thumb.className = 'card-canvas';

      const foot = document.createElement('div');
      foot.className = 'card-foot';

      const index = document.createElement('span');
      index.className = 'card-index';
      index.textContent = String(i + 1).padStart(2, '0');

      const dl = document.createElement('button');
      dl.className = 'btn';
      dl.textContent = 'PNG';
      dl.addEventListener('click', () => downloadOne(canvas, i));

      foot.append(index, dl);
      card.append(thumb, foot);
      el.preview.appendChild(card);
    });
  }

  /* ---------- экспорт ---------- */

  function fileName(i) {
    return `circle_${String(i + 1).padStart(3, '0')}.png`;
  }

  async function downloadOne(canvas, i) {
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName(i);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  async function downloadAll() {
    if (!pages || !pages.length) return;
    const zip = new global.JSZip();
    for (let i = 0; i < pages.length; i++) {
      const blob = await new Promise((res) => pages[i].toBlob(res, 'image/png'));
      if (blob) zip.file(fileName(i), blob);
    }
    const out = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(out);
    a.download = 'circles.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 6000);
  }

  /* ---------- инициализация ---------- */

  const DEMO = `# Текст в круг

Вставьте свой текст или **перетащите .md-файл** — картинки из него подхватятся автоматически.

## Что поддерживается

- заголовки, списки, цитаты, таблицы, код
- формулы: $E = mc^2$ и блоки:

$$\\zeta = \\frac{\\eta U_0}{\\varepsilon\\varepsilon_0}$$

- фото: ![подпись](picture.png)

> Текст плавно обтекает круг, а всё, что не влезло, переходит на следующую страницу.
`;

  function init() {
    bindSliders();
    bindDrop();

    if (!el.textInput.value.trim()) el.textInput.value = DEMO;

    el.openFiles.addEventListener('click', () => el.filePicker.click());
    el.openFolder.addEventListener('click', () => el.folderPicker.click());

    el.filePicker.addEventListener('change', (e) => {
      handleFiles(e.target.files);
      e.target.value = '';
    });

    el.folderPicker.addEventListener('change', (e) => {
      handleFiles(e.target.files);
      e.target.value = '';
    });

    el.generate.addEventListener('click', generate);
    el.downloadZip.addEventListener('click', downloadAll);

    el.pixelRatio.addEventListener('change', () => { if (pages) generate(); });

    el.textInput.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        generate();
      }
    });

    /* перегенерация при смене настроек — с задержкой */
    let timer = null;
    const debounce = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (pages) generate(); }, 320);
    };
    [el.size, el.fontSize, el.lineHeight, el.padding, el.borderWidth].forEach((i) => {
      i.addEventListener('input', debounce);
    });
    [el.textColor, el.bgColor, el.borderColor, el.accentColor, el.fontFamily, el.align, el.transparent].forEach((i) => {
      i.addEventListener('change', () => { if (pages) generate(); });
    });

    document.fonts.ready.then(() => {
      if (!busy && !global.__lastError) setStatus('Готово');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
