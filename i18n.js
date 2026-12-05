// Локализация RU/EN. Русский — исходный текст страницы; для EN текст подменяется по словарю.
(function () {
  if (window.__tmI18n) return;
  window.__tmI18n = true;
  const KEY = 'tm_lang';
  let lang = null;
  try { lang = localStorage.getItem(KEY); } catch (e) {}
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested === 'ru' || requested === 'en') lang = requested;
  if (lang !== 'ru' && lang !== 'en') lang = /^ru|^uk|^be|^kk/i.test(navigator.language || '') ? 'ru' : 'en';
  window.TM_LANG = lang;
  const D = (window.TM_DICT = window.TM_DICT || {});
  const R = (window.TM_RULES = window.TM_RULES || []);
  const TG = '#contact';

  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  function tr(s) {
    const k = norm(s);
    if (!k || !/[А-Яа-яЁё₽]/.test(k)) return null;
    if (D[k] != null) return D[k];
    for (const [re, fn] of R) { const m = k.match(re); if (m) { const v = typeof fn === 'function' ? fn(m) : k.replace(re, fn); if (v != null) return v; } }
    if (k.includes(' · ')) {
      const parts = k.split(' · ');
      const out = parts.map((p) => (/[А-Яа-яЁё]/.test(p) ? tr(p) : p));
      if (out.every((x) => x != null)) return out.join(' · ');
    }
    return null;
  }
  function doText(n) {
    const v = n.nodeValue;
    const out = tr(v);
    if (out == null) return;
    const lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0];
    const nv = lead + out + tail;
    if (nv !== v) n.nodeValue = nv;
  }
  function doEl(el) {
    for (const a of ['alt', 'placeholder', 'title', 'aria-label']) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const o = tr(v); if (o != null && o !== v) el.setAttribute(a, o); }
    }
    if (el.tagName === 'A' && /yookassa\.ru/.test(el.getAttribute('href') || '')) {
      el.setAttribute('href', TG);
      el.removeAttribute('target');
      if (/[А-Яа-я]/.test(el.textContent) || el.textContent.trim() === 'Pay') el.textContent = 'Contact me';
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    if (root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    doEl(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { const p = n.parentNode; if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) continue; doText(n); }
      else doEl(n);
    }
  }
  window.TM_LANGUAGE_CONTROL = {
    navigationLabel: lang === 'ru' ? 'Основная навигация' : 'Main navigation',
    languageLabel: lang === 'ru' ? 'Switch to English' : 'Переключить на русский',
    otherLanguage: lang === 'ru' ? 'EN' : 'RU',
    switchLanguage() {
      const next = lang === 'ru' ? 'en' : 'ru';
      try {
        localStorage.setItem(KEY, next);
        const url = new URL(location.href);
        if (url.searchParams.has('lang')) {
          url.searchParams.delete('lang');
          location.replace(url.href);
        } else location.reload();
      } catch {
        const url = new URL(location.href);
        url.searchParams.set('lang', next);
        location.assign(url.href);
      }
    },
  };
  let queued = false;
  const pending = new Set();
  function flush() { queued = false; pending.forEach(walk); pending.clear(); }
  function prepareMainHeader() {
    const header = document.querySelector('.tm-header[data-dc-tpl]');
    const brand = header?.querySelector('a[href="#top"]');
    const nav = header?.querySelector('.tm-nav');
    if (!brand || !nav) return false;
    const accent = document.createElement('span');
    accent.textContent = '•';
    brand.replaceChildren('Tolya',accent,'Music');
    brand.removeAttribute('style');
    brand.classList.add('tm-main-wordmark');
    let theory = nav.querySelector('a[href^="./theory.html"]');
    if (!theory) theory = document.createElement('a');
    const games = nav.querySelector('a[href="./games.html"]');
    nav.insertBefore(theory,games);
    const url = new URL('./theory.html',document.baseURI);
    if (requested === 'ru' || requested === 'en') url.searchParams.set('lang',lang);
    theory.href = url.href;
    theory.textContent = lang === 'en' ? 'Theory' : 'Теория';
    let reviews = nav.querySelector('a[href="#reviews"]');
    if (!reviews) reviews = document.createElement('a');
    reviews.href = '#reviews';
    reviews.textContent = lang === 'en' ? 'Reviews' : 'Отзывы';
    nav.append(reviews);
    const contact = nav.querySelector('a[href="#contact"]');
    if (contact) nav.append(contact);
    return true;
  }
  function start() {
    document.documentElement.lang = lang;
    if ((location.pathname.endsWith('/') || location.pathname.endsWith('/index.html')) && !prepareMainHeader()) {
      const headerObserver = new MutationObserver(()=>{
        if (prepareMainHeader()) headerObserver.disconnect();
      });
      headerObserver.observe(document.body,{childList:true,subtree:true});
    }
    if (lang !== 'en') return;
    if (document.title) document.title = tr(document.title) || document.title;
    walk(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'characterData') pending.add(m.target);
        else if (m.type === 'attributes') pending.add(m.target);
        else m.addedNodes.forEach((n) => pending.add(n));
      }
      if (!queued) { queued = true; requestAnimationFrame(flush); }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['alt', 'placeholder', 'title', 'href', 'aria-label'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
