export interface TouchpadGyroConfig {
  touchpadEnabled: boolean;
  touchpadMouseEnabled: boolean;
  touchpadSensitivity: number;
  gyroEnabled: boolean;
  gyroMouseEnabled: boolean;
  gyroSensitivity: number;
  gyroDeadzone: number;
  gyroOffsetX: number;
  gyroOffsetY: number;
  gyroOffsetZ: number;
}

const STORAGE_KEY = 'dscontrol.touchpadGyroConfig';

export const DEFAULT_TOUCHPAD_GYRO_CONFIG: TouchpadGyroConfig = {
  touchpadEnabled: true,
  touchpadMouseEnabled: false,
  touchpadSensitivity: 100,
  gyroEnabled: true,
  gyroMouseEnabled: false,
  gyroSensitivity: 100,
  gyroDeadzone: 2,
  gyroOffsetX: 0,
  gyroOffsetY: 0,
  gyroOffsetZ: 0
};

export function loadTouchpadGyroConfig(): TouchpadGyroConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_TOUCHPAD_GYRO_CONFIG };
    }
    const parsed = JSON.parse(raw) as Partial<TouchpadGyroConfig>;
    return {
      touchpadEnabled: typeof parsed.touchpadEnabled === 'boolean' ? parsed.touchpadEnabled : DEFAULT_TOUCHPAD_GYRO_CONFIG.touchpadEnabled,
      touchpadMouseEnabled: typeof parsed.touchpadMouseEnabled === 'boolean' ? parsed.touchpadMouseEnabled : DEFAULT_TOUCHPAD_GYRO_CONFIG.touchpadMouseEnabled,
      touchpadSensitivity: typeof parsed.touchpadSensitivity === 'number' ? parsed.touchpadSensitivity : DEFAULT_TOUCHPAD_GYRO_CONFIG.touchpadSensitivity,
      gyroEnabled: typeof parsed.gyroEnabled === 'boolean' ? parsed.gyroEnabled : DEFAULT_TOUCHPAD_GYRO_CONFIG.gyroEnabled,
      gyroMouseEnabled: typeof parsed.gyroMouseEnabled === 'boolean' ? parsed.gyroMouseEnabled : DEFAULT_TOUCHPAD_GYRO_CONFIG.gyroMouseEnabled,
      gyroSensitivity: typeof parsed.gyroSensitivity === 'number'
        ? Math.min(100, Math.max(0, parsed.gyroSensitivity))
        : DEFAULT_TOUCHPAD_GYRO_CONFIG.gyroSensitivity,
      gyroDeadzone: typeof parsed.gyroDeadzone === 'number' ? parsed.gyroDeadzone : DEFAULT_TOUCHPAD_GYRO_CONFIG.gyroDeadzone,
      gyroOffsetX: typeof parsed.gyroOffsetX === 'number' ? parsed.gyroOffsetX : 0,
      gyroOffsetY: typeof parsed.gyroOffsetY === 'number' ? parsed.gyroOffsetY : 0,
      gyroOffsetZ: typeof parsed.gyroOffsetZ === 'number' ? parsed.gyroOffsetZ : 0
    };
  } catch {
    return { ...DEFAULT_TOUCHPAD_GYRO_CONFIG };
  }
}

export function saveTouchpadGyroConfig(config: TouchpadGyroConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}
