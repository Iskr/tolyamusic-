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
  // The instruments echo the existing costume of each game's Patch. The emblem
  // is decorative; the text always says which verdict the game returned.
  const motifs = {
    ab:'M7 16a9 9 0 0 1 18 0v5h-5v-6h5M7 15h5v6H7z',
    rhythm:'M7 8h7v7H7zm11 0h7v7h-7zM7 19h7v7H7zm11 0h7v7h-7z',
    chord:'M5 10h13m-9 5h13m-17 5h12m3-12 5 7-5 8',
    eq:'M4 16h4l3-6 4 12 4-10 4 4h5',
    bass:'M5 13h22M5 19h22M9 10v12m7-12v12m7-12v12',
    fake:'M19 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1 5 8 8',
    kill:'M26 16a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-5 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
    daily:'M7 9h18v16H7zM7 14h18M11 7v4m10-4v4m-9 7h3m3 0h3m-9 4h3'
  };
  const labels = {
    ab:[['Точно услышано','Heard it right'],['Не совпало','Not a match']],
    rhythm:[['Точно в ритм','On the beat'],['Проверь удары','Check the hits']],
    chord:[['Аккорд собран','Chord matched'],['Не тот аккорд','Check the chord']],
    eq:[['Частота найдена','Frequency found'],['Не та частота','Not that frequency']],
    bass:[['Точный грув','Groove found'],['Попробуй иначе','Try a different groove']],
    fake:[['Лишняя нота найдена','Odd note found'],['Не эта нота','Not that note']],
    kill:[['В точку','Bullseye'],['Мимо','Missed']],
    daily:[['Верно','Correct'],['Не совпало','Not a match']]
  };
  function view({game,text,verdict='',quiet=false,stamp}={}) {
    const key = normalize(game);
    const line = typeof text === 'string' && text.trim() ? text.trim() : t(meta[key][1],meta[key][2]);
    const h = window.React.createElement;
    const state = verdict === 'incorrect' ? 'wrong' : verdict;
    const flag = state === 'correct' ? '✓' : state === 'wrong' ? '×' : state === 'partial' ? '≈' : null;
    const label = state === 'partial' ? t('Грув работает','The groove works')
      : flag ? t(...labels[key][state === 'correct' ? 0 : 1]) : null;
    return h('aside',{className:'tm-patch-stage tm-patch-expressive','data-game':key,'data-verdict':state,'aria-label':t('Реплика Патча','Patch’s dialogue')},
      h('div',{key:flag ? state+':'+(stamp ?? '') : 'pose',className:'tm-patch-stage-art tm-patch-portrait','aria-hidden':'true'},
        h('svg',{className:'tm-patch-emblem',viewBox:'0 0 32 32',fill:'none'},
          h('path',{d:motifs[key],stroke:'currentColor',strokeWidth:1.55,strokeLinecap:'round',strokeLinejoin:'round'})),
        h('img',{src:art(key),alt:'',
          onError:e=>{if(!e.currentTarget.dataset.fallback){e.currentTarget.dataset.fallback='set';e.currentTarget.src='./img/cat-f1.png'}}}),
        flag ? h('span',{className:'tm-patch-flag'},flag) : null),
      h('strong',{className:'tm-patch-stage-name'},t('Патч','Patch')),
      h('p',{className:'tm-patch-stage-line',role:quiet?undefined:'status'},
        label ? h('strong',{className:'tm-patch-verdict-text'},label+'. ') : null,line));
  }
  window.TM_PATCH_STAGE={art,view};
})();
