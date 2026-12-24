// Shared AudioContext for crisp, pop-free Web Audio playback
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Plays a warm, filtered glass-like chime note with smooth attack & decay
function playGlassNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number
) {
  const start = ctx.currentTime + startOffset;

  // Low-pass filter removes harshness for a silky, premium tone
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(2400, start);
  filter.connect(ctx.destination);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012); // soft attack
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration); // smooth tail
  gain.connect(filter);

  // Fundamental tone
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, start);
  osc.connect(gain);

  // Subtle harmonic sparkle (octave above, very quiet)
  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.22, start);
  overtoneGain.connect(gain);

  const overtone = ctx.createOscillator();
  overtone.type = "sine";
  overtone.frequency.setValueAtTime(freq * 2, start);
  overtone.connect(overtoneGain);

  osc.start(start);
  overtone.start(start);
  osc.stop(start + duration + 0.02);
  overtone.stop(start + duration + 0.02);
}

// Premium Apple-style ascending major triad chime (C6 → E6 → G6)
export function playSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    playGlassNote(ctx, 1046.5, 0, 0.22, 0.09); // C6
    playGlassNote(ctx, 1318.5, 0.075, 0.26, 0.085); // E6
    playGlassNote(ctx, 1568.0, 0.15, 0.36, 0.08); // G6
  } catch {
    // Ignore audio errors
  }
}

// Warm, muted descending soft nudge for error/warning (no harsh buzz)
export function playErrorSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    playGlassNote(ctx, 392.0, 0, 0.18, 0.08); // G4
    playGlassNote(ctx, 293.7, 0.11, 0.28, 0.075); // D4
  } catch {
    // Ignore audio errors
  }
}
