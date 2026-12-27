// Shared controls for the desktop stage and the compact phone stage.
(window.TM_DICT ||= {})['8 заданий · без таймера'] = '8 tasks · untimed';
window.TM_ARCADE = (() => {
  const t = (ru, en) => window.TM_LANG === 'en' ? en : ru;
  const h = (...args) => React.createElement(...args);
  const btn = (label, action, attrs = {}) => h('button', { type: 'button', onClick: action, ...attrs }, label);
  const row = (...items) => h('div', { className: 'tm-actions' }, ...items);
  const wrap = (...items) => h('div', { className: 'tm-lesson' }, ...items);
  const hz = value => value + t(' Гц', ' Hz');
  const steps = pattern => pattern.flatMap((on, i) => on ? [i + 1] : []).join(', ') || '—';
  const names = notes => notes.map(n => TM.PC_NAMES[n % 12]).join(' · ') || '—';
  const SHORT_VERSION = 5;
  const shortCounts = Object.freeze({rhythm:3,eq:4,fake:4,chord:4,kill:4,daily:4});
  const ODD_ROUNDS = 8;
  const RHYTHM_ROUNDS = 5;
  const RHYTHM_BPM = {easy:76, mid:94, hard:110};
  const modes = ['practice', 'challenge'];
  function direct(id) {
    const url = new URL(location.href);
    const lang = url.searchParams.get('lang');
    url.search = ''; url.hash = 'arcade'; url.searchParams.set('game', id);
    if (window.TM_TELEGRAM_GAMES?.enabled()) {
      url.hash = 'games';
      url.searchParams.set('app','telegram');
      if (lang === 'ru' || lang === 'en') url.searchParams.set('lang',lang);
    }
    if (document.documentElement.classList.contains('anatoly')) {
      url.searchParams.set('app','pwa');
      if (lang) url.searchParams.set('lang',lang);
    }
    return url;
  }
  function roundUrl(config) {
    const url = direct(config.game);
    const keys = ['v','seed','mode'];
    if(config.gradual) url.searchParams.set('grid','eighths');
    if (config.game==='rhythm') keys.push('bpm');
    if (config.game==='bass') keys.push('level');
    if (config.v >= 2) keys.push('difficulty');
    if (config.game==='daily') { keys.push('day'); if(config.v>=4) keys.push('variant'); }
    for (const key of keys) url.searchParams.set(key, config[key]);
    return url.href;
  }
  function read(game) {
    const p = new URLSearchParams(location.search), id = p.get('game');
    if (!Object.hasOwn(game.META, id)) return null;
    const isEq = id === 'eq';
    const difficulty = TM_EQ.levels.includes(p.get('difficulty')) ? p.get('difficulty') : null;
    const version=Number(p.get('v')), quick=[4,SHORT_VERSION].includes(version)&&Object.hasOwn(shortCounts,id);
    const variantText=p.get('variant')||'0';
    const variant=/^\d{1,10}$/.test(variantText)&&Number(variantText)<=0xffffffff ? Number(variantText) : 0;
    const validDaily=id==='daily' && (version===TM_DAILY.VERSION||quick) && TM_DAILY.validDay(p.get('day'));
    const validSeed = /^\d{1,10}$/.test(p.get('seed')) && Number(p.get('seed')) <= 0xffffffff &&
      (id==='daily' ? validDaily && difficulty!==null && Number(p.get('seed'))===TM_DAILY.seedFor(TM,p.get('day'),quick,variant,version===SHORT_VERSION) :
        ((version===2||quick||(id==='ab'&&version===SHORT_VERSION)) && difficulty!==null && id!=='bass') || (version===1 && !isEq));
    const number = (key,min,max,fallback) => {const n = Number(p.get(key)); return p.has(key) && Number.isInteger(n) && n >= min && n <= max ? n : fallback;};
    const level = validSeed ? (p.get('v') === '1' ? 'mid' : difficulty) : null;
    const mode = id === 'daily' && level && level !== 'mid' ? 'practice' :
      modes.includes(p.get('mode')) ? p.get('mode') : (isEq ? 'practice' : 'challenge');
    return { game:id, version, variant, gradual:p.get('grid')==='eighths', difficulty:level, oldEqLink:isEq && p.get('v') === '1' && p.has('seed'), seed:validSeed ? Number(p.get('seed')) : null, mode,
      bpm:number('bpm',60,140,100), bassLevel:number('level',0,4,0), day:id==='daily' ? (validSeed ? p.get('day') : TM_DAILY.dayKey()) : game.dateKey() };
  }
  function quickInfo(g) {
    const s=g.state, n=shortCounts[s.game], old=g._shared&&![4,SHORT_VERSION].includes(g._shared.version);
    if(!n||g._drill||old)return null;
    const meta=t(n+' задания · короткий раунд',n+' tasks · quick round');
    const rt={
      rhythm:[
        t('Один отсчёт и один такт. Отметь услышанные удары на сетке. Можно переслушать.','One count-in and one bar. Mark the hits you hear on the grid. Replay if needed.'),
        t('Сложность меняет размер такта и деление долей, а не темп.','Difficulty changes the meter and subdivision, not the tempo.')],
      eq:[t('Сравни самый громкий тон с ориентиром 440 Гц и выбери один из четырёх ответов.','Compare the strongest tone with 440 Hz, then pick one of four answers.')],
      fake:[t('Прослушай образец. Найди звук, которого в нём не было, и подтверди выбор.','Play the example. Find the sound that was not in it and confirm your choice.')],
      chord:[t('Собери аккорд на клавиатуре или назови его по нотам.','Build the chord on the keyboard or name it from the notes.'),t('После ошибки можно исправиться. В конце Патч разберёт первые ответы.','You can correct a miss. Patch reviews your first attempts at the end.')],
      kill:[t('Попади в сектор с нотой, которая не подходит к аккорду или гамме.','Hit the sector with the note outside the chord or scale.'),t('Быстрый ответ даёт больше очков. После промаха есть вторая попытка.','A quick hit earns extra points. A miss gets a second try.')],
      daily:[t('Четыре задания на три навыка: слух, гармония и ритм.','Four tasks cover pitch listening, harmony and rhythm.'),t('Патч оценивает только этот раунд, а исправления не считает первыми ответами.','Patch reviews this round only. Corrections do not count as first attempts.')]
    };
    return {meta,rules:[meta+'.',...(rt[s.game]||[])]};
  }
  function scoreRule(id) {
    const thresholds = id === 'ab' || id === 'rhythm' ? '3 → ×1.2, 5 → ×1.5' : id === 'fake' ? '3 → ×1.2, 5 → ×1.5, 10 → ×2' : '3 → ×1.2, 5 → ×1.5, 10 → ×2, 15 → ×3';
    const standard=t('Множитель за серию','Streak multiplier')+' · '+thresholds+'.';
    const speed=t(' Бонус скорости до 308 очков за первые 4 секунды.', ' Speed adds up to 308 points within the first four seconds.');
    const note=t('100 очков на первом уровне, затем +50 за уровень. Исправление даёт половину базы.', '100 base points at level one, then +50 per level. A correction earns half base points.');
    switch(id){
      case 'eq': return t('8 вопросов. После трёх верных ответов подряд задания усложняются, после ошибки — упрощаются. За верный ответ — 50 очков.', 'Eight questions. Three correct answers in a row raise the difficulty. A miss lowers it. Each correct answer earns 50 points.');
      case 'ab': return t('6 вопросов. Верный ответ даёт 200 очков × множитель серии. Серия начинается заново в каждом раунде.', 'Six questions. A correct answer earns 200 points × streak multiplier. Each round starts a new streak.')+' '+standard;
      case 'bass': return t('Два рисунка за уровень. Первая проверка даёт до 100 очков за рисунок. Дальше можно менять бас и слушать.', 'Two patterns per level. The first check earns up to 100 points per pattern. Keep editing and listening afterwards.');
      case 'rhythm': return t('Пять рисунков. Таймер только на «Гении», на пятом рисунке — босс. Точный первый ответ на босса даёт 2000 очков. Исправление даёт половину базовых очков.', 'Five patterns. Expert is timed and has a boss on pattern five. A first-try boss answer earns 2000 points. Corrections earn half base points.')+' '+standard;
      case 'daily': return t('Восемь заданий: 3 на слух, 3 на гармонию и 2 на ритм. Таймера и бонуса за скорость нет. За слух и гармонию — 100 очков, за ритм — 150. Исправление даёт половину базы.', 'Eight tasks: 3 pitch, 3 harmony, 2 rhythm. No timer or speed bonus. Pitch and harmony earn 100 base points; rhythm earns 150. Corrections earn half base points.')+' '+standard;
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
      s.game==='daily' && h('p',{className:'tm-difficulty-note'},quickInfo(g) ? t('Каждый запуск даёт свежий микс заданий.','Every start gives you a fresh mix of tasks.') : t('В рейтинг дня идёт уровень «Мидл».','The daily leaderboard uses the Intermediate level.')));
  }
  function oddControls(g,task) {
    return h('div',{className:'tm-actions tm-odd-audio', role:'group', 'aria-label':t('Образцы звука','Audio examples')},btn(t('▶ Образец','▶ Example'),()=>g.playOdd(task.reference)),
      ...task.options.map((o,i)=>btn('▶ '+(i+1),()=>g.playOdd([o.midi]),{key:i,'aria-label':t('Послушать ','Listen to ')+o.name})));
  }
  function toneTrack(g, task, useReference, track = false) {
    const id = useReference ? 'reference' : 'target';
    return {
      id,label:useReference ? t('Ориентир · 440 Гц','Reference · 440 Hz') : t('Тон','Tone'),
      onPlay:() => {
        TM_EQ.play(g,task,useReference);
        if (track && !useReference) g.setState({eqDry:true});
      },
      active:g.state.eqPlaying === id && g._eqVoice?.task === task,
      clock:g._eqVoice
    };
  }
  function audio(g, task) {
    return h('div',{className:'tm-eq-audio'},
      TM_LISTENING.view([toneTrack(g,task,false),toneTrack(g,task,true)],
        {label:t('Сравнение высоты тона','Pitch comparison')}));
  }
  const levelCopy = {
    easy: () => [t('Новичок','Beginner'),t('4 варианта · чистый тон','4 choices · pure tone')],
    mid: () => [t('Мидл','Intermediate'),t('2 сигнала · ищи главный','2 tones · find the strongest')],
    hard: () => [t('Гений','Expert'),t('3 сигнала · близкие частоты','3 tones · close frequencies')],
  };
  function levelOptions(g) {
    const s=g.state;
    const copy = {
      ab: [t('Яркие контрасты','Clear contrasts'),t('Смешанные задачи','Mixed questions'),t('Тонкие различия','Subtle differences')],
      rhythm: [t('От 2/4 к 4/4 · без таймера','2/4 to 4/4 · untimed'),t('3/4 и свинг · без таймера','3/4 and swing · untimed'),t('6/8, 5/4 и свинг','6/8, 5/4 and swing')],
      fake: [t('От одного до двух звуков','One to two tones'),t('От одного до трёх','One to three tones'),t('Интервалы и трезвучия','Intervals and triads')],
      chord: [t('Простые аккорды','Simple chords'),t('Сложность растёт','Rising difficulty'),t('Сложные аккорды','Advanced chords')],
      kill: [t('Начальные задачи','Basic questions'),t('Сложность растёт','Rising difficulty'),t('Сложные задачи','Advanced questions')],
      daily:[t('Мягче','Easier'),t('Общее задание дня','Shared daily set'),t('Сложнее','Harder')],
    }[s.game];
    return h('div',{className:'tm-eq-levels tm-difficulty-options tm-radio-levels',role:'group','aria-label':t('Выбери сложность','Choose a difficulty')},
      ...TM_EQ.levels.map((level,index)=>{
        const [name,details]=levelCopy[level]();
        return btn(h(React.Fragment,null,h('i',{className:'tm-radio-pose pose-'+level,'aria-hidden':true}),h('span',null,h('strong',null,name),h('small',null,copy?.[index] || details))),
          ()=>g.chooseDifficulty(level),
          {key:level,disabled:!!g._shared && g._shared.difficulty!==level,'aria-pressed':s.difficulty===level});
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
    const s = g.state, task = s.eqDeck[s.eqIndex], continuous = task.level === 'hard' && !task.choices;
    const answered = s.eqAnswer !== null, value = Number(s.eqChoice);
    const marker = (s.eqChoice ?? TM_EQ.fromStep(TM_EQ.steps / 2));
    const ready = s.eqDry && Number.isFinite(value) && value > 0;
    const correct = answered && TM_EQ.matches(task,s.eqAnswer);
    const prompt = task.distractors?.length ? t('Какая частота звучит громче остальных?','Which frequency is the strongest?') : t('Какая частота звучит?','What frequency are you hearing?');
    function check() {
      if (g.state.eqAnswer !== null || !ready) return;
      const ok = TM_EQ.matches(task,value);
      TM_EQ.stop(g);
      if (!ok) g.miss({kind:'eq',task,q:prompt,mine:hz(value),right:hz(task.hz),
        why:(task.distractors?.length?t('Самый громкий тон: ','The strongest tone: '):t('Искомая частота: ','Target frequency: '))+hz(task.hz)+'.',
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
        ? [...current.eqDeck,(g._varied ? g.newFrequency(current.eqStep,current.eqDeck) : TM_EQ.adaptiveTask(g.r,current.difficulty,current.eqStep,task))]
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
        window.TM_PATCH_STAGE ? h('img',{src:window.TM_PATCH_STAGE.art('eq'),alt:'','data-playing':pose?'yes':'no'}) : pose ? h('div',{className:'tm-radio-pose pose-'+pose}) : h('img',{src:'./img/cat-f1.png',alt:''})),
      h('div',{className:'tm-radio-task'},
        h('div',{className:'tm-radio-listen'},TM_LISTENING.view([toneTrack(g,task,false,!answered),toneTrack(g,task,true)],
          {label:t('Сравнение высоты тона','Pitch comparison')})),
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
        h('small',null,task.distractors?.length ? t('Сначала выдели самый громкий тон, затем сравни его с ориентиром.','Focus on the loudest tone, then compare it with the reference.') : t('Сравни, какой звук выше, а какой ниже.','Compare which tone is higher and which is lower.'))));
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
  function telegramApp() {
    const app = window.Telegram?.WebApp;
    return app && (app.initData || app.initDataUnsafe?.query_id || (app.platform && app.platform!=='unknown')) ? app : null;
  }
  function followResultLink(event, kind='theory') {
    if (event.defaultPrevented || event.button>0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const app = telegramApp();
    const method = kind === 'chat' ? 'openTelegramLink' : 'openLink';
    if (typeof app?.[method] !== 'function') return; // Ordinary browser keeps its normal link.
    try {
      const href=event.currentTarget.href;
      if (kind==='chat') app.openTelegramLink(href);
      else app.openLink(href,{try_instant_view:false});
      event.preventDefault(); // Only the explicit tap uses Telegram's external-browser bridge.
    } catch {
      // Older clients keep the real anchor as a fallback.
    }
  }
  function patchTheoryLink(href,label) {
    return h('a',{className:'tm-unified-theory',href,onClick:followResultLink},label);
  }
  function resultLink(href,label,kind) {
    return h('a',{className:'tm-radio-result-link '+kind,href,target:'_blank',rel:'noopener',
      onClick:event=>followResultLink(event,kind)},label);
  }
  const eqProfiles = [
    {chapter:'eq-low',name:['ниже 220 Гц','below 220 Hz'],label:['Низкие частоты','Low frequencies'], tip:['Включи несколько низких тонов и прислушайся, как меняется ощущение гула и пульсации.','Play a few low tones and listen for changes in the hum and pulse.']},
    {chapter:'eq-mid',name:['от 220 до 880 Гц','from 220 to 880 Hz'],label:['Средние частоты','Midrange frequencies'],tip:['Сначала включи опорные 440 Гц и только потом сравни два близких звука.','Play the 440 Hz reference first, then compare two nearby tones.']},
    {chapter:'eq-high',name:['выше 880 Гц','above 880 Hz'],label:['Высокие частоты','High frequencies'],tip:['Послушай соседние высокие тоны парами, чтобы запомнить, как они отличаются.','Play pairs of nearby high tones to hear how they differ.']}
  ];
  function frequencyFeedback(s,errors) {
    const band = hz => hz < 220 ? 0 : hz <= 880 ? 1 : 2;
    const profiles = eqProfiles.map(x=>({...x,attempts:0,misses:0}));
    for(const task of (s.eqDeck||[]).slice(0,s.total)) profiles[band(task.hz)].attempts++;
    for(const e of errors) if(e.task?.hz && profiles[band(e.task.hz)].attempts) profiles[band(e.task.hz)].misses++;
    const weak = profiles.filter(x=>x.misses)
      .sort((a,b)=>b.misses-a.misses || b.misses/b.attempts-a.misses/a.attempts)[0];
    const strong = profiles.filter(x=>x!==weak && x.attempts-x.misses>=2 && x.misses<=x.attempts/2)
      .sort((a,b)=>(b.attempts-b.misses)/b.attempts-(a.attempts-a.misses)/a.attempts || b.attempts-b.misses-a.attempts+a.misses)[0];
    const praise = !s.total ? ['Начнём с опорного тона?','Shall we start with a reference tone?'] :
      !weak ? ['Все тоны на месте. Отличный раунд!','You got every tone. Nice round!'] :
      strong ? ['Хорошо различал тоны '+strong.name[0]+'.','You picked out the tones '+strong.name[1]+' well.'] :
      s.right ? ['Есть точные попадания. Теперь уточним ориентир.','You got some right. Let’s sharpen the reference.'] :
        ['Давай найдём опорный звук.','Let’s find a reference tone.'];
    return {praise, observation:weak ? [
      'В этом раунде больше всего промахов было на частотах '+weak.name[0]+': '+weak.misses+' из '+weak.attempts+' заданий.',
      'In this round, most misses were on tones '+weak.name[1]+': '+weak.misses+' out of '+weak.attempts+' questions.'
    ] : null,
      recommendation:weak ? weak.tip : ['Для следующего шага сравни несколько нот ля в разных октавах.','For your next step, try comparing several As in different octaves.'],
      chapter:weak?.chapter || 'eq-basics',
      summary:['Верных ответов: '+s.right+' из '+s.total,'Correct answers: '+s.right+' of '+s.total]};
  }
  function chordPrompt(task) {
    const names = {C:'до',D:'ре',E:'ми',F:'фа',G:'соль',A:'ля',B:'си'};
    const root = names[task.label[0]] || task.label[0];
    const accidental = {'♭':'-бемоль','♯':'-диез'}[task.label[1]] || '';
    const base = root + accidental, q = task.quality;
    const simple = q === '' || q === 'm';
    const known = {dim:'уменьшённое трезвучие',aug:'увеличенное трезвучие',sus4:'аккорд с квартой вместо терции',maj7:'большой мажорный септаккорд',m7:'малый минорный септаккорд',7:'доминантсептаккорд','m7♭5':'полууменьшённый септаккорд',dim7:'уменьшённый септаккорд',9:'доминантнонаккорд',maj9:'большой мажорный нонаккорд',m9:'минорный нонаккорд',6:'аккорд с добавленной секстой'};
    return t(simple ? 'Собери аккорд: '+base+(q==='m'?' минор':' мажор')+' ('+task.label+')' :
      'Собери '+(known[q] || 'аккорд')+' от '+base+' ('+task.label+')', 'Build the chord: '+task.label);
  }
  const majorMinor = q => q === '' || q === 'm';
  function chordReason(attempt) {
    const {task,kind,chosen,picked} = attempt;
    if (kind==='boss') return 'intervals';
    if (kind==='pick') {
      return majorMinor(task.quality) && majorMinor(chosen) ? 'major-minor' : 'chord-types';
    }
    if (!majorMinor(task.quality)) return 'chord-types';
    const root = task.target[0], opposite = task.quality === 'm' ? 4 : 3;
    if (picked?.includes(root) && picked.includes((root+7)%12) && picked.includes((root+opposite)%12)) return 'major-minor';
    return 'triads';
  }
  function chordFeedback(attempts) {
    const good = attempts.filter(a=>a.ok).length, bad = attempts.length-good;
    const counts = {};
    for (const a of attempts) if (!a.ok) {
      const chapter=chordReason(a);
      counts[chapter]=(counts[chapter]||0)+1;
    }
    const chapter = Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0] || (good ? 'chord-types' : 'triads');
    const sample = attempts.find(a=>a.ok && a.kind!=='boss');
    const target = sample?.kind==='build' ? sample.task.label : sample?.task.options?.find(o=>o.correct)?.name;
    const praise = !attempts.length ? ['Начнём с трезвучий?','Shall we start with triads?'] : !bad ?
      ['Все ответы с первой попытки. Отлично!','Every answer was right first time. Nice!'] : good && target ?
        ['С первой попытки ты '+(sample.kind==='build'?'собрал ':'узнал ')+target+'. Отличное начало.','You '+(sample.kind==='build'?'built ':'identified ')+target+' first time. Nice start.'] :
      good ? ['Есть верные ответы с первой попытки.','You got some answers right first time.'] : ['Хорошо, что попробовал. Давай разберём один момент.','Good on you for trying. Let’s work on one thing.'];
    const notes = {
      'major-minor':[['В этом раунде ты путал мажор и минор.','In this round you mixed up major and minor.'],['Сравни два трезвучия: услышишь, что меняется, когда среднюю ноту сдвигают на полутон.','Compare two triads and hear what changes when the middle note moves by one semitone.']],
      triads:[['В этом раунде были промахи при сборке трезвучий.','You missed some notes when building triads this round.'],['На слайде есть простой способ собрать аккорд: основной тон, терция и квинта. Каждую ноту можно услышать.','Use the slide to build a chord from its root, third and fifth. You can hear each note.']],
      'chord-types':[['Здесь полезно сравнить разные виды аккордов.','This is a good point to compare chord types.'],['Послушай рядом трезвучие и септаккорд: услышишь, что добавляет верхняя нота.','Hear a triad next to a seventh chord and listen to what the extra note adds.']],
      intervals:[['В этом раунде сложнее далась цепочка интервалов.','The interval chain was trickier in this round.'],['Потренируйся считать полутоны от одной ноты к следующей, потом попробуй ещё раз.','Practise counting semitones from one note to the next, then try again.']]
    };
    const [observation,recommendation] = notes[chapter];
    return {praise, observation:bad ? observation : null, recommendation, chapter,
      summary:attempts.length ? ['С первой попытки: '+good+' / '+attempts.length,'First try: '+good+' / '+attempts.length] : null};
  }
  function line(pair) { return Array.isArray(pair) ? t(...pair) : pair; }
  // Next steps are a new exercise, not a prescription to study material already handled well.
  const cleanNext = {
    ab: ['chord','Аккордовый забег','Chord Rush','Ты различил все пары с первой попытки. Теперь собери созвучие сам: найди на клавиатуре ноты нужного аккорда.','You picked the right clip in every pair on the first try. Now build the sound yourself by finding the chord tones on the keyboard.'],
    eq: ['fake','Лишняя нота','Odd Note','Все частоты с первой попытки! Теперь послушай несколько музыкальных нот и найди ту, которой не было в образце.','Every frequency on the first try! Now listen to musical notes and find the one that wasn’t in the example.'],
    fake: ['ab','Послушай A или B','Listen: A or B','Ни одна лишняя нота не спряталась. Теперь попробуй сравнить уже не отдельные ноты, а целые музыкальные фразы.','Not one odd note got past you. Now try comparing whole musical clips, not just individual pitches.'],
    rhythm: ['bass','Собери бас','Build the Bass','Все рисунки совпали с первой попытки! Теперь придумай свой ритм для баса и послушай, как он ложится на бочку.','Every pattern matched on the first try! Now make up a bass rhythm and hear how it fits the kick.'],
    bass: ['rhythm','Ритм-бомба','Rhythm Bomb','Оба басовых рисунка получили высшую оценку с первой проверки. Теперь развернём задачу: поймай чужой ритм на слух и повтори его на сетке.','Both bass patterns earned the top verdict on their first check. Now flip the task: hear a rhythm and reproduce it on the grid.'],
    chord: ['kill','Нотный тир','Note Shoot','Ты справился без промахов. Теперь не собирай аккорд, а найди ноту, которая в него или в гамму не входит.','You got through without a miss. Now instead of building a chord, find the note that doesn’t belong in the chord or scale.'],
    kill: ['chord','Аккордовый забег','Chord Rush','Ни одного промаха. Теперь задача наоборот: не исключай лишнюю ноту, а собери все нужные ноты аккорда.','Not a single miss. Now reverse the task: instead of ruling out the odd note, build a chord from all the notes it needs.'],
    daily: ['ab','Послушай A или B','Listen: A or B','Все восемь заданий с первой попытки! Теперь сравни готовые музыкальные фразы: в них слух, гармония и ритм работают вместе.','All eight tasks on the first try! Now compare musical clips where your ear, harmony and rhythm skills work together.']
  };
  function nextAfterCleanRound(g,errors) {
    const s=g.state;
    const next=cleanNext[s.game];
    if (!next || g._drill || errors.length || !s.total || s.right!==s.total) return null;
    const counts={
      ab:s.ab?.list?.length || 6, eq:s.eqCount, fake:ODD_ROUNDS, rhythm:RHYTHM_ROUNDS,
      bass:g._lv?.rounds?.length, daily:window.TM_DAILY?.COUNT,
      chord:s.chordMode==='practice'?12:undefined, kill:s.chordMode==='practice'?12:undefined
    };
    const timed=['kill','chord'].includes(s.game) && s.chordMode==='challenge';
    if (s.quickRun ? s.total!==s.roundLimit : timed ? (s.time!==0 || s.total<2) : s.total!==counts[s.game]) return null;
    if ([...(g._moreAttempts?.values()||[]),...(g._chordAttempts?.values()||[])].some(a=>a.ok===false) ||
      (g._rhythmAttempts||[]).some(a=>a && a.target.some((v,i)=>v!==a.input[i]))) return null;
    return next;
  }
  function patchPanel(g,feedback,details,next) {
    const s=g.state, lang=t('ru','en');
    const chapter=feedback.chapter || 'notes';
    const url=theoryURL(chapter);
    const label=line(theoryLabels[chapter]||theoryLabels.notes);
    const play = ()=>s.quickRun ? g.replayQuick() : g.selectGame(s.game);
    const [nextGame,nextRU,nextEN,successRU,successEN] = next || [];
    const isMiniApp = window.TM_TELEGRAM_GAMES?.enabled?.() === true;
    const chatLabel = isMiniApp ? t('Я хочу научиться писать музыку','I want to learn to make music') :
      t('Написать мне в Telegram','Message me on Telegram');
    const chat=resultLink('https://t.me/TolyaMusic808',chatLabel,'chat');
    const successCopy = s.quickRun && s.game==='daily' ?
      t('Все четыре задания с первой попытки! Хочешь новый набор, чтобы проверить себя ещё раз?','All four on the first try! Try a fresh set to check yourself again.') :
      s.quickRun && s.game==='rhythm' ? t('Все три рисунка с первой попытки. Попробуй «Собери бас», чтобы услышать, как ритм баса ложится на бочку.','All three patterns on the first try. Try Build the Bass to hear how bass timing sits against the kick.') :
      t(successRU,successEN);
    const points = Number.isFinite(s.score) ? s.score.toLocaleString(lang==='ru'?'ru-RU':'en-US') : null;
    const reviewBlock=details.length ? h('details',{className:'tm-radio-misses tm-unified-misses tm-patch-full-review'},
      h('summary',null,t('Посмотреть разбор от Патча','See Patch’s review')+' · '+details.length),
      h('ol',{className:'tm-patch-review-list'},...details)) : null;
    return h('section',{className:'tm-lesson tm-radio-result tm-unified-result','data-clean-round':next ? 'true' : undefined,'aria-label':t('Разбор от Патча','Review with Patch')},
      h('div',{className:'tm-unified-result-top'},
        h('div',{className:'tm-unified-result-message'},
          h('div',{className:'tm-radio-result-head tm-unified-result-head'},
            h('img',{src:window.TM_PATCH_STAGE?.art(s.game)||'./img/theory-scientist.webp',alt:''}),
            h('div',null,
              h('div',{className:'tm-unified-result-kicker'},t('Патч · разбор раунда','Patch · round review')),
              h('p',{className:'tm-radio-result-count'},line(feedback.summary) || '',points!=null ? (feedback.summary ? ' · ' : '')+points+t(' очков',' points') : ''),
              h('h2',{tabIndex:-1},next ? t('Отличный раунд!','Great round!') : line(feedback.praise)))),
          reviewBlock,
          !next && feedback.observation && h('p',{className:'tm-unified-observation'},line(feedback.observation)),
          next ? h(React.Fragment,null,
            h('p',{className:'tm-unified-recommendation'},successCopy),
            h('p',{className:'tm-unified-refresher'},t('Если захочешь освежить теорию: ','Optional refresher: '),
              patchTheoryLink(url.href,label),'.')) :
            h('p',{className:'tm-unified-recommendation'},line(feedback.recommendation),' ',
              t('Загляни в раздел «','Try the section “'),patchTheoryLink(url.href,label),t('».','”.'))),
        h('aside',{className:'tm-radio-result-actions tm-unified-result-actions','aria-label':t('Что дальше','What next')},
          s.quickRun && h('p',{className:'tm-quick-replay-prompt'},t('Понравилось?','Enjoyed it?')),
          !s.quickRun && !isMiniApp && next && btn(t('Играть: ','Play: ')+t(nextRU,nextEN),()=>g.selectGame(nextGame),{className:'tm-result-primary','data-next-game':nextGame}),
          btn(t('Сыграть ещё раз','Play again'),play,{className:'tm-unified-replay'+(next&&!isMiniApp&&!s.quickRun?'':' tm-result-primary')}),
          (s.quickRun || isMiniApp) && btn(s.quickRun?t('Выбрать другую игру','Choose another game'):t('Сыграть в другую игру','Play another game'),()=>g.setState({tab:'games'},g.closeShell),{className:'tm-unified-catalog'}),
          chat,
          s.game==='bass' && s.bass?.sum && g._lv && g._lv.i+1 < (window.TM_BASS?.LEVELS.length||0) ?
            btn(t('Следующий уровень','Next level'),()=>g.setState({bassLevel:g._lv.i+1},g.start)) : null,
          g._roundLink && h('a',{className:'tm-unified-challenge',href:g._roundLink},t('Вызов другу','Challenge a friend')))),
      s.game==='daily'&&feedback.skills ? TM_DAILY.report(feedback,theoryURL,followResultLink) : null);
  }
  function review(g){
    const s=g.state, errors=g._misses||[], seen = new Set();
    const unique = errors.filter(e=>{const key=e.reviewKey||e.task||e;if(seen.has(key)) return false;seen.add(key);return true;});
    const feedback = s.game==='daily' ? TM_DAILY.analyze(s,[...(g._moreAttempts?.values()||[])],g._rhythmAttempts) :
      s.game==='eq' ? frequencyFeedback(s,unique) :
      s.game==='rhythm' ? window.TM_PATCH_RHYTHM?.analyze((g._rhythmAttempts||[]).filter(Boolean)) :
      s.game==='chord' ? chordFeedback([...(g._chordAttempts?.values()||[])]) :
      window.TM_PATCH_MORE?.analyze(s.game,{...s,patchAttempts:[...(g._moreAttempts?.values()||[])],bassLevelSpec:g._lv},unique);
    if(s.quickRun&&s.game==='rhythm'&&feedback){
      const tried=(g._rhythmAttempts||[]).filter(Boolean);
      const n=tried.filter(row=>row.target.every((x,i)=>x===row.input[i])).length;
      feedback.summary=[`С первой попытки: ${n} / ${tried.length} · ${feedback.summary?.[0]||''}`,`First try: ${n} / ${tried.length} · ${feedback.summary?.[1]||''}`];
    }
    const detailRows=unique.map((e,i)=>h('li',{key:i,className:'tm-patch-review-card'},
      h('h3',null,e.q),
      h('div',{className:'tm-patch-review-answers'},
        h('p',null,h('strong',null,t('Твой ответ: ','Your answer: ')),e.mine||t('нет ответа','no answer')),
        h('p',null,h('strong',null,t('Правильный ответ: ','Correct answer: ')),e.right)),
      h('p',{className:'tm-patch-review-why'},h('strong',null,t('Почему: ','Why: ')),e.why),
      e.kind==='eq'?audio(g,e.task):e.task?.reference?oddControls(g,e.task):e.kind==='ab'?row(...['A','B'].map(w=>btn('▶ '+w,()=>g.reviewSound(()=>e.task[w](g.now())),{key:w}))):
        e.kind==='rhythm'?btn(t('▶ Послушать рисунок','▶ Listen to the pattern'),()=>g.playPattern(e.task,false,null,1)):
        e.replay?btn(t('▶ Послушать','▶ Listen'),()=>g.reviewSound(e.replay)):null,
      s.game==='ab' || s.game==='chord' ? theoryLink(theoryFor(e,s.game)) : null));
    return patchPanel(g,feedback||{
      praise:['Раунд закончен.','Round complete.'],
      observation:null, recommendation:['Можешь попробовать короткое упражнение перед следующим раундом.','Try a short exercise before your next round.'],
      chapter:theoryFor(unique[0],s.game)
    },detailRows,nextAfterCleanRound(g,unique));
  }
  const theoryLabels = {
    swing:['Свинг','Swing'],
    'eq-low':eqProfiles[0].label,'eq-mid':eqProfiles[1].label,'eq-high':eqProfiles[2].label,'eq-basics':['Частота и октавы','Frequency and octaves'],
    'bass-groove':['Бас и бочка','Bass and kick'], notes:['Ноты','Notes'], intervals:['Интервалы','Intervals'], consonance:['Созвучие и напряжение','Consonance and tension'],
    triads:['Трезвучия','Triads'], 'major-minor':['Мажор и минор','Major and minor'],
    'chord-types':['Виды аккордов','Chord types'], bass:['Бас и аккорд','Bass and chords'],
    cadences:['Каденции','Cadences'], tonality:['Лад и тональность','Key and scale'], syncopation:['Синкопа','Syncopation'], subdivision:['Доли и их деление','Beats and subdivisions'], meter:['Сильные и слабые доли','Strong and weak beats'], pulse:['Пульс','Pulse']
  };
  function theoryFor(error,game) {
    if (error?.kind==='ab' && Object.hasOwn(theoryLabels,error.task.theory)) return error.task.theory;
    if (error?.kind==='boss') return 'intervals';
    if (game==='chord' && error && (error.kind==='pick'||error.kind==='build')) return chordReason(error);
    if (game==='rhythm' || error?.kind==='rhythm') return 'subdivision';
    if (game==='bass') return 'bass';
    if (game==='kill' && error?.task.kind==='Гамма') return 'tonality';
    if (game==='kill') return 'chord-types';
    if (game==='fake') return 'intervals';
    return 'triads';
  }
  function theoryURL(chapter) {
    const isEq = chapter.startsWith('eq-');
    const isRhythm = ['syncopation','subdivision','meter','pulse','swing','bass-groove'].includes(chapter);
    const url = new URL(isEq ? './music-theory.html' : isRhythm ? './rhythm-theory.html' : './harmony-theory.html', document.baseURI);
    url.searchParams.set('lang',window.TM_LANG==='en'?'en':'ru');
    url.hash = isEq ? chapter.slice(3) : chapter === 'bass-groove' ? 'bass-timing' : chapter;
    return url;
  }
  function theoryLink(chapter) {
    const link = t('Теория · ','Theory · ')+line(theoryLabels[chapter]||theoryLabels.subdivision);
    return patchTheoryLink(theoryURL(chapter).href,link);
  }
  return {t,steps,names,SHORT_VERSION,shortCounts,quickInfo,ODD_ROUNDS,RHYTHM_ROUNDS,RHYTHM_BPM,direct,read,roundUrl,settings,oddControls,frequencyGame,tutorial,review,chordPrompt,telegramApp};
})();
