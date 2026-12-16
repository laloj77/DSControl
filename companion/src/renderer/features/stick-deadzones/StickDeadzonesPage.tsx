import { useState, type CSSProperties } from 'react';
import { IconRefresh, IconViewfinder } from '@tabler/icons-react';
import { RADIAL_DEADZONE_MAX_PERCENT } from '@shared/protocol';
import type { BridgeSnapshot } from '@shared/types';
import { sliderTickClass } from '../../common/slider-ticks';
import { radialDeadzonePreview, stickPositionPercent } from './radial-deadzone-preview';
import {
  applyStickCenterCalibration,
  loadStickCalibration,
  saveStickCalibration,
  type StickCalibrationMap
} from './stick-calibration';
import type { StickDeadzonesController } from './use-stick-deadzones-controller';
import { DashboardPinButton } from '../overview/dashboard-pins';

const RADIAL_DEADZONE_TICKS = Array.from({ length: 11 }, (_, index) => index * 5);

export interface StickDeadzonesPageProps {
  readonly active: boolean;
  readonly controller: StickDeadzonesController;
  readonly stickInputPreview: BridgeSnapshot['stickInputPreview'];
  /** Controls lock while the controller is away or another command runs. */
  readonly locked: boolean;
}

export function StickDeadzonesPage({ active, controller, stickInputPreview, locked }: StickDeadzonesPageProps) {
  const [calibration, setCalibration] = useState<StickCalibrationMap>(() => loadStickCalibration());
  const [recordingRange, setRecordingRange] = useState<{ side: 'left' | 'right'; maxNorm: number } | null>(null);

  function calibrateCenter(side: 'left' | 'right', rawX: number, rawY: number) {
    const neutralX = rawX >= 64 && rawX <= 192 ? 128 : 0;
    const neutralY = rawY >= 64 && rawY <= 192 ? 128 : 0;
    const next: StickCalibrationMap = {
      ...calibration,
      [side]: { ...calibration[side], cx: rawX - neutralX, cy: rawY - neutralY }
    };
    setCalibration(next);
    saveStickCalibration(next);
  }

  function toggleRangeCalibration(side: 'left' | 'right') {
    if (recordingRange?.side === side) {
      const measured = Math.max(0.5, Math.min(1.5, recordingRange.maxNorm));
      const next: StickCalibrationMap = {
        ...calibration,
        [side]: { ...calibration[side], rangeScale: measured }
      };
      setCalibration(next);
      saveStickCalibration(next);
      setRecordingRange(null);
    } else {
      setRecordingRange({ side, maxNorm: 0.5 });
    }
  }

  function resetCalibration(side: 'left' | 'right') {
    if (recordingRange?.side === side) {
      setRecordingRange(null);
    }
    const next: StickCalibrationMap = {
      ...calibration,
      [side]: { cx: 0, cy: 0, rangeScale: 1 }
    };
    setCalibration(next);
    saveStickCalibration(next);
  }

  return (
    <div
      className={`control-page deadzones-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-deadzones"
      aria-labelledby="control-tab-deadzones"
      aria-hidden={!active}
    >
      <section className="feature-card deadzone-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
        {(['left', 'right'] as const).map((side) => {
          const value = controller.values[side];
          const label = side === 'left' ? 'Left Stick' : 'Right Stick';
          const rawAxes = stickInputPreview?.raw;
          const rawX = rawAxes ? (side === 'left' ? rawAxes.lx : rawAxes.rx) : 0;
          const rawY = rawAxes ? (side === 'left' ? rawAxes.ly : rawAxes.ry) : 0;
          const cal = calibration[side];
          const isCalibrated = cal.cx !== 0 || cal.cy !== 0 || cal.rangeScale !== 1;
          const calibrated = applyStickCenterCalibration(rawX, rawY, cal);
          const livePreview = rawAxes
            ? radialDeadzonePreview(
                calibrated.x,
                calibrated.y,
                value
              )
            : null;
          if (recordingRange?.side === side && livePreview) {
            const norm = Math.hypot(livePreview.physical.x, livePreview.physical.y);
            if (norm > recordingRange.maxNorm) {
              setRecordingRange({ side, maxNorm: norm });
            }
          }
          const disabled = locked || controller.commitPending;
          return (
            <div key={side} style={{ position: 'relative', display: 'grid', gap: 4, alignContent: 'start', justifyItems: 'center' }}>
              <span style={{ position: 'absolute', top: 10, right: 48, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {side === 'left' ? 'Left' : 'Right'}
              </span>

              <div className="deadzone-stick-preview" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10, justifyItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ position: 'relative' }}>
                    <div
                      className="deadzone-stick-field"
                      role="img"
                      aria-label={`${label} physical and deadzone-adjusted output position`}
                      style={{ '--deadzone-diameter': `${Math.max(3, value)}%`, width: 88, height: 88 } as CSSProperties}
                    >
                      <span className="deadzone-axis horizontal" />
                      <span className="deadzone-axis vertical" />
                      <span className="deadzone-radius" />
                      {livePreview ? (
                        <>
                          <span
                            className="deadzone-position-dot output"
                            style={stickPositionPercent(livePreview.output)}
                          />
                          <span
                            className="deadzone-position-dot physical"
                            style={stickPositionPercent(livePreview.physical)}
                          />
                        </>
                      ) : <span className="deadzone-center" />}
                    </div>
                    <span
                      style={{
                        position: 'absolute',
                        bottom: -4,
                        left: -6,
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: cal.rangeScale !== 1 ? 'var(--accent)' : 'var(--text-muted)'
                      }}
                    >
                      {Math.round(cal.rangeScale * 100)}%
                    </span>
                  </div>
                  <div className="deadzone-preview-copy">
                    <strong style={{ fontSize: '1rem' }}>{value}%</strong>
                    <span>{value === 0 ? 'Native input' : 'Center radius'}</span>
                    <div className="deadzone-position-legend" aria-label="Stick position legend">
                      <span><i className="physical" />Physical</span>
                      <span><i className="output" />Output</span>
                    </div>
                  </div>
                </div>

                <div className={`audio-compact-slider ${disabled ? 'disabled' : ''}`} style={{ maxWidth: 200, width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: 4 }}>
                    <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{value}%</strong>
                  </div>
                  <div className="range-control">
                    <input
                      aria-label={`${label} radial deadzone`}
                      type="range"
                      min={0}
                      max={RADIAL_DEADZONE_MAX_PERCENT}
                      step={1}
                      value={value}
                      disabled={disabled}
                      style={{ '--range-fill': `${value * 2}%` } as CSSProperties}
                      onChange={(event) => controller.preview(side, Number(event.target.value))}
                      onPointerUp={(event) => void controller.commit(side, Number(event.currentTarget.value))}
                      onKeyUp={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          void controller.commit(side, Number(event.currentTarget.value));
                        }
                      }}
                      onBlur={(event) => void controller.commit(side, Number(event.currentTarget.value))}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ fontSize: '0.72rem', padding: '4px 9px' }}
                    disabled={disabled || !rawAxes}
                    onClick={() => calibrateCenter(side, rawX, rawY)}
                  >
                    Calibrate center
                  </button>
                  <button
                    type="button"
                    className={`secondary-btn ${recordingRange?.side === side ? 'active' : ''}`}
                    style={{
                      fontSize: '0.72rem',
                      padding: '4px 9px',
                      ...(recordingRange?.side === side ? { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' } : {})
                    }}
                    disabled={disabled || !rawAxes}
                    onClick={() => toggleRangeCalibration(side)}
                  >
                    {recordingRange?.side === side
                      ? `Save range (${Math.round(recordingRange.maxNorm * 100)}%)`
                      : 'Calibrate range'}
                  </button>
                  {isCalibrated && (
                    <button
                      type="button"
                      className="audio-test-icon-btn"
                      title="Reset calibration"
                      aria-label="Reset calibration"
                      disabled={disabled}
                      onClick={() => resetCalibration(side)}
                    >
                      <IconRefresh size={12} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
