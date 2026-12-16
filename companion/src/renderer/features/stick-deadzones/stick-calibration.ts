export interface StickCalibration {
  readonly cx: number;
  readonly cy: number;
}

export interface StickCalibrationMap {
  readonly left: StickCalibration;
  readonly right: StickCalibration;
}

const STICK_CALIBRATION_STORAGE_KEY = 'dscontrol.stickCalibration.v1';

const DEFAULT_CALIBRATION: StickCalibrationMap = {
  left: { cx: 0, cy: 0 },
  right: { cx: 0, cy: 0 }
};

export function loadStickCalibration(): StickCalibrationMap {
  try {
    const raw = window.localStorage.getItem(STICK_CALIBRATION_STORAGE_KEY);
    if (!raw) return DEFAULT_CALIBRATION;
    const parsed = JSON.parse(raw) as Partial<StickCalibrationMap>;
    return {
      left: {
        cx: Number.isFinite(parsed.left?.cx) ? Number(parsed.left?.cx) : 0,
        cy: Number.isFinite(parsed.left?.cy) ? Number(parsed.left?.cy) : 0
      },
      right: {
        cx: Number.isFinite(parsed.right?.cx) ? Number(parsed.right?.cx) : 0,
        cy: Number.isFinite(parsed.right?.cy) ? Number(parsed.right?.cy) : 0
      }
    };
  } catch {
    return DEFAULT_CALIBRATION;
  }
}

export function saveStickCalibration(map: StickCalibrationMap): void {
  try {
    window.localStorage.setItem(STICK_CALIBRATION_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors.
  }
}

export function applyStickCenterCalibration(
  rawX: number,
  rawY: number,
  cal: StickCalibration
): { x: number; y: number } {
  const x = Math.max(-1, Math.min(1, rawX - cal.cx));
  const y = Math.max(-1, Math.min(1, rawY - cal.cy));
  return { x, y };
}
