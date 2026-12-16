import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { IconSunHigh, IconPalette as Palette } from '@tabler/icons-react';
import type { BridgeSnapshot } from '@shared/types';
import { PERCENT_SLIDER_TICKS, sliderTickClass } from '../../common/slider-ticks';
import {
  LIGHTBAR_BRIGHTNESS_STEP,
  LIGHTBAR_CUSTOM_PALETTE,
  LIGHTBAR_PRESETS,
  LIGHTBAR_SWATCHES,
  lightbarColorName,
  normalizeHexColor,
  snapLightbarBrightness
} from './model';
import type { ControllerLightingController } from './use-controller-lighting-controller';

export interface ControllerLightingCardProps {
  readonly controller: ControllerLightingController;
  readonly snapshot: BridgeSnapshot;
  readonly connected: boolean;
  readonly controllerControlsAvailable: boolean;
  readonly pendingAction: string | null;
}

export interface ControllerLightingPageProps extends ControllerLightingCardProps {
  readonly active: boolean;
  /** The DualSense section strip, above the page header. */
  readonly navigation?: ReactNode;
}

export function ControllerLightingPage({
  active,
  navigation,
  controller,
  snapshot,
  connected,
  controllerControlsAvailable,
  pendingAction
}: ControllerLightingPageProps) {
  return (
    <div
      className={`control-page lighting-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-lighting"
      aria-labelledby="control-tab-dualsense"
      aria-hidden={!active}
    >
        {navigation}
        <div className="feature-card-grid lighting-grid">
          <ControllerLightingCard
            controller={controller}
            snapshot={snapshot}
            connected={connected}
            controllerControlsAvailable={controllerControlsAvailable}
            pendingAction={pendingAction}
          />
        </div>
    </div>
  );
}

export function ControllerLightingCard({
  controller,
  snapshot,
  connected,
  controllerControlsAvailable,
  pendingAction
}: ControllerLightingCardProps) {
  const [brightnessDragging, setBrightnessDragging] = useState(false);
  const lastBrightnessRef = useRef(100);
  const [batteryLightbarEnabled, setBatteryLightbarEnabled] = useState(() => {
    try {
      return window.localStorage.getItem('dscontrol.batteryLightbarEnabled') === 'true';
    } catch {
      return false;
    }
  });
  const {
    lightbarSupported,
    lightbarOverrideSupported,
    controllerPowerSavingActive,
    percentSliderMax,
    lightbarColor,
    customLightbarColor,
    customColorDraft,
    showCustomColorPicker,
    customSwatchPrimed,
    lightbarBrightnessValue,
    setLightbarBrightnessValue,
    lightbarBrightnessEditingRef,
    customColorPickerRef,
    lightbarStateActive,
    lightbarStateLabel,
    normalizedLightbarColor,
    customSwatchColor,
    customSwatchSelected,
    customColorPickerDisabled,
    commitLightbar,
    selectLightbarColor,
    saveCustomLightbarColor,
    previewCustomLightbarColor,
    selectCustomLightbarColor,
    openCustomLightbarPicker,
    setLightbarPreset,
    toggleLightbarEnabled,
    toggleLightbarOverride
  } = controller;

  const batteryPercent = snapshot.controller?.batteryPercent;
  useEffect(() => {
    if (!batteryLightbarEnabled || !connected || !lightbarSupported || !snapshot.settings.lightbarEnabled) {
      return;
    }
    if (typeof batteryPercent !== 'number') {
      return;
    }
    const targetColor = batteryPercent >= 50
      ? '#22c55e'
      : batteryPercent >= 20
        ? '#eab308'
        : '#ef4444';
    if (normalizedLightbarColor.toLowerCase() !== targetColor) {
      selectLightbarColor(targetColor);
    }
  }, [
    batteryLightbarEnabled,
    connected,
    lightbarSupported,
    snapshot.settings.lightbarEnabled,
    batteryPercent,
    normalizedLightbarColor,
    selectLightbarColor
  ]);

  return (
          <section className="feature-card preset-card lighting-compact-card">
            <div className="audio-compact-sliders">
              <div className="audio-gain-header">
                <span>Lighting</span>
              </div>
              <div className="audio-compact-slider-block">
                <div className="audio-compact-slider-row">
                  <button
                    type="button"
                    className={`audio-mute-icon-btn ${lightbarBrightnessValue === 0 ? 'muted' : ''}`}
                    aria-label={lightbarBrightnessValue === 0 ? 'Restore brightness' : 'Turn off brightness'}
                    title={lightbarBrightnessValue === 0 ? 'Restore brightness' : 'Turn off brightness'}
                    disabled={!connected || !lightbarSupported || !snapshot.settings.lightbarEnabled}
                    onClick={() => {
                      if (lightbarBrightnessValue > 0) {
                        lastBrightnessRef.current = lightbarBrightnessValue;
                        setLightbarBrightnessValue(0);
                        void commitLightbar(lightbarColor, 0);
                      } else {
                        const restored = lastBrightnessRef.current > 0 ? lastBrightnessRef.current : 100;
                        setLightbarBrightnessValue(restored);
                        void commitLightbar(lightbarColor, restored);
                      }
                    }}
                  >
                    <IconSunHigh size={15} />
                  </button>
                  <div className="range-control audio-compact-range">
                    <input
                      type="range"
                      min="0"
                      max={percentSliderMax}
                      step={LIGHTBAR_BRIGHTNESS_STEP}
                      value={lightbarBrightnessValue}
                      disabled={!connected || !lightbarSupported || !snapshot.settings.lightbarEnabled}
                      style={{ '--range-fill': `${(lightbarBrightnessValue / percentSliderMax) * 100}%` } as CSSProperties}
                      onPointerDown={() => {
                        lightbarBrightnessEditingRef.current = true;
                        setBrightnessDragging(true);
                      }}
                      onChange={(event) => setLightbarBrightnessValue(snapLightbarBrightness(Number(event.currentTarget.value)))}
                      onPointerUp={() => {
                        setBrightnessDragging(false);
                        void commitLightbar();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          lightbarBrightnessEditingRef.current = true;
                          setBrightnessDragging(true);
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          setBrightnessDragging(false);
                          void commitLightbar();
                        }
                      }}
                      onBlur={() => {
                        setBrightnessDragging(false);
                        void commitLightbar();
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={snapshot.settings.lightbarEnabled}
                    aria-label="Enable lighting"
                    className={`switch ${snapshot.settings.lightbarEnabled ? 'on' : ''}`}
                    disabled={!controllerControlsAvailable || !lightbarSupported || pendingAction !== null}
                    onClick={toggleLightbarEnabled}
                  >
                    <span />
                  </button>
                </div>
                {brightnessDragging && (
                  <div className="audio-slider-live-percent">{lightbarBrightnessValue}%</div>
                )}
              </div>
              <div className="behavior-swatches lighting-minimal-swatches" aria-label="Light bar color">
                {LIGHTBAR_SWATCHES.map((color) => (
                  <button
                    key={color}
                    type="button"
                    title={`${lightbarColorName(color)} ${color.toUpperCase()}`}
                    className={normalizedLightbarColor === color ? 'active' : ''}
                    style={{ '--swatch-color': color } as CSSProperties}
                    disabled={!connected || !lightbarSupported || !snapshot.settings.lightbarEnabled}
                    onClick={() => selectLightbarColor(color)}
                  />
                ))}
                <div className="custom-color-anchor" ref={customColorPickerRef}>
                  <button
                    type="button"
                    className={`custom-color-swatch ${customSwatchSelected ? 'active' : ''} ${showCustomColorPicker ? 'picker-open' : ''} ${customSwatchPrimed && !customLightbarColor ? 'primed' : ''}`}
                    title={customLightbarColor ? `Custom ${customLightbarColor.toUpperCase()}` : 'Double-click to create a custom color'}
                    style={{ '--picker-color': customSwatchColor } as CSSProperties}
                    disabled={customColorPickerDisabled}
                    aria-pressed={customSwatchSelected}
                    onClick={selectCustomLightbarColor}
                    onDoubleClick={openCustomLightbarPicker}
                  >
                    <span className="custom-color-fill" aria-hidden="true" />
                    <Palette size={15} aria-hidden="true" />
                  </button>
                  {showCustomColorPicker && (
                    <div className="custom-color-popover" role="dialog" aria-label="Custom light bar color picker">
                      <div className="custom-color-popover-head">
                        <strong>Custom Color</strong>
                        <span>{customColorDraft.toUpperCase()}</span>
                      </div>
                      <div className="custom-color-palette" role="grid" aria-label="Custom color palette">
                        {LIGHTBAR_CUSTOM_PALETTE.map((row) => (
                          <div className="custom-color-palette-row" role="row" key={row[0].color}>
                            {row.map((cell) => (
                              <button
                                key={cell.color}
                                type="button"
                                role="gridcell"
                                className={normalizeHexColor(customColorDraft) === cell.color ? 'selected' : ''}
                                style={{ '--picker-color': cell.color } as CSSProperties}
                                title={`${cell.name} ${cell.color.toUpperCase()}`}
                                aria-label={`${cell.name} ${cell.color.toUpperCase()}`}
                                disabled={customColorPickerDisabled}
                                onClick={() => previewCustomLightbarColor(cell.color)}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                      <div className="custom-color-picker-row">
                        <span
                          className="custom-color-preview"
                          style={{ '--picker-color': customColorDraft } as CSSProperties}
                          aria-hidden="true"
                        />
                        <code>{customColorDraft.toUpperCase()}</code>
                      </div>
                      <button
                        type="button"
                        className="custom-color-apply"
                        disabled={customColorPickerDisabled}
                        onClick={() => saveCustomLightbarColor(customColorDraft)}
                      >
                        Use Color
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="lighting-extra-toggles" style={{ width: '100%', paddingRight: 18, boxSizing: 'border-box' }}>
                <div className="trigger-test-mode-row" style={{ justifyContent: 'space-between', width: '100%', paddingRight: 0 }}>
                  <span>Show the controller player indicator lights</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={snapshot.settings.playerLedEnabled}
                    aria-label="Show the controller player indicator lights"
                    className={`switch ${snapshot.settings.playerLedEnabled ? 'on' : ''}`}
                    disabled={!connected || pendingAction !== null}
                    onClick={() => void window.bridge.setPlayerLedEnabled(!snapshot.settings.playerLedEnabled)}
                  >
                    <span />
                  </button>
                </div>
                <div className="trigger-test-mode-row" style={{ justifyContent: 'space-between', width: '100%', paddingRight: 0 }}>
                  <span>Apply this color over the game-assigned one</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={snapshot.settings.lightbarRestoreEnabled}
                    aria-label="Apply this color over the game-assigned one"
                    className={`switch ${snapshot.settings.lightbarRestoreEnabled ? 'on' : ''}`}
                    disabled={!connected || pendingAction !== null}
                    onClick={() => void window.bridge.setLightbarRestoreEnabled(!snapshot.settings.lightbarRestoreEnabled)}
                  >
                    <span />
                  </button>
                </div>
                <div className="trigger-test-mode-row" style={{ justifyContent: 'space-between', width: '100%', paddingRight: 0 }}>
                  <span>Battery level lightbar color</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={batteryLightbarEnabled}
                    aria-label="Battery level lightbar color"
                    className={`switch ${batteryLightbarEnabled ? 'on' : ''}`}
                    disabled={!connected || !lightbarSupported || pendingAction !== null}
                    onClick={() => {
                      const next = !batteryLightbarEnabled;
                      setBatteryLightbarEnabled(next);
                      try {
                        window.localStorage.setItem('dscontrol.batteryLightbarEnabled', next ? 'true' : 'false');
                      } catch {
                        // Ignore storage errors.
                      }
                    }}
                  >
                    <span />
                  </button>
                </div>
              </div>
            </div>
          </section>
  );
}
