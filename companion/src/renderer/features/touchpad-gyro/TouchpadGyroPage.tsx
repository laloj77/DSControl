import { useEffect, useRef, useState } from 'react';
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

export function TouchpadGyroPage({ active, connected }: TouchpadGyroPageProps) {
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
    if (!active && deviceRef.current) {
      const dev = deviceRef.current;
      deviceRef.current = null;
      void dev.close().catch(() => {});
      setHidStatus('idle');
    }
  }, [active]);

  async function startHidMonitor() {
    const nav = navigator as NavigatorWithHid;
    if (!nav.hid) {
      setHidStatus('unsupported');
      return;
    }

    try {
      let devices = await nav.hid.getDevices();
      if (devices.length === 0) {
        devices = await nav.hid.requestDevice({
          filters: [
            { vendorId: 0x054c, productId: 0x0ce6 }, // DualSense
            { vendorId: 0x054c, productId: 0x0df2 }, // DualSense Edge
            { vendorId: 0x054c, productId: 0x09cc }, // DS4 v2
            { vendorId: 0x054c, productId: 0x05c4 }  // DS4 v1
          ]
        });
      }
      const dev = devices[0];
      if (!dev) {
        return;
      }
      if (!dev.opened) {
        await dev.open();
      }
      deviceRef.current = dev;
      setHidName(dev.productName ?? 'DualSense');
      setHidStatus('listening');

      const onInputReport = (event: { data: DataView }) => {
        const view = event.data;
        if (view.byteLength < 40) {
          return;
        }
        // DualSense USB input report layout (without report ID byte)
        const touchpadPressed = (view.getUint8(9) & 0x02) !== 0;
        const gyroX = view.getInt16(15, true);
        const gyroY = view.getInt16(17, true);
        const gyroZ = view.getInt16(19, true);
        const accelX = view.getInt16(21, true);
        const accelY = view.getInt16(23, true);
        const accelZ = view.getInt16(25, true);
        const t0 = decodeTouchPoint(view, 32);
        const t1 = decodeTouchPoint(view, 36);
        setLive({
          touchpadPressed,
          touches: [t0, t1],
          gyroX,
          gyroY,
          gyroZ,
          accelX,
          accelY,
          accelZ
        });
      };

      dev.addEventListener('inputreport', onInputReport);
    } catch {
      setHidStatus('error');
    }
  }

  const calibratedGyroX = live.gyroX - config.gyroOffsetX;
  const calibratedGyroY = live.gyroY - config.gyroOffsetY;
  const calibratedGyroZ = live.gyroZ - config.gyroOffsetZ;

  // Map accel X/Y (-8192..8192) to bubble position (-100%..100%)
  const tiltX = Math.max(-44, Math.min(44, (live.accelX / 8192) * 44));
  const tiltY = Math.max(-44, Math.min(44, (live.accelZ / 8192) * 44));

  return (
    <section className="page-shell">
      <div className="page-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>Touchpad &amp; Giroscopio (IMU)</h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.82rem', opacity: 0.72 }}>
            Test en vivo de entrada táctil (2 dedos) y sensores de 6 ejes, más ajustes de sensibilidad.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="secondary-button"
            onClick={() => void startHidMonitor()}
            disabled={!connected && hidStatus !== 'listening'}
          >
            {hidStatus === 'listening' ? `Leyendo: ${hidName ?? 'HID'}` : 'Probar en vivo (HID)'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
        {/* Touchpad Card */}
        <div className="settings-card" style={{ padding: 14, borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: '0.92rem' }}>Panel Táctil (Touchpad)</strong>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={config.touchpadEnabled}
                onChange={(e) => updateConfig({ touchpadEnabled: e.target.checked })}
              />
              Activo
            </label>
          </div>

          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: 10,
              border: live.touchpadPressed ? '2px solid #ec4899' : '1px solid rgba(255,255,255,0.16)',
              background: 'rgba(0,0,0,0.28)',
              overflow: 'hidden',
              marginBottom: 10
            }}
          >
            {live.touches.map((touch, idx) =>
              touch.active ? (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left: `${Math.min(100, Math.max(0, (touch.x / 1920) * 100))}%`,
                    top: `${Math.min(100, Math.max(0, (touch.y / 1080) * 100))}%`,
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: idx === 0 ? '#ec4899' : '#38bdf8',
                    boxShadow: '0 0 10px rgba(236,72,153,0.6)'
                  }}
                />
              ) : null
            )}
            <span style={{ position: 'absolute', bottom: 6, right: 8, fontSize: '0.72rem', opacity: 0.65 }}>
              {live.touchpadPressed ? 'Clic presionado' : '1920 × 1080'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', opacity: 0.8, marginBottom: 10, fontFamily: 'monospace' }}>
            <span>Dedo 1: {live.touches[0].active ? `${live.touches[0].x}, ${live.touches[0].y}` : '—'}</span>
            <span>Dedo 2: {live.touches[1].active ? `${live.touches[1].x}, ${live.touches[1].y}` : '—'}</span>
          </div>

          <label style={{ display: 'block', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>Sensibilidad táctil</span>
              <span>{config.touchpadSensitivity}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={200}
              step={5}
              value={config.touchpadSensitivity}
              onChange={(e) => updateConfig({ touchpadSensitivity: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
          </label>
        </div>

        {/* Gyro / IMU Card */}
        <div className="settings-card" style={{ padding: 14, borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: '0.92rem' }}>Giroscopio e IMU (6 ejes)</strong>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={config.gyroEnabled}
                onChange={(e) => updateConfig({ gyroEnabled: e.target.checked })}
              />
              Activo
            </label>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
            <div
              style={{
                position: 'relative',
                width: 96,
                height: 96,
                flexShrink: 0,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.18)',
                background: 'rgba(0,0,0,0.28)'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: '#22c55e',
                  transform: `translate(calc(-50% + ${tiltX}px), calc(-50% + ${tiltY}px))`
                }}
              />
            </div>

            <div style={{ flex: 1, fontSize: '0.76rem', fontFamily: 'monospace', lineHeight: 1.55 }}>
              <div>Gyro X: {calibratedGyroX}</div>
              <div>Gyro Y: {calibratedGyroY}</div>
              <div>Gyro Z: {calibratedGyroZ}</div>
              <div style={{ opacity: 0.72 }}>Accel: {live.accelX}, {live.accelY}, {live.accelZ}</div>
            </div>
          </div>

          <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>Sensibilidad giroscopio</span>
              <span>{config.gyroSensitivity}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={200}
              step={5}
              value={config.gyroSensitivity}
              onChange={(e) => updateConfig({ gyroSensitivity: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
          </label>

          <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>Zona muerta</span>
              <span>{config.gyroDeadzone}</span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={config.gyroDeadzone}
              onChange={(e) => updateConfig({ gyroDeadzone: Number(e.target.value) })}
              style={{ width: '100%' }}
            />
          </label>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="secondary-button"
              onClick={() => updateConfig({ gyroOffsetX: live.gyroX, gyroOffsetY: live.gyroY, gyroOffsetZ: live.gyroZ })}
            >
              Calibrar reposo
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                saveTouchpadGyroConfig(DEFAULT_TOUCHPAD_GYRO_CONFIG);
                setConfig({ ...DEFAULT_TOUCHPAD_GYRO_CONFIG });
              }}
            >
              Restablecer
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
