// A presentation of the existing games, not a separate copy of the game engine.
(() => {
  'use strict';
  const root = document.documentElement;
  const enabled = () => root.dataset.tmSurface === 'telegram';
  const mark = () => { root.dataset.tmSurface = 'telegram'; };
  const nativeApp = () => window.TM_ARCADE?.telegramApp?.() || null;
  if (new URLSearchParams(location.search).get('app') === 'telegram') mark();
  document.addEventListener('DOMContentLoaded', () => { if (nativeApp()) mark(); }, { once:true });

  function mount(game) {
    const app = nativeApp();
    if (!app) return null;
    mark();
    const back = app.BackButton;
    let shown = false;
    const goBack = () => {
      const s = game.state;
      if (s.rulesOpen) game.closeRules();
      else if (s.pickOpen) game.closePicker();
      else if (s.shell) game.closeShell();
    };
    const update = () => {
      const s = game.state;
      const next = !!(s.pickOpen || s.shell || s.rulesOpen);
      if (next === shown) return;
      shown = next;
      try { if (next) back?.show?.(); else back?.hide?.(); } catch {}
    };
    try { back?.onClick?.(goBack); } catch {}
    try { app.setHeaderColor?.('#f7e4d5'); } catch {}
    try { app.setBackgroundColor?.('#f8ede1'); } catch {}
    try { app.setBottomBarColor?.('#f8ede1'); } catch {}
    update();
    return {update, destroy() {
      try { back?.offClick?.(goBack); } catch {}
      try { back?.hide?.(); } catch {}
    }};
  }

  window.TM_TELEGRAM_GAMES = {enabled, mount};
})();
