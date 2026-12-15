import type { CSSProperties } from 'react';
import { IconViewfinder } from '@tabler/icons-react';
import { RADIAL_DEADZONE_MAX_PERCENT } from '@shared/protocol';
import type { BridgeSnapshot } from '@shared/types';
import { sliderTickClass } from '../../common/slider-ticks';
import { radialDeadzonePreview, stickPositionPercent } from './radial-deadzone-preview';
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
  return (
    <div
      className={`control-page deadzones-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-deadzones"
      aria-labelledby="control-tab-deadzones"
      aria-hidden={!active}
    >
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <DashboardPinButton moduleId="deadzones" />
      </div>
      <section className="feature-card deadzone-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
        {(['left', 'right'] as const).map((side) => {
          const value = controller.values[side];
          const label = side === 'left' ? 'Left Stick' : 'Right Stick';
          const rawAxes = stickInputPreview?.raw;
          const livePreview = rawAxes
            ? radialDeadzonePreview(
                side === 'left' ? rawAxes.lx : rawAxes.rx,
                side === 'left' ? rawAxes.ly : rawAxes.ry,
                value
              )
            : null;
          const disabled = locked || controller.commitPending;
          return (
            <div key={side} style={{ position: 'relative', display: 'grid', gap: 4, alignContent: 'start', justifyItems: 'center' }}>
              <span style={{ position: 'absolute', top: 10, right: 26, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {side === 'left' ? 'Left' : 'Right'}
              </span>

              <div className="deadzone-stick-preview" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10, justifyItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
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
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
