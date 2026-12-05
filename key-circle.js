(() => {
  const translations = {
    'Интерактивный кварт-квинтовый круг':'Interactive circle of fourths and fifths',
    'Приставной шаг':'One step at a time',
    'Как в настольной игре: поставь маскота на любую тональность. Потом ходи на одну клетку за раз — по своему кольцу или в параллельную тональность.':'Like a board game: place the mascot on any key. Then move one square at a time, around the same ring or to the relative key.',
    'Параллельная тональность в том же секторе':'Relative key in the same sector',
    'Соседи слева и справа на своём кольце':'Neighbours on either side of the same ring',
    'Через одну клетку на своём кольце':'Two squares away on the same ring',
    '▶ Послушать тональность':'▶ Listen to the key',
    'Выбрать старт':'Choose starting key',
    'Маршрут':'Path',
    'Мажор и минор':'Major and minor',
    'У мажорного трезвучия от тоники до терции 4 полутона, у минорного — 3. До мажор и ля минор имеют одинаковые знаки при ключе, но разные тоники.':'The tonic to the third spans 4 semitones in a major triad and 3 in a minor triad. C major and A minor share a key signature and have different tonics.',
    'Снаружи — знаки при ключе, дальше — мажор и параллельный минор. На внутреннем кольце отмечены расстояния от фишки. Цифры 1–3 обозначают степени родства по методу Толи.':'Key signatures are on the outside, then major and relative minor. The inner ring marks distance from the token. Numbers 1–3 show how closely the keys are related in Tolya’s method.',
    'Начни с до мажора. Сходи в ля минор, затем по минорному кольцу в ми минор и перейди в соль мажор. Послушай, как меняется опорный аккорд на каждом шаге.':'Start in C major. Move to A minor, then along the minor ring to E minor, then across to G major. Listen to how the home chord changes at each step.'
  };
  Object.assign(window.TM_DICT = window.TM_DICT || {},translations);

  const keys = [
    {major:'C',minor:'Am',majorName:'До',minorName:'Ля',pitch:0,signature:'0'},
    {major:'G',minor:'Em',majorName:'Соль',minorName:'Ми',pitch:7,signature:'1 ♯'},
    {major:'D',minor:'Bm',majorName:'Ре',minorName:'Си',pitch:2,signature:'2 ♯'},
    {major:'A',minor:'F♯m',majorName:'Ля',minorName:'Фа♯',pitch:9,signature:'3 ♯'},
    {major:'E',minor:'C♯m',majorName:'Ми',minorName:'До♯',pitch:4,signature:'4 ♯'},
    {major:'B',minor:'G♯m',majorName:'Си',minorName:'Соль♯',pitch:11,signature:'5 ♯',alias:'C♭ / A♭m · 7 ♭'},
    {major:'F♯',minor:'D♯m',majorName:'Фа♯',minorName:'Ре♯',pitch:6,signature:'6 ♯',alias:'G♭ / E♭m · 6 ♭'},
    {major:'D♭',minor:'B♭m',majorName:'Ре♭',minorName:'Си♭',pitch:1,signature:'5 ♭',alias:'C♯ / A♯m · 7 ♯'},
    {major:'A♭',minor:'Fm',majorName:'Ля♭',minorName:'Фа',pitch:8,signature:'4 ♭'},
    {major:'E♭',minor:'Cm',majorName:'Ми♭',minorName:'До',pitch:3,signature:'3 ♭'},
    {major:'B♭',minor:'Gm',majorName:'Си♭',minorName:'Соль',pitch:10,signature:'2 ♭'},
    {major:'F',minor:'Dm',majorName:'Фа',minorName:'Ре',pitch:5,signature:'1 ♭'}
  ];
  document.addEventListener('DOMContentLoaded', () => {
    const wheel = document.querySelector('.key-wheel');
    if (!wheel) return;
    const english = window.TM_LANG==='en';
    const t = (ru,en)=>english?en:ru;
    const track = wheel.querySelector('.key-wheel-sectors');
    const message = document.querySelector('.key-wheel-message');
    const reset = document.querySelector('.key-wheel-reset');
    const currentLabel = wheel.querySelector('.key-wheel-current');
    const path = document.querySelector('.key-wheel-path span');
    const make = (tag,className,text) => {
      const node = document.createElement(tag);
      node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    let current = {sector:0,mode:'major'};
    let choosing = false;
    let route = [current];
    let context, voice, playId = 0;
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
      if (mode!==current.mode) return null;
      return distance===1 ? 2 : distance===2 ? 3 : null;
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
    async function listen() {
      stop();
      const id = playId;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        context ||= new Audio();
        if (context.state!=='running') await context.resume();
        if (id!==playId) return;
        const minor = current.mode==='minor';
        const pitch = (keys[current.sector].pitch+(minor ? 9 : 0))%12;
        const tonic = 60+pitch-(pitch>7 ? 12 : 0);
        const home = [0,minor ? 3 : 4,7];
        const cadence = [home,[-5,-1,2],home];
        const gain = context.createGain();
        gain.gain.value = .20;
        gain.connect(context.destination);
        const oscillators = [];
        voice = {gain,oscillators};
        const start = context.currentTime+.02;
        let pending = 9;
        cadence.forEach((chord,i)=>chord.forEach(interval=>{
          const oscillator = context.createOscillator();
          const envelope = context.createGain();
          const at = start+i*.38;
          const end = at+(i===2 ? .52 : .32);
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
        }));
      } catch {
        message.textContent = t('В этом браузере не удалось воспроизвести звук.','Sound could not be played in this browser.');
      }
    }
    function go(sector,mode) {
      const relation = degree(sector,mode);
      if (!choosing && relation!==0 && relation!==1 && relation!==2) {
        message.textContent = t('До этой тональности нужно дойти по соседним клеткам. Сделай один подсвеченный ход.','Reach that key through the neighbouring squares. Make one highlighted move.');
        return;
      }
      current = {sector,mode};
      if (choosing) route = [current];
      else if (relation!==0) route = [...route.slice(-5),current];
      choosing = false;
      render();
      message.textContent = t('Маскот в тональности ','Mascot is in ')+name(sector,mode)+'.';
      listen();
    }
    const sectors = keys.map((key,sector)=>{
      const item = make('li','key-sector');
      const angle = sector*Math.PI/6;
      item.style.setProperty('--dx',Math.sin(angle).toFixed(5));
      item.style.setProperty('--dy',(-Math.cos(angle)).toFixed(5));
      const signature = make('div','key-wheel-signature',key.signature);
      if (key.alias) signature.append(make('small','key-wheel-alias',key.alias));
      const buttons = {};
      for (const mode of ['major','minor']) {
        const cell = make('button','key-wheel-cell key-wheel-'+mode,key[mode]);
        cell.type = 'button';
        cell.addEventListener('click',()=>go(sector,mode));
        buttons[mode] = cell;
      }
      const guide = make('span','key-wheel-distance');
      guide.setAttribute('aria-hidden','true');
      item.append(signature,buttons.major,buttons.minor,guide);
      track.append(item);
      return {buttons,guide};
    });
    function render() {
      currentLabel.textContent = name(current.sector,current.mode);
      path.textContent = route.map(({sector,mode})=>keys[sector][mode]).join(' → ');
      reset.setAttribute('aria-pressed',String(choosing));
      wheel.classList.toggle('is-choosing',choosing);
      for (const [sector,{buttons,guide}] of sectors.entries()) {
        for (const [mode,cell] of Object.entries(buttons)) {
          const relation = degree(sector,mode);
          if (relation===null || choosing) cell.removeAttribute('data-degree');
          else cell.dataset.degree = relation;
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
    document.querySelector('.key-wheel-listen').addEventListener('click',listen);
    window.addEventListener('hashchange',stop);
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop(); });
    render();
  });
})();
