/* Хранилище загруженных файлов: сопоставляет имена из Markdown с blob-URL. */

(function (global) {
  'use strict';

  const byName = new Map();
  const byPath = new Map();
  const objects = [];

  function normalize(p) {
    return String(p).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\//, '').toLowerCase();
  }

  function add(name, blob) {
    const url = URL.createObjectURL(blob);
    objects.push(url);

    const norm = normalize(name);
    byPath.set(norm, url);

    const base = normalize(norm.split('/').pop());
    byName.set(base, url);

    const noExt = base.replace(/\.[^.]+$/, '');
    if (!byName.has(noExt)) byName.set(noExt, url);

    /* также регистрируем по короткому относительному пути внутри архива */
    const parts = norm.split('/');
    for (let i = 1; i < parts.length; i++) {
      const sub = parts.slice(i).join('/');
      if (!byPath.has(sub)) byPath.set(sub, url);
    }

    return url;
  }

  function resolveSrc(src) {
    if (!src) return null;
    if (/^(data:|blob:|https?:|file:)/i.test(src)) return src;

    let clean = String(src).split('#')[0].split('?')[0];
    try { clean = decodeURIComponent(clean); } catch (e) { /* оставляем как есть */ }

    const norm = normalize(clean);
    if (byPath.has(norm)) return byPath.get(norm);

    const base = normalize(norm.split('/').pop());
    if (byName.has(base)) return byName.get(base);

    return null;
  }

  function clear() {
    for (const u of objects) URL.revokeObjectURL(u);
    objects.length = 0;
    byName.clear();
    byPath.clear();
  }

  global.FileStore = {
    add,
    resolveSrc,
    clear,
    get count() { return objects.length; },
  };
})(window);
