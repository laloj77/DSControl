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
  const configRef = useRef<TouchpadGyroConfig>(config);
  configRef.current = config;
  const [live, setLive] = useState<LiveMotionTouchState>(INITIAL_LIVE_STATE);
  const [hidStatus, setHidStatus] = useState<'idle' | 'listening' | 'unsupported' | 'error'>('idle');
  const [hidName, setHidName] = useState<string | null>(null);
  const deviceRef = useRef<HidDeviceLike | null>(null);
  const mouseStateRef = useRef({
    comboHeld: false,
    prevTouchActive: false,
    prevTouchX: 0,
    prevTouchY: 0,
    prevTwoFingerY: 0,
    prevTwoFingerActive: false,
    leftDown: false,
    rightDown: false,
    subX: 0,
    subY: 0,
    smoothGx: 0,
    smoothGy: 0
  });

  function updateConfig(patch: Partial<TouchpadGyroConfig>) {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      if (patch.touchpadMouseEnabled === true) {
        next.gyroMouseEnabled = false;
      } else if (patch.gyroMouseEnabled === true) {
        next.touchpadMouseEnabled = false;
      }
      configRef.current = next;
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
        const psPressed = (view.getUint8(9) & 0x01) !== 0;
        const touchpadPressed = (view.getUint8(9) & 0x02) !== 0;
        const crossPressed = (view.getUint8(7) & 0x20) !== 0;
        const circlePressed = (view.getUint8(7) & 0x40) !== 0;
        const t0 = decodeTouchPoint(view, 32);
        const t1 = decodeTouchPoint(view, 36);
        const gyroX = view.getInt16(15, true);
        const gyroY = view.getInt16(17, true);
        const gyroZ = view.getInt16(19, true);
        const accelX = view.getInt16(21, true);
        const accelY = view.getInt16(23, true);
        const accelZ = view.getInt16(25, true);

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

        const ms = mouseStateRef.current;
        const twoFingers = t0.active && t1.active;
        const comboDown = psPressed && touchpadPressed;
        if (comboDown && !ms.comboHeld) {
          ms.comboHeld = true;
          if (twoFingers) {
            updateConfig({ gyroMouseEnabled: !configRef.current.gyroMouseEnabled });
          } else {
            updateConfig({ touchpadMouseEnabled: !configRef.current.touchpadMouseEnabled });
          }
        } else if (!comboDown) {
          ms.comboHeld = false;
        }

        const cfg = configRef.current;
        const bridge = window.bridge as unknown as {
          mouseMove?: (dx: number, dy: number) => void;
          mouseButton?: (button: 'left' | 'right', down: boolean) => void;
          mouseWheel?: (delta: number) => void;
        } | undefined;

        if (cfg.touchpadEnabled && cfg.touchpadMouseEnabled && !psPressed) {
          if (twoFingers) {
            const avgY = (t0.y + t1.y) / 2;
            if (ms.prevTwoFingerActive) {
              const dy = avgY - ms.prevTwoFingerY;
              if (Math.abs(dy) >= 2) {
                bridge?.mouseWheel?.(-dy * 2.5);
              }
            }
            ms.prevTwoFingerActive = true;
            ms.prevTwoFingerY = avgY;
            ms.prevTouchActive = false;
          } else if (t0.active) {
            ms.prevTwoFingerActive = false;
            if (ms.prevTouchActive) {
              const sens = (cfg.touchpadSensitivity / 100) * 0.85;
              const dx = (t0.x - ms.prevTouchX) * sens;
              const dy = (t0.y - ms.prevTouchY) * sens;
              if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) {
                bridge?.mouseMove?.(dx, dy);
              }
            }
            ms.prevTouchActive = true;
            ms.prevTouchX = t0.x;
            ms.prevTouchY = t0.y;
          } else {
            ms.prevTouchActive = false;
            ms.prevTwoFingerActive = false;
          }

          const wantLeft = touchpadPressed && !twoFingers;
          const wantRight = touchpadPressed && twoFingers;
          if (wantLeft !== ms.leftDown) {
            ms.leftDown = wantLeft;
            bridge?.mouseButton?.('left', wantLeft);
          }
          if (wantRight !== ms.rightDown) {
            ms.rightDown = wantRight;
            bridge?.mouseButton?.('right', wantRight);
          }
        } else if (cfg.gyroEnabled && cfg.gyroMouseEnabled) {
          ms.prevTouchActive = false;
          ms.prevTwoFingerActive = false;
          const rawGx = gyroY - cfg.gyroOffsetY;
          const rawGy = gyroX - cfg.gyroOffsetX;
          ms.smoothGx = ms.smoothGx * 0.45 + rawGx * 0.55;
          ms.smoothGy = ms.smoothGy * 0.45 + rawGy * 0.55;
          const dead = cfg.gyroDeadzone * 10;
          const sens = ((cfg.gyroSensitivity * 0.7) / 100) * 0.014;
          const vx = Math.abs(ms.smoothGx) > dead ? -ms.smoothGx * sens : 0;
          const vy = Math.abs(ms.smoothGy) > dead ? -ms.smoothGy * sens : 0;
          ms.subX += vx;
          ms.subY += vy;
          const ix = Math.trunc(ms.subX);
          const iy = Math.trunc(ms.subY);
          if (ix !== 0 || iy !== 0) {
            ms.subX -= ix;
            ms.subY -= iy;
            bridge?.mouseMove?.(ix, iy);
          }
          if (crossPressed !== ms.leftDown) {
            ms.leftDown = crossPressed;
            bridge?.mouseButton?.('left', crossPressed);
          }
          if (circlePressed !== ms.rightDown) {
            ms.rightDown = circlePressed;
            bridge?.mouseButton?.('right', circlePressed);
          }
        } else {
          ms.prevTouchActive = false;
          ms.prevTwoFingerActive = false;
          if (ms.leftDown) {
            ms.leftDown = false;
            bridge?.mouseButton?.('left', false);
          }
          if (ms.rightDown) {
            ms.rightDown = false;
            bridge?.mouseButton?.('right', false);
          }
        }
      };

      listenerRef.current = onInputReport;
      dev.addEventListener('inputreport', onInputReport);
    } catch {
      setHidStatus('error');
    }
  }


  const gyroOn = config.gyroEnabled;
  const touchOn = config.touchpadEnabled;
  const calibratedGyroX = gyroOn ? live.gyroX - config.gyroOffsetX : 0;
  const calibratedGyroY = gyroOn ? live.gyroY - config.gyroOffsetY : 0;
  const calibratedGyroZ = gyroOn ? live.gyroZ - config.gyroOffsetZ : 0;

  // Accelerometer reads about 8192 per 1 g. At 100 % sensitivity the bubble
  // reaches the edge at ~30° of tilt (0.5 g); sensitivity scales that, and the
  // deadzone ignores small tilts around rest.
  const tiltScale = ((config.gyroSensitivity * 0.7) / 100) / 4096;
  let tiltX = gyroOn ? live.accelX * tiltScale : 0;
  let tiltY = gyroOn ? live.accelZ * tiltScale : 0;
  const tiltMagnitude = Math.hypot(tiltX, tiltY);
  const deadzone = config.gyroDeadzone / 100;
  if (tiltMagnitude <= deadzone) {
    tiltX = 0;
    tiltY = 0;
  } else if (tiltMagnitude > 1) {
    tiltX /= tiltMagnitude;
    tiltY /= tiltMagnitude;
  }
  const tiltLeftPercent = 50 + tiltX * 42;
  const tiltTopPercent = 50 + tiltY * 42;

  // Keep finger dots inside the pad outline: the sides taper inward lower down.
  function touchPosition(x: number, y: number) {
    const yPct = Math.min(94, Math.max(6, (y / 1080) * 100));
    const inset = 4 + (yPct / 100) * 8;
    const xNorm = Math.min(1, Math.max(0, x / 1920));
    return { left: inset + xNorm * (100 - inset * 2), top: yPct };
  }

  const touchpadSensFill = ((config.touchpadSensitivity - 50) / 150) * 100;
  const gyroSensFill = Math.min(100, Math.max(0, config.gyroSensitivity));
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
              title={hidName ?? undefined}
              style={{ fontSize: '0.8rem', padding: '5px 11px', flexShrink: 0 }}
              disabled={hidStatus === 'listening'}
              onClick={() => void startHidMonitor(true)}
            >
              {hidStatus === 'listening'
                ? 'HID active'
                : hidStatus === 'error'
                  ? 'No DualSense found'
                  : hidStatus === 'unsupported'
                    ? 'HID unavailable'
                    : 'Test live (HID)'}
            </button>
          </div>

          <div style={{ position: 'relative', width: '100%', aspectRatio: '200 / 104' }}>
            <svg
              viewBox="0 0 200 104"
              preserveAspectRatio="none"
              role="img"
              aria-label="Touchpad"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
            >
              <defs>
                <linearGradient id="dsTouchpadFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
                  <stop offset="55%" stopColor="rgba(255,255,255,0.04)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
                </linearGradient>
                <radialGradient id="dsTouchpadSheen" cx="50%" cy="0%" r="75%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <pattern id="dsTouchpadDots" width="4" height="4" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="0.35" fill="rgba(255,255,255,0.07)" />
                </pattern>
                <clipPath id="dsTouchpadClip">
                  <path d="M10 2 H190 Q198 2 197.5 10 L189 82 Q186 98 168 101 Q100 106 32 101 Q14 98 11 82 L2.5 10 Q2 2 10 2 Z" />
                </clipPath>
              </defs>
              {/* Light bar strips beside the pad, like the DualSense */}
              <path d="M-2 14 L6 78" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" opacity={!touchOn ? 0.15 : live.touchpadPressed ? 1 : 0.55} />
              <path d="M202 14 L194 78" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" opacity={!touchOn ? 0.15 : live.touchpadPressed ? 1 : 0.55} />
              <g clipPath="url(#dsTouchpadClip)">
                <rect x="0" y="0" width="200" height="104" fill="var(--bg-elevated, rgba(0,0,0,0.3))" />
                <rect x="0" y="0" width="200" height="104" fill="url(#dsTouchpadFill)" />
                <rect x="0" y="0" width="200" height="104" fill="url(#dsTouchpadDots)" />
                <rect x="0" y="0" width="200" height="60" fill="url(#dsTouchpadSheen)" />
                <line x1="100" y1="6" x2="100" y2="98" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2 3" />
              </g>
              <path
                d="M10 2 H190 Q198 2 197.5 10 L189 82 Q186 98 168 101 Q100 106 32 101 Q14 98 11 82 L2.5 10 Q2 2 10 2 Z"
                fill="none"
                stroke={touchOn && live.touchpadPressed ? 'var(--accent)' : 'var(--border, rgba(255,255,255,0.18))'}
                strokeWidth={touchOn && live.touchpadPressed ? 1.6 : 0.9}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: touchOn ? 1 : 0.35 }}>
              {touchOn && live.touches.map((touch, idx) => {
                if (!touch.active) {
                  return null;
                }
                const pos = touchPosition(touch.x, touch.y);
                return (
                  <div
                    key={idx}
                    style={{
                      position: 'absolute',
                      left: `${pos.left}%`,
                      top: `${pos.top}%`,
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      transform: 'translate(-50%, -50%)',
                      background: 'radial-gradient(circle, var(--accent) 0%, var(--accent) 38%, transparent 72%)',
                      boxShadow: '0 0 14px var(--accent)',
                      opacity: idx === 0 ? 1 : 0.75,
                      transition: 'left 30ms linear, top 30ms linear'
                    }}
                  />
                );
              })}
            </div>
            <span style={{ position: 'absolute', bottom: '9%', left: 0, right: 0, textAlign: 'center', fontSize: '0.8rem', color: touchOn && live.touchpadPressed ? 'var(--accent)' : 'var(--text-muted)', pointerEvents: 'none' }}>
              {!touchOn ? 'Off' : live.touchpadPressed ? 'Click pressed' : '1920 × 1080'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            <span>Finger 1: {touchOn && live.touches[0].active ? `${live.touches[0].x}, ${live.touches[0].y}` : '—'}</span>
            <span>Finger 2: {touchOn && live.touches[1].active ? `${live.touches[1].x}, ${live.touches[1].y}` : '—'}</span>
          </div>

          <div className={`audio-compact-slider ${!config.touchpadEnabled ? 'disabled' : ''}`} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 4 }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Touchpad sensitivity</span>
              <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>{config.touchpadSensitivity}%</strong>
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

          <ToggleRow
            label="Touchpad mouse mode"
            description="Combo: PS + Touchpad click"
            checked={config.touchpadMouseEnabled}
            disabled={!config.touchpadEnabled}
            onToggle={() => updateConfig({ touchpadMouseEnabled: !config.touchpadMouseEnabled })}
          />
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

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, width: '100%' }}>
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

            <div className="deadzone-preview-copy" style={{ fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.6, width: 175, flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
              <div>Gyro X: {calibratedGyroX}</div>
              <div>Gyro Y: {calibratedGyroY}</div>
              <div>Gyro Z: {calibratedGyroZ}</div>
              <div style={{ color: 'var(--text-muted)' }}>Accel: {gyroOn ? `${live.accelX}, ${live.accelY}, ${live.accelZ}` : '0, 0, 0'}</div>
            </div>
          </div>

          <div className={`audio-compact-slider ${!config.gyroEnabled ? 'disabled' : ''}`} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 4 }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Gyroscope sensitivity</span>
              <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>{config.gyroSensitivity}%</strong>
            </div>
            <div className="range-control">
              <input
                aria-label="Gyroscope sensitivity"
                type="range"
                min={0}
                max={100}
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
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Deadzone</span>
              <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>{config.gyroDeadzone}%</strong>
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

          <ToggleRow
            label="Gyroscope mouse mode"
            description="Combo: PS + 2 fingers + Touchpad click · X: Left · O: Right"
            checked={config.gyroMouseEnabled}
            disabled={!config.gyroEnabled}
            onToggle={() => updateConfig({ gyroMouseEnabled: !config.gyroMouseEnabled })}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="secondary-btn"
              style={{ fontSize: '0.8rem', padding: '5px 11px' }}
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
