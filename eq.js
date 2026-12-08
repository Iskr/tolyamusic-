// Compare the target pitch with a fixed reference; old links still use a single sine.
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
  function layeredTask(random,level,step) {
    const k=levels.indexOf(level);
    const gaps=[[1.35,1.25,1.14,1.03,.96],[.82,.74,.66,.59,.52],[.46,.40,.34,.29,.24]][k][step];
    const rare=random() < (k===0?.025:.05), minHz=85, maxHz=rare?6500:2400;
    const spread=gaps*3;
    const left=Math.log2(minHz)+random()*(Math.log2(maxHz/minHz)-spread);
    const choices=Array.from({length:4},(_,i)=>Math.round(2**(left+gaps*i)));
    const hz=choices[Math.floor(random()*4)];
    const distractors=[];
    for(let i=0;i<k;i++){
      const suitable=f=>f>=70 && f<=2900 && choices.every(c=>octaves(c,f)>.085) && distractors.every(d=>octaves(d,f)>.22);
      const near=[.48,.61,1.45,1.72,2.25,2.62].map(f=>Math.round(hz*f)).filter(suitable);
      const spare=near.length?near:[92,124,170,215,298,404,720,1420,2000].filter(suitable);
      distractors.push(spare[Math.floor(random()*spare.length)]);
    }
    const tone=k>0 && hz<1750 && random()<.45?'triangle':'sine';
    return {level,hz,choices,distractors,tone,mixed:true};
  }
  function adaptiveTask(random, level, step, previous, varied=false) {
    if(varied)return layeredTask(random,level,step);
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
    return !task.choices && task.level === 'hard' ? octaves(answer, task.hz) <= (task.tolerance ?? tolerance) + 1e-9 : answer === task.hz;
  }
  function stop(game) {
    const voice = game._eqVoice;
    if (!voice) return;
    game._eqVoice = null;
    const now = voice.context.currentTime;
    voice.envelope.gain.cancelScheduledValues(now);
    voice.envelope.gain.setTargetAtTime(0, now, .005);
    // Can be called by next, navigation or visibility change before playback ends.
    for(const osc of voice.sources)try { osc.stop(now + .035); } catch {}
  }
  function play(game, task, useReference=false) {
    stop(game);
    const context = game.ac();
    const envelope=context.createGain(), start=context.currentTime+.014, end=start+1.15;
    const hz=useReference?reference:task.hz;
    const levels=useReference||!task.mixed?[{hz,type:'sine',amp:1}]:
      [{hz,type:task.tone,amp:1},...task.distractors.map((frequency,i)=>({hz:frequency,type:'sine',amp:i===0?.23:.17}))];
    const amplitude=hz>=3600?.058:.105;
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(amplitude,start+.055);
    envelope.gain.setValueAtTime(amplitude,end-.095);
    envelope.gain.linearRampToValueAtTime(0,end);
    envelope.connect(game._out);
    const sources=levels.map(({hz,type,amp})=>{
      const osc=context.createOscillator(), gain=context.createGain();
      osc.type=type;osc.frequency.setValueAtTime(hz,start);gain.gain.setValueAtTime(amp,start);
      osc.connect(gain).connect(envelope);osc.onended=()=>{osc.disconnect();gain.disconnect();};
      return osc;
    });
    const voice={context,envelope,source:sources[0],sources,task,start,end};
    game._eqVoice=voice;
    const cleanup=sources[0].onended;
    sources[0].onended=()=>{cleanup();envelope.disconnect();
      if(game._eqVoice===voice){game._eqVoice=null;game.setState({eqPlaying:null});}
    };
    sources.forEach(osc=>{osc.start(start);osc.stop(end+.004);});
    game.setState({eqPlaying:useReference ? 'reference' : 'target'});
  }
  return {levels,min,max,steps,position,fromStep,octaves,tolerance,points,rounds,sharedRounds,reference,deck,adaptiveTask,progression,startingStep,matches,play,stop};
})();
