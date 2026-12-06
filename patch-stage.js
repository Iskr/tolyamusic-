/* Static game portraits and contextual speech. Scoring, input and timing stay in the existing games. */
(function () {
  'use strict';
  const meta = {
    ab: ['listen','Слушаем A и B. Сравни два примера и выбери тот, что подходит.','Listen to A and B. Compare the two clips and choose the one that fits.'],
    rhythm: ['rhythm','Сначала поймай ритм на слух, потом отметь удары на сетке.','Listen for the rhythm first, then mark the hits on the grid.'],
    chord: ['runner','Сверь ноты аккорда с заданием и продолжай забег.','Check the chord notes against the prompt, then keep running.'],
    eq: ['lab','Сравни высоту неизвестного тона с ориентиром 440 Гц.','Compare the unknown tone with the 440 Hz reference.'],
    bass: ['bass','Послушай, как бас ложится на бочку. Время входа меняет грув.','Listen to how the bass sits against the kick. Its timing changes the groove.'],
    fake: ['detective','Сначала образец. Затем слушай варианты и ищи звук, которого там не было.','Start with the example. Then listen for the sound that was not in it.'],
    kill: ['darts','Выбери сектор с нотой, которая не подходит к заданию.','Choose the sector with the note that does not fit.'],
    daily: ['calendar','В задании дня пригодятся слух, ритм и гармония.','Today’s challenge brings ear training, rhythm and harmony together.']
  };
  const aliases = {'note-shoot':'kill','note-shooter':'kill','odd':'fake','odd-note':'fake',
    'frequency':'eq','chord-rush':'chord','rhythm-bomb':'rhythm','build-bass':'bass'};
  const t = (ru,en) => window.TM_LANG === 'en' ? en : ru;
  const normalize = game => Object.hasOwn(meta,game) ? game :
    Object.hasOwn(aliases,game) ? aliases[game] : 'daily';
  const art = game => './img/patch-stage-'+meta[normalize(game)][0]+'.webp';
  function view({game,text,verdict='',quiet=false}={}) {
    const key = normalize(game);
    const line = typeof text === 'string' && text.trim() ? text.trim() : t(meta[key][1],meta[key][2]);
    const h = window.React.createElement;
    return h('aside',{className:'tm-patch-stage','data-game':key,'data-verdict':verdict,'aria-label':t('Реплика Патча','Patch’s dialogue')},
      h('img',{src:art(key),className:'tm-patch-stage-art',alt:'',
        onError:e=>{if(!e.currentTarget.dataset.fallback){e.currentTarget.dataset.fallback='set';e.currentTarget.src='./img/cat-f1.png'}}}),
      h('strong',{className:'tm-patch-stage-name'},t('Патч','Patch')),
      h('p',{className:'tm-patch-stage-line',role:quiet?undefined:'status'},line));
  }
  window.TM_PATCH_STAGE={art,view};
})();
