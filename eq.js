// Each question uses one pure sine at exactly the frequency used to score it.
window.TM_EQ = (() => {
  const points = 50, rounds = 8, sharedRounds = rounds, tolerance = 1 / 3, reference = 440;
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
    return Array.from({length:sharedRounds}, () => {
      const choices = level === 'easy' ? novice :
        level === 'mid' ? middle[Math.floor(random() * middle.length)] : null;
      const pool = choices ? choices.filter(hz => hz !== previous) : null;
      let hz = pool ? pool[Math.floor(random() * pool.length)] :
        Math.round(90 * Math.pow(9500 / 90, random()));
      // No exact repeat and no effectively identical adjacent expert questions.
      if (!pool && previous && octaves(hz, previous) < .45) hz = Math.round(hz < 950 ? hz * 2 : hz / 2);
      previous = hz;
      // v2 challenge links consumed a random draw for the old clip. Keep the same target sequence.
      random();
      return {level,hz,choices};
    });
  }
  const startingStep = 1;
  const maxStep = 4;
  const streakToAdvance = 3;
  function progression(step, streak, correct) {
    if (!correct) return {eqStep:Math.max(0,step-1),eqStreak:0};
    if (streak + 1 === streakToAdvance) return {eqStep:Math.min(maxStep,step+1),eqStreak:0};
    return {eqStep:step,eqStreak:streak+1};
  }
  function adaptiveTask(random, level, step, previous, varied=false) {
    if (level === 'hard') {
      let hz = Math.round(90 * Math.pow(9500 / 90, random()));
      if (previous && octaves(hz,previous.hz) < .45) hz = Math.round(hz < 950 ? hz * 2 : hz / 2);
      return {level,hz,choices:null,tolerance:[.5,.42,1/3,.28,.23][step]};
    }
    const easy = level === 'easy';
    const count = easy ? 3 : 4;
    const spacing = (easy ? [2.5,2.15,1.85,1.5,1.2] : [1.95,1.65,1.25,.9,.58])[step];
    const offset = (count - 1) * spacing;
    const start = Math.log2(80) + random() * (Math.log2(11000 / 80) - offset);
    const choices = Array.from({length:count}, (_, i) => varied ? Math.round(2 ** (start + i * spacing)) : Math.round(2 ** (start + i * spacing) / 10) * 10);
    const pool = choices.filter(hz => hz !== previous?.hz);
    return {level,hz:pool[Math.floor(random() * pool.length)],choices};
  }

  function matches(task, answer) {
    if (!Number.isFinite(answer) || answer <= 0) return false;
    return task.level === 'hard' ? octaves(answer, task.hz) <= (task.tolerance ?? tolerance) + 1e-9 : answer === task.hz;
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
  function play(game, task, useReference=false) {
    stop(game);
    const context = game.ac();
    const source = context.createOscillator(), envelope = context.createGain();
    const start = context.currentTime + .014, end = start + 1.15;
    source.type = 'sine';
    source.frequency.setValueAtTime(useReference ? reference : task.hz, start);
    // Keep level fixed and soften the boundaries without adding a noise source.
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(.12, start + .035);
    envelope.gain.setValueAtTime(.12, end - .075);
    envelope.gain.linearRampToValueAtTime(0, end);
    source.connect(envelope).connect(game._out);
    const voice = {context,envelope,source,task,start,end};
    game._eqVoice = voice;
    source.onended = () => {
      source.disconnect(); envelope.disconnect();
      if (game._eqVoice === voice) { game._eqVoice = null; game.setState({eqPlaying:null}); }
    };
    source.start(start);
    source.stop(end+.004);
    game.setState({eqPlaying:useReference ? 'reference' : 'target'});
  }
  return {levels,min,max,steps,position,fromStep,octaves,tolerance,points,rounds,sharedRounds,reference,deck,adaptiveTask,progression,startingStep,matches,play,stop};
})();
