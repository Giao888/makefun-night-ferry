// The Night Ferry — tiny WebAudio bleeps, generated in code. No audio files.
// Everything is lazy: the context is created on the first user gesture, and
// every call is a no-op before that (or in screenshot mode, where no gesture
// ever happens).

let ctx = null;

export function ensureAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type, gain, when = 0) {
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Audio is decoration; a failure never breaks the game.
  }
}

export function playSound(name) {
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  switch (name) {
    case 'blip':
      tone(660, 0.07, 'sine', 0.12);
      break;
    case 'step':
      tone(180, 0.05, 'triangle', 0.05);
      break;
    case 'pickup':
      tone(523, 0.09, 'sine', 0.14);
      tone(784, 0.12, 'sine', 0.14, 0.08);
      break;
    case 'chime':
      tone(659, 0.12, 'sine', 0.14);
      tone(880, 0.14, 'sine', 0.14, 0.1);
      tone(1175, 0.2, 'sine', 0.12, 0.2);
      break;
    case 'splash':
      tone(300, 0.25, 'sine', 0.1);
      tone(180, 0.3, 'triangle', 0.1, 0.08);
      break;
    case 'flap':
      tone(420, 0.06, 'square', 0.05);
      tone(360, 0.06, 'square', 0.05, 0.07);
      tone(480, 0.06, 'square', 0.05, 0.14);
      break;
    case 'unlock':
      tone(392, 0.08, 'triangle', 0.14);
      tone(523, 0.12, 'triangle', 0.14, 0.09);
      break;
    case 'horn':
      // The ferry horn: a low swell, twice.
      tone(98, 1.4, 'sawtooth', 0.1);
      tone(147, 1.4, 'sawtooth', 0.07);
      tone(98, 1.4, 'sawtooth', 0.1, 1.6);
      tone(147, 1.4, 'sawtooth', 0.07, 1.6);
      tone(784, 0.4, 'sine', 0.1, 0.4);
      tone(1047, 0.6, 'sine', 0.1, 0.8);
      break;
    default:
      tone(440, 0.06, 'sine', 0.08);
      break;
  }
}
