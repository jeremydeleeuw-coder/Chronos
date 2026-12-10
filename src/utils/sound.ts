// Lightweight Web Audio API sound effects with zero external dependencies.

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0
) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFX = {
  click(enabled: boolean) {
    if (!enabled) return;
    playTone(540, 0.07, 'triangle', 0.05);
  },

  portalEnter(enabled: boolean) {
    if (!enabled) return;
    playTone(320, 0.18, 'sine', 0.06, 0);
    playTone(480, 0.22, 'sine', 0.06, 0.08);
    playTone(640, 0.28, 'triangle', 0.07, 0.16);
  },

  hint(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.12, 'sine', 0.05, 0);
    playTone(587.33, 0.14, 'sine', 0.05, 0.07);
  },

  correct(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.14, 'triangle', 0.08, 0);
    playTone(659.25, 0.14, 'triangle', 0.08, 0.08);
    playTone(783.99, 0.24, 'sine', 0.09, 0.16);
  },

  incorrect(enabled: boolean) {
    if (!enabled) return;
    playTone(260, 0.16, 'sawtooth', 0.045, 0);
    playTone(210, 0.22, 'sawtooth', 0.045, 0.11);
  },

  missionComplete(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.24, 'triangle', 0.08, idx * 0.1);
    });
  },
};
