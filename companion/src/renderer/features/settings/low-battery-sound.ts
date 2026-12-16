const LOW_BATTERY_SOUND_ENABLED_KEY = 'dscontrol.lowBatterySoundEnabled';
export const LOW_BATTERY_SOUND_THRESHOLD = 15;

export function loadLowBatterySoundEnabled(): boolean {
  try {
    return window.localStorage.getItem(LOW_BATTERY_SOUND_ENABLED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveLowBatterySoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(LOW_BATTERY_SOUND_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

export function playLowBatteryAlertSound(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [880, 660];
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.16);
      gain.gain.setValueAtTime(0.001, now + index * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, now + index * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.16 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + index * 0.16);
      osc.stop(now + index * 0.16 + 0.15);
    });
    window.setTimeout(() => {
      void ctx.close();
    }, 600);
  } catch {
    // Ignore audio playback errors.
  }
}
