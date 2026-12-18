// audio.js — synthesised WebAudio kite sounds, no audio files.
let ctx = null;
export let muted = false;

export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sounds = {
  pick: () => tone(520, 0.09, 'triangle'),
  fly: () => tone(380, 0.28, 'sine', 0.09, 880),
  snap: () => tone(190, 0.16, 'square', 0.05, 90),
  win: () => [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.35, 'triangle', 0.1), i * 130)),
  loss: () => [392, 330, 262].forEach((f, i) =>
    setTimeout(() => tone(f, 0.4, 'sine', 0.09), i * 180)),
};
