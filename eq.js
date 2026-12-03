// A question's filter center and dry source are immutable for scoring and replay.
window.TM_EQ = (() => {
  const points = 50, rounds = 12, tolerance = 1 / 3;
  const min = 60, max = 12000, steps = 1000;
  const levels = ['easy', 'mid', 'hard'];
  const novice = [100, 500, 2000];
  // Roughly half an octave apart, with a different register on each question.
  const middle = [[110, 160, 230, 330], [220, 315, 450, 650],
    [450, 650, 940, 1350], [900, 1300, 1900, 2750],
    [1800, 2600, 3800, 5500], [3350, 4800, 6900, 10000]];
  const clamp = (n,b,c) => Math.max(b, Math.min(c,n));
  const position = hz => clamp(Math.log(hz / min) / Math.log(max / min), 0, 1);
  const fromStep = step => Math.round(min * Math.pow(max / min, clamp(step, 0, steps) / steps));
  const octaves = (a,b) => Math.abs(Math.log2(a / b));

  function deck(random, level) {
    let previous = null;
    return Array.from({length:rounds}, () => {
      const choices = level === 'easy' ? novice :
        level === 'mid' ? middle[Math.floor(random() * middle.length)] : null;
      const pool = choices ? choices.filter(hz => hz !== previous) : null;
      let hz = pool ? pool[Math.floor(random() * pool.length)] :
        Math.round(90 * Math.pow(9500 / 90, random()));
      // No exact repeat and no effectively identical adjacent expert questions.
      if (!pool && previous && octaves(hz, previous) < .45) hz = Math.round(hz < 950 ? hz * 2 : hz / 2);
      previous = hz;
      return {level,hz,choices,clip:Math.floor(random() * 3),gain:level === 'easy' ? 11 : level === 'mid' ? 8 : 7, q:level === 'easy' ? 1 : 1.6};
    });
  }
  function matches(task, answer) {
    if (!Number.isFinite(answer) || answer <= 0) return false;
    return task.level === 'hard' ? octaves(answer, task.hz) <= tolerance + 1e-9 : answer === task.hz;
  }
  function stop(game) {
    const voice = game._eqVoice;
    if (!voice) return;
    game._eqVoice = null;
    const now = voice.context.currentTime;
    voice.envelope.gain.cancelScheduledValues(now);
    voice.envelope.gain.setTargetAtTime(0, now, .005);
    // Can be called by next, navigation or visibility change before playback ends.
    try { voice.source.stop(now + .035); } catch {}
  }
  const cached = new WeakMap();
  function clipBuffer(context, clip) {
    let buffers = cached.get(context);
    if (!buffers) cached.set(context, buffers = []);
    if (buffers[clip]) return buffers[clip];
    const sampleRate = context.sampleRate;
    const buffer = context.createBuffer(1, Math.floor(1.45 * sampleRate), sampleRate);
    const data = buffer.getChannelData(0);
    const root = [92.5, 116.54, 138.59][clip];
    let seed = (clip + 7) * 1889, b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0, peak=0;
    for(let i=0; i<data.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const white = seed / 2147483648 - 1;
      b0 = .99886*b0 + white*.0555179; b1 = .99332*b1 + white*.0750759;
      b2 = .969*b2 + white*.153852; b3 = .8665*b3 + white*.3104856;
      b4 = .55*b4 + white*.5329522; b5 = -.7616*b5 - white*.016898;
      const pink = b0+b1+b2+b3+b4+b5+b6+white*.5362; b6=white*.115926;
      const time = i / sampleRate, angle = 2 * Math.PI * root * time;
      const beat = (time + clip*.023) % .36;
      // A synthetic musical loop with broadband texture at all target frequencies.
      const tone = .19*Math.sin(angle)+.12*Math.sin(2*angle+.3)+.07*Math.sin(3*angle+.8)+.04*Math.sin(5*angle);
      const shout = .72 + .28 * Math.exp(-beat * 10);
      data[i] = .21*pink*shout + tone*(.18 + .82 * Math.exp(-beat*8));
      peak = Math.max(peak, Math.abs(data[i]));
    }
    for(let i=0;i<data.length;i++) data[i] *= .18 / peak;
    return buffers[clip] = buffer;
  }
  function play(game, task, wet=false) {
    stop(game);
    const context = game.ac();
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), envelope = context.createGain();
    source.buffer = clipBuffer(context, task.clip);
    filter.type = 'peaking'; filter.frequency.value = task.hz; filter.Q.value = task.q;
    filter.gain.value = wet ? task.gain : 0;
    source.connect(filter).connect(envelope).connect(game._out);
    const start = context.currentTime + .014, end = start + source.buffer.duration;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(1, start + .024);
    envelope.gain.setValueAtTime(1, end - .055);
    envelope.gain.linearRampToValueAtTime(0, end);
    const voice = {context,envelope,source};
    game._eqVoice = voice;
    source.onended = () => {
      source.disconnect(); filter.disconnect(); envelope.disconnect();
      if (game._eqVoice === voice) { game._eqVoice = null; game.setState({eqPlaying:null}); }
    };
    source.start(start);
    game.setState({eqPlaying:wet ? 'wet' : 'dry'});
  }
  return {levels,min,max,steps,position,fromStep,octaves,tolerance,points,rounds,deck,matches,play,stop};
})();
