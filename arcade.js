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
    if (config.v === 2) keys.push('difficulty');
    if (config.game==='daily') keys.push('day');
    for (const key of keys) url.searchParams.set(key, config[key]);
    return url.href;
  }
  function read(game) {
    const p = new URLSearchParams(location.search), id = p.get('game');
    if (!Object.hasOwn(game.META, id)) return null;
    const isEq = id === 'eq';
    const difficulty = TM_EQ.levels.includes(p.get('difficulty')) ? p.get('difficulty') : null;
    const validSeed = /^\d{1,10}$/.test(p.get('seed')) && Number(p.get('seed')) <= 0xffffffff &&
      ((p.get('v') === '2' && difficulty !== null && id !== 'bass') || (p.get('v') === '1' && !isEq));
    const number = (key,min,max,fallback) => {const n = Number(p.get(key)); return p.has(key) && Number.isInteger(n) && n >= min && n <= max ? n : fallback;};
    const level = validSeed ? (p.get('v') === '1' ? 'mid' : difficulty) : null;
    const mode = id === 'daily' && level && level !== 'mid' ? 'practice' :
      modes.includes(p.get('mode')) ? p.get('mode') : (isEq ? 'practice' : 'challenge');
    return { game:id, difficulty:level, oldEqLink:isEq && p.get('v') === '1' && p.has('seed'), seed:validSeed ? Number(p.get('seed')) : null, mode,
      bpm:number('bpm',60,140,100), bassLevel:number('level',0,4,0), day:/^\d{4}-\d{2}-\d{2}$/.test(p.get('day')) ? p.get('day') : game.dateKey() };
  }
  function scoreRule(id) {
    const thresholds = id === 'ab' || id === 'rhythm' ? '3 → ×1.2, 5 → ×1.5' : id === 'fake' ? '3 → ×1.2, 5 → ×1.5, 10 → ×2' : '3 → ×1.2, 5 → ×1.5, 10 → ×2, 15 → ×3';
    const standard=t('Множитель за серию','Streak multiplier')+' · '+thresholds+'.';
    const speed=t(' Бонус скорости до 308 очков за первые 4 секунды.', ' Speed adds up to 308 points within the first four seconds.');
    const note=t('100 очков на первом уровне, затем +50 за уровень. Исправление даёт половину базы.', '100 base points at level one, then +50 per level. A correction earns half base points.');
    switch(id){
      case 'eq': return t('12 вопросов. Правильный ответ с первой попытки — 50 очков, максимум 600. В общий рейтинг идёт только «Мидл».', '12 questions. First-try correct answers earn 50 points, up to 600. Only Intermediate counts towards the leaderboard.');
      case 'ab': return t('6 вопросов. Верный ответ даёт 200 очков × множитель серии. Серия начинается заново в каждом раунде.', 'Six questions. A correct answer earns 200 points × streak multiplier. Each round starts a new streak.')+' '+standard;
      case 'bass': return t('Два рисунка за уровень. Первая проверка даёт до 100 очков за рисунок. Дальше можно менять бас и слушать.', 'Two patterns per level. The first check earns up to 100 points per pattern. Keep editing and listening afterwards.');
      case 'rhythm': return t('150 очков + 60 за уровень выше первого, затем множитель серии. Исправление даёт половину базы. Четвёртый рисунок — босс, 2000 за точный первый ответ.', '150 base points + 60 per level above one, then the streak multiplier. Corrections earn half base points. Pattern four is a boss worth 2000 on the first try.')+' '+standard;
      case 'daily': return t('10 нот, 3 ритма, 3 аккорда. Ноты и аккорды дают 100 очков, ритмы 150. Исправление даёт половину базы. У всех темп 100 BPM.', '10 note, 3 rhythm and 3 chord tasks. Notes and chords earn 100 base points, rhythms 150. Corrections earn half base points. Tempo is 100 BPM for everyone.')+speed+' '+standard;
      case 'fake': return note+' '+standard;
      default: return note+speed+(id==='kill'?t(' Промах с первой попытки снимает 100 очков.', ' A first miss costs 100 points.'):'')+' '+standard+' '+t('У «Мидл» и «Гений» босс даёт 2000 очков с первой попытки или 1000 со второй.', 'On Intermediate and Expert, the boss earns 2000 points on the first attempt or 1000 on the second.');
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
    const unranked = s.game !== 'bass' && s.difficulty && s.difficulty !== 'mid';
    return wrap(h('strong',null,s.game === 'bass' ? t('Выбери один из пяти уровней ниже','Choose one of the five levels below') : t('Выбери сложность','Choose a difficulty')),
      s.game !== 'bass' && levelOptions(g),
      s.oldEqLink && h('small',null,t('Это ссылка на старый раунд. Выбери сложность, чтобы начать новый.', 'This link is for an older round. Choose a difficulty to start a new one.')),
      row(...modes.map(m=>btn(modeName(m),()=>g.setState({chordMode:m}),
        {key:m,disabled:m === 'challenge' && s.game === 'daily' && unranked,'aria-pressed':s.chordMode===m}))),
      h('small',null,s.chordMode==='practice'?t('Без таймера и рейтинга. Можно повторять задания.', 'No timer or ranking. Retry tasks freely.'):scoreRule(s.game)),
      unranked && h('small',null,t('В общий рейтинг идёт только «Мидл».','Only Intermediate counts towards the leaderboard.')),
      h(ShareGame,{key:s.game,game:s.game}));
  }
  function oddControls(g,task) {
    return row(btn(t('▶ Образец','▶ Example'),()=>g.playOdd(task.reference)),
      ...task.options.map((o,i)=>btn('▶ '+(i+1),()=>g.playOdd([o.midi]),{key:i,'aria-label':t('Послушать ','Listen to ')+o.name})));
  }
  function audio(g,task, track = false) {
    const play = wet => {
      TM_EQ.play(g,task,wet);
      if (track) g.setState(wet ? {eqWet:true} : {eqDry:true});
    };
    return h('div',{className:'tm-eq-audio', role:'group', 'aria-label':t('Сравнение на слух','Listening comparison')},
      btn(t('▶ A · Исходник','▶ A · Original'),()=>play(false),{'data-playing':g.state.eqPlaying === 'dry'}),
      btn(t('▶ B · С EQ','▶ B · With EQ'),()=>play(true),{'data-playing':g.state.eqPlaying === 'wet'}));
  }
  const levelCopy = {
    easy: () => [t('Новичок','Beginner'),t('3 широкие области','3 widely spaced bands')],
    mid: () => [t('Мидл','Intermediate'),t('4 близкие частоты','4 closer choices')],
    hard: () => [t('Гений','Expert'),t('Шкала · ±⅓ октавы','Scale · ±⅓ octave')],
  };
  function levelCat(level) {
    const colors = {easy:['#e8b677','#52302c'],mid:['#bb85a4','#332135'],hard:['#84b6ae','#213b37']};
    const [fill,ink] = colors[level];
    return h('svg',{viewBox:'0 0 40 34',width:36,height:31,'aria-hidden':true},
      h('path',{d:'M5 18V5l10 5h10l10-5v13c0 9-6 13-15 13S5 27 5 18Z',fill,stroke:ink,strokeWidth:1.5}),
      h('path',{d:level==='easy'?'M12 19h1m14 0h1m-12 4q4 4 8 0':
        level==='mid'?'M9 18h8v4H9zm14 0h8v4h-8zm-6 2h6m-6 6h6':
        'm10 20 3-2 3 2m8 0 3-2 3 2m-11 5h2m-3-15 2-5 2 5',stroke:ink,strokeWidth:1.8,strokeLinecap:'round',fill:'none'}));
  }
  function levelOptions(g) {
    const s=g.state;
    const copy = {
      ab: [t('Яркие контрасты','Clear contrasts'),t('Смешанные задачи','Mixed questions'),t('Тонкие различия','Subtle differences')],
      rhythm: [t('Простые удары','Simple hits'),t('Разные рисунки','Mixed patterns'),t('Сложные рисунки','Complex patterns')],
      fake: [t('Один звук','Single tone'),t('Постепенно сложнее','Rising difficulty'),t('Три звука','Three tones')],
      chord: [t('Простые аккорды','Simple chords'),t('Сложность растёт','Rising difficulty'),t('Сложные аккорды','Advanced chords')],
      kill: [t('Начальные задачи','Basic questions'),t('Сложность растёт','Rising difficulty'),t('Сложные задачи','Advanced questions')],
      daily:[t('Мягче · тренировка','Easier · practice'),t('Общее задание дня','Shared daily set'),t('Сложнее · тренировка','Harder · practice')],
    }[s.game];
    return h('div',{className:'tm-eq-levels',role:'group','aria-label':t('Выбери сложность','Choose a difficulty')},
      ...TM_EQ.levels.map((level,index)=>{
        const [name,details]=levelCopy[level]();
        return btn(h(React.Fragment,null,levelCat(level),h('span',null,h('strong',null,name),h('small',null,copy?.[index] || details))),
          ()=>g.setState({difficulty:level,...(s.game==='daily' && level!=='mid' ? {chordMode:'practice'} : {})}),
          {key:level,'aria-pressed':s.difficulty===level});
      }));
  }
  const scaleTicks = [60,100,250,500,1000,2500,5000,12000];
  function readability(hzValue) {
    return hzValue >= 1000 ? (hzValue/1000).toLocaleString(window.TM_LANG==='en'?'en':'ru',{maximumFractionDigits:2})+t(' кГц',' kHz') : hz(hzValue);
  }
  function scale(current, target, onChange) {
    const interactive = typeof onChange === 'function';
    return h('div',{className:'tm-eq-scale'},
      h('div',{className:'tm-eq-track'},
        ...scaleTicks.map((f,i)=>h('span',{className:'tm-eq-tick'+(i===0?' min':i===scaleTicks.length-1?' max':''),key:f,
          style:{left:TM_EQ.position(f)*100+'%'}},f>=1000 ? f/1000+t('к','k') : f)),
        !interactive && h('span',{className:'tm-eq-marker answer',style:{left:TM_EQ.position(current)*100+'%'},'aria-hidden':true}),
        target !== undefined && h('span',{className:'tm-eq-marker target',style:{left:TM_EQ.position(target)*100+'%'},'aria-hidden':true}),
        interactive && h('input',{type:'range',min:0,max:TM_EQ.steps,step:1,
          'aria-label':t('Частота, логарифмическая шкала','Frequency, logarithmic scale'),
          'aria-valuetext':hz(current),value:Math.round(TM_EQ.position(current)*TM_EQ.steps),
          onChange:e=>onChange(TM_EQ.fromStep(Number(e.target.value)))})),
      !interactive && h('div',{className:'tm-eq-legend'},
        h('span',{className:'answer'},t('Твой ответ: ','Your answer: ')+hz(current)),
        h('span',{className:'target'},t('Усилено: ','Boosted: ')+hz(target))));
  }
  function frequencyGame(g) {
    const s = g.state, task = s.eqDeck[s.eqIndex], continuous = task.level === 'hard';
    const answered = s.eqAnswer !== null, value = Number(s.eqChoice);
    const marker = (s.eqChoice ?? TM_EQ.fromStep(TM_EQ.steps / 2));
    const ready = s.eqDry && s.eqWet && Number.isFinite(value) && value > 0;
    const correct = answered && TM_EQ.matches(task,s.eqAnswer);
    const teaching = s.chordMode === 'practice';
    const prompt = t('Какую частоту усилил эквалайзер?','What frequency did the EQ boost?');
    const hint = task.level==='easy'
      ? t('Ищи, что выступило вперёд: низкий гул, середина или яркие верхние середины.','Listen for what moves forward: a bass rumble, the mids, or bright upper mids.')
      : task.level==='mid'
        ? t('Сравни тембр, а не общую громкость. Переслушай A и B подряд.','Compare tone rather than overall loudness. Replay A and B back to back.')
        : t('Внизу шкалы гул и масса, в середине плотность, справа яркость и шипение.','The left side is rumble and weight, the middle is body, and the right is brightness and hiss.');
    function check() {
      if (answered || !ready) return;
      const ok = TM_EQ.matches(task,value), first = !s.eqTried;
      if (!ok && first) g.miss({kind:'eq',task,q:prompt,mine:hz(value),right:hz(task.hz),
        why:t('В версии B эквалайзер поднял ', 'Version B has an EQ boost at ')+hz(task.hz)+t('. A и B — один и тот же исходный звук.', '. A and B use the same source.'),
        answer:value});
      g.setState({eqAnswer:value,eqTried:true,score:s.score+(first && ok ? TM_EQ.points : 0),
        right:s.right+(first && ok ? 1 : 0),total:s.total+(first ? 1 : 0)});
      g.say(ok ? 'correct' : 'wrong');
    }
    function next(retry = false) {
      TM_EQ.stop(g);
      const reset = {eqAnswer:null,eqChoice:null,eqDry:false,eqWet:false,eqPlaying:null};
      if (retry) g.setState(reset);
      else if (s.eqIndex + 1 === s.eqDeck.length) g.finish();
      else g.setState({...reset,eqTried:false,eqIndex:s.eqIndex+1});
    }
    const distance = answered ? TM_EQ.octaves(s.eqAnswer,task.hz) : 0;
    const discrepancy = distance.toLocaleString(window.TM_LANG==='en'?'en':'ru',{minimumFractionDigits:2,maximumFractionDigits:2});
    const bandCopy = f=>f===100?t('Низ','Low'):f===500?t('Середина','Mid'):t('Верхняя середина','Upper mid');
    return h('section',{className:'tm-lesson tm-eq-play'},
      h('small',null,levelCopy[task.level]()[0]+' · '+(s.eqIndex+1)+' / '+s.eqDeck.length),
      h('strong',null,prompt),audio(g,task,true),
      answered ?
        h(React.Fragment,null,h('div',{role:'status',className:'tm-eq-result'},
          h('strong',null,correct?t('Верно','Correct'):t('Пока мимо','Not quite')),
          continuous && h('small',null,t('Отклонение: ','Difference: ')+discrepancy+t(' окт.',' oct.')),scale(s.eqAnswer,task.hz)),
          row(teaching && !correct && btn(t('Повторить пример','Try this again'),()=>next(true)),
            btn(s.eqIndex+1===s.eqDeck.length?t('К результату','See results'):t('Дальше →','Next →'),()=>next(false)))) :
        h(React.Fragment,null,
          continuous ? h(React.Fragment,null,
            h('small',null,t('Допуск: ±⅓ октавы.','Tolerance: ±⅓ octave.')),
            scale(marker,undefined,f=>g.setState({eqChoice:f})),
            h('span',{className:'tm-eq-value'},
              s.eqChoice === null ? t('Передвинь указатель на шкале','Move the slider to choose') : hz(s.eqChoice)),
            s.eqChoice === null && btn(t('Выбрать точку по центру','Select center point'),()=>g.setState({eqChoice:marker}),{className:'tm-eq-center'}))
            : h('div',{className:'tm-eq-choices',role:'group','aria-label':t('Варианты ответа','Answer choices')},
              ...task.choices.map(f=>btn(task.level==='easy' ? h(React.Fragment,null,h('strong',null,bandCopy(f)),h('small',null,readability(f))) : readability(f),
                ()=>g.setState({eqChoice:f}),{key:f,'aria-pressed':s.eqChoice===f}))),
          btn(t('Проверить','Check'),check,{className:'tm-eq-submit',disabled:!ready,
            title:!(s.eqDry&&s.eqWet)?t('Сначала сравни A и B','First compare A and B'):undefined}),
          teaching && h('details',{className:'tm-eq-hint'},h('summary',null,t('Подсказка','Listening hint')),h('small',null,hint))));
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
      e.kind==='eq'?wrap(audio(g,e.task),scale(e.answer,e.task.hz)):e.kind==='ab'?row(...['A','B'].map(w=>btn('▶ '+w,()=>g.reviewSound(()=>e.task[w](g.now())),{key:w}))):e.replay?btn(t('▶ Послушать','▶ Listen'),()=>g.reviewSound(e.replay)):null,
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
