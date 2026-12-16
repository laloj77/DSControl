export interface StickCalibration {
  readonly cx: number;
  readonly cy: number;
  /** Scale factor (<= 1) representing the measured max physical radius as a fraction of full scale. */
  readonly rangeScale: number;
}

export interface StickCalibrationMap {
  readonly left: StickCalibration;
  readonly right: StickCalibration;
}

const STICK_CALIBRATION_STORAGE_KEY = 'dscontrol.stickCalibration.v1';

const DEFAULT_CALIBRATION: StickCalibrationMap = {
  left: { cx: 0, cy: 0, rangeScale: 1 },
  right: { cx: 0, cy: 0, rangeScale: 1 }
};

export function loadStickCalibration(): StickCalibrationMap {
  try {
    const raw = window.localStorage.getItem(STICK_CALIBRATION_STORAGE_KEY);
    if (!raw) return DEFAULT_CALIBRATION;
    const parsed = JSON.parse(raw) as Partial<StickCalibrationMap>;
    const clampScale = (v: unknown) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0.4 && n <= 1.5 ? n : 1;
    };
    return {
      left: {
        cx: Number.isFinite(parsed.left?.cx) ? Number(parsed.left?.cx) : 0,
        cy: Number.isFinite(parsed.left?.cy) ? Number(parsed.left?.cy) : 0,
        rangeScale: clampScale(parsed.left?.rangeScale)
      },
      right: {
        cx: Number.isFinite(parsed.right?.cx) ? Number(parsed.right?.cx) : 0,
        cy: Number.isFinite(parsed.right?.cy) ? Number(parsed.right?.cy) : 0,
        rangeScale: clampScale(parsed.right?.rangeScale)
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
  const neutralX = rawX >= 64 && rawX <= 192 ? 128 : 0;
  const neutralY = rawY >= 64 && rawY <= 192 ? 128 : 0;
  const scale = cal.rangeScale > 0 && cal.rangeScale !== 1 ? 1 / cal.rangeScale : 1;
  return {
    x: (rawX - neutralX - cal.cx) * scale + neutralX,
    y: (rawY - neutralY - cal.cy) * scale + neutralY
  };
}
