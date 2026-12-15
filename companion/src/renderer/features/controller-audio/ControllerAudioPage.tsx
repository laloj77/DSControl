import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { DashboardPinButton } from '../overview/dashboard-pins';
import {
  IconAlertHexagon,
  IconAlertTriangle,
  IconCircleCheck,
  IconKeyboard as Keyboard,
  IconMicrophone as Mic,
  IconMicrophoneOff as MicOff,
  IconPlayerPlay as Play,
  IconPlayerStop as Stop,
  IconTestPipe,
  IconVolume as Volume2,
  IconVolumeOff as VolumeX
} from '@tabler/icons-react';
import type { BridgeSnapshot } from '@shared/types';
import { PERCENT_SLIDER_TICKS, sliderTickClass } from '../../common/slider-ticks';
import { InlineSelect as CustomSelect } from '../../components/InlineSelect';
import { AudioHapticsConfigLabel } from '../../common/AudioHapticsConfigLabel';
import { stopMicLiveListen } from './audio-playback';
import type { ControllerAudioController } from './use-controller-audio-controller';
import { AUDIO_BUFFER_LENGTH_MAX, AUDIO_BUFFER_LENGTH_MIN, MIC_VOLUME_STEP, SPEAKER_GAIN_OPTIONS, SPEAKER_VOLUME_STEP, audioBufferDelayLabel, audioBufferPercent, audioBufferZoneLabel, audioBufferZoneTone, audioBufferZoneTooltip, clampAudioBufferLength, snapMicVolume, snapSpeakerVolume } from './model';
import { MUTE_BUTTON_MODE_OPTIONS, MUTE_KEY_OPTIONS, MUTE_KEYBOARD_BEHAVIOR_OPTIONS, MUTE_MODIFIER_OPTIONS } from '../system-controls/model';
import type { SystemController } from '../system-controls/use-system-controller';

export interface ControllerAudioCardProps {
  readonly controller: ControllerAudioController;
  readonly system?: SystemController;
  readonly snapshot: BridgeSnapshot;
  readonly connected: boolean;
  readonly controllerControlsAvailable: boolean;
  readonly pendingAction: string | null;
}

export interface ControllerAudioPageProps extends ControllerAudioCardProps {
  readonly active: boolean;
  /** The DualSense section strip, above the page header. */
  readonly navigation?: ReactNode;
}

export function ControllerAudioPage({
  active,
  navigation,
  controller,
  system,
  snapshot,
  connected,
  controllerControlsAvailable,
  pendingAction
}: ControllerAudioPageProps) {
  return (
    <div
      className={`control-page audio-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-audio"
      aria-labelledby="control-tab-dualsense"
      aria-hidden={!active}
    >
        {navigation}
        <div className="feature-card-grid">
          <ControllerAudioCard
            controller={controller}
            system={system}
            snapshot={snapshot}
            connected={connected}
            controllerControlsAvailable={controllerControlsAvailable}
            pendingAction={pendingAction}
          />
        </div>
    </div>
  );
}

export function ControllerAudioCard({
  controller,
  system,
  snapshot,
  connected,
  controllerControlsAvailable,
  pendingAction
}: ControllerAudioCardProps) {
  const [speakerVolumeDragging, setSpeakerVolumeDragging] = useState(false);
  const [micVolumeDragging, setMicVolumeDragging] = useState(false);
  const lastSpeakerVolumeRef = useRef(100);
  const {
    speakerVolumeSupported,
    speakerVolumeValue,
    setSpeakerVolumeValue,
    micVolumeValue,
    setMicVolumeValue,
    audioBufferLengthValue,
    setAudioBufferLengthValue,
    showMicrophoneControl,
    setShowMicrophoneControl,
    speakerTestLocked,
    setSpeakerTestLocked,
    micTestLocked,
    micLiveLevel,
    micTestError,
    speakerVolumeCommitPending,
    micVolumeCommitPending,
    speakerVolumeEditingRef,
    micVolumeEditingRef,
    audioBufferLengthEditingRef,
    speakerGainLevel,
    gameStreamActive,
    OutputIcon,
    outputControlLabel,
    outputControlLower,
    duplexMicEnabled,
    audioPathLabel,
    audioPathTooltip,
    audioPathTone,
    audioBufferLengthControlDisabled,
    duplexMicLabel,
    speakerOutputMissing,
    activeAudioTestUnavailable,
    activeAudioTestLocked,
    activeAudioTestStatusLabel,
    activeAudioTestStatusTone,
    commitSpeakerVolume,
    setSpeakerPreset,
    setSpeakerGainLevel,
    commitMicVolume,
    setMicPreset,
    commitAudioBufferLength,
    runTestSpeaker,
    runTestMic,
    toggleSpeakerEnabled,
    toggleDuplexMicEnabled,
    toggleMicMute
  } = controller;
  // Whole sentences per output so each language can phrase them naturally.
  const headphones = outputControlLower === 'headphones';
  // As in Kitsune Input, the header icon and switch both turn the selected tab's feature on or off.
  const activeEnabled = showMicrophoneControl ? duplexMicEnabled : snapshot.settings.speakerEnabled;
  const activeToggleDisabled = showMicrophoneControl
    ? !controllerControlsAvailable || pendingAction !== null
    : !controllerControlsAvailable || !speakerVolumeSupported || pendingAction !== null;
  const toggleActiveFeature = showMicrophoneControl ? toggleDuplexMicEnabled : toggleSpeakerEnabled;
  const activeEnabledLabel = showMicrophoneControl ? 'Mic Enabled' : headphones ? 'Headphones Enabled' : 'Speaker Enabled';
  const activeSwitchLabel = showMicrophoneControl
    ? activeEnabled ? 'Disable microphone' : 'Enable microphone'
    : headphones
      ? activeEnabled ? 'Disable headphones' : 'Enable headphones'
      : activeEnabled ? 'Disable speaker' : 'Enable speaker';

  return (
          <section className="feature-card preset-card">
            <div className="audio-compact-sliders">
              <div className="audio-gain-header">
                <span>Audio</span>
              </div>
              <div className="audio-compact-slider-block">
                <div className="audio-compact-slider-row">
                  <button
                    type="button"
                    className={`audio-mute-icon-btn ${speakerVolumeValue === 0 ? 'muted' : ''}`}
                    aria-label={speakerVolumeValue === 0 ? 'Unmute speaker' : 'Mute speaker'}
                    title={speakerVolumeValue === 0 ? 'Unmute speaker' : 'Mute speaker'}
                    disabled={!connected || !speakerVolumeSupported || !snapshot.settings.speakerEnabled}
                    onClick={() => {
                      if (speakerVolumeValue > 0) {
                        lastSpeakerVolumeRef.current = speakerVolumeValue;
                        setSpeakerVolumeValue(0);
                        void commitSpeakerVolume(0);
                      } else {
                        const restored = lastSpeakerVolumeRef.current > 0 ? lastSpeakerVolumeRef.current : 100;
                        setSpeakerVolumeValue(restored);
                        void commitSpeakerVolume(restored);
                      }
                    }}
                  >
                    {speakerVolumeValue === 0 ? <VolumeX size={15} /> : <OutputIcon size={15} />}
                  </button>
                  <div className="range-control audio-compact-range">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step={SPEAKER_VOLUME_STEP}
                      value={speakerVolumeValue}
                      disabled={!connected || !speakerVolumeSupported || !snapshot.settings.speakerEnabled}
                      style={{ '--range-fill': `${speakerVolumeValue}%` } as CSSProperties}
                      aria-label="Speaker level"
                      onPointerDown={() => {
                        speakerVolumeEditingRef.current = true;
                        setSpeakerVolumeDragging(true);
                      }}
                      onChange={(event) => setSpeakerVolumeValue(snapSpeakerVolume(Number(event.currentTarget.value)))}
                      onPointerUp={() => {
                        setSpeakerVolumeDragging(false);
                        void commitSpeakerVolume();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          speakerVolumeEditingRef.current = true;
                          setSpeakerVolumeDragging(true);
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          setSpeakerVolumeDragging(false);
                          void commitSpeakerVolume();
                        }
                      }}
                      onBlur={() => {
                        setSpeakerVolumeDragging(false);
                        void commitSpeakerVolume();
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className={`audio-test-icon-btn ${speakerTestLocked ? 'active' : ''}`}
                    aria-label={speakerTestLocked ? 'Stop Test' : (headphones ? 'Test Headphones' : 'Test Speaker')}
                    title={speakerTestLocked ? 'Stop Test' : (headphones ? 'Test Headphones' : 'Test Speaker')}
                    disabled={!connected || (!speakerTestLocked && (!controllerControlsAvailable || !snapshot.settings.speakerEnabled))}
                    onClick={speakerTestLocked ? () => setSpeakerTestLocked(false) : runTestSpeaker}
                  >
                    {speakerTestLocked ? <Stop size={11} /> : <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>}
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={snapshot.settings.speakerEnabled}
                    aria-label={snapshot.settings.speakerEnabled ? 'Disable speaker' : 'Enable speaker'}
                    className={`switch ${snapshot.settings.speakerEnabled ? 'on' : ''}`}
                    disabled={!controllerControlsAvailable || !speakerVolumeSupported || pendingAction !== null}
                    onClick={toggleSpeakerEnabled}
                  >
                    <span />
                  </button>
                </div>
                {speakerVolumeDragging && (
                  <div className="audio-slider-live-percent">{speakerVolumeValue}%</div>
                )}
              </div>

              <div
                className={`audio-buffer-control ${audioBufferLengthControlDisabled ? 'disabled' : ''}`}
                style={{ '--range-fill': `${audioBufferPercent(audioBufferLengthValue)}%` } as CSSProperties}
              >
                    <div className="audio-buffer-header">
                      <AudioHapticsConfigLabel
                        id="audio-buffer-length-tooltip"
                        label="Audio Buffer"
                        tooltip="Sets the DualSense audio buffer value. Lower values reduce haptic delay but increase stutter risk; higher values improve speaker stability at the cost of latency."
                        className="audio-buffer-title"
                      />
                      <div className="audio-buffer-readout">
                        <strong>{audioBufferLengthValue}</strong>
                        <span>{audioBufferDelayLabel(audioBufferLengthValue)}</span>
                      </div>
                      <div
                        className={`audio-buffer-status-icon ${audioBufferZoneTone(audioBufferLengthValue)}`}
                        aria-label={audioBufferZoneLabel(audioBufferLengthValue)}
                        aria-describedby="audio-buffer-zone-tooltip"
                        tabIndex={0}
                      >
                        {audioBufferZoneTone(audioBufferLengthValue) === 'safe' && (
                          <IconCircleCheck size={18} stroke={2.35} aria-hidden="true" />
                        )}
                        {audioBufferZoneTone(audioBufferLengthValue) === 'risky' && (
                          <IconAlertTriangle size={18} stroke={2.35} aria-hidden="true" />
                        )}
                        {audioBufferZoneTone(audioBufferLengthValue) === 'stutter' && (
                          <IconAlertHexagon size={18} stroke={2.35} aria-hidden="true" />
                        )}
                        <span
                          id="audio-buffer-zone-tooltip"
                          className="settings-shortcut-tooltip shortcut-glyph-tooltip audio-buffer-zone-tooltip"
                          role="tooltip"
                        >
                          {audioBufferZoneTooltip(audioBufferLengthValue)}
                        </span>
                      </div>
                    </div>
                    <label className="audio-slider-row audio-buffer-slider-row">
                      <div className="range-control audio-buffer-range-control">
                        <input
                          type="range"
                          min={AUDIO_BUFFER_LENGTH_MIN}
                          max={AUDIO_BUFFER_LENGTH_MAX}
                          step="1"
                          value={audioBufferLengthValue}
                          aria-label="Audio buffer length"
                          aria-valuetext={`${audioBufferLengthValue}, ${audioBufferDelayLabel(audioBufferLengthValue)}, ${audioBufferZoneLabel(audioBufferLengthValue)}`}
                          disabled={audioBufferLengthControlDisabled}
                          onPointerDown={() => {
                            audioBufferLengthEditingRef.current = true;
                          }}
                          onPointerCancel={() => void commitAudioBufferLength()}
                          onChange={(event) => {
                            audioBufferLengthEditingRef.current = true;
                            setAudioBufferLengthValue(clampAudioBufferLength(Number(event.currentTarget.value)));
                          }}
                          onPointerUp={() => void commitAudioBufferLength()}
                          onKeyDown={(event) => {
                            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                              audioBufferLengthEditingRef.current = true;
                            }
                          }}
                          onKeyUp={(event) => {
                            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                              void commitAudioBufferLength();
                            }
                          }}
                          onBlur={() => void commitAudioBufferLength()}
                        />
                      </div>
                    </label>
                </div>
              </div>
              <div className="audio-compact-slider-block">
                <div className="audio-compact-slider-row">
                  <button
                    type="button"
                    className={`audio-mute-icon-btn ${duplexMicEnabled && (snapshot.settings.micMuted || micVolumeValue === 0) ? 'muted' : ''}`}
                    aria-label={duplexMicEnabled && (snapshot.settings.micMuted || micVolumeValue === 0) ? 'Unmute microphone' : 'Mute microphone'}
                    title={duplexMicEnabled && (snapshot.settings.micMuted || micVolumeValue === 0) ? 'Unmute microphone' : 'Mute microphone'}
                    disabled={!connected || !duplexMicEnabled || pendingAction !== null}
                    onClick={toggleMicMute}
                  >
                    {duplexMicEnabled && (snapshot.settings.micMuted || micVolumeValue === 0) ? <MicOff size={15} /> : <Mic size={15} />}
                  </button>
                  <div className="range-control audio-compact-range">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step={MIC_VOLUME_STEP}
                      value={duplexMicEnabled && snapshot.settings.micMuted ? 0 : micVolumeValue}
                      disabled={!connected || !duplexMicEnabled || micVolumeCommitPending}
                      style={{ '--range-fill': `${duplexMicEnabled && snapshot.settings.micMuted ? 0 : micVolumeValue}%` } as CSSProperties}
                      aria-label="Microphone level"
                      onPointerDown={() => {
                        micVolumeEditingRef.current = true;
                        setMicVolumeDragging(true);
                      }}
                      onChange={(event) => {
                        const next = snapMicVolume(Number(event.currentTarget.value));
                        if (snapshot.settings.micMuted && next > 0) {
                          void toggleMicMute();
                        }
                        setMicVolumeValue(next);
                      }}
                      onPointerUp={() => {
                        setMicVolumeDragging(false);
                        void commitMicVolume();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          micVolumeEditingRef.current = true;
                          setMicVolumeDragging(true);
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
                          setMicVolumeDragging(false);
                          void commitMicVolume();
                        }
                      }}
                      onBlur={() => {
                        setMicVolumeDragging(false);
                        void commitMicVolume();
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className={`audio-test-icon-btn ${micTestLocked ? 'active' : ''}`}
                    aria-label={micTestLocked ? 'Stop Test' : 'Test Mic'}
                    title={micTestLocked ? 'Stop Test' : 'Test Mic'}
                    disabled={!connected || (!micTestLocked && (!controllerControlsAvailable || !duplexMicEnabled))}
                    onClick={micTestLocked ? stopMicLiveListen : runTestMic}
                  >
                    {micTestLocked ? <Stop size={11} /> : <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>}
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={duplexMicEnabled}
                    aria-label={duplexMicEnabled ? 'Disable microphone' : 'Enable microphone'}
                    className={`switch ${duplexMicEnabled ? 'on' : ''}`}
                    disabled={!controllerControlsAvailable || pendingAction !== null}
                    onClick={toggleDuplexMicEnabled}
                  >
                    <span />
                  </button>
                </div>
                {micVolumeDragging && (
                  <div className="audio-slider-live-percent">{micVolumeValue}%</div>
                )}
                {micTestLocked && (
                  <div className="audio-mic-testing-indicator">
                    <span className="dot" aria-hidden="true" />
                    <span>Listening...</span>
                    <span className="audio-mic-level-bars" aria-hidden="true">
                      {[0.45, 0.75, 1, 0.9, 0.65, 0.4].map((weight, index) => (
                        <span
                          key={index}
                          className="audio-mic-level-bar"
                          style={{ height: `${Math.round(3 + Math.min(1, micLiveLevel * weight * 1.2) * 13)}px` }}
                        />
                      ))}
                    </span>
                  </div>
                )}
              </div>
              {system && (
                <>
                  <div className="select-row audio-mute-behavior-row">
                    <span>Behavior</span>
                    <CustomSelect
                      value={snapshot.settings.muteButtonMode}
                      disabled={!connected || !system.muteButtonActionsSupported || pendingAction !== null}
                      options={MUTE_BUTTON_MODE_OPTIONS}
                      ariaLabel="Mute button behavior"
                      onChange={(mode) => system.setMuteButtonAction(mode)}
                    />
                  </div>
                  {snapshot.settings.muteButtonMode === 'keyboard' && (
                    <div className="system-fields" style={{ marginTop: 8 }}>
                      <div className="select-row">
                        <span>Key</span>
                        <CustomSelect
                          value={snapshot.settings.muteKeyboardUsage}
                          disabled={!connected || !system.muteButtonActionsSupported || pendingAction !== null}
                          options={MUTE_KEY_OPTIONS}
                          ariaLabel="Mute keyboard key"
                          onChange={(usage) => system.setMuteButtonAction('keyboard', usage)}
                        />
                      </div>
                      <div className="select-row">
                        <span>Press Mode</span>
                        <CustomSelect
                          value={snapshot.settings.muteKeyboardBehavior}
                          disabled={!connected || !system.muteButtonActionsSupported || pendingAction !== null}
                          options={MUTE_KEYBOARD_BEHAVIOR_OPTIONS}
                          ariaLabel="Mute keyboard press mode"
                          onChange={(behavior) => system.setMuteButtonAction('keyboard', undefined, undefined, behavior)}
                        />
                      </div>
                      <div className="modifier-block">
                        <div className="modifier-grid" aria-label="Keyboard modifiers">
                          {MUTE_MODIFIER_OPTIONS.map(([label, bit]) => {
                            const enabled = (snapshot.settings.muteKeyboardModifiers & bit) !== 0;
                            return (
                              <button
                                key={bit}
                                type="button"
                                className={enabled ? 'active' : ''}
                                disabled={!connected || !system.muteButtonActionsSupported || pendingAction !== null}
                                onClick={() => system.setMuteModifier(bit, !enabled)}
                              >
                                <Keyboard size={16} />
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="select-row" style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span
                          className="settings-menu-copy-tooltip chord-starter-label"
                          tabIndex={0}
                          aria-describedby="audio-mute-chord-starter-tooltip"
                        >
                          Chord Starter
                          <span
                            id="audio-mute-chord-starter-tooltip"
                            className="settings-shortcut-tooltip chord-starter-tooltip"
                            role="tooltip"
                          >
                            Lets Mute start a chord. When enabled, the keyboard key waits 250ms so a chord can be detected first.
                          </span>
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={snapshot.settings.muteKeyboardChordStarterEnabled}
                          className={`switch ${snapshot.settings.muteKeyboardChordStarterEnabled ? 'on' : ''}`}
                          disabled={!connected || !system.muteButtonActionsSupported || pendingAction !== null}
                          onClick={() => system.setMuteButtonAction(
                            'keyboard',
                            undefined,
                            undefined,
                            undefined,
                            !snapshot.settings.muteKeyboardChordStarterEnabled
                          )}
                        >
                          <span />
                        </button>
                      </div>
                    </div>
                  )}
                  {snapshot.settings.muteButtonMode === 'quiet' && (
                    <div className={`quiet-state ${snapshot.status?.quietModeEnabled ? 'active' : ''}`} style={{ marginTop: 8 }}>
                      <VolumeX size={18} />
                      <span>{snapshot.status?.quietModeEnabled ? 'Controller Quiet On' : 'Controller Quiet Off'}</span>
                    </div>
                  )}
                </>
              )}
          </section>
  );
}
