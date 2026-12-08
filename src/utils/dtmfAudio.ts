// Pure Web Audio API dual-tone multi-frequency (DTMF) generator for keypad responsiveness

const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

let sharedCtx: AudioContext | null = null;

export function playDtmfTone(digit: string, durationMs = 110): void {
  const pair = DTMF_FREQS[digit];
  if (!pair || typeof window === 'undefined') return;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume();
    }

    const now = sharedCtx.currentTime;
    const gain = sharedCtx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
    gain.connect(sharedCtx.destination);

    const oscLow = sharedCtx.createOscillator();
    const oscHigh = sharedCtx.createOscillator();
    oscLow.type = 'sine';
    oscHigh.type = 'sine';
    oscLow.frequency.setValueAtTime(pair[0], now);
    oscHigh.frequency.setValueAtTime(pair[1], now);

    oscLow.connect(gain);
    oscHigh.connect(gain);

    oscLow.start(now);
    oscHigh.start(now);
    oscLow.stop(now + durationMs / 1000);
    oscHigh.stop(now + durationMs / 1000);
  } catch {
    // Ignore autoplay restrictions before user gesture
  }
}
