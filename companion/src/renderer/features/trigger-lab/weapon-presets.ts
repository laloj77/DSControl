import type { TriggerTestMode } from '@shared/types';
import type { TriggerLabSide } from './model';

export interface WeaponPreset {
  readonly id: string;
  readonly label: string;
  readonly mode: TriggerTestMode;
  readonly start: number;
  readonly wall: number;
  readonly force: number;
}

export const DEFAULT_WEAPON_PRESETS: readonly WeaponPreset[] = [
  { id: 'pistol', label: 'Pistol', mode: 'weapon', start: 15, wall: 45, force: 90 },
  { id: 'shotgun', label: 'Shotgun', mode: 'weapon', start: 35, wall: 85, force: 100 },
  { id: 'assault-rifle', label: 'Assault Rifle', mode: 'vibration', start: 25, wall: 75, force: 75 },
  { id: 'sniper', label: 'Sniper', mode: 'resistance', start: 10, wall: 95, force: 100 },
  { id: 'smg', label: 'SMG', mode: 'vibration', start: 10, wall: 50, force: 45 },
  { id: 'bow', label: 'Bow', mode: 'resistance', start: 5, wall: 95, force: 70 }
];

const WEAPON_PRESETS_STORAGE_KEY = 'dscontrol.triggerLabWeaponPresets.v1';
const SELECTED_WEAPON_STORAGE_KEY = 'dscontrol.triggerLabSelectedWeapon.v1';

export function loadSavedWeaponPresets(side: TriggerLabSide): WeaponPreset[] {
  try {
    const raw = window.localStorage.getItem(`${WEAPON_PRESETS_STORAGE_KEY}.${side}`);
    if (!raw) return DEFAULT_WEAPON_PRESETS.map((p) => ({ ...p }));
    const parsed = JSON.parse(raw) as Record<string, Partial<WeaponPreset>>;
    return DEFAULT_WEAPON_PRESETS.map((def) => {
      const saved = parsed[def.id];
      if (!saved || typeof saved !== 'object') return { ...def };
      return {
        id: def.id,
        label: def.label,
        mode: saved.mode ?? def.mode,
        start: typeof saved.start === 'number' ? saved.start : def.start,
        wall: typeof saved.wall === 'number' ? saved.wall : def.wall,
        force: typeof saved.force === 'number' ? saved.force : def.force
      };
    });
  } catch {
    return DEFAULT_WEAPON_PRESETS.map((p) => ({ ...p }));
  }
}

export function saveWeaponPresets(side: TriggerLabSide, presets: readonly WeaponPreset[]): void {
  try {
    const byId: Record<string, Omit<WeaponPreset, 'id' | 'label'>> = {};
    for (const preset of presets) {
      byId[preset.id] = {
        mode: preset.mode,
        start: preset.start,
        wall: preset.wall,
        force: preset.force
      };
    }
    window.localStorage.setItem(`${WEAPON_PRESETS_STORAGE_KEY}.${side}`, JSON.stringify(byId));
  } catch {
    // Ignore storage errors.
  }
}

export function loadSelectedWeaponId(side: TriggerLabSide): string {
  try {
    const raw = window.localStorage.getItem(`${SELECTED_WEAPON_STORAGE_KEY}.${side}`);
    if (raw && DEFAULT_WEAPON_PRESETS.some((p) => p.id === raw)) {
      return raw;
    }
  } catch {
    // Ignore storage errors.
  }
  return 'pistol';
}

export function saveSelectedWeaponId(side: TriggerLabSide, id: string): void {
  try {
    window.localStorage.setItem(`${SELECTED_WEAPON_STORAGE_KEY}.${side}`, id);
  } catch {
    // Ignore storage errors.
  }
}
