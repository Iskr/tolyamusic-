// Shared controls for the desktop stage and the compact phone stage.
window.TM_ARCADE = (() => {
  const t = (ru, en) => window.TM_LANG === 'en' ? en : ru;
  const h = (...args) => React.createElement(...args);
  const btn = (label, action, attrs = {}) => h('button', { type: 'button', onClick: action, ...attrs }, label);
  const row = (...items) => h('div', { className: 'tm-actions' }, ...items);
  const wrap = (...items) => h('div', { className: 'tm-lesson' }, ...items);
  const hz = value => value + t(' Гц', ' Hz');
  const steps = pattern => pattern.flatMap((on, i) => on ? [i + 1] : []).join(', ') || '—';
  const names = notes => notes.map(n => TM.PC_NAMES[n % 12]).join(' · ') || '—';
  const modeName = mode => mode === 'practice' ? t('Тренировка', 'Practice') : t('Соревнование', 'Competition');
  const modes = ['practice', 'challenge'];
  function direct(id) {
    const url = new URL(location.href);
    url.search = ''; url.hash = 'arcade'; url.searchParams.set('game', id);
    return url;
  }
  function roundUrl(config) {
    const url = direct(config.game);
    const keys = ['v','seed','mode'];
    if (config.game==='rhythm') keys.push('bpm');
    if (config.game==='bass') keys.push('level');
    if (config.game==='daily') keys.push('day');
    for (const key of keys) url.searchParams.set(key, config[key]);
    return url.href;
  }
  function read(game) {
    const p = new URLSearchParams(location.search), id = p.get('game');
    if (!Object.hasOwn(game.META, id)) return null;
    const validSeed = /^\d{1,10}$/.test(p.get('seed')) && Number(p.get('seed')) <= 0xffffffff && p.get('v') === '1';
    const number = (key,min,max,fallback) => {const n = Number(p.get(key)); return p.has(key) && Number.isInteger(n) && n >= min && n <= max ? n : fallback;};
    return { game:id, seed:validSeed ? Number(p.get('seed')) : null, mode:modes.includes(p.get('mode')) ? p.get('mode') : 'challenge',
      bpm:number('bpm',60,140,100), bassLevel:number('level',0,4,0), day:/^\d{4}-\d{2}-\d{2}$/.test(p.get('day')) ? p.get('day') : game.dateKey() };
  }
  function scoreRule(id) {
    const thresholds = id === 'ab' || id === 'rhythm' ? '3 → ×1.2, 5 → ×1.5' : id === 'fake' ? '3 → ×1.2, 5 → ×1.5, 10 → ×2' : '3 → ×1.2, 5 → ×1.5, 10 → ×2, 15 → ×3';
    const standard=t('Множитель за серию','Streak multiplier')+' · '+thresholds+'.';
    const speed=t(' Бонус скорости до 308 очков за первые 4 секунды.', ' Speed adds up to 308 points within the first four seconds.');
    const note=t('100 очков на первом уровне, затем +50 за уровень. Исправление даёт половину базы.', '100 base points at level one, then +50 per level. A correction earns half base points.');
    switch(id){
      case 'eq': return t('4 этапа по 3 верных ответа. За ответ с первой попытки — 50 очков, максимум 600.', '4 stages with 3 correct answers each. A first-try answer earns 50 points, up to 600.');
      case 'ab': return t('6 вопросов. Верный ответ даёт 200 очков × множитель серии. Серия начинается заново в каждом раунде.', 'Six questions. A correct answer earns 200 points × streak multiplier. Each round starts a new streak.')+' '+standard;
      case 'bass': return t('Два рисунка за уровень. Первая проверка даёт до 100 очков за рисунок. Дальше можно менять бас и слушать.', 'Two patterns per level. The first check earns up to 100 points per pattern. Keep editing and listening afterwards.');
      case 'rhythm': return t('150 очков + 60 за уровень выше первого, затем множитель серии. Исправление даёт половину базы. Четвёртый рисунок — босс, 2000 за точный первый ответ.', '150 base points + 60 per level above one, then the streak multiplier. Corrections earn half base points. Pattern four is a boss worth 2000 on the first try.')+' '+standard;
      case 'daily': return t('10 нот, 3 ритма, 3 аккорда. Ноты и аккорды дают 100 очков, ритмы 150. Исправление даёт половину базы. У всех темп 100 BPM.', '10 note, 3 rhythm and 3 chord tasks. Notes and chords earn 100 base points, rhythms 150. Corrections earn half base points. Tempo is 100 BPM for everyone.')+speed+' '+standard;
      case 'fake': return note+' '+standard;
      default: return note+speed+(id==='kill'?t(' Промах с первой попытки снимает 100 очков.', ' A first miss costs 100 points.'):'')+' '+standard+' '+t('За босса 2000 очков с первой попытки или 1000 со второй.', 'Boss reward: 2000 on the first attempt or 1000 on the second.');
    }
  }
  function ShareGame({game}) {
    const [status, setStatus] = React.useState('idle');
    const field = React.useRef(null);
    React.useEffect(() => {
      if (status === 'manual') {
        field.current.focus();
        field.current.select();
      }
      if (status !== 'copied') return;
      const timer = setTimeout(() => setStatus('idle'), 2500);
      return () => clearTimeout(timer);
    }, [status]);
    const url = direct(game).href;
    async function copy() {
      try {
        await navigator.clipboard.writeText(url);
        setStatus('copied');
      } catch {
        setStatus('manual');
        field.current?.select();
      }
    }
    const copied = status === 'copied';
    const icon = h('svg', {width:16, height:16, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor',
      strokeWidth:1.75, strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true},
      h('path', {d:copied ? 'm4 12 5 5L20 6' : 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'})
    );
    return h(React.Fragment, null,
      h('button', {type:'button', className:'tm-share', onClick:copy,
        title:t('Скопировать ссылку на игру','Copy game link')}, icon,
        h('span', {'aria-live':'polite'}, copied ? t('Скопировано','Copied') : t('Поделиться','Share'))),
      status === 'manual' && h('label', null, t('Скопируй ссылку','Copy this link'),
        h('input', {className:'tm-share-url', ref:field, readOnly:true, value:url, onFocus:e=>e.target.select()})));
  }
  function settings(g){
    const s=g.state;
    return wrap(row(...modes.map(m=>btn(modeName(m),()=>g.setState({chordMode:m}),{key:m,'aria-pressed':s.chordMode===m}))),
      h('small',null,s.chordMode==='practice'?t('Без таймера и рейтинга. Можно повторять задания.', 'No timer or ranking. Retry tasks freely.'):scoreRule(s.game)),
      h(ShareGame,{key:s.game,game:s.game}));
  }
  function oddControls(g,task) {
    return row(btn(t('▶ Образец','▶ Example'),()=>g.playOdd(task.reference)),
      ...task.options.map((o,i)=>btn('▶ '+(i+1),()=>g.playOdd([o.midi]),{key:i,'aria-label':t('Послушать ','Listen to ')+o.name})));
  }
  function audio(g,task,track=false) {
    const mix = task.stage >= 3;
    const play = wet => {
      TM_EQ.play(g,task,wet);
      if (track) g.setState(wet ? {eqWet:true} : {eqDry:true});
    };
    return row(btn(mix ? t('▶ Исходная смесь','▶ Original mix') : t('▶ Послушать тон','▶ Play tone'),()=>play(false)),
      mix && btn(t('▶ С эквалайзером','▶ With EQ'),()=>play(true)));
  }
  function frequencyGame(g) {
    const s = g.state, task = s.eqDeck[s.eqIndex], numeric = task.stage === 2;
    const answered = s.eqAnswer !== null;
    const value = Number(s.eqChoice);
    const ready = s.eqDry && (task.stage < 3 || s.eqWet) && Number.isFinite(value) && value > 0;
    const correct = answered && TM_EQ.matches(task,s.eqAnswer);
    const prompt = numeric ? t('Какая частота звучит?','What frequency do you hear?') :
      task.stage === 1 ? t('Выбери ближайшую частоту','Choose the closest frequency') : t('Какой тон стал громче?','Which tone got louder?');
    function check() {
      if (answered || !ready) return;
      const ok = TM_EQ.matches(task,value), first = !s.eqTried;
      if (!ok) g.miss({kind:'eq',task,q:prompt,mine:hz(value),right:hz(task.hz),why:t('Послушай пример ещё раз.','Listen to the example again.')});
      g.setState({eqAnswer:value,eqTried:true,score:s.score+(first && ok ? TM_EQ.points : 0),
        right:s.right+(first && ok ? 1 : 0),total:s.total+(first ? 1 : 0)});
      g.say(ok ? 'correct' : 'wrong');
    }
    function next() {
      TM_EQ.stop(g);
      const reset = {eqAnswer:null,eqChoice:null,eqDry:false,eqWet:false,eqPlaying:null};
      if (!correct) {
        const updated = s.eqDeck.slice();
        if (!g._drill) updated[s.eqIndex] = TM_EQ.question(s.eqIndex,g.r,task.hz);
        g.setState({...reset,eqDeck:updated});
      } else if (s.eqIndex + 1 === s.eqDeck.length) g.finish();
      else g.setState({...reset,eqTried:false,eqIndex:s.eqIndex+1});
    }
    const signed = s.eqAnswer - task.hz;
    return wrap(h('small',null,t('Этап ','Stage ')+task.stage+' / 4 · '+t('Задание ','Task ')+(s.eqIndex%3+1)+' / 3'),
      h('strong',null,prompt),audio(g,task,true),
      numeric && h('small',null,t('От 1000 до 3000 Гц. Допуск ±300 Гц.','1000 to 3000 Hz. Tolerance ±300 Hz.')),
      task.stage >= 3 && h('small',null,t('Сравни обе версии одной смеси.','Compare both versions of the same mix.')),
      (task.stage === 1 || numeric) && h('div',{className:'tm-tone-ref'},
        h('small',null,t('Послушать ориентир','Reference tones')),
        ...(numeric ? [1000,2000,3000] : task.choices).map(f=>btn('▶ '+hz(f),()=>TM_EQ.play(g,{stage:1,hz:f,tones:[f]}),{key:f}))),
      numeric ? h('label',{className:'tm-tone-input'},t('Твой ответ, Гц','Your answer, Hz'),
        h('input',{type:'number',inputMode:'numeric',min:1,step:1,disabled:answered,value:s.eqChoice ?? '',
          onChange:e=>g.setState({eqChoice:e.target.value}),onKeyDown:e=>{if(e.key==='Enter')check();}})) :
        row(...task.choices.map(f=>btn(hz(f),()=>g.setState({eqChoice:f}),{key:f,disabled:answered,'aria-pressed':s.eqChoice===f}))),
      answered ? wrap(h('span',{role:'status'},(correct?t('Верно','Correct'):t('Пока мимо','Not quite'))+' · '+hz(task.hz)+
        (numeric ? t(' · отклонение ',' · difference ')+(signed>0?'+':'')+hz(signed) : '')),
        btn(correct?t('Дальше →','Next →'):t('Попробовать ещё','Try again'),next)) :
        btn(t('Проверить','Check'),check,{disabled:!ready}));
  }
  const demo = Array.from({length:16},(_,i)=>i===0||i===8);
  function tutorial(g) {
    const s=g.state, play=()=>{g.setState({demoStage:'listen'});g.playPattern(demo,false,()=>g.setState({demoStage:'input'}),1)};
    const active=s.demoStage==='input', checked=s.demoStage==='result';
    const correct=s.demoPads===5;
    return wrap(h('strong',null,t('Разминка · один такт','Warm-up · one bar')),h('small',null,t('Послушай рисунок и отметь доли, на которых слышен удар.', 'Listen to the pattern and mark the beats where you hear a hit.')),
      row(btn(t('▶ Пример','▶ Example'),play,{disabled:s.demoStage==='listen'}),...[0,1,2,3].map(i=>btn(i+1,()=>g.setState({demoPads:s.demoPads^(1<<i)}),{key:i,disabled:!active,'aria-pressed':!!(s.demoPads&(1<<i))}))),
      checked?h('span',{role:'status'},correct?t('Точно! Удары на первой и третьей долях.', 'Exactly! The hits are on beats one and three.'):t('Удары были на первой и третьей долях. Можно послушать ещё.', 'The hits were on beats one and three. Listen again if you like.')):null,
      checked?btn(t('Начать раунд','Start round'),()=>g.setState({demoStage:null},()=>g.rhRound(false))):btn(t('Проверить','Check'),()=>g.setState({demoStage:'result'}),{disabled:!active}));
  }
  function review(g){
    const s=g.state, errors=g._misses||[];
    return wrap(h('strong',null,t('Разбор ошибок','Review your answers')),errors.length===0?h('span',null,t('Без промахов','No misses')):null,
      ...errors.map((e,i)=>h('details',{key:i},h('summary',null,(i+1)+'. ',e.q),wrap(h('span',null,t('Твой ответ','Your answer'),' · ',e.mine),h('span',null,t('Ориентир','Target'),' · ',e.right),h('small',null,e.why),
      e.kind==='eq'?audio(g,e.task):e.kind==='ab'?row(...['A','B'].map(w=>btn('▶ '+w,()=>g.reviewSound(()=>e.task[w](g.now())),{key:w}))):e.replay?btn(t('▶ Послушать','▶ Listen'),()=>g.reviewSound(e.replay)):null,
      btn(t('Отработать это задание','Practise this task'),()=>g.trainError(e))))),
      row(h('a',{href:'./index.html#'+({eq:'eq-lesson',rhythm:'rhythm-lessons',bass:'bass-lessons'}[s.game] || 'harmony-lessons')},s.game==='eq'?t('Программа курса · продвинутая эквализация','Course syllabus · advanced EQ'):s.game==='rhythm'?t('Программа курса · ритм','Course syllabus · rhythm'):s.game==='bass'?t('Программа курса · бас','Course syllabus · bass'):t('Программа курса · гармония и мелодия','Course syllabus · harmony and melody')),
      g._roundLink&&h('a',{href:g._roundLink},t('Вызов другу · ссылка на этот раунд','Challenge a friend · link to this round'))),
      g._roundLink&&row(btn(t('Скопировать ссылку','Copy challenge link'),async e=>{
        const field=e.currentTarget.parentElement.querySelector('input');
        try {await navigator.clipboard.writeText(g._roundLink);g.setState({shareNote:t('Ссылка скопирована','Link copied')});}
        catch {field.focus();field.select();g.setState({shareNote:t('Скопируй выделенную ссылку','Copy the selected link')});}
      }),h('input',{readOnly:true,value:g._roundLink,'aria-label':t('Ссылка для друга','Challenge URL'),onFocus:e=>e.target.select()}),h('small',{role:'status'},s.shareNote)));
  }
  return {t,steps,names,direct,read,roundUrl,settings,oddControls,frequencyGame,tutorial,review};
})();
