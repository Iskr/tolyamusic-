// Six listening decisions per round. Each pair uses the very same PCM buffer.
window.TM_EQ = (() => {
  const low = 40, high = 12000, tolerance = 0.25;
  const bands = [[100, 500, 2000], [100, 250, 500, 1000, 2000, 4000]];
  const position = hz => Math.log(hz / low) / Math.log(high / low);
  const frequency = pos => Math.round(low * (high / low) ** pos);
  function deck(random) {
    return Array.from({ length: 6 }, (_, index) => {
      const level = Math.floor(index / 2);
      const choices = bands[level];
      const hz = choices ? choices[Math.floor(random() * choices.length)] : frequency(0.06 + 0.88 * random());
      return { level, hz: Math.fround(hz), choices, clip: Math.floor(random() * 0x100000000) };
    });
  }
  function matches(task, answer) {
    return task.choices ? task.hz === answer : Math.abs(Math.log2(answer / task.hz)) <= tolerance;
  }
  function fragment(context, seed) {
    const rate = context.sampleRate, buffer = context.createBuffer(1, Math.round(2 * rate), rate);
    const data = buffer.getChannelData(0), random = TM.rng(seed);
    const notes = [98, 123.47, 146.83, 110];
    let phase = 0, brown = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate, beat = t % 0.25;
      const white = random() * 2 - 1;
      brown = 0.975 * brown + 0.19 * white;
      phase += notes[Math.floor(t * 2)] / rate;
      const chord = [1, 1.25, 1.5].reduce((sum, ratio) => sum + Math.sin(2 * Math.PI * phase * ratio * 4), 0);
      const bass = 0.15 * Math.sin(2 * Math.PI * phase) + 0.045 * chord;
      const hats = white * (0.055 + 0.20 * Math.exp(-beat * 25));
      const envelope = Math.min(1, t * 70, (2 - t) * 55);
      data[i] = envelope * (bass + 0.15 * brown + hats);
    }
    return buffer;
  }
  function play(game, task, wet) {
    stop(game);
    const context = game.ac();
    if (game._eqCache?.clip !== task.clip || game._eqCache.buffer.sampleRate !== context.sampleRate)
      game._eqCache = { clip: task.clip, buffer: fragment(context, task.clip) };
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), volume = context.createGain();
    source.buffer = game._eqCache.buffer;
    filter.type = 'peaking'; filter.frequency.value = task.hz; filter.Q.value = 1.35;
    filter.gain.value = wet ? 10 : 0;
    volume.gain.value = 0.48;
    source.connect(filter).connect(volume).connect(game._out);
    game._eqSource = source;
    source.onended = () => {
      source.disconnect(); filter.disconnect(); volume.disconnect();
      if (game._eqSource === source) { game._eqSource = null; game.setState({ eqPlaying: null }); }
    };
    source.start();
    game.setState({ eqPlaying: wet ? 'wet' : 'dry' });
    return filter.frequency.value;
  }
  function stop(game) {
    const source = game._eqSource;
    if (source) { game._eqSource = null; try { source.stop(); } catch {} }
  }
  return { low, high, tolerance, position, frequency, deck, matches, play, stop };
})();
