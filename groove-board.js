document.addEventListener('DOMContentLoaded', () => {
  const table = document.querySelector('.groove-sheet');
  if (!table) return;

  const play = document.querySelector('.groove-play');
  const reset = document.querySelector('.groove-reset');
  const status = document.querySelector('.groove-status');
  const english = window.TM_LANG === 'en';
  const t = (ru,en)=>english ? en : ru;
  const names = [t('Хай-хэт','Hi-hat'),t('Малый','Snare'),t('Бочка','Kick')];
  const states = [t('Пауза','Rest'),t('Тихий удар','Soft hit'),t('Акцент','Accent')];
  const stepLength = 60 / 100 / 4;
  let context, output, noise, timer, step, nextAt, pending = false, playRequest = 0;
  const drawTimers = new Set();
  const rows = [...table.tBodies[0].rows].map((row,voice)=>
    [...row.querySelectorAll('td')].map((cell,index)=>{
      const button = document.createElement('button');
      button.type = 'button';
      const initial = cell.classList.contains('accent') ? 2 : cell.classList.contains('hit') ? 1 : 0;
      cell.classList.remove('accent','hit');
      cell.replaceChildren(button);
      const pad = {button,initial,state:initial};
      function render() {
        cell.dataset.hit = pad.state;
        button.textContent = pad.state ? '●' : '·';
        button.setAttribute('aria-label',names[voice]+' · '+(Math.floor(index/4)+1)+'.'+(index%4+1)+' · '+states[pad.state]);
      }
      button.addEventListener('click',()=>{
        pad.state = (pad.state+1)%3;
        render();
      });
      pad.render = render;
      render();
      return pad;
    }));

  function scheduleSound(voice, at, strength) {
    const gain = context.createGain();
    const level = (strength === 2 ? .82 : .38) * [0.62,0.75,1][voice];
    const duration = [.075,.14,.20][voice];
    gain.gain.setValueAtTime(.001,at);
    gain.gain.exponentialRampToValueAtTime(level,at+.006);
    gain.gain.exponentialRampToValueAtTime(.001,at+duration);
    gain.connect(output);
    let source, filter;
    if (voice === 2) {
      source = context.createOscillator();
      source.frequency.setValueAtTime(135,at);
      source.frequency.exponentialRampToValueAtTime(45,at+.13);
      source.connect(gain);
    } else {
      source = context.createBufferSource();
      source.buffer = noise;
      filter = context.createBiquadFilter();
      filter.type = voice === 0 ? 'highpass' : 'bandpass';
      filter.frequency.value = voice === 0 ? 7500 : 1700;
      source.connect(filter).connect(gain);
    }
    source.onended = ()=>{
      source.disconnect();
      filter?.disconnect();
      gain.disconnect();
    };
    source.start(at);
    source.stop(at+duration+.01);
  }

  function schedule() {
    while (nextAt < context.currentTime+.10) {
      const index = step;
      const at = nextAt;
      rows.forEach((pads,voice)=>{
        const strength = pads[index].state;
        if (strength) scheduleSound(voice,at,strength);
      });
      const draw = setTimeout(()=>{
        drawTimers.delete(draw);
        table.querySelectorAll('.is-beat').forEach(cell=>cell.classList.remove('is-beat'));
        rows.forEach(pads=>pads[index].button.parentElement.classList.add('is-beat'));
      },Math.max(0,(at-context.currentTime)*1000));
      drawTimers.add(draw);
      step = (step+1)%16;
      nextAt += stepLength;
    }
  }

  function stop() {
    playRequest++;
    pending = false;
    clearInterval(timer);
    timer = null;
    for (const draw of drawTimers) clearTimeout(draw);
    drawTimers.clear();
    table.querySelectorAll('.is-beat').forEach(cell=>cell.classList.remove('is-beat'));
    output?.disconnect();
    output = null;
    play.textContent = t('▶ Играть','▶ Play');
    play.setAttribute('aria-pressed','false');
  }

  play.addEventListener('click',async ()=>{
    if (timer || pending) { stop(); return; }
    window.dispatchEvent(new Event('tm-groove-playing'));
    const request = ++playRequest;
    pending = true;
    status.hidden = true;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      context ||= new Audio();
      if (context.state !== 'running') await context.resume();
      if (request !== playRequest || document.hidden) return;
      if (context.state !== 'running') throw new Error('Audio context is not running');
      pending = false;
      if (!noise) {
        noise = context.createBuffer(1,Math.ceil(.25*context.sampleRate),context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i=0;i<samples.length;i++) samples[i] = Math.random()*2-1;
      }
      output = context.createGain();
      output.gain.value = .22;
      output.connect(context.destination);
      step = 0;
      nextAt = context.currentTime+.05;
      play.textContent = t('■ Стоп','■ Stop');
      play.setAttribute('aria-pressed','true');
      schedule();
      timer = setInterval(schedule,25);
    } catch {
      if (request !== playRequest) return;
      stop();
      status.textContent = t('Не удалось включить звук. Попробуй нажать ещё раз.','Sound couldn’t start. Try pressing play again.');
      status.hidden = false;
    }
  });
  reset.addEventListener('click',()=>{
    for (const pads of rows) for (const pad of pads) {
      pad.state = pad.initial;
      pad.render();
    }
  });
  window.addEventListener('tm-key-circle-playing',stop);
  window.addEventListener('pagehide',stop);
  window.addEventListener('hashchange',stop);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); });
  stop();
});
