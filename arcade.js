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
  const needsRotation = ({game,mob,land}) => mob && !land && game !== 'eq';
  const RHYTHM_ROUNDS = 5;
  const RHYTHM_BPM = {easy:76, mid:94, hard:110};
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
      case 'eq': return t('8 вопросов. После трёх верных ответов подряд задания усложняются, после ошибки — упрощаются. За верный ответ — 50 очков.', 'Eight questions. Three correct answers in a row raise the difficulty. A miss lowers it. Each correct answer earns 50 points.');
      case 'ab': return t('6 вопросов. Верный ответ даёт 200 очков × множитель серии. Серия начинается заново в каждом раунде.', 'Six questions. A correct answer earns 200 points × streak multiplier. Each round starts a new streak.')+' '+standard;
      case 'bass': return t('Два рисунка за уровень. Первая проверка даёт до 100 очков за рисунок. Дальше можно менять бас и слушать.', 'Two patterns per level. The first check earns up to 100 points per pattern. Keep editing and listening afterwards.');
      case 'rhythm': return t('Пять рисунков. Таймер только на «Гении», на пятом рисунке — босс. Точный первый ответ на босса даёт 2000 очков. Исправление даёт половину базовых очков.', 'Five patterns. Expert is timed and has a boss on pattern five. A first-try boss answer earns 2000 points. Corrections earn half base points.')+' '+standard;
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
  function levelOptions(g) {
    const s=g.state;
    const copy = {
      ab: [t('Яркие контрасты','Clear contrasts'),t('Смешанные задачи','Mixed questions'),t('Тонкие различия','Subtle differences')],
      rhythm: [t('Простые удары · без таймера','Simple hits · untimed'),t('Больше деталей · без таймера','More detail · untimed'),t('Сложные рисунки · на время','Complex patterns · timed')],
      fake: [t('Один звук','Single tone'),t('Постепенно сложнее','Rising difficulty'),t('Три звука','Three tones')],
      chord: [t('Простые аккорды','Simple chords'),t('Сложность растёт','Rising difficulty'),t('Сложные аккорды','Advanced chords')],
      kill: [t('Начальные задачи','Basic questions'),t('Сложность растёт','Rising difficulty'),t('Сложные задачи','Advanced questions')],
      daily:[t('Мягче','Easier'),t('Общее задание дня','Shared daily set'),t('Сложнее','Harder')],
    }[s.game];
    return h('div',{className:'tm-eq-levels tm-difficulty-options tm-radio-levels',role:'group','aria-label':t('Выбери сложность','Choose a difficulty')},
      ...TM_EQ.levels.map((level,index)=>{
        const [name,details]=levelCopy[level]();
        return btn(h(React.Fragment,null,h('i',{className:'tm-radio-pose pose-'+level,'aria-hidden':true}),h('span',null,h('strong',null,name),h('small',null,copy?.[index] || details))),
          ()=>g.chooseDifficulty(level),
          {key:level,disabled:needsRotation(s) || (!!g._shared && g._shared.difficulty!==level),'aria-pressed':s.difficulty===level});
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
  function resultLink(href, label, kind) {
    return h('a',{className:'tm-radio-result-link '+kind,href,target:'_blank',rel:'noopener',
      onClick(event) {
        const webApp = window.Telegram?.WebApp;
        const method = kind === 'chat' ? 'openTelegramLink' : 'openLink';
        if (!webApp || (!webApp.initData && (!webApp.platform || webApp.platform === 'unknown')) ||
            typeof webApp[method] !== 'function') return;
        try {
          webApp[method](event.currentTarget.href);
          event.preventDefault();
        } catch {
          // Keep the normal anchor as a fallback if the client cannot open it.
        }
      }
    },label);
  }
  function frequencyResult(g, errors) {
    const s = g.state;
    const band = hz => hz < 220 ? 0 : hz <= 880 ? 1 : 2;
    const profiles = [
      {card:'low', title:t('Потренируй низкие частоты','Practise low frequencies'),
        note:t('В этом раунде сложнее всего было отличать звуки ниже 220 Гц. На сайте я объясняю, как узнавать низкие тоны по гулу и пульсации.','Tones below 220 Hz were the trickiest in this round. On the site I explain how to recognise low tones by their hum and pulse.')},
      {card:'mid', title:t('Потренируй середину','Practise midrange frequencies'),
        note:t('Больше всего ошибок пришлось на 220–880 Гц. Почитай, как сравнивать эти звуки с опорными 440 Гц, и попробуй упражнение.','Most misses fell between 220 and 880 Hz. Read how to compare these tones with 440 Hz and try the exercise.')},
      {card:'high', title:t('Потренируй высокие частоты','Practise higher frequencies'),
        note:t('Чаще всего ты ошибался на звуках выше 880 Гц. На сайте разберём, как различать более высокие тоны на знакомых примерах.','Most misses were above 880 Hz. The site shows how to tell higher tones apart using familiar examples.')}
    ];
    const attempts = [0,0,0], misses = [0,0,0];
    for (const task of s.eqDeck.slice(0,s.total)) attempts[band(task.hz)]++;
    for (const error of errors) misses[band(error.task.hz)]++;
    const ranked = profiles.map((profile,i)=>({...profile,misses:misses[i],attempts:attempts[i]}))
      .filter(profile=>profile.misses)
      .sort((a,b)=>b.misses-a.misses || b.misses/b.attempts-a.misses/a.attempts);
    const recommendation = ranked[0] || {
      card:'basics',title:t('Отлично, без ошибок!','Great work, no misses!'),
      note:t('Ты верно определил частоту во всех заданиях этого раунда. Если интересно, на сайте можно послушать пять разных ля и разобраться, как устроены октавы.','You identified every tone in this round. On the site, you can listen to five As and see how octaves work.')
    };
    const url = new URL('./music-theory.html',document.baseURI);
    url.searchParams.set('lang',window.TM_LANG==='en' ? 'en' : 'ru');
    url.hash = recommendation.card;
    return h('section',{className:'tm-lesson tm-radio-result', 'aria-label':t('Итоги раунда','Round results')},
      h('div',{className:'tm-radio-result-head'},
        h('img',{src:'./img/theory-scientist.webp',alt:''}),
        h('div',null,
          h('p',{className:'tm-radio-result-count'},t('Верных ответов: ','Correct answers: ')+s.right+t(' из ',' of ')+s.total),
          h('h2',null,recommendation.title),
          h('p',null,recommendation.note))),
      h('div',{className:'tm-radio-result-actions'},
        resultLink(url.href,t('Открыть теорию на сайте','Open theory on the site'),'theory'),
        resultLink('https://t.me/TolyaMusic808',t('Написать мне в Telegram','Message me on Telegram'),'chat'),
        s.shell && btn(t('Сыграть ещё раз','Play again'),()=>g.selectGame('eq'))),
      errors.length>0 && h('details',{className:'tm-radio-misses'},
        h('summary',null,t('Какие вопросы были сложными','Review the questions you missed')),
        h('ul',null,ranked.map(profile=>h('li',{key:profile.card},
          profile.title+' · '+profile.misses+t(' ошибок из ',' misses out of ')+profile.attempts))),
        ...errors.map(error=>h('details',{key:error.index},
          h('summary',null,t('Вопрос ','Question ')+(error.index+1)+' · '+error.right),
          h('p',null,t('Твой ответ: ','Your answer: ')+error.mine),
          audio(g,error.task)))));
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
  function patchPanel(feedback) {
    if (!feedback) return null;
    return h('section',{className:'tm-patch-result','aria-label':t('Разбор от Патча','Review with Patch')},
      h('div',{className:'tm-patch-result-art','aria-hidden':true},h('img',{src:'./img/cat-f1.png',alt:''})),
      h('div',{className:'tm-patch-result-copy'},
        h('div',{className:'tm-patch-result-meta'},h('span',null,t('Патч · разбор раунда','Patch · round review')),feedback.summary && h('span',null,line(feedback.summary))),
        h('h2',null,line(feedback.praise)),
        feedback.observation && h('p',null,line(feedback.observation)),
        h('p',null,line(feedback.recommendation)),
        theoryLink(feedback.chapter,true)));
  }
  function review(g){
    const s=g.state, errors=g._misses||[];
    if (s.game==='eq') return frequencyResult(g,errors);
    const isPatch = s.game==='rhythm' || s.game==='chord';
    const feedback = s.game==='rhythm' ? window.TM_PATCH_RHYTHM?.analyze((g._rhythmAttempts||[]).filter(Boolean)) :
      s.game==='chord' ? chordFeedback([...(g._chordAttempts?.values()||[])]) : null;
    const unique = !isPatch ? errors : [...new Map(errors.slice().reverse().map(e=>[e.task,e])).values()].reverse();
    const detailRows=unique.map((e,i)=>h('details',{key:i},h('summary',null,(i+1)+'. '+e.q),wrap(h('span',null,t('Твой ответ','Your answer'),' · ',e.mine),h('span',null,t('Ориентир','Target'),' · ',e.right),h('small',null,e.why),
      e.kind==='ab'?row(...['A','B'].map(w=>btn('▶ '+w,()=>g.reviewSound(()=>e.task[w](g.now())),{key:w}))):e.replay?btn(t('▶ Послушать','▶ Listen'),()=>g.reviewSound(e.replay)):null,
      s.game==='ab' || s.game==='chord' ? theoryLink(theoryFor(e,s.game)) : null)));
    const sharing=g._roundLink&&h('a',{href:g._roundLink},t('Вызов другу · ссылка на этот раунд','Challenge a friend · link to this round'));
    if (feedback) return h(React.Fragment,null,patchPanel(feedback),
      unique.length ? h('details',{className:'tm-patch-error-list'},h('summary',null,t('Посмотреть ошибки','See missed answers')),wrap(...detailRows)) : null,
      sharing && row(sharing));
    const recommended = errors.length > 0 ? theoryFor(errors[0], s.game) : theoryFor(null,s.game);
    return wrap(h('strong',null,t('Разбор ошибок','Review your answers')),errors.length===0?h('span',null,t('Без промахов','No misses')):null,
      ...detailRows,row(theoryLink(recommended),sharing));
  }
  const theoryLabels = {
    notes:['Ноты','Notes'], intervals:['Интервалы','Intervals'], consonance:['Созвучие и напряжение','Consonance and tension'],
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
  function theoryLink(chapter, inGame = false) {
    const isRhythm = ['syncopation','subdivision','meter','pulse'].includes(chapter);
    const url = new URL(isRhythm ? './rhythm-theory.html' : './harmony-theory.html', document.baseURI);
    url.searchParams.set('lang',window.TM_LANG==='en'?'en':'ru');
    url.hash = chapter;
    const link = t('Теория · ','Theory · ')+t(...(theoryLabels[chapter]||theoryLabels.subdivision));
    return inGame ? h('a',{className:'tm-patch-result-link',href:url.href},link+' →') : resultLink(url.href,link,'theory');
  }
  return {t,steps,names,RHYTHM_ROUNDS,RHYTHM_BPM,direct,read,needsRotation,roundUrl,settings,oddControls,frequencyGame,tutorial,review,chordPrompt};
})();
