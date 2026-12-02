// VERDANT VALE — sound: tiny WebAudio bleeps, synthesized at runtime.
// No audio files, no network. Everything is an oscillator envelope.

export function createAudio() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (!enabled) return;
    const ac = ensure();
    if (!ac || ac.state === 'suspended') return;
    try {
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      amp.gain.setValueAtTime(gain, ac.currentTime);
      amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(amp);
      amp.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  function play(action) {
    if (action === 'plant') tone(520, 0.12, 'sine', 0.12, 760);
    else if (action === 'water') tone(880, 0.18, 'sine', 0.08, 420);
    else if (action === 'harvest') {
      tone(660, 0.1, 'triangle', 0.14);
      setTimeout(() => tone(990, 0.16, 'triangle', 0.14), 90);
    } else if (action === 'squash') tone(180, 0.1, 'square', 0.1, 90);
    else if (action === 'boss') tone(140, 0.2, 'sawtooth', 0.12, 70);
    else if (action === 'buy') tone(740, 0.1, 'triangle', 0.12, 1100);
    else if (action === 'cook') {
      tone(440, 0.12, 'triangle', 0.12);
      setTimeout(() => tone(660, 0.12, 'triangle', 0.12), 110);
      setTimeout(() => tone(880, 0.18, 'triangle', 0.12), 220);
    } else if (action === 'select') tone(600, 0.06, 'sine', 0.07);
    else if (action === 'refill') tone(300, 0.25, 'sine', 0.1, 700);
    else if (action === 'sell') tone(820, 0.08, 'triangle', 0.1);
    else if (action === 'endday') {
      tone(392, 0.15, 'sine', 0.1);
      setTimeout(() => tone(523, 0.2, 'sine', 0.1), 140);
    }
  }

  function resume() {
    const ac = ensure();
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  }

  function toggle() {
    enabled = !enabled;
    return enabled;
  }

  return { play, resume, toggle };
}
