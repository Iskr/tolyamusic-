// Four stages, three successful decisions per stage; retries stay in the current slot.
window.TM_EQ = (() => {
  const tolerance = 300;
  const points = 50;
  const pools = [[400,1000,2500], [450,900,1800], [500,1200,2800]];
  const randomItem = (items,r) => items[Math.floor(r() * items.length)];
  function question(index,random,exclude) {
    const stage = Math.floor(index / 3) + 1;
    const slot = index % 3;
    if (stage === 2) {
      const grid = Array.from({length:41},(_,i) => 1000 + i * 50);
      const hz = randomItem(grid.filter(f => f !== exclude),random);
      return {stage,hz,tones:[hz],choices:null};
    }
    const pool = pools[slot];
    const choices = stage === 3 ? [pool[0],pool[slot === 0 ? 2 : 1]] : pool;
    const hz = randomItem(choices.filter(f => f !== exclude),random);
    return {stage,hz,choices,tones:stage === 1 ? [hz] : choices};
  }
  function deck(random) { return Array.from({length:12},(_,i) => question(i,random)); }
  function matches(task,answer) {
    return Number.isFinite(answer) && answer > 0 && Math.abs(answer-task.hz) <= (task.stage === 2 ? tolerance : 0);
  }
  function stop(game) {
    const voice = game._eqVoice;
    if (!voice) return;
    game._eqVoice = null;
    const now = voice.context.currentTime;
    voice.gate.gain.cancelScheduledValues(now);
    voice.gate.gain.setTargetAtTime(0, now, .005);
    for (const osc of voice.oscs) osc.stop(now + .04);
  }
  function play(game,task,wet=false) {
    stop(game);
    const context = game.ac();
    const start = context.currentTime + .012, end = start + 1.4;
    const eq = context.createBiquadFilter(), envelope = context.createGain(), gate = context.createGain();
    eq.type = 'peaking'; eq.frequency.value = task.hz; eq.Q.value = 2;
    eq.gain.value = wet && task.stage >= 3 ? 9 : 0;
    eq.connect(envelope).connect(gate).connect(game._out);
    const amplitude = .28 / (task.tones.length + (task.stage >= 3 ? 2 : 0));
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(amplitude,start+.035);
    envelope.gain.setValueAtTime(amplitude,end-.07);
    envelope.gain.linearRampToValueAtTime(0,end);
    const oscs = task.tones.map(hz => {
      const osc = context.createOscillator();
      osc.type = 'sine'; osc.frequency.value = hz; osc.connect(eq);
      osc.start(start); osc.stop(end+.008);
      return osc;
    });
    const voice = {context,gate,oscs};
    game._eqVoice = voice;
    let remaining = oscs.length;
    for (const osc of oscs) osc.onended = () => {
      osc.disconnect();
      if (--remaining) return;
      eq.disconnect(); envelope.disconnect(); gate.disconnect();
      if (game._eqVoice === voice) { game._eqVoice = null; game.setState({eqPlaying:null}); }
    };
    game.setState({eqPlaying:wet ? 'wet' : 'dry'});
  }
  return {tolerance,points,deck,question,matches,play,stop};
})();
