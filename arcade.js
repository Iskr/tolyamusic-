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
      case 'eq': return t('12 вопросов. После трёх верных ответов подряд задания усложняются, после ошибки — упрощаются. За верный ответ — 50 очков.', '12 questions. Three correct answers in a row raise the difficulty. A miss lowers it. Each correct answer earns 50 points.');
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
    const shared = !!g._shared;
    return h(React.Fragment,null,
      s.game !== 'bass' && levelOptions(g),
      s.oldEqLink && h('p',{className:'tm-difficulty-note'},t('Это ссылка на старый раунд. Выбери сложность, чтобы начать новый.', 'This link is for an older round. Choose a difficulty to start a new one.')),
      shared && h('p',{className:'tm-difficulty-note'},t('Уровень задан ссылкой. Нажми выделенный уровень, чтобы сыграть тот же раунд.','Select the highlighted level to replay the same round.')),
      s.game==='daily' && h('p',{className:'tm-difficulty-note'},t('В рейтинг дня идёт уровень «Мидл».','The daily leaderboard uses the Intermediate level.')));
  }
  function oddControls(g,task) {
    return h('div',{className:'tm-actions tm-odd-audio', role:'group', 'aria-label':t('Образцы звука','Audio examples')},btn(t('▶ Образец','▶ Example'),()=>g.playOdd(task.reference)),
      ...task.options.map((o,i)=>btn('▶ '+(i+1),()=>g.playOdd([o.midi]),{key:i,'aria-label':t('Послушать ','Listen to ')+o.name})));
  }
  function toneButton(g, task, useReference, track = false) {
    const label = useReference
      ? t('▶ Послушать 440 Гц','▶ Listen to 440 Hz')
      : t('▶ Послушать звук','▶ Listen to the tone');
    return btn(label, () => {
      TM_EQ.play(g, task, useReference);
      if (track && !useReference) g.setState({eqDry:true});
    }, {'data-playing':g.state.eqPlaying === (useReference ? 'reference' : 'target')});
  }
  function audio(g, task) {
    return h('div',{className:'tm-eq-audio',role:'group','aria-label':t('Сравнение высоты тона','Pitch comparison')},
      toneButton(g,task,false),toneButton(g,task,true));
  }
  const levelCopy = {
    easy: () => [t('Новичок','Beginner'),t('3 варианта ответа','3 answer choices')],
    mid: () => [t('Мидл','Intermediate'),t('4 варианта ответа','4 answer choices')],
    hard: () => [t('Гений','Expert'),t('Ответ на шкале','Answer on a scale')],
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
      daily:[t('Мягче','Easier'),t('Общее задание дня','Shared daily set'),t('Сложнее','Harder')],
    }[s.game];
    return h('div',{className:'tm-eq-levels tm-difficulty-options'+(s.game==='eq'?' tm-radio-levels':''),role:'group','aria-label':t('Выбери сложность','Choose a difficulty')},
      ...TM_EQ.levels.map((level,index)=>{
        const [name,details]=levelCopy[level]();
        return btn(h(React.Fragment,null,s.game==='eq' ? h('i',{className:'tm-radio-pose pose-'+level,'aria-hidden':true}) : levelCat(level),h('span',null,h('strong',null,name),h('small',null,copy?.[index] || details))),
          ()=>g.chooseDifficulty(level),
          {key:level,disabled:(s.mob&&!s.land) || (!!g._shared && g._shared.difficulty!==level),'aria-pressed':s.difficulty===level});
      }));
  }
  const scaleTicks = [60,100,250,500,1000,2500,5000,12000];
  function readability(hzValue) {
    return hzValue >= 1000 ? (hzValue/1000).toLocaleString(window.TM_LANG==='en'?'en':'ru',{maximumFractionDigits:2})+t(' кГц',' kHz') : hz(hzValue);
  }
  function scale(current, onChange, disabled) {
    return h('div',{className:'tm-eq-scale'},
      h('div',{className:'tm-eq-track'},
        ...scaleTicks.map(f=>h('span',{className:'tm-eq-tick',key:f,
          style:{left:TM_EQ.position(f)*100+'%'}},f>=1000 ? f/1000+t('к','k') : f)),
        h('input',{type:'range',min:0,max:TM_EQ.steps,step:1,
          'aria-label':t('Частота, логарифмическая шкала','Frequency, logarithmic scale'),
          'aria-valuetext':hz(current),disabled,value:Math.round(TM_EQ.position(current)*TM_EQ.steps),
          onChange:e=>onChange(TM_EQ.fromStep(Number(e.target.value)))})));
  }
  function frequencyGame(g) {
    const s = g.state, task = s.eqDeck[s.eqIndex], continuous = task.level === 'hard';
    const answered = s.eqAnswer !== null, value = Number(s.eqChoice);
    const marker = (s.eqChoice ?? TM_EQ.fromStep(TM_EQ.steps / 2));
    const ready = s.eqDry && Number.isFinite(value) && value > 0;
    const correct = answered && TM_EQ.matches(task,s.eqAnswer);
    const prompt = t('Какая частота звучит?','What frequency are you hearing?');
    function check() {
      if (g.state.eqAnswer !== null || !ready) return;
      const ok = TM_EQ.matches(task,value);
      TM_EQ.stop(g);
      if (!ok) g.miss({kind:'eq',task,q:prompt,mine:hz(value),right:hz(task.hz),
        why:t('В задании звучал чистый тон на частоте ','The mystery tone was a pure tone at ')+hz(task.hz)+'.',
        answer:value,index:s.eqIndex});
      const difficulty = s.eqAdaptive ? TM_EQ.progression(s.eqStep,s.eqStreak,ok) : {};
      g.setState({eqAnswer:value,eqPlaying:null,score:s.score+(ok ? TM_EQ.points : 0),
        right:s.right+Number(ok),total:s.total+1,...difficulty},
        () => g.later(next,ok ? 750 : 950));
      g.say(ok ? 'correct' : 'wrong');
    }
    function next() {
      TM_EQ.stop(g);
      const current = g.state;
      const index = current.eqIndex + 1;
      if (index === current.eqCount) {
        g.finish();
        return;
      }
      const eqDeck = current.eqAdaptive
        ? [...current.eqDeck,TM_EQ.adaptiveTask(g.r,current.difficulty,current.eqStep,task)]
        : current.eqDeck;
      g.setState({eqAnswer:null,eqChoice:null,eqDry:false,eqPlaying:null,eqIndex:index,eqDeck});
    }
    const verdict = answered ? (correct ? 'correct' : 'incorrect') : undefined;
    const pose = s.eqPlaying === 'reference' ? 'mid' : s.eqPlaying === 'target' ? 'easy' : null;
    const entering = !answered && s.eqIndex > 0;
    return h('section',{className:'tm-lesson tm-eq-play tm-radio'+(entering ? ' tm-radio-enter' : ''),'data-feedback':verdict},
      h('header',{className:'tm-radio-head'},
        h('h2',null,prompt),
        h('span',null,(s.eqIndex+1)+t(' из ',' of ')+s.eqCount)),
      h('div',{className:'tm-radio-art','aria-hidden':true},
        pose ? h('div',{className:'tm-radio-pose pose-'+pose}) : h('img',{src:'./img/cat-f1.png',alt:''})),
      h('div',{className:'tm-radio-task'},
        h('div',{className:'tm-radio-listen'},toneButton(g,task,false,!answered)),
        continuous ? h(React.Fragment,null,
          scale(marker,f=>g.setState({eqChoice:f}),answered),
          s.eqChoice === null
            ? btn(t('Выбрать точку по центру','Select center point'),()=>g.setState({eqChoice:marker}),{className:'tm-eq-center'})
            : h('span',{className:'tm-eq-value'},hz(s.eqChoice)))
          : h('div',{className:'tm-eq-choices',role:'group','aria-label':t('Варианты ответа','Answer choices')},
            ...task.choices.map(f=>btn(h('strong',null,readability(f)),()=>g.setState({eqChoice:f}),{
              key:f,disabled:answered,'aria-pressed':s.eqChoice===f,
              'data-verdict':s.eqChoice===f ? verdict : undefined
            }))),
        h('div',{className:'tm-radio-check'},
          btn(t('Проверить','Check'),check,{className:'tm-eq-submit',disabled:answered || !ready}))),
      h('span',{className:'tm-radio-announcement',role:'status'},
        answered ? (correct ? t('Верно','Correct') : t('Неверно','Incorrect')) : ''),
      answered && h('div',{className:'tm-radio-reaction','aria-hidden':true},
        h('div',{className:'tm-radio-reaction-backdrop'},
          h('div',{className:'tm-radio-pose '+(correct ? 'pose-hard' : 'pose-mid')}))),
      h('div',{className:'tm-radio-hint'},
        h('strong',null,t('Подсказка','Hint')),
        toneButton(g,task,true),
        h('small',null,t('Сравни, какой звук выше, а какой ниже.','Compare which tone is higher and which is lower.'))));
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
  function theoryCard(id) {
    return './music-theory.html?lang='+(window.TM_LANG==='en' ? 'en' : 'ru')+'#'+id;
  }
  function frequencySummary(tasks, errors, total) {
    const band = hz => hz < 220 ? 0 : hz <= 880 ? 1 : 2;
    const labels = [
      t('Низкие частоты · ниже 220 Гц','Low frequencies · below 220 Hz'),
      t('Средние частоты · 220–880 Гц','Mid frequencies · 220–880 Hz'),
      t('Высокие частоты · выше 880 Гц','High frequencies · above 880 Hz')
    ];
    const cards = ['low','mid','high'];
    const attempts = [0, 0, 0], misses = [0, 0, 0];
    for (const task of tasks.slice(0,total)) attempts[band(task.hz)]++;
    for (const error of errors) misses[band(error.task.hz)]++;
    const rows = labels.map((label,i)=>({label,card:cards[i],misses:misses[i],attempts:attempts[i]}))
      .filter(row=>row.misses).sort((a,b)=>b.misses-a.misses || b.misses/b.attempts-a.misses/a.attempts);
    return h('div',{className:'tm-eq-summary'},
      h('strong',null,t('Ошибки по диапазонам','Misses by frequency range')),
      h('ul',null,rows.map(row=>h('li',{key:row.label},
        h('span',null,row.label),h('strong',null,row.misses+t(' из ',' of ')+row.attempts)))),
      h('nav',{className:'tm-eq-theory-links','aria-label':t('Карточки по частотам','Frequency cards')},
        rows.map((row,index)=>h('a',{key:row.card,href:theoryCard(row.card),'data-suggested':index===0 ? 'true' : undefined},
          index===0 ? t('Начать с этой карточки','Start with this card')+' · '+row.label : row.label))));
  }
  function review(g){
    const s=g.state, errors=g._misses||[];
    return wrap(h('strong',null,t('Разбор ошибок','Review your answers')),errors.length===0?h('span',null,t('Без промахов','No misses')):null,
      s.game==='eq' && errors.length>0 && frequencySummary(s.eqDeck,errors,s.total),
      ...errors.map((e,i)=>h('details',{key:i},h('summary',null,e.kind==='eq' ? t('Вопрос ','Question ')+(e.index+1)+' · '+e.right : (i+1)+'. '+e.q),wrap(h('span',null,t('Твой ответ','Your answer'),' · ',e.mine),h('span',null,t('Ориентир','Target'),' · ',e.right),h('small',null,e.why),
      e.kind==='eq'?audio(g,e.task):e.kind==='ab'?row(...['A','B'].map(w=>btn('▶ '+w,()=>g.reviewSound(()=>e.task[w](g.now())),{key:w}))):e.replay?btn(t('▶ Послушать','▶ Listen'),()=>g.reviewSound(e.replay)):null))),
      row(h('a',{href:s.game==='eq' ? theoryCard('basics') : './index.html#'+({rhythm:'rhythm-lessons',bass:'bass-lessons'}[s.game] || 'harmony-lessons')},s.game==='eq'?t('Музыкальная теория · частоты','Music theory · frequencies'):s.game==='rhythm'?t('Программа курса · ритм','Course syllabus · rhythm'):s.game==='bass'?t('Программа курса · бас','Course syllabus · bass'):t('Программа курса · гармония и мелодия','Course syllabus · harmony and melody')),
      g._roundLink&&h('a',{href:g._roundLink},t('Вызов другу · ссылка на этот раунд','Challenge a friend · link to this round'))),
      g._roundLink&&row(btn(t('Скопировать ссылку','Copy challenge link'),async e=>{
        const field=e.currentTarget.parentElement.querySelector('input');
        try {await navigator.clipboard.writeText(g._roundLink);g.setState({shareNote:t('Ссылка скопирована','Link copied')});}
        catch {field.focus();field.select();g.setState({shareNote:t('Скопируй выделенную ссылку','Copy the selected link')});}
      }),h('input',{readOnly:true,value:g._roundLink,'aria-label':t('Ссылка для друга','Challenge URL'),onFocus:e=>e.target.select()}),h('small',{role:'status'},s.shareNote)));
  }
  return {t,steps,names,direct,read,roundUrl,settings,oddControls,frequencyGame,tutorial,review};
})();
