import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { DashboardPinButton } from '../overview/dashboard-pins';
import {
  IconAlertHexagon,
  IconAlertTriangle,
  IconCircleCheck,
  IconMicrophone as Mic,
  IconMicrophoneOff as MicOff,
  IconPlayerPlay as Play,
  IconTestPipe,
  IconVolumeOff as VolumeX
} from '@tabler/icons-react';
import type { BridgeSnapshot } from '@shared/types';
import { PERCENT_SLIDER_TICKS, sliderTickClass } from '../../common/slider-ticks';
import { InlineSelect as CustomSelect } from '../../components/InlineSelect';
import { AudioHapticsConfigLabel } from '../../common/AudioHapticsConfigLabel';
import { stopMicLiveListen } from './audio-playback';
import type { ControllerAudioController } from './use-controller-audio-controller';
import { AUDIO_BUFFER_LENGTH_MAX, AUDIO_BUFFER_LENGTH_MIN, MIC_VOLUME_STEP, SPEAKER_GAIN_OPTIONS, SPEAKER_VOLUME_STEP, audioBufferDelayLabel, audioBufferPercent, audioBufferZoneLabel, audioBufferZoneTone, audioBufferZoneTooltip, clampAudioBufferLength, snapMicVolume, snapSpeakerVolume } from './model';

export interface ControllerAudioPageProps {
  readonly active: boolean;
  /** The DualSense section strip, above the page header. */
  readonly navigation?: ReactNode;
  readonly controller: ControllerAudioController;
  readonly snapshot: BridgeSnapshot;
  readonly connected: boolean;
  readonly controllerControlsAvailable: boolean;
  readonly pendingAction: string | null;
}

export function ControllerAudioPage({
  active,
  navigation,
  controller,
  snapshot,
  connected,
  controllerControlsAvailable,
  pendingAction
}: ControllerAudioPageProps) {
  const activeControlTab = active ? 'audio' : '';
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
    <div
      className={`control-page audio-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-audio"
      aria-labelledby="control-tab-dualsense"
      aria-hidden={!active}
    >
        {navigation}
        <div className="feature-heading studio-feature-heading">
          <div className="studio-heading-copy">
            <button
              type="button"
              className={`feature-icon audio-enable-button icon-medium ${activeEnabled ? 'active' : ''}`}
              aria-pressed={activeEnabled}
              aria-label={showMicrophoneControl ? duplexMicLabel : headphones ? 'Enable controller headphones' : 'Enable controller speaker'}
              title={showMicrophoneControl ? duplexMicLabel : headphones ? 'Enable controller headphones' : 'Enable controller speaker'}
              disabled={activeToggleDisabled}
              onClick={toggleActiveFeature}
            >
              {showMicrophoneControl ? <Mic size={20} /> : <OutputIcon size={20} />}
            </button>
            <div>
              <h2>Audio</h2>
              <p>{headphones ? 'Adjust controller headphones and microphone levels.' : 'Adjust controller speaker and microphone levels.'}</p>
            </div>
          </div>
          <div className="audio-heading-actions">
            <DashboardPinButton moduleId="audio" />
            <div className="chords-field chords-inline-field audio-speaker-gain-field">
              <span>Speaker Gain</span>
              <CustomSelect
                value={speakerGainLevel}
                options={SPEAKER_GAIN_OPTIONS}
                disabled={!controllerControlsAvailable || !speakerVolumeSupported || pendingAction !== null}
                ariaLabel="Speaker gain"
                className="audio-speaker-gain-select"
                closeOnSelect={true}
                onChange={setSpeakerGainLevel}
                renderValue={(_label, value) => (
                  <span>{value}</span>
                )}
                renderOption={(label) => (
                  <span className="speaker-gain-option">
                    <strong>{label}</strong>
                  </span>
                )}
              />
            </div>
            <div className="audio-heading-controls">
              <div className="inline-switch">
                <span>{activeEnabledLabel}</span>
                {/* Keyed by its feature: changing tab shows the other feature's switch instead of sliding this one. */}
                <button
                  key={showMicrophoneControl ? 'mic' : 'speaker'}
                  type="button"
                  role="switch"
                  aria-checked={activeEnabled}
                  aria-label={activeSwitchLabel}
                  className={`switch ${activeEnabled ? 'on' : ''}`}
                  disabled={activeToggleDisabled}
                  onClick={toggleActiveFeature}
                >
                  <span />
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="feature-card-grid">
          <section className="feature-card preset-card">
            <div className="framed-slider audio-compact-sliders">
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

              <div className="audio-compact-slider-block">
                <div className="audio-compact-slider-row">
                  <button
                    type="button"
                    className={`audio-mute-icon-btn ${snapshot.settings.micMuted || micVolumeValue === 0 ? 'muted' : ''}`}
                    aria-label={snapshot.settings.micMuted || micVolumeValue === 0 ? 'Unmute microphone' : 'Mute microphone'}
                    title={snapshot.settings.micMuted || micVolumeValue === 0 ? 'Unmute microphone' : 'Mute microphone'}
                    disabled={!connected || !duplexMicEnabled || pendingAction !== null}
                    onClick={toggleMicMute}
                  >
                    {snapshot.settings.micMuted || micVolumeValue === 0 ? <MicOff size={15} /> : <Mic size={15} />}
                  </button>
                  <div className="range-control audio-compact-range">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step={MIC_VOLUME_STEP}
                      value={snapshot.settings.micMuted ? 0 : micVolumeValue}
                      disabled={!connected || !duplexMicEnabled || micVolumeCommitPending}
                      style={{ '--range-fill': `${snapshot.settings.micMuted ? 0 : micVolumeValue}%` } as CSSProperties}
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
              </div>
            </div>
            {showMicrophoneControl ? (
              <div className="mic-option-grid">
                <button
                  type="button"
                  className={snapshot.settings.micMuted ? 'active danger' : ''}
                  aria-pressed={snapshot.settings.micMuted}
                  disabled={!connected || !duplexMicEnabled || pendingAction !== null}
                  onClick={toggleMicMute}
                >
                  <VolumeX size={15} />
                  Mute
                </button>
              </div>
            ) : (
              <div className="audio-secondary-controls">
                <div
                  className={`audio-buffer-control framed-slider ${audioBufferLengthControlDisabled ? 'disabled' : ''}`}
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
            )}
          </section>
          <section className="feature-card test-card">
            <div className="feature-card-title">
              <span className="feature-icon"><IconTestPipe size={20} /></span>
              <div className="title-copy">
                <h3>Testing</h3>
                <p>{showMicrophoneControl ? 'Listen to the controller microphone for five seconds.' : headphones ? 'Play a short sample through the controller headphones.' : 'Play a short sample through the controller speaker.'}</p>
              </div>
            </div>
            <button
              className="primary-action"
              type="button"
              disabled={activeAudioTestUnavailable}
              onClick={showMicrophoneControl ? runTestMic : runTestSpeaker}
            >
              {showMicrophoneControl ? <Mic size={15} /> : <Play size={15} />}
              {showMicrophoneControl
                ? connected && micTestLocked
                  ? 'Live Listening'
                  : connected && micTestError
                    ? 'Retry Mic'
                    : 'Test Mic'
                : connected && speakerTestLocked
                  ? 'Playing Tone'
                  : connected && gameStreamActive
                    ? 'Game Active'
                  : connected && speakerOutputMissing
                      ? headphones ? 'Retry Headphones' : 'Retry Speaker'
                    : headphones ? 'Test Headphones' : 'Test Speaker'}
            </button>
            <button
              className="secondary-action"
              type="button"
              disabled={!activeAudioTestLocked}
              onClick={showMicrophoneControl ? stopMicLiveListen : () => setSpeakerTestLocked(false)}
            >
              <span className="stop-glyph" aria-hidden="true" />
              Stop Test
            </button>
            <div className="feature-status test-status audio-test-status">
              <span className={`status-badge ${activeAudioTestStatusTone}`} title={activeAudioTestStatusLabel}>
                <span className={`dot ${activeAudioTestStatusTone}`} />
                <strong>{activeAudioTestStatusLabel}</strong>
              </span>
              <span className={`status-badge ${audioPathTone}`} title={audioPathTooltip}>
                <span className={`dot ${audioPathTone}`} />
                <strong>{audioPathLabel}</strong>
              </span>
            </div>
          </section>
        </div>
    </div>
  );
}
