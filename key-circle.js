(() => {
  const translations = {
    "Два кольца: мажор и минор": "Two rings: major and relative minor",
    "Внешнее кольцо — мажор. Внутреннее — параллельный минор с теми же знаками при ключе. Например, в одном секторе стоят до мажор и ля минор. Цифры 1–3 обозначают степени родства по методу Толи.": "The outer ring shows major keys. The inner ring shows their relative minors, which share a key signature. C major and A minor, for example, are in the same sector. Numbers 1–3 follow Tolya’s degrees of relation.",
    "Кварт-квинтовая спираль": "Spiral of fourths and fifths",
    "Интерактивная кварт-квинтовая спираль": "Interactive spiral of fourths and fifths",
    "Как и на круге выше, здесь есть мажоры и параллельные миноры. Например, до мажор и ля минор стоят в одном секторе: знаков при ключе у них поровну, но тоники разные.": "As in the circle above, there are major keys and their relative minors. For example, C major and A minor share a sector: they have the same key signature but different tonics.",
    "Почему спираль? Если продолжать идти по квинтам, через 12 шагов вернёшься к той же ноте на клавиатуре, если не считать октавы. Но её можно записать другим именем. Сиреневый виток показывает такие записи и их продолжение.": "Why a spiral? Keep moving by fifths and after 12 steps you return to the same keyboard note, apart from the octave. But it can have a different written name. The lilac band shows these different spellings and where the sequence continues.",
    "Как читать спираль": "How to read the spiral",
    "Коралловый: мажоры": "Coral: major keys",
    "Голубой: параллельные миноры": "Blue: relative minors",
    "Зелёный: одноимённые миноры": "Green: same-tonic minors",
    "Песочный: знаки при ключе": "Sand: key signatures",
    "Сиреневый: продолжение спирали": "Lilac: the spiral continues",
    "Здесь до мажор (C), соль мажор (G) и остальные мажоры. Нажми обозначение, чтобы услышать опорный аккорд.": "This band contains C major (C), G major (G), and the other major keys. Tap a label to hear its tonic chord.",
    "У каждой голубой тональности те же знаки, что у коралловой в её секторе. Например, C и Am: оба без знаков, но центр у одного До, у другого Ля.": "Each blue key has the same signature as the coral key in its sector. For example, C and Am both have no accidentals, but their tonics are C and A.",
    "Здесь наоборот: тоника та же, а знаки меняются. У C и Cm это До; в C знаков нет, а в Cm три бемоля.": "Here it is the other way around: the tonic stays the same and the signature changes. C and Cm both have C as the tonic, but C has no accidentals and Cm has three flats.",
    "Это не новые тональности: здесь число и список знаков для коралловой и голубой пары. Нажми любую тональность, чтобы прочитать её собственные знаки крупно.": "These are not new keys: this band shows the number and names of accidentals for each coral-and-blue pair. Tap any key to see its own signature in larger text.",
    "Те же клавиши могут называться иначе. Например, D♭ и C♯ звучат одинаково, но у первого пять бемолей, у второго семь диезов. Ещё шаг по квинтам, и в G♯ появляется двойной диез у Фа.": "The same keys on the keyboard can have different names. For example, D♭ and C♯ sound the same, but D♭ has five flats and C♯ has seven sharps. One fifth further, G♯ major needs an F double sharp.",
    "Например, ре-бемоль мажор (D♭) и до-диез мажор (C♯) звучат одинаково на равномерно настроенной клавиатуре. У D♭ пять бемолей, у C♯ семь диезов.": "For example, D-flat major and C-sharp major sound the same on an equal-tempered keyboard. D♭ has five flats and C♯ has seven sharps.",
    'Интерактивный кварт-квинтовый круг':'Interactive circle of fourths and fifths',
    'Приставной шаг':'One step at a time',
    'Толстая сплошная обводка — возможный ход. Пунктир — сначала нужен промежуточный ход.':'A thick solid outline marks a legal move. A dashed outline means you need an intermediate step.',
    'Нажми любую тональность, чтобы услышать её трезвучие. Маскот может перейти в другое кольцо в своём секторе или в любой из двух соседних секторов, в том числе по диагонали. Выбрать любую стартовую клетку можно кнопкой «Выбрать старт».':'Tap any key to hear its triad. The mascot can switch rings in the same sector or move into either adjacent sector, including diagonally. Use Choose starting key to start anywhere.',
    'Параллельная тональность в том же секторе':'Relative key in the same sector',
    'Обе тональности в каждом соседнем секторе':'Both keys in each adjacent sector',
    'Тональности через один сектор':'Keys two sectors away',
    '▶ Повторить аккорд':'▶ Replay chord',
    'Выбрать старт':'Choose starting key',
    'Маршрут':'Path',
    'Мажор и минор':'Major and minor',
    'У мажорного трезвучия от тоники до терции 4 полутона, у минорного — 3. До мажор и ля минор имеют одинаковые знаки при ключе, но разные тоники.':'The tonic to the third spans 4 semitones in a major triad and 3 in a minor triad. C major and A minor share a key signature and have different tonics.',
    'Начни с до мажора. Сходи в ля минор, затем по минорному кольцу в ми минор и перейди в соль мажор. Послушай, как меняется опорный аккорд на каждом шаге.':'Start in C major. Move to A minor, then along the minor ring to E minor, then across to G major. Listen to how the home chord changes at each step.'
  };
  Object.assign(window.TM_DICT = window.TM_DICT || {},translations);

  const keys = [
    {major:'C',minor:'Am',majorName:'До',minorName:'Ля',pitch:0,fifths:0},
    {major:'G',minor:'Em',majorName:'Соль',minorName:'Ми',pitch:7,fifths:1},
    {major:'D',minor:'Bm',majorName:'Ре',minorName:'Си',pitch:2,fifths:2},
    {major:'A',minor:'F♯m',majorName:'Ля',minorName:'Фа♯',pitch:9,fifths:3,outer:['B♭♭','G♭m',-9]},
    {major:'E',minor:'C♯m',majorName:'Ми',minorName:'До♯',pitch:4,fifths:4,outer:['F♭','D♭m',-8]},
    {major:'B',minor:'G♯m',majorName:'Си',minorName:'Соль♯',pitch:11,fifths:5,outer:['C♭','A♭m',-7]},
    {major:'F♯',minor:'D♯m',majorName:'Фа♯',minorName:'Ре♯',pitch:6,fifths:6,outer:['G♭','E♭m',-6]},
    {major:'D♭',minor:'B♭m',majorName:'Ре♭',minorName:'Си♭',pitch:1,fifths:-5,outer:['C♯','A♯m',7]},
    {major:'A♭',minor:'Fm',majorName:'Ля♭',minorName:'Фа',pitch:8,fifths:-4,outer:['G♯','E♯m',8]},
    {major:'E♭',minor:'Cm',majorName:'Ми♭',minorName:'До',pitch:3,fifths:-3,outer:['D♯','B♯m',9]},
    {major:'B♭',minor:'Gm',majorName:'Си♭',minorName:'Соль',pitch:10,fifths:-2},
    {major:'F',minor:'Dm',majorName:'Фа',minorName:'Ре',pitch:5,fifths:-1}
  ];
  let context, voice, playId = 0;
  document.addEventListener('DOMContentLoaded', () => {
    for (const layout of document.querySelectorAll('.key-circle-layout')) mount(layout);
  });
  function mount(layout) {
    const wheel = layout.querySelector('.key-wheel');
    const extended = layout.dataset.circle === 'spiral';
    const english = window.TM_LANG==='en';
    const t = (ru,en)=>english?en:ru;
    const track = wheel.querySelector('.key-wheel-sectors');
    const message = layout.querySelector('.key-wheel-message');
    const reset = layout.querySelector('.key-wheel-reset');
    const currentLabel = wheel.querySelector('.key-wheel-current');
    const currentSymbol = wheel.querySelector('.key-wheel-current-symbol');
    const path = layout.querySelector('.key-wheel-path span');
    const inspected = layout.querySelector('.key-wheel-inspect');
    const replay = layout.querySelector('.key-wheel-listen');
    const loupe = wheel.querySelector('.key-wheel-loupe');
    const make = (tag,className,text) => {
      const node = document.createElement(tag);
      node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    let current = {sector:0,mode:'major'};
    let choosing = false;
    let route = [current];
    let lastChord;
    function name(sector,mode) {
      const key = keys[sector];
      const major = mode==='major';
      return english ? key[mode].replace(/m$/,'')+(major ? ' major' : ' minor')
        : key[mode+'Name']+(major ? ' мажор' : ' минор');
    }
    function degree(sector,mode) {
      const difference = Math.abs(sector-current.sector);
      const distance = Math.min(difference,keys.length-difference);
      if (distance===0) return mode===current.mode ? 0 : 1;
      return distance===1 ? 2 : distance===2 ? 3 : null;
    }
    const noteNames = {C:'До',D:'Ре',E:'Ми',F:'Фа',G:'Соль',A:'Ля',B:'Си'};
    function signature(fifths, local = false) {
      const count = Math.abs(fifths);
      const order = fifths < 0 ? 'BEADGCF' : 'FCGDAEB';
      const accidental = fifths < 0 ? '♭' : '♯';
      return Array.from(order.slice(0,count),(letter,i)=>
        (local ? noteNames[letter] : letter)+accidental.repeat(Math.ceil((count-i)/7)));
    }
    function describe(chord) {
      const symbol = chord.symbol.replace(/m$/,'');
      const localized = noteNames[symbol[0]]+symbol.slice(1);
      const title = english ? symbol+(chord.minor ? ' minor' : ' major')
        : localized+(chord.minor ? ' минор' : ' мажор');
      const signs = signature(chord.fifths,!english);
      return [title,signs.length ? signs.join(', ') : t('Без знаков при ключе','No key-signature accidentals')];
    }
    function showSignature(chord) {
      const [title,signs] = describe(chord);
      inspected.firstElementChild.textContent = title;
      inspected.lastElementChild.textContent = signs;
      lastChord = chord;
    }
    function attachLoupe(button,chord) {
      const open = () => {
        const [title,signs] = describe(chord);
        loupe.firstElementChild.textContent = title;
        loupe.lastElementChild.textContent = signs;
        loupe.hidden = false;
      };
      const close = () => { loupe.hidden = true; };
      button.addEventListener('pointerenter',event=>{ if (event.pointerType !== 'touch') open(); });
      button.addEventListener('pointerleave',()=>{ if (!button.matches(':focus-visible')) close(); });
      button.addEventListener('focus',()=>{ if (button.matches(':focus-visible')) open(); });
      button.addEventListener('blur',close);
    }
    function chordFor(key,mode) {
      const minor = mode !== 'major';
      return {
        symbol: mode === 'same' ? key.major+'m' : key[mode],
        pitch: (key.pitch+(mode==='minor' ? 9 : 0))%12,
        fifths: key.fifths-(mode==='same' ? 3 : 0),
        minor
      };
    }
    function stop() {
      playId++;
      if (!voice) return;
      const now = context.currentTime;
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0,now,.015);
      for (const oscillator of voice.oscillators) {
        try { oscillator.stop(now+.06); } catch {}
      }
      voice = null;
    }
    async function listen(chord) {
      showSignature(chord);
      window.dispatchEvent(new Event('tm-key-circle-playing'));
      stop();
      const id = playId;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        context ||= new Audio();
        if (context.state!=='running') await context.resume();
        if (id!==playId || document.hidden) return;
        if (context.state !== 'running') throw new Error('Audio context is not running');
        const {pitch,minor} = chord;
        const tonic = 60+pitch-(pitch>7 ? 12 : 0);
        const intervals = [0,minor ? 3 : 4,7];
        const gain = context.createGain();
        gain.gain.value = .20;
        gain.connect(context.destination);
        const oscillators = [];
        voice = {gain,oscillators};
        const start = context.currentTime+.02;
        let pending = intervals.length;
        intervals.forEach(interval=>{
          const oscillator = context.createOscillator();
          const envelope = context.createGain();
          const at = start;
          const end = at+.79;
          oscillator.type = 'triangle';
          oscillator.frequency.value = 440*2**((tonic+interval-69)/12);
          envelope.gain.setValueAtTime(0,at);
          envelope.gain.linearRampToValueAtTime(.12,at+.025);
          envelope.gain.setValueAtTime(.12,end-.09);
          envelope.gain.linearRampToValueAtTime(0,end);
          oscillator.connect(envelope).connect(gain);
          oscillators.push(oscillator);
          oscillator.onended = () => {
            oscillator.disconnect();
            envelope.disconnect();
            if (--pending===0) {
              gain.disconnect();
              if (voice?.gain===gain) voice = null;
            }
          };
          oscillator.start(at);
          oscillator.stop(end+.005);
        });
      } catch {
        if (id !== playId) return;
        stop();
        message.textContent = t('В этом браузере не удалось воспроизвести звук.','Sound could not be played in this browser.');
      }
    }
    function canMove(relation) { return relation === 1 || relation === 2; }
    function go(sector,mode) {
      const relation = degree(sector,mode);
      if (!choosing && relation!==0 && !canMove(relation)) {
        message.textContent = t('Аккорд звучит. Для хода маскота выбери соседнюю клетку.','You can hear this chord. To move the mascot, choose a neighbouring square.');
        listen(chordFor(keys[sector],mode));
        return;
      }
      current = {sector,mode};
      if (choosing) route = [current];
      else if (relation!==0) route = [...route.slice(-5),current];
      choosing = false;
      render();
      message.textContent = t('Маскот в тональности ','Mascot is in ')+name(sector,mode)+'.';
      listen(chordFor(keys[sector],mode));
    }
    const sectors = keys.map((key,sector)=>{
      const item = make('li','key-sector');
      const angle = sector*Math.PI/6;
      item.style.setProperty('--dx',Math.sin(angle).toFixed(5));
      item.style.setProperty('--dy',(-Math.cos(angle)).toFixed(5));
      const signList = make('div','key-wheel-signature');
      const signs = signature(key.fifths);
      signList.append(make('strong','',key.fifths ? Math.abs(key.fifths)+(key.fifths < 0 ? ' ♭' : ' ♯') : '0'));
      if (signs.length) signList.append(make('small','',signs.join(' ')));
      const extra = make('div','key-wheel-outer');
      if (key.outer) {
        key.outer.slice(0,2).forEach((symbol,i)=>{
          const cell = make('button','key-wheel-extra',symbol);
          cell.type = 'button';
          const chord = {symbol,pitch:(key.pitch+(i ? 9 : 0))%12,fifths:key.outer[2],minor:!!i};
          cell.setAttribute('aria-label',t('Послушать ','Listen to ')+symbol);
          cell.addEventListener('click',()=>listen(chord));
          attachLoupe(cell,chord);
          extra.append(cell);
        });
      }
      const same = make('button','key-wheel-same',key.major+'m');
      same.type = 'button';
      same.setAttribute('aria-label',t('Послушать одноимённый минор ','Listen to the same-tonic minor ')+key.major+'m');
      same.addEventListener('click',()=>listen(chordFor(key,'same')));
      attachLoupe(same,chordFor(key,'same'));
      const buttons = {};
      for (const mode of ['major','minor']) {
        const cell = make('button','key-wheel-cell key-wheel-'+mode,key[mode]);
        cell.type = 'button';
        cell.addEventListener('click',()=>go(sector,mode));
        attachLoupe(cell,chordFor(key,mode));
        buttons[mode] = cell;
      }
      const guide = make('span','key-wheel-distance');
      guide.setAttribute('aria-hidden','true');
      if (extended) item.append(extra,signList);
      item.append(buttons.major,buttons.minor);
      if (extended) item.append(same,guide);
      track.append(item);
      return {buttons,guide};
    });
    function render() {
      currentLabel.textContent = name(current.sector,current.mode);
      currentSymbol.textContent = keys[current.sector][current.mode];
      path.textContent = route.map(({sector,mode})=>keys[sector][mode]).join(' → ');
      reset.setAttribute('aria-pressed',String(choosing));
      wheel.classList.toggle('is-choosing',choosing);
      for (const [sector,{buttons,guide}] of sectors.entries()) {
        for (const [mode,cell] of Object.entries(buttons)) {
          const relation = degree(sector,mode);
          if (relation===null || choosing) cell.removeAttribute('data-degree');
          else cell.dataset.degree = relation;
          cell.toggleAttribute('data-move',!choosing && canMove(relation));
          cell.setAttribute('aria-pressed',String(relation===0));
          cell.setAttribute('aria-label',name(sector,mode)+(relation>0 && !choosing
            ? t(', степень родства ',', degree of relation ')+relation : ''));
        }
        const relation = degree(sector,current.mode);
        guide.textContent = !choosing && relation>=2 ? relation : '';
        if (!choosing && relation>=2) guide.dataset.degree=relation;
        else guide.removeAttribute('data-degree');
      }
    }
    reset.addEventListener('click',()=>{
      choosing = !choosing;
      render();
      message.textContent = choosing
        ? t('Выбери любую клетку мажора или минора.','Choose any major or minor square.')
        : t('Выбор старта отменён.','Starting key selection cancelled.');
    });
    replay.addEventListener('click',()=>listen(lastChord));
    window.addEventListener('tm-groove-playing',stop);
    window.addEventListener('pagehide',stop);
    window.addEventListener('hashchange',stop);
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop(); });
    render();
    showSignature(chordFor(keys[0],'major'));
  }
})();
