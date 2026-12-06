/* Visual game board. The existing Note Shooter still owns timing, questions and scoring. */
(function () {
  'use strict';

  const t = (ru, en) => window.TM_LANG === 'en' ? en : ru;

  function view(g) {
    const s = g.state, task = s.task;
    if (!task || !Array.isArray(task.options)) return null;
    const h = window.React.createElement;
    const missed = Array.isArray(s.wrongPicks) ? s.wrongPicks : [];
    const feedback = s.fb;
    const seconds = Math.ceil(Math.max(0, Number(s.time) || 0));
    const label = task.label || '';
    const inScale = task.kind === 'Гамма' || task.kind === 'Scale';
    const nativePrompt = task.question && (window.TM_LANG !== 'en' || !/[А-Яа-яЁё]/.test(task.question));
    const prompt = nativePrompt ? task.question : label
      ? inScale ? t('Какой ноты нет в этой гамме?','Which note is outside this scale?')
        : t('Какой ноты нет в этом аккорде?','Which note is outside this chord?')
      : t('Какая нота лишняя?','Which note does not fit?');
    const status = feedback
      ? feedback.ok ? t('В точку!','Bullseye!')
        : t('Лишняя нота: ','The odd note: ')+(task.options.find(o=>o.correct)?.name || '–')
      : missed.length ? t('Мимо. Есть ещё попытка.','Miss. You have one more try.') : ' ';
    const dart = () => h('svg', {className:'tm-note-dart', viewBox:'0 0 46 30', focusable:'false','aria-hidden':true},
      h('path',{d:'M3 19L34 11',stroke:'#60331f',strokeWidth:2.8,strokeLinecap:'round'}),
      h('path',{d:'M7 17L15 10l8 2-4 4-2 7-6-3Z',fill:'#e19269',stroke:'#60331f',strokeWidth:1.25}),
      h('path',{d:'M33 9l8 .3-6 5Z',fill:'#fff1cf',stroke:'#60331f',strokeWidth:1.25}));
    return h('section',{className:'tm-note-shoot','aria-label':t('Нотный тир','Note Shooter')},
      h('header',{className:'tm-note-shoot-head'},
        h('img',{src:'./img/cat-f1.png',alt:'',className:'tm-note-shoot-patch'}),
        h('div',{className:'tm-note-shoot-prompt'},
          h('span',{className:'tm-note-shoot-kicker'},t('Патч · нотный тир','Patch · note shooter')),
          h('h2',null,prompt),
          !nativePrompt && label && h('strong',{className:'tm-note-shoot-brief'},label)),
        h('div',{className:'tm-note-shoot-clock',role:'timer','aria-label':t('Осталось секунд: ','Seconds left: ')+seconds,'data-low':seconds<=10},
          h('strong',null,seconds),h('span',null,t('сек','sec')))),
      h('div',{className:'tm-note-shoot-rack',key:g._taskIndex,style:{'--tm-note-columns':Math.min(4,task.options.length)},role:'group','aria-label':t('Ноты-мишени','Note targets')},
        task.options.map((o,i)=>{
          const tried = missed.includes(i);
          const hit = !!feedback && feedback.i===i;
          const verdict = feedback && o.correct ? 'correct' : tried || hit ? 'miss' : undefined;
          return h('button',{type:'button',className:'tm-note-shoot-target',key:i,disabled:tried || !!feedback,
            onClick:()=>g.pick(i),'aria-label':t('Выбрать ноту ','Choose note ')+o.name,'data-verdict':verdict},
            h('span',{className:'tm-note-shoot-disc'},
              h('span',{className:'tm-note-shoot-label'},o.name), (tried || hit) && dart()));
        })),
      h('p',{role:'status',className:'tm-note-shoot-status','data-state':feedback?.ok?'correct':missed.length?'miss':undefined},status));
  }

  window.TM_NOTE_SHOOT = {view};
})();
