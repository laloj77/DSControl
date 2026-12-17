const LOW_BATTERY_SOUND_ENABLED_KEY = 'dscontrol.lowBatterySoundEnabled';
export const LOW_BATTERY_SOUND_THRESHOLD = 15;

export function loadLowBatterySoundEnabled(): boolean {
  try {
    return window.localStorage.getItem(LOW_BATTERY_SOUND_ENABLED_KEY) === 'true';
  } catch {
    return false;
  }
}

export const LOW_BATTERY_SOUND_CHANGED_EVENT = 'dscontrol:low-battery-sound-changed';

export function saveLowBatterySoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(LOW_BATTERY_SOUND_ENABLED_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new Event(LOW_BATTERY_SOUND_CHANGED_EVENT));
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

function playWebAudioFallback(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // ~0.95s warm descending "low battery" chime (G4 -> E4 -> C4)
    const steps: Array<{ freq: number; start: number; dur: number; vol: number }> = [
      { freq: 392.00, start: 0.0, dur: 0.24, vol: 0.48 }, // G4
      { freq: 329.63, start: 0.26, dur: 0.24, vol: 0.45 }, // E4
      { freq: 261.63, start: 0.52, dur: 0.40, vol: 0.42 }, // C4 (fade out)
    ];

    for (const step of steps) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(step.freq, now + step.start);
      gain.gain.setValueAtTime(0.001, now + step.start);
      gain.gain.exponentialRampToValueAtTime(step.vol, now + step.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + step.start + step.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + step.start);
      osc.stop(now + step.start + step.dur + 0.02);
    }

    window.setTimeout(() => {
      void ctx.close();
    }, 1100);
  } catch {
    // Ignore audio playback errors.
  }
}

export function playLowBatteryAlertSound(): void {
  playWebAudioFallback();
}
