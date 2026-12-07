/* One interactive dartboard; the existing game owns questions, timing and scores. */
(function () {
  'use strict';
  const t = (ru, en) => window.TM_LANG === 'en' ? en : ru;
  const degrees = d => d * Math.PI / 180;
  const point = (r,d) => [150+r*Math.cos(degrees(d)),150+r*Math.sin(degrees(d))];
  function wedge(inner, outer, a, b) {
    return `M ${point(outer,a)} A ${outer} ${outer} 0 0 1 ${point(outer,b)} L ${point(inner,b)} A ${inner} ${inner} 0 0 0 ${point(inner,a)} Z`;
  }
  function view(g) {
    const s = g.state, task = s.task;
    if (!task || !Array.isArray(task.options) || task.options.length < 2) return null;
    const h = window.React.createElement;
    const missed = Array.isArray(s.wrongPicks) ? s.wrongPicks : [];
    const feedback = s.fb;
    const seconds = Math.ceil(Math.max(0, Number(s.time) || 0));
    const label = task.label || '';
    const inScale = task.kind === 'Гамма' || task.kind === 'Scale';
    const nativePrompt = task.question && (window.TM_LANG !== 'en' || !/[А-Яа-яЁё]/.test(task.question));
    const prompt = nativePrompt ? task.question : label
      ? (inScale ? t('Какой ноты нет в гамме','Which note is outside the scale of') : t('Какой ноты нет в аккорде','Which note is outside the chord of'))+' '+label+'?'
      : t('Какая нота лишняя?','Which note does not fit?');
    const status = feedback
      ? feedback.ok ? t('В точку!','Bullseye!')
        : t('Лишняя нота: ','The odd note: ')+(task.options.find(o=>o.correct)?.name || '–')
      : missed.length ? t('Мимо. Есть ещё попытка.','Miss. You have one more try.')
        : t('Нажми на сектор, чтобы бросить дротик.','Tap a sector to throw a dart.');
    const count = task.options.length;
    const angle = 360/count;
    const board = h('svg',{className:'tm-note-board',viewBox:'0 0 300 300',role:'group','aria-label':t('Мишень с нотами','Dartboard with notes')},
      h('circle',{cx:150,cy:150,r:146,className:'tm-note-board-rim'}),
      h('circle',{cx:150,cy:150,r:137,className:'tm-note-board-frame'}),
      task.options.map((o,i)=>{
        const a=-90+i*angle+1, b=-90+(i+1)*angle-1, mid=(a+b)/2;
        const [lx,ly]=point(79,mid);
        const tried=missed.includes(i);
        const hit=!!feedback && feedback.i===i;
        const disabled=tried||!!feedback;
        const verdict=feedback&&o.correct?'correct':tried||hit?'miss':undefined;
        const pick=()=>{if(!disabled)g.pick(i);};
        return h('g',{role:'button',tabIndex:disabled?-1:0,'aria-disabled':disabled,'aria-label':t('Бросить в сектор ','Throw at sector ')+o.name,
          className:'tm-note-shoot-target',key:i,'data-verdict':verdict,
          onClick:pick,onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick();}}},
          h('path',{d:wedge(15,132,a,b),className:'tm-note-wedge'}),
          h('path',{d:wedge(113,127,a+1,b-1),className:'tm-note-ring'}),
          h('path',{d:wedge(41,49,a+1,b-1),className:'tm-note-ring tm-note-ring-inner'}),
          h('text',{x:lx,y:ly,dy:'.36em',textAnchor:'middle',className:'tm-note-shoot-label'},o.name));
      }),
      h('g',{'aria-hidden':true,pointerEvents:'none'},
        h('circle',{cx:150,cy:150,r:17,className:'tm-note-bull-ring'}),
        h('circle',{cx:150,cy:150,r:8,className:'tm-note-bull'})),
      task.options.map((o,i)=>{
        if(!missed.includes(i) && !(feedback&&feedback.i===i))return null;
        const [x,y]=point(100,-90+angle*(i+.5)-8);
        return h('g',{key:'dart-'+i,transform:`translate(${x} ${y})`,pointerEvents:'none','aria-hidden':true},
          h('g',{className:'tm-note-dart'},
            h('path',{d:'M0 0L39 14',stroke:'#37271f',strokeWidth:3,strokeLinecap:'round'}),
            h('path',{d:'M2 1l12 2-3 6Z',fill:'#fff6df',stroke:'#37271f',strokeWidth:1.5}),
            h('path',{d:'M26 10l11-7 13 6-10 6 3 12-13-6Z',fill:'#f0a45f',stroke:'#37271f',strokeWidth:1.8})));
      }));
    return h('section',{className:'tm-note-shoot','aria-label':t('Нотный тир','Note Shooter')},
      h('div',{className:'tm-note-shoot-play',key:g._taskIndex},
        s.quickRun ?
          h('div',{className:'tm-note-shoot-clock','aria-label':t('Задание ','Task ')+Math.min(g._taskIndex,s.roundLimit)+' / '+s.roundLimit},
            h('strong',null,Math.min(g._taskIndex,s.roundLimit)+' / '+s.roundLimit)) :
          h('div',{className:'tm-note-shoot-clock',role:'timer','aria-label':t('Осталось секунд: ','Seconds left: ')+seconds,'data-low':seconds<=10},
            h('strong',null,seconds),h('span',null,t('сек','sec'))),
        board),
      h('footer',{className:'tm-note-shoot-footer'},
        window.TM_PATCH_STAGE?.view({game:'note-shoot',text:prompt,verdict:feedback?.ok?'correct':feedback||missed.length?'wrong':undefined,stamp:s.mk})
          || h('div',{className:'tm-note-shoot-fallback'},h('img',{src:'./img/cat-f1.png',alt:''}),h('strong',null,prompt)),
        h('p',{role:'status',className:'tm-note-shoot-status','data-state':feedback?.ok?'correct':missed.length?'miss':undefined},status)));
  }
  window.TM_NOTE_SHOOT = {view};
})();
