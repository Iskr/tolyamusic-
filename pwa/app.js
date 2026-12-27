document.addEventListener("DOMContentLoaded", () => {
  const en = new URLSearchParams(location.search).get('lang') === 'en' ||
    (!location.search.includes('lang=') && window.TM_LANG === 'en');
  const bar = document.createElement('header');
  bar.id = 'musicBar';
  bar.innerHTML = `<div><strong>Anatoly Music</strong>
    <a href="?app=pwa&lang=${en?'ru':'en'}">${en?'RU':'EN'}</a>
    <button data-panel="install">${en?'Install':'Установить'}</button>
    <button data-panel="pro">Pro</button></div>
    <section hidden id="install">
    <b>iPhone</b> · ${en?'Safari → Share → Add to Home Screen':'Safari → Поделиться → На экран «Домой»'}<br>
    <b>Android</b> · ${en?'Chrome → ⋮ → Add to Home screen → Install':'Chrome → ⋮ → Добавить на главный экран → Установить'}
    <p id="cacheState"></p></section>
    <section hidden id="pro"><b>Anatoly Music Pro</b><p>${en?'More games are in development. Purchases are closed. One account for web, Android and iPhone is planned.':'Готовим дополнительные игры. Покупки пока закрыты. Планируем единый аккаунт и общий прогресс на сайте, Android и iPhone.'}</p></section>`;
  document.body.prepend(bar);
  for (const button of bar.querySelectorAll('button')) {
    button.setAttribute('aria-expanded','false');
    button.onclick = () => {
      for (const b of bar.querySelectorAll('button')) {
        const panel = bar.querySelector('#'+b.dataset.panel);
        panel.hidden = b !== button || !panel.hidden;
        b.setAttribute('aria-expanded',String(!panel.hidden));
      }
    };
  }
  const state = bar.querySelector('#cacheState');
  state.textContent = en?'Offline cache unavailable yet.':'Офлайн-копия пока недоступна.';
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./anatoly-sw.js').then(() => navigator.serviceWorker.ready).then(() => {
      state.textContent = en?'Catalog cached. Scores and some sounds need internet.':'Каталог сохранён. Для рейтингов и некоторых звуков нужен интернет.';
    }).catch(console.warn);
  }
});
