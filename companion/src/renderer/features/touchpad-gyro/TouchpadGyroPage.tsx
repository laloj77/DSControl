import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { IconRefresh } from '@tabler/icons-react';
import { ToggleRow } from '../settings/SettingsToggleRow';
import {
  DEFAULT_TOUCHPAD_GYRO_CONFIG,
  loadTouchpadGyroConfig,
  saveTouchpadGyroConfig,
  type TouchpadGyroConfig
} from './touchpad-gyro-settings';

export interface TouchpadGyroPageProps {
  readonly active: boolean;
  readonly connected: boolean;
}

interface TouchPointState {
  active: boolean;
  id: number;
  x: number;
  y: number;
}

interface LiveMotionTouchState {
  touchpadPressed: boolean;
  touches: [TouchPointState, TouchPointState];
  gyroX: number;
  gyroY: number;
  gyroZ: number;
  accelX: number;
  accelY: number;
  accelZ: number;
}

const INITIAL_LIVE_STATE: LiveMotionTouchState = {
  touchpadPressed: false,
  touches: [
    { active: false, id: 0, x: 0, y: 0 },
    { active: false, id: 0, x: 0, y: 0 }
  ],
  gyroX: 0,
  gyroY: 0,
  gyroZ: 0,
  accelX: 0,
  accelY: 0,
  accelZ: 0
};

type HidDeviceLike = {
  opened: boolean;
  productName?: string;
  open: () => Promise<void>;
  close: () => Promise<void>;
  addEventListener: (type: string, listener: (event: { data: DataView }) => void) => void;
  removeEventListener: (type: string, listener: (event: { data: DataView }) => void) => void;
};

type NavigatorWithHid = Navigator & {
  hid?: {
    getDevices: () => Promise<HidDeviceLike[]>;
    requestDevice: (options: { filters: Array<{ vendorId: number; productId?: number }> }) => Promise<HidDeviceLike[]>;
  };
};

function decodeTouchPoint(data: DataView, offset: number): TouchPointState {
  if (offset + 3 >= data.byteLength) {
    return { active: false, id: 0, x: 0, y: 0 };
  }
  const b0 = data.getUint8(offset);
  const b1 = data.getUint8(offset + 1);
  const b2 = data.getUint8(offset + 2);
  const b3 = data.getUint8(offset + 3);
  return {
    active: (b0 & 0x80) === 0,
    id: b0 & 0x7f,
    x: b1 | ((b2 & 0x0f) << 8),
    y: ((b2 & 0xf0) >> 4) | (b3 << 4)
  };
}

export function TouchpadGyroPage({ active }: TouchpadGyroPageProps) {
  const [config, setConfig] = useState<TouchpadGyroConfig>(() => loadTouchpadGyroConfig());
  const [live, setLive] = useState<LiveMotionTouchState>(INITIAL_LIVE_STATE);
  const [hidStatus, setHidStatus] = useState<'idle' | 'listening' | 'unsupported' | 'error'>('idle');
  const [hidName, setHidName] = useState<string | null>(null);
  const deviceRef = useRef<HidDeviceLike | null>(null);

  function updateConfig(patch: Partial<TouchpadGyroConfig>) {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      saveTouchpadGyroConfig(next);
      return next;
    });
  }

  useEffect(() => {
    if (!active) {
      stopHidMonitor();
      return;
    }
    void startHidMonitor(false);
    return () => stopHidMonitor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const listenerRef = useRef<((event: { data: DataView; reportId?: number }) => void) | null>(null);

  function stopHidMonitor() {
    const dev = deviceRef.current;
    deviceRef.current = null;
    if (dev && listenerRef.current) {
      dev.removeEventListener('inputreport', listenerRef.current);
    }
    listenerRef.current = null;
    if (dev) {
      void dev.close().catch(() => {});
    }
    setHidStatus('idle');
  }

  function isGamepadInterface(dev: HidDeviceLike): boolean {
    const collections = (dev as unknown as { collections?: Array<{ usagePage: number; usage: number }> }).collections ?? [];
    return collections.length === 0 || collections.some((c) => c.usagePage === 0x01 && c.usage === 0x05);
  }

  async function startHidMonitor(userInitiated: boolean) {
    const nav = navigator as NavigatorWithHid;
    if (!nav.hid) {
      setHidStatus('unsupported');
      return;
    }
    if (deviceRef.current) {
      return;
    }

    try {
      let devices = (await nav.hid.getDevices()).filter(isGamepadInterface);
      if (devices.length === 0 && userInitiated) {
        devices = (await nav.hid.requestDevice({ filters: [{ vendorId: 0x054c }] })).filter(isGamepadInterface);
      }
      const dev = devices[0];
      if (!dev) {
        setHidStatus(userInitiated ? 'error' : 'idle');
        return;
      }
      if (!dev.opened) {
        await dev.open();
      }
      deviceRef.current = dev;
      setHidName(dev.productName ?? 'DualSense');
      setHidStatus('listening');

      const onInputReport = (event: { data: DataView; reportId?: number }) => {
        // DualSense USB input report 0x01 (WebHID strips the ID byte).
        if (event.reportId !== undefined && event.reportId !== 0x01) {
          return;
        }
        const view = event.data;
        if (view.byteLength < 40) {
          return;
        }
        setLive({
          touchpadPressed: (view.getUint8(9) & 0x02) !== 0,
          touches: [decodeTouchPoint(view, 32), decodeTouchPoint(view, 36)],
          gyroX: view.getInt16(15, true),
          gyroY: view.getInt16(17, true),
          gyroZ: view.getInt16(19, true),
          accelX: view.getInt16(21, true),
          accelY: view.getInt16(23, true),
          accelZ: view.getInt16(25, true)
        });
      };

      listenerRef.current = onInputReport;
      dev.addEventListener('inputreport', onInputReport);
    } catch {
      setHidStatus('error');
    }
  }


  const calibratedGyroX = live.gyroX - config.gyroOffsetX;
  const calibratedGyroY = live.gyroY - config.gyroOffsetY;
  const calibratedGyroZ = live.gyroZ - config.gyroOffsetZ;

  const tiltLeftPercent = Math.max(8, Math.min(92, 50 + (live.accelX / 8192) * 42));
  const tiltTopPercent = Math.max(8, Math.min(92, 50 + (live.accelZ / 8192) * 42));

  const touchpadSensFill = ((config.touchpadSensitivity - 50) / 150) * 100;
  const gyroSensFill = ((config.gyroSensitivity - 50) / 150) * 100;
  const gyroDeadzoneFill = (config.gyroDeadzone / 20) * 100;

  return (
    <div
      className={`control-page touchpad-gyro-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-touchpad-gyro"
      aria-labelledby="control-tab-touchpad-gyro"
      aria-hidden={!active}
    >
      <section className="feature-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
        {/* Touchpad Column */}
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <ToggleRow
                label="Touchpad"
                checked={config.touchpadEnabled}
                disabled={false}
                onToggle={() => updateConfig({ touchpadEnabled: !config.touchpadEnabled })}
              />
            </div>
            <button
              type="button"
              className="secondary-btn"
              style={{ fontSize: '0.72rem', padding: '4px 9px', flexShrink: 0 }}
              disabled={hidStatus === 'listening'}
              onClick={() => void startHidMonitor(true)}
            >
              {hidStatus === 'listening'
                ? `Reading: ${hidName ?? 'HID'}`
                : hidStatus === 'error'
                  ? 'No DualSense found'
                  : hidStatus === 'unsupported'
                    ? 'HID unavailable'
                    : 'Test live (HID)'}
            </button>
          </div>

          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: 10,
              border: live.touchpadPressed ? '2px solid var(--accent)' : '1px solid var(--border)',
              background: 'var(--bg-elevated, rgba(0, 0, 0, 0.24))',
              overflow: 'hidden'
            }}
          >
            {live.touches.map((touch, idx) =>
              touch.active ? (
                <div
                  key={idx}
                  className="deadzone-position-dot output"
                  style={{
                    left: `${Math.min(100, Math.max(0, (touch.x / 1920) * 100))}%`,
                    top: `${Math.min(100, Math.max(0, (touch.y / 1080) * 100))}%`,
                    width: 14,
                    height: 14
                  }}
                />
              ) : null
            )}
            <span style={{ position: 'absolute', bottom: 6, right: 8, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {live.touchpadPressed ? 'Click pressed' : '1920 × 1080'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            <span>Finger 1: {live.touches[0].active ? `${live.touches[0].x}, ${live.touches[0].y}` : '—'}</span>
            <span>Finger 2: {live.touches[1].active ? `${live.touches[1].x}, ${live.touches[1].y}` : '—'}</span>
          </div>

          <div className={`audio-compact-slider ${!config.touchpadEnabled ? 'disabled' : ''}`} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 4 }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Touchpad sensitivity</span>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{config.touchpadSensitivity}%</strong>
            </div>
            <div className="range-control">
              <input
                aria-label="Touchpad sensitivity"
                type="range"
                min={50}
                max={200}
                step={5}
                disabled={!config.touchpadEnabled}
                value={config.touchpadSensitivity}
                style={{ '--range-fill': `${touchpadSensFill}%` } as CSSProperties}
                onChange={(e) => updateConfig({ touchpadSensitivity: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* Gyroscope & IMU Column */}
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <ToggleRow
                label="Gyroscope & IMU (6-axis)"
                checked={config.gyroEnabled}
                disabled={false}
                onToggle={() => updateConfig({ gyroEnabled: !config.gyroEnabled })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              className="deadzone-stick-field"
              role="img"
              aria-label="Gyroscope and accelerometer tilt preview"
              style={{ '--deadzone-diameter': `${Math.max(4, (config.gyroDeadzone / 20) * 40)}%`, width: 88, height: 88, flexShrink: 0 } as CSSProperties}
            >
              <span className="deadzone-axis horizontal" />
              <span className="deadzone-axis vertical" />
              <span className="deadzone-radius" />
              <span
                className="deadzone-position-dot output"
                style={{ left: `${tiltLeftPercent}%`, top: `${tiltTopPercent}%` }}
              />
            </div>

            <div className="deadzone-preview-copy" style={{ fontFamily: 'monospace', fontSize: '0.75rem', lineHeight: 1.55 }}>
              <div>Gyro X: {calibratedGyroX}</div>
              <div>Gyro Y: {calibratedGyroY}</div>
              <div>Gyro Z: {calibratedGyroZ}</div>
              <div style={{ color: 'var(--text-muted)' }}>Accel: {live.accelX}, {live.accelY}, {live.accelZ}</div>
            </div>
          </div>

          <div className={`audio-compact-slider ${!config.gyroEnabled ? 'disabled' : ''}`} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 4 }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Gyroscope sensitivity</span>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{config.gyroSensitivity}%</strong>
            </div>
            <div className="range-control">
              <input
                aria-label="Gyroscope sensitivity"
                type="range"
                min={50}
                max={200}
                step={5}
                disabled={!config.gyroEnabled}
                value={config.gyroSensitivity}
                style={{ '--range-fill': `${gyroSensFill}%` } as CSSProperties}
                onChange={(e) => updateConfig({ gyroSensitivity: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className={`audio-compact-slider ${!config.gyroEnabled ? 'disabled' : ''}`} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 4 }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Deadzone</span>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{config.gyroDeadzone}%</strong>
            </div>
            <div className="range-control">
              <input
                aria-label="Deadzone"
                type="range"
                min={0}
                max={20}
                step={1}
                disabled={!config.gyroEnabled}
                value={config.gyroDeadzone}
                style={{ '--range-fill': `${gyroDeadzoneFill}%` } as CSSProperties}
                onChange={(e) => updateConfig({ gyroDeadzone: Number(e.target.value) })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="secondary-btn"
              style={{ fontSize: '0.72rem', padding: '4px 9px' }}
              onClick={() => updateConfig({ gyroOffsetX: live.gyroX, gyroOffsetY: live.gyroY, gyroOffsetZ: live.gyroZ })}
            >
              Calibrate rest
            </button>
            <button
              type="button"
              className="audio-test-icon-btn"
              title="Reset"
              aria-label="Reset"
              onClick={() => {
                saveTouchpadGyroConfig(DEFAULT_TOUCHPAD_GYRO_CONFIG);
                setConfig({ ...DEFAULT_TOUCHPAD_GYRO_CONFIG });
              }}
            >
              <IconRefresh size={12} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
