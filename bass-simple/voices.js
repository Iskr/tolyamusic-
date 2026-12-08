class BassVoices {
  ac() {
    if (!this._ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this._ac = new AC();
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      let out = this._ac.destination;
      const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (iOS && !navigator.audioSession && this._ac.createMediaStreamDestination) {
        const dest = this._ac.createMediaStreamDestination();
        const el = document.createElement('audio');
        el.setAttribute('playsinline', ''); el.autoplay = true; el.srcObject = dest.stream; el.play().catch(() => {});
        this._el = el; out = dest;
      }
      this._out = this._ac.createGain(); this._out.gain.value = 0.7; this._out.connect(out);
    }
    if (this._ac.state === 'suspended') this._ac.resume().catch(() => {});
    return this._ac;
  }
  noise(t, type, freq, q, dur, vol, out) {
    const a = this.ac();
    if (!this._nb) { this._nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = this._nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const src = a.createBufferSource(); src.buffer = this._nb;
    const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f); f.connect(g); g.connect(out || this._out); src.start(t); src.stop(t + dur + 0.02);
  }
  kick(t) {
    const a = this.ac(), o = a.createOscillator(), g = a.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.16);
    g.gain.setValueAtTime(0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(this._out); o.start(t); o.stop(t + 0.32);
  }
  hat(t, vol) { this.noise(t, 'highpass', 8000, 0.9, 0.04, vol || 0.16); }
  keys(m, t, dur, vol) {
    dur = dur || 0.6; vol = vol || 0.2;
    const a = this.ac(), f = 440 * Math.pow(2, (m - 69) / 12);
    const o1 = a.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f;
    const o2 = a.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
    const g2 = a.createGain(); g2.gain.value = 0.25;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(9000, f * 8), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(vol * 0.45, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(this._out);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  bassN(m, t, dur, bright) {
    const a = this.ac(), o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(bright ? 1500 : 700, t); lp.frequency.exponentialRampToValueAtTime(bright ? 420 : 180, t + Math.min(dur, 0.4));
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.015); g.gain.setValueAtTime(0.32, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(this._out); o.start(t); o.stop(t + dur + 0.05);
  }
  snare(t) {
    this.noise(t, 'bandpass', 1900, 0.7, 0.14, 0.28);
    const a = this.ac(), o = a.createOscillator(), g = a.createGain();
    o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.08);
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g); g.connect(this._out); o.start(t); o.stop(t + 0.14);
  }
  voice(pcs) {
    const out = [];
    pcs.forEach((p, j) => {
      if (!j) out.push(60 + p - (p > 6 ? 12 : 0));
      else { const prev = out[j - 1]; out.push(prev + (((p - (prev % 12)) + 12) % 12 || 12)); }
    });
    return out;
  }
  bassStep(s, t, st, R=this.bassCur(), pat=this.bassPat(), bus=this._bbus) {
    if (!R) return;
    const n=R.K.length, bar=Math.floor(s/n)%R.chords.length, k=s%n;
    const prev = this._out;
    this._out = bus;
    try {
      if (R.K[k]) this.kick(t);
      if (R.S[k]) this.snare(t);
      this.hat(t, k % (R.parts||2) ? 0.045 : 0.08);
      if (k === 0) this.voice(R.chords[bar].pcs).forEach((m) => this.keys(m, t, st * (n-.5), 0.045));
      if (pat[k]) { let g = 1; while (g < 2 && !pat[(k + g) % n]) g++; this.bassN(TM_BASS.midi(R.chords[bar].root), t, g * st * (pat.gate||.85), true); }
    } finally { this._out = prev; }
  }
}
