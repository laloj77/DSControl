import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  IconBrandDeezer,
  IconDeviceAudioTape,
  IconDeviceGamepad2,
  IconDeviceMobileVibration as Vibrate,
  IconFlame,
  IconPlayerPlay as Play,
  IconPlayerStop as Stop,
  IconRefresh as RefreshCcw,
  IconTestPipe
} from '@tabler/icons-react';
import { IconHapticsController as Sparkles } from '../../common/icons/IconHapticsController';
import type { BridgeSnapshot } from '@shared/types';
import { AudioHapticsConfigLabel } from '../../common/AudioHapticsConfigLabel';
import { sliderTickClass } from '../../common/slider-ticks';
import { InlineSelect as CustomSelect } from '../../components/InlineSelect';
import { AudioHapticsSourceOption } from '../audio-haptics-lab/AudioHapticsSourceOption';
import {
  AUDIO_REACTIVE_HAPTICS_ATTACK_OPTIONS,
  AUDIO_REACTIVE_HAPTICS_BASS_FOCUS_OPTIONS,
  AUDIO_REACTIVE_HAPTICS_FIELD_TOOLTIPS,
  AUDIO_REACTIVE_HAPTICS_MODE_OPTIONS,
  AUDIO_REACTIVE_HAPTICS_RELEASE_OPTIONS,
  AUDIO_REACTIVE_HAPTICS_RESPONSE_OPTIONS
} from '../audio-haptics-lab/model';
import type { AudioHapticsLabController } from '../audio-haptics-lab/use-audio-haptics-lab-controller';
import {
  TRIGGER_EFFECT_STEP,
  TRIGGER_TEST_MODE_OPTIONS,
  snapTriggerEffectIntensity
} from '../adaptive-triggers/model';
import type { AdaptiveTriggersController } from '../adaptive-triggers/use-adaptive-triggers-controller';
import { ControllerAudioCard } from '../controller-audio/ControllerAudioPage';
import type { ControllerAudioController } from '../controller-audio/use-controller-audio-controller';
import { ControllerLightingCard } from '../controller-lighting/ControllerLightingPage';
import type { ControllerLightingController } from '../controller-lighting/use-controller-lighting-controller';
import { ControllerShortcutsCard } from '../settings/ControllerShortcutsPage';
import type { SettingsController } from '../settings/use-settings-controller';
import type { SystemController } from '../system-controls/use-system-controller';
import type { TriggerLabController } from '../trigger-lab/use-trigger-lab-controller';
import { HAPTICS_STEP, snapHapticsValue } from './model';
import type { ControllerFeedbackController } from './use-controller-feedback-controller';

export interface ControllerFeedbackPageProps {
  /** Haptics or Audio Haptics is open; both share this panel. */
  readonly active: boolean;
  readonly audioHapticsOpen: boolean;
  /** The DualSense section strip, above the page header; Audio Haptics has none. */
  readonly navigation?: ReactNode;
  readonly feedback: ControllerFeedbackController;
  readonly lab: AudioHapticsLabController;
  readonly audio?: ControllerAudioController;
  readonly lighting?: ControllerLightingController;
  readonly triggers?: AdaptiveTriggersController;
  readonly triggerLab?: TriggerLabController;
  readonly settings?: SettingsController;
  readonly system?: SystemController;
  readonly snapshot: BridgeSnapshot;
  readonly connected: boolean;
  readonly controllerControlsAvailable: boolean;
  readonly pendingAction: string | null;
}

/** Haptics strength, rumble, boost, and the feedback test; with Audio Haptics open, the audio haptics lab. */
export function ControllerFeedbackPage({
  active,
  audioHapticsOpen,
  navigation,
  feedback,
  lab,
  audio,
  lighting,
  triggers,
  triggerLab,
  settings,
  system,
  snapshot,
  connected,
  controllerControlsAvailable,
  pendingAction
}: ControllerFeedbackPageProps) {
const WEAPON_TEST_PRESETS = [
  { id: 'pistol', label: 'Pistol', mode: 'weapon' as const, startPercent: 25, wallPercent: 55, forcePercent: 85 },
  { id: 'shotgun', label: 'Shotgun', mode: 'weapon' as const, startPercent: 20, wallPercent: 70, forcePercent: 100 },
  { id: 'assault-rifle', label: 'Assault Rifle', mode: 'vibration' as const, startPercent: 30, wallPercent: 80, forcePercent: 75 },
  { id: 'sniper', label: 'Sniper', mode: 'weapon' as const, startPercent: 40, wallPercent: 85, forcePercent: 95 },
  { id: 'smg', label: 'SMG', mode: 'vibration' as const, startPercent: 20, wallPercent: 60, forcePercent: 55 },
  { id: 'bow', label: 'Bow', mode: 'resistance' as const, startPercent: 15, wallPercent: 90, forcePercent: 90 },
] as const;

  const [hapticsDragging, setHapticsDragging] = useState(false);
  const [classicRumbleDragging, setClassicRumbleDragging] = useState(false);
  const [triggerIntensityDragging, setTriggerIntensityDragging] = useState(false);
  const [activeTestTarget, setActiveTestTarget] = useState<'haptics' | 'rumble' | null>(null);
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('pistol');
  const {
    hapticsValue,
    setHapticsValue,
    classicRumbleValue,
    setClassicRumbleValue,
    showClassicRumbleControl,
    setShowClassicRumbleControl,
    testLocked,
    testDurationSeconds,
    setTestDurationSeconds,
    hapticsCommitPending,
    classicRumbleV1CommitPending,
    feedbackBoostCommitPending,
    hapticsEditingRef,
    classicRumbleEditingRef,
    classicRumbleV1Enabled,
    activeHapticsFeatureEnabled,
    controllerPowerSavingActive,
    feedbackBoostEnabled,
    hapticsSliderMax,
    hapticsSliderTicks,
    activeFeedbackTestUnavailable,
    activeFeedbackStatusLabel,
    activeFeedbackStatusTone,
    feedbackTestError,
    commitHapticsValue,
    commitClassicRumbleValue,
    setHapticsPreset,
    setClassicRumblePreset,
    runFeedbackTest,
    stopFeedbackTest,
    toggleHapticsEnabled,
    toggleClassicRumbleEnabled,
    toggleClassicRumbleV1Enabled,
    toggleFeedbackBoostEnabled
  } = feedback;
  const {
    sourceKey: audioReactiveHapticsSourceKey,
    enabled: audioReactiveHapticsEnabled,
    sessionsLoading: audioHapticsSessionsLoading,
    sessionByKey: audioHapticsSessionByKey,
    selectedSourceDisplayName: selectedAudioHapticsSourceDisplayName,
    sourceOptions: audioHapticsSourceOptions,
    controlDisabled: audioReactiveHapticsControlDisabled,
    configDisabled: audioReactiveHapticsConfigDisabled,
    statusLabel: audioReactiveHapticsStatusLabel,
    statusTone: audioReactiveHapticsStatusTone,
    overrideMode: audioReactiveHapticsOverrideMode,
    modeBadgeLabel: audioReactiveHapticsModeBadgeLabel,
    modeTooltip: audioReactiveHapticsModeTooltip,
    toggleEnabled: toggleAudioReactiveHapticsEnabled,
    setMode: setAudioReactiveHapticsMode,
    setSourceValue: setAudioReactiveHapticsSourceValue,
    setBassFocus: setAudioReactiveHapticsBassFocus,
    setResponse: setAudioReactiveHapticsResponse,
    setAttack: setAudioReactiveHapticsAttack,
    setRelease: setAudioReactiveHapticsRelease
  } = lab;

  return (
    <div
      className={`control-page haptics-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-haptics"
      aria-labelledby={audioHapticsOpen ? 'control-tab-audio-haptics' : 'control-tab-dualsense'}
      aria-hidden={!active}
    >
        {!audioHapticsOpen && navigation}
        {false && audioHapticsOpen && (
        <div className="feature-heading studio-feature-heading">
          <div className="studio-heading-copy">
            {audioHapticsOpen ? (
              <button
                type="button"
                className={`feature-icon audio-haptics-enable-button icon-compact ${audioReactiveHapticsEnabled ? 'active' : ''} ${controllerPowerSavingActive && audioReactiveHapticsEnabled ? 'power-saving-active' : ''}`}
                aria-pressed={audioReactiveHapticsEnabled}
                aria-label={audioReactiveHapticsEnabled ? 'Disable audio haptics' : 'Enable audio haptics'}
                title={audioReactiveHapticsStatusLabel}
                disabled={audioReactiveHapticsControlDisabled}
                onClick={() => void toggleAudioReactiveHapticsEnabled()}
              >
                <IconDeviceAudioTape size={20} />
              </button>
            ) : (
              <button
                type="button"
                className={`feature-icon haptics-enable-button ${showClassicRumbleControl ? 'icon-medium' : 'icon-compact'} ${activeHapticsFeatureEnabled ? 'active' : ''} ${controllerPowerSavingActive && activeHapticsFeatureEnabled ? 'power-saving-active' : ''}`}
                aria-pressed={activeHapticsFeatureEnabled}
                aria-label={showClassicRumbleControl ? 'Enable rumble' : 'Enable haptics'}
                title={showClassicRumbleControl ? 'Enable rumble' : 'Enable haptics'}
                disabled={!controllerControlsAvailable || pendingAction !== null}
                onClick={showClassicRumbleControl ? toggleClassicRumbleEnabled : toggleHapticsEnabled}
              >
                {showClassicRumbleControl ? <Vibrate size={20} /> : <Sparkles size={20} />}
              </button>
            )}
            <div>
              <h2>{audioHapticsOpen ? 'Audio Haptics' : 'Haptics'}</h2>
              <p>{audioHapticsOpen ? 'Turn system audio into haptic feedback.' : 'Adjust controller haptic feedback and run a quick test.'}</p>
            </div>
          </div>
          <div className="audio-heading-controls">
            {audioReactiveHapticsModeBadgeLabel ? (
              <div className="inline-switch audio-haptics-mode-indicator">
                <span className={`inline-state-badge audio-haptics-mode-state ${audioReactiveHapticsOverrideMode ? 'warn' : 'retry'}`}>
                  {audioReactiveHapticsModeBadgeLabel}
                </span>
                <span className="settings-shortcut-tooltip shortcut-glyph-tooltip audio-haptics-mode-tooltip">
                  {audioReactiveHapticsModeTooltip}
                </span>
              </div>
            ) : null}
            <div className="inline-switch">
              <span>{audioHapticsOpen ? 'Enabled' : showClassicRumbleControl ? 'Rumble Enabled' : 'Haptics Enabled'}</span>
              {/* Keyed by its feature: changing tab shows the other feature's switch instead of sliding this one. */}
              <button
                key={audioHapticsOpen ? 'audio-haptics' : showClassicRumbleControl ? 'rumble' : 'haptics'}
                type="button"
                role="switch"
                aria-label={audioHapticsOpen
                  ? audioReactiveHapticsEnabled ? 'Disable audio haptics' : 'Enable audio haptics'
                  : showClassicRumbleControl
                    ? activeHapticsFeatureEnabled ? 'Disable rumble' : 'Enable rumble'
                    : activeHapticsFeatureEnabled ? 'Disable haptics' : 'Enable haptics'}
                aria-checked={audioHapticsOpen ? audioReactiveHapticsEnabled : activeHapticsFeatureEnabled}
                className={`switch ${(audioHapticsOpen ? audioReactiveHapticsEnabled : activeHapticsFeatureEnabled) ? 'on' : ''}`}
                disabled={audioHapticsOpen
                  ? audioReactiveHapticsControlDisabled
                  : !controllerControlsAvailable || pendingAction !== null}
                onClick={audioHapticsOpen
                  ? () => void toggleAudioReactiveHapticsEnabled()
                  : showClassicRumbleControl ? toggleClassicRumbleEnabled : toggleHapticsEnabled}
              >
                <span />
              </button>
            </div>
          </div>
        </div>
        )}
        {audioHapticsOpen ? (
          <div className="feature-card-grid audio-haptics-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
            <section className="feature-card audio-haptics-card">
              <div className="feature-card-title title-only">
                <div className="title-copy">
                  <h3>Audio Haptics</h3>
                </div>
              </div>
              <div className="audio-compact-slider">
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                  <div style={{ flex: 1, minWidth: 0, maxWidth: 220 }}>
                    <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: 4 }}>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{Math.min(hapticsValue, 160)}%</strong>
                    </div>
                    <div className="range-control">
                    <input
                      type="range"
                      min="0"
                      max={160}
                      step={HAPTICS_STEP}
                      value={Math.min(hapticsValue, 160)}
                      disabled={!connected || !snapshot.settings.hapticsEnabled || hapticsCommitPending}
                      style={{ '--range-fill': `${(Math.min(hapticsValue, 160) / 160) * 100}%` } as CSSProperties}
                      aria-label="Haptics gain"
                      onPointerDown={() => {
                        hapticsEditingRef.current = true;
                      }}
                      onChange={(event) => setHapticsValue(snapHapticsValue(
                        Number(event.currentTarget.value),
                        160
                      ))}
                      onPointerUp={() => void commitHapticsValue()}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          hapticsEditingRef.current = true;
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          void commitHapticsValue();
                        }
                      }}
                      onBlur={() => void commitHapticsValue()}
                    />
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`audio-test-pill-btn ${testLocked || snapshot.status?.testHapticsBusy ? 'active' : ''}`}
                    disabled={testLocked || !connected || !snapshot.settings.hapticsEnabled}
                    title="Test"
                    aria-label="Test audio haptics"
                    onClick={testLocked && activeTestTarget === 'haptics' ? stopFeedbackTest : () => { setActiveTestTarget('haptics'); runFeedbackTest(false); }}
                  >
                    <span className="test-pill-dot" />
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={audioReactiveHapticsEnabled}
                    aria-label="Toggle audio haptics"
                    className={`switch ${audioReactiveHapticsEnabled ? 'on' : ''}`}
                    disabled={!connected || pendingAction !== null}
                    onClick={toggleAudioReactiveHapticsEnabled}
                  >
                    <span />
                  </button>
                </div>
              </div>
              <div className="audio-haptics-routing-stack" style={{ marginTop: 10 }}>
                <label className="audio-haptics-source-field">
                  <CustomSelect
                    value={audioReactiveHapticsSourceKey}
                    options={audioHapticsSourceOptions}
                    disabled={audioReactiveHapticsConfigDisabled}
                    className="audio-haptics-source-select"
                    ariaLabel="Audio haptics source"
                    onChange={setAudioReactiveHapticsSourceValue}
                  />
                </label>
                <div className="dual-selector audio-haptics-mode-selector" role="tablist" aria-label="Audio haptics mode">
                  {AUDIO_REACTIVE_HAPTICS_MODE_OPTIONS.map(([label, mode]) => (
                    <button
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={snapshot.settings.audioReactiveHapticsMode === mode}
                      className={snapshot.settings.audioReactiveHapticsMode === mode ? 'active' : ''}
                      disabled={audioReactiveHapticsConfigDisabled}
                      onClick={() => setAudioReactiveHapticsMode(mode)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="audio-haptics-config-stack" style={{ maxWidth: 540, gap: 8 }}>
                <div className="audio-haptics-config-pair-row">
                  <label>
                    <AudioHapticsConfigLabel
                      id="audio-haptics-bass-focus-tooltip"
                      label="Bass Focus"
                      tooltip={AUDIO_REACTIVE_HAPTICS_FIELD_TOOLTIPS.bassFocus}
                    />
                    <CustomSelect
                      value={snapshot.settings.audioReactiveHapticsBassFocus}
                      options={AUDIO_REACTIVE_HAPTICS_BASS_FOCUS_OPTIONS}
                      disabled={audioReactiveHapticsConfigDisabled}
                      className="audio-haptics-select"
                      ariaLabel="Audio haptics bass focus"
                      onChange={setAudioReactiveHapticsBassFocus}
                    />
                  </label>
                  <label>
                    <AudioHapticsConfigLabel
                      id="audio-haptics-response-tooltip"
                      label="Response"
                      tooltip={AUDIO_REACTIVE_HAPTICS_FIELD_TOOLTIPS.response}
                    />
                    <CustomSelect
                      value={snapshot.settings.audioReactiveHapticsResponse}
                      options={AUDIO_REACTIVE_HAPTICS_RESPONSE_OPTIONS}
                      disabled={audioReactiveHapticsConfigDisabled}
                      className="audio-haptics-select"
                      ariaLabel="Audio haptics response"
                      onChange={setAudioReactiveHapticsResponse}
                    />
                  </label>
                </div>
                <div className="audio-haptics-config-pair-row">
                  <label>
                    <AudioHapticsConfigLabel
                      id="audio-haptics-attack-tooltip"
                      label="Ramp"
                      tooltip={AUDIO_REACTIVE_HAPTICS_FIELD_TOOLTIPS.attack}
                    />
                    <CustomSelect
                      value={snapshot.settings.audioReactiveHapticsAttack}
                      options={AUDIO_REACTIVE_HAPTICS_ATTACK_OPTIONS}
                      disabled={audioReactiveHapticsConfigDisabled}
                      className="audio-haptics-select"
                      ariaLabel="Audio haptics attack"
                      onChange={setAudioReactiveHapticsAttack}
                    />
                  </label>
                  <label>
                    <AudioHapticsConfigLabel
                      id="audio-haptics-release-tooltip"
                      label="Fade"
                      tooltip={AUDIO_REACTIVE_HAPTICS_FIELD_TOOLTIPS.release}
                    />
                    <CustomSelect
                      value={snapshot.settings.audioReactiveHapticsRelease}
                      options={AUDIO_REACTIVE_HAPTICS_RELEASE_OPTIONS}
                      disabled={audioReactiveHapticsConfigDisabled}
                      className="audio-haptics-select"
                      ariaLabel="Audio haptics release"
                      onChange={setAudioReactiveHapticsRelease}
                    />
                  </label>
                </div>
              </div>
              <label className="test-duration-row" style={{ maxWidth: 540 }}>
                <span>Test duration (s)</span>
                <select
                  className="test-duration-select"
                  value={testDurationSeconds}
                  onChange={(event) => setTestDurationSeconds(Number(event.currentTarget.value))}
                >
                  {[3, 5, 7, 10, 15].map((sec) => (
                    <option key={sec} value={sec}>{sec} s</option>
                  ))}
                </select>
              </label>
              <div className="feature-status test-status audio-haptics-status">
                <span className={`status-badge ${audioReactiveHapticsStatusTone}`} title={audioReactiveHapticsStatusLabel}>
                  <span className={`dot ${audioReactiveHapticsStatusTone}`} />
                  <strong>{audioReactiveHapticsStatusLabel}</strong>
                </span>
                <span className={`status-badge ${audioReactiveHapticsStatusTone}`} title={audioReactiveHapticsSourceKey === 'system-audio' ? 'Using the mixed Windows output.' : 'Using the selected app audio session.'}>
                  <span className={`dot ${audioReactiveHapticsEnabled ? audioReactiveHapticsStatusTone : 'idle'}`} />
                  <strong>{selectedAudioHapticsSourceDisplayName}</strong>
                </span>
              </div>
            </section>
          </div>
        ) : (
        <div className="feature-card-grid">
          <div className="haptics-left-column">
          <section className="feature-card preset-card">
            <div className="audio-compact-sliders">
              <div className="audio-gain-header">
                <span>Haptics</span>
              </div>
              <div className="audio-compact-slider-block">
                <div className="audio-compact-slider-row">
                  <span className="audio-mute-icon-btn" aria-hidden="true">
                    <Sparkles size={15} />
                  </span>
                  <div className="range-control audio-compact-range">
                    <input
                      type="range"
                      min="0"
                      max={hapticsSliderMax}
                      step={HAPTICS_STEP}
                      value={hapticsValue}
                      disabled={!connected || !snapshot.settings.hapticsEnabled}
                      style={{ '--range-fill': `${(hapticsValue / hapticsSliderMax) * 100}%` } as CSSProperties}
                      onPointerDown={() => {
                        hapticsEditingRef.current = true;
                        setHapticsDragging(true);
                      }}
                      onChange={(event) => setHapticsValue(snapHapticsValue(
                        Number(event.currentTarget.value),
                        hapticsSliderMax
                      ))}
                      onPointerUp={() => {
                        setHapticsDragging(false);
                        void commitHapticsValue();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          hapticsEditingRef.current = true;
                          setHapticsDragging(true);
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          setHapticsDragging(false);
                          void commitHapticsValue();
                        }
                      }}
                      onBlur={() => {
                        setHapticsDragging(false);
                        void commitHapticsValue();
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className={`audio-test-icon-btn ${testLocked && activeTestTarget === 'haptics' ? 'active' : ''}`}
                    aria-label={testLocked && activeTestTarget === 'haptics' ? 'Stop Test' : 'Test Haptics'}
                    title={testLocked && activeTestTarget === 'haptics' ? 'Stop Test' : 'Test Haptics'}
                    disabled={!connected || (testLocked ? activeTestTarget !== 'haptics' : (!controllerControlsAvailable || !snapshot.settings.hapticsEnabled))}
                    onClick={testLocked && activeTestTarget === 'haptics' ? stopFeedbackTest : () => { setActiveTestTarget('haptics'); runFeedbackTest(false); }}
                  >
                    {testLocked && activeTestTarget === 'haptics' ? <Stop size={11} /> : <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>}
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={snapshot.settings.hapticsEnabled}
                    aria-label="Toggle haptics"
                    className={`switch ${snapshot.settings.hapticsEnabled ? 'on' : ''}`}
                    disabled={!controllerControlsAvailable || pendingAction !== null}
                    onClick={toggleHapticsEnabled}
                  >
                    <span />
                  </button>
                </div>
                {hapticsDragging && (
                  <div className="audio-slider-live-percent">
                    {hapticsValue}%
                  </div>
                )}
              </div>

              <div className="audio-gain-header">
                <span>Classic</span>
              </div>
              <div className="audio-compact-slider-block">
                <div className="audio-compact-slider-row">
                  <span className="audio-mute-icon-btn" aria-hidden="true">
                    <Vibrate size={15} />
                  </span>
                  <div className="range-control audio-compact-range">
                    <input
                      type="range"
                      min="0"
                      max={hapticsSliderMax}
                      step={HAPTICS_STEP}
                      value={classicRumbleValue}
                      disabled={!connected || !snapshot.settings.classicRumbleEnabled}
                      style={{ '--range-fill': `${(classicRumbleValue / hapticsSliderMax) * 100}%` } as CSSProperties}
                      onPointerDown={() => {
                        classicRumbleEditingRef.current = true;
                        setClassicRumbleDragging(true);
                      }}
                      onChange={(event) => setClassicRumbleValue(snapHapticsValue(
                        Number(event.currentTarget.value),
                        hapticsSliderMax
                      ))}
                      onPointerUp={() => {
                        setClassicRumbleDragging(false);
                        void commitClassicRumbleValue();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          classicRumbleEditingRef.current = true;
                          setClassicRumbleDragging(true);
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          setClassicRumbleDragging(false);
                          void commitClassicRumbleValue();
                        }
                      }}
                      onBlur={() => {
                        setClassicRumbleDragging(false);
                        void commitClassicRumbleValue();
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className={`audio-test-icon-btn ${testLocked && activeTestTarget === 'rumble' ? 'active' : ''}`}
                    aria-label={testLocked && activeTestTarget === 'rumble' ? 'Stop Test' : 'Test Rumble'}
                    title={testLocked && activeTestTarget === 'rumble' ? 'Stop Test' : 'Test Rumble'}
                    disabled={!connected || (testLocked ? activeTestTarget !== 'rumble' : (!controllerControlsAvailable || !snapshot.settings.classicRumbleEnabled))}
                    onClick={testLocked && activeTestTarget === 'rumble' ? stopFeedbackTest : () => { setActiveTestTarget('rumble'); runFeedbackTest(true); }}
                  >
                    {testLocked && activeTestTarget === 'rumble' ? <Stop size={11} /> : <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>}
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={snapshot.settings.classicRumbleEnabled}
                    aria-label="Toggle rumble"
                    className={`switch ${snapshot.settings.classicRumbleEnabled ? 'on' : ''}`}
                    disabled={!controllerControlsAvailable || pendingAction !== null}
                    onClick={toggleClassicRumbleEnabled}
                  >
                    <span />
                  </button>
                  <button
                    type="button"
                    className={`audio-test-icon-btn haptics-v1-inline-btn ${classicRumbleV1Enabled ? 'active' : ''}`}
                    aria-pressed={classicRumbleV1Enabled}
                    aria-label={classicRumbleV1Enabled ? 'Disable v1 rumble mode' : 'Enable v1 rumble mode'}
                    title={classicRumbleV1Enabled ? 'Classic rumble: v1 compatibility mode' : 'Classic rumble: v2 default mode'}
                    disabled={!connected || pendingAction !== null || classicRumbleV1CommitPending}
                    onClick={toggleClassicRumbleV1Enabled}
                  >
                    v1
                  </button>
                </div>
                {classicRumbleDragging && (
                  <div className="audio-slider-live-percent">
                    {classicRumbleValue}%
                  </div>
                )}
              </div>
              <label className="test-duration-row">
                <span>Test duration (s)</span>
                <select
                  className="test-duration-select"
                  value={testDurationSeconds}
                  onChange={(event) => setTestDurationSeconds(Number(event.currentTarget.value))}
                >
                  {[3, 5, 7, 10, 15].map((sec) => (
                    <option key={sec} value={sec}>{sec} s</option>
                  ))}
                </select>
              </label>
            </div>
          </section>
          {triggers && triggerLab && (
            <section className="feature-card preset-card">
              <div className="audio-compact-sliders">
                <div className="audio-gain-header">
                  <span>Adaptive Triggers</span>
                </div>
                <div className="audio-compact-slider-block">
                  <div className="audio-compact-slider-row">
                    <span className="audio-mute-icon-btn" aria-hidden="true">
                      <IconDeviceGamepad2 size={15} />
                    </span>
                    <div className="range-control audio-compact-range">
                      <input
                        type="range"
                        min="0"
                        max={triggers.percentSliderMax}
                        step={TRIGGER_EFFECT_STEP}
                        value={triggers.triggerEffectIntensityValue}
                        disabled={!connected || !triggers.adaptiveTriggersSupported || !snapshot.settings.adaptiveTriggersEnabled}
                        style={{ '--range-fill': `${(triggers.triggerEffectIntensityValue / triggers.percentSliderMax) * 100}%` } as CSSProperties}
                        onPointerDown={() => {
                          triggers.triggerEffectEditingRef.current = true;
                          setTriggerIntensityDragging(true);
                        }}
                        onChange={(event) => (
                          triggers.setTriggerEffectIntensityValue(snapTriggerEffectIntensity(Number(event.currentTarget.value)))
                        )}
                        onPointerUp={() => {
                          setTriggerIntensityDragging(false);
                          void triggers.commitTriggerEffectIntensity();
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                            triggers.triggerEffectEditingRef.current = true;
                            setTriggerIntensityDragging(true);
                          }
                        }}
                        onKeyUp={(event) => {
                          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                            setTriggerIntensityDragging(false);
                            void triggers.commitTriggerEffectIntensity();
                          }
                        }}
                        onBlur={() => {
                          setTriggerIntensityDragging(false);
                          void triggers.commitTriggerEffectIntensity();
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={snapshot.settings.adaptiveTriggersEnabled}
                      aria-label="Enable adaptive triggers"
                      className={`switch ${snapshot.settings.adaptiveTriggersEnabled ? 'on' : ''}`}
                      disabled={!controllerControlsAvailable || !triggers.adaptiveTriggersSupported || pendingAction !== null}
                      onClick={triggers.toggleAdaptiveTriggersEnabled}
                    >
                      <span />
                    </button>
                    <button
                      type="button"
                      className="audio-test-icon-btn"
                      aria-label="Reset Triggers"
                      title="Reset Triggers"
                      disabled={!connected || !triggers.adaptiveTriggersSupported || triggers.adaptiveTriggerOutputActive || pendingAction !== null}
                      onClick={triggerLab.resetAdaptiveTriggers}
                    >
                      <RefreshCcw size={14} />
                    </button>
                  </div>
                  {triggerIntensityDragging && (
                    <div className="audio-slider-live-percent">{triggers.triggerEffectIntensityValue}%</div>
                  )}
                </div>
                <div className="trigger-test-modes-list">
                  {TRIGGER_TEST_MODE_OPTIONS.map(([label, value]) => (
                    <div key={value} className="trigger-test-mode-row" style={{ justifyContent: 'flex-start', gap: 10 }}>
                      <span className="trigger-test-mode-label" style={{ minWidth: 110 }}>{label}</span>
                      <button
                        type="button"
                        className={`audio-test-icon-btn ${triggers.triggerTestLocked || snapshot.status?.testAdaptiveTriggersBusy ? 'active' : ''}`}
                        aria-label={`Test Triggers: ${label}`}
                        title={`Test Triggers: ${label}`}
                        disabled={triggers.testTriggersUnavailable}
                        onClick={() => triggers.runTestAdaptiveTriggers(value)}
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="trigger-test-mode-row" style={{ justifyContent: 'flex-start', gap: 8, marginTop: 6 }}>
                  <span className="trigger-test-mode-label" style={{ minWidth: 92 }}>Weapon test</span>
                  <select
                    className="test-duration-select"
                    style={{ minWidth: 120 }}
                    value={selectedWeaponId}
                    disabled={triggers.testTriggersUnavailable}
                    onChange={(event) => setSelectedWeaponId(event.currentTarget.value)}
                  >
                    {WEAPON_TEST_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>{preset.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className={`audio-test-icon-btn ${triggers.triggerTestLocked || snapshot.status?.testAdaptiveTriggersBusy ? 'active' : ''}`}
                    aria-label="Test weapon trigger"
                    title="Test weapon trigger"
                    disabled={triggers.testTriggersUnavailable}
                    onClick={() => {
                      const preset = WEAPON_TEST_PRESETS.find((item) => item.id === selectedWeaponId) ?? WEAPON_TEST_PRESETS[0];
                      void window.bridge.previewAdaptiveTriggerEffect(preset.mode, {
                        target: 'both',
                        startPercent: preset.startPercent,
                        wallPercent: preset.wallPercent,
                        forcePercent: preset.forcePercent
                      });
                    }}
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>
                  </button>
                </div>
              </div>
            </section>
          )}
          </div>
          {audio && (
            <ControllerAudioCard
              controller={audio}
              system={system}
              snapshot={snapshot}
              connected={connected}
              controllerControlsAvailable={controllerControlsAvailable}
              pendingAction={pendingAction}
            />
          )}
          {settings && (
            <ControllerShortcutsCard settings={settings} />
          )}
          {lighting && (
            <ControllerLightingCard
              controller={lighting}
              snapshot={snapshot}
              connected={connected}
              controllerControlsAvailable={controllerControlsAvailable}
              pendingAction={pendingAction}
            />
          )}
        </div>
        )}
    </div>
  );
}
