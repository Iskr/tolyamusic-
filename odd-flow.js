/* Standalone presentation for Odd Note. Audio, scoring and timing belong to the game. */
(function () {
  'use strict';

  const t = (ru, en) => window.TM_LANG === 'en' ? en : ru;

  function view(g) {
    const s = g.state, task = s.task;
    if (!task || !Array.isArray(task.reference) || !Array.isArray(task.options)) return null;
    const h = window.React.createElement;
    const loading = s.oddPhase === 'sample';
    const feedback = s.oddPhase === 'feedback';
    const selected = Number.isInteger(s.oddSelected) ? s.oddSelected : null;
    const chosen = selected === null ? null : task.options[selected];
    const correctIndex = feedback ? task.options.findIndex(o => o.correct) : -1;
    const status = loading
      ? t('Патч играет образец…','Patch is playing the example…')
      : feedback && chosen
        ? chosen.correct ? t('Верно!','Correct!')
          : t('Лишний звук: ','The odd sound: ')+(correctIndex+1)+'.'
        : '';
    const rounds = window.TM_ARCADE?.ODD_ROUNDS || 8;
    const progress = Math.min(rounds, Math.max(1, Number(s.total || 0)+(feedback ? 0 : 1)));
    const playIcon = () => h('svg',{viewBox:'0 0 18 18',width:18,height:18,fill:'currentColor','aria-hidden':true},
      h('path',{d:'M5 3.5c0-.74.79-1.21 1.45-.85l9 5.5a1 1 0 0 1 0 1.7l-9 5.5A.98.98 0 0 1 5 14.5z'}));
    return h('section',{className:'tm-odd-flow','aria-label':t('Лишняя нота','Odd Note')},
      h('div',{className:'tm-odd-flow-head'},
        h('img',{className:'tm-odd-flow-patch',src:'./img/cat-f1.png',alt:''}),
        h('div',{className:'tm-odd-flow-title'},
          h('h2',null,t('Какого звука не было в образце?','Which sound was not in the example?')),
          h('p',null,t('Послушай образец, сравни звуки и выбери лишний.','Listen to the example, compare the sounds and choose the odd one.'))),
        h('span',{className:'tm-odd-flow-progress','aria-label':t('Задание ','Question ')+progress+t(' из ',' of ')+rounds},progress+' / '+rounds)),
      h('div',{className:'tm-odd-flow-sample'},
        h('button',{type:'button',className:'tm-odd-flow-example',onClick:()=>g.oddListen(),disabled:loading,'data-playing':loading || s.oddPlaying === 'sample'},
          playIcon(),t('Послушать образец','Listen to the example')),
        h('span',{className:'tm-odd-flow-status',role:'status'},status)),
      h('div',{className:'tm-odd-flow-options',style:{'--tm-odd-count':task.options.length},role:'group','aria-label':t('Варианты ответа','Answer options')},
        task.options.map((_,i) => {
          const name=t('Звук ','Sound ')+(i+1);
          const isSelected = selected === i;
          const verdict = feedback ? i === correctIndex ? 'correct' : isSelected ? 'incorrect' : undefined : undefined;
          return h('div',{key:i,className:'tm-odd-flow-option','data-selected':isSelected,'data-verdict':verdict},
            h('button',{type:'button',className:'tm-odd-flow-listen',onClick:()=>g.oddListenOption(i),disabled:loading,
              'aria-label':t('Послушать звук ','Listen to sound ')+(i+1),title:t('Послушать звук ','Listen to sound ')+(i+1),'data-playing':s.oddPlaying === i},
              playIcon()),
            h('button',{type:'button',className:'tm-odd-flow-choice',onClick:()=>g.oddSelect(i),disabled:loading || feedback,
              'aria-label':t('Выбрать звук ','Choose sound ')+(i+1),'aria-pressed':isSelected},name));
        })),
      h('div',{className:'tm-odd-flow-footer'},
        h('button',{type:'button',className:'tm-odd-flow-next',onClick:()=>g.oddSubmit(),disabled:loading || feedback || selected === null},
          t('Далее','Next'),' →')));
  }

  window.TM_ODD_FLOW = {view};
})();
