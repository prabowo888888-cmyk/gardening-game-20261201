// Tiny WebAudio sounds for Sunny Plot, all synthesised in code — no audio files at all.
// A short blip per action, a little arpeggio for selling, a soft chime for a new day.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(frequency, startAt, duration, type = 'sine', volume = 0.08) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(ctx.currentTime + startAt);
    oscillator.stop(ctx.currentTime + startAt + duration + 0.02);
  }

  /** Play the sound for a named action: plant, water, harvest, buy, sell, day, click. */
  function blip(action) {
    if (muted) return;
    if (action === 'plant') tone(520, 0, 0.12, 'triangle');
    else if (action === 'water') {
      tone(700, 0, 0.09, 'sine');
      tone(560, 0.08, 0.09, 'sine');
      tone(420, 0.16, 0.12, 'sine');
    } else if (action === 'harvest') {
      tone(660, 0, 0.1, 'triangle');
      tone(880, 0.08, 0.14, 'triangle');
    } else if (action === 'buy') tone(440, 0, 0.1, 'square', 0.04);
    else if (action === 'sell') {
      tone(523, 0, 0.1, 'triangle');
      tone(659, 0.09, 0.1, 'triangle');
      tone(784, 0.18, 0.16, 'triangle');
    } else if (action === 'day') {
      tone(392, 0, 0.15, 'sine');
      tone(523, 0.12, 0.2, 'sine');
    } else tone(600, 0, 0.06, 'sine', 0.05);
  }

  function setMuted(value) {
    muted = value;
  }

  return { blip, setMuted };
}
