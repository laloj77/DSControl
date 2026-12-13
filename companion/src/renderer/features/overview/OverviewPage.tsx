import { useEffect, useState, type CSSProperties } from 'react';
import {
  IconActivity as Activity,
  IconAdjustmentsSpark,
  IconBatteryEco,
  IconBell as Bell,
  IconBinary,
  IconBluetooth,
  IconBolt as Zap,
  IconBrandXbox,
  IconSunHigh,
  IconCheck,
  IconDeviceGamepad2,
  IconDeviceGamepad3,
  IconGripVertical,
  IconPencil,
  IconPlus,
  IconReplace,
  IconRotateClockwise,
  IconSettings,
  IconTrash,
  IconViewfinder,
  IconVolume as Volume2,
  IconZzz
} from '@tabler/icons-react';
import type { BridgeSnapshot } from '@shared/types';
import playStationLogoUrl from '@product-assets/brand/playstation-logo.svg';
import dpadDownGlyphUrl from '@product-assets/glyphs/ps5-buttons-outline-white/svg/D-Pad Down.svg';
import dpadUpGlyphUrl from '@product-assets/glyphs/ps5-buttons-outline-white/svg/D-Pad Up.svg';
import psHomeGlyphUrl from '@product-assets/glyphs/ps5-buttons-outline-white/svg/Home.svg';
import triangleGlyphUrl from '@product-assets/glyphs/ps5-buttons-outline-white/svg/Triangle.svg';
import { CONTROLLER_POWER_SAVING_CAP_PERCENT } from '../../common/controller-power-saving';
import { HOST_PERSONA_ABBREVIATIONS, HOST_PERSONA_OPTIONS } from '../../common/host-persona';
import { PERCENT_SLIDER_TICKS } from '../../common/slider-ticks';
import type { ControllerAudioController } from '../controller-audio';
import { MIC_VOLUME_STEP, SPEAKER_VOLUME_STEP, snapMicVolume, snapSpeakerVolume } from '../controller-audio/model';
import type { ControllerFeedbackController } from '../controller-feedback/use-controller-feedback-controller';
import { HAPTICS_STEP, snapHapticsValue } from '../controller-feedback/model';
import type { ControllerLightingController } from '../controller-lighting';
import { LIGHTBAR_BRIGHTNESS_STEP, snapLightbarBrightness } from '../controller-lighting/model';
import type { SettingsFocusTarget } from '../settings/settings-navigation';
import type { ControlTab } from '../shell/control-tabs';
import type { ShellNotificationFocusTarget } from '../shell/ShellNotifications';
import type { SystemController } from '../system-controls/use-system-controller';
import {
  ALL_DASHBOARD_MODULES,
  DEFAULT_DASHBOARD_MODULES,
  useDashboardModules,
  type DashboardModuleId
} from './dashboard-pins';
import { IconHapticsController } from '../../common/icons/IconHapticsController';
import { overviewStatus } from './model';
import { OverviewRangeRow } from './OverviewRangeRow';
import type { OverviewController } from './use-overview-controller';

export interface OverviewPageProps {
  readonly active: boolean;
  readonly snapshot: BridgeSnapshot;
  readonly connected: boolean;
  readonly pendingAction: string | null;
  readonly overview: OverviewController;
  readonly feedback: ControllerFeedbackController;
  readonly audio: ControllerAudioController;
  readonly lighting: ControllerLightingController;
  readonly system: SystemController;
  readonly onOpenPage: (tab: ControlTab) => void;
  readonly onSettingsFocusRequest: (target: SettingsFocusTarget) => void;
  readonly onNotificationFocusRequest: (target: ShellNotificationFocusTarget) => void;
}

/** Status cards, quick actions and sliders, and the active settings summary. */
export function OverviewPage({
  active,
  snapshot,
  connected,
  pendingAction,
  overview,
  feedback,
  audio,
  lighting,
  system,
  onOpenPage,
  onSettingsFocusRequest,
  onNotificationFocusRequest
}: OverviewPageProps) {
  const { controllerPowerSavingActive } = feedback;
  const status = overviewStatus(snapshot, { controllerPowerSavingActive });
  const speakerVolumeSupported = Boolean(snapshot.status?.firmwareFlags.speakerVolumeControl);
  const lightbarSupported = Boolean(snapshot.status?.firmwareFlags.lightbarControl);
  const lightbarSliderMax = controllerPowerSavingActive ? CONTROLLER_POWER_SAVING_CAP_PERCENT : 100;

  const [modules, setModules] = useDashboardModules();
  const [editing, setEditing] = useState(false);
  const [draggedId, setDraggedId] = useState<DashboardModuleId | null>(null);

  const removeModule = (id: DashboardModuleId) => {
    setModules((prev) => prev.filter((item) => item !== id));
  };

  const addModule = (id: DashboardModuleId) => {
    setModules((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleDragEnter = (targetId: DashboardModuleId) => {
    if (!editing || !draggedId || draggedId === targetId) return;
    setModules((prev) => {
      const from = prev.indexOf(draggedId);
      const to = prev.indexOf(targetId);
      if (from === -1 || to === -1) return prev;
      const copy = [...prev];
      const [item] = copy.splice(from, 1);
      copy.splice(to, 0, item);
      return copy;
    });
  };

  const availableToAdd = ALL_DASHBOARD_MODULES.filter((m) => !modules.includes(m.id));

  const renderModuleCard = (id: DashboardModuleId) => {
    switch (id) {
      case 'connection':
        return {
          target: 'system' as ControlTab,
          icon: <Activity size={18} />,
          title: 'Connection',
          fields: (
            <>
              <div>
                <span>USB</span>
                <strong className={status.connectionStatus === 'Stable' ? 'success-value' : ''}>
                  {status.connectionStatus}
                </strong>
              </div>
              <div>
                <span>Polling Rate</span>
                <strong>{status.pollingRateLabel}</strong>
              </div>
            </>
          )
        };
      case 'audio':
        return {
          target: 'audio' as ControlTab,
          icon: <Volume2 size={18} />,
          title: 'Audio',
          fields: (
            <>
              <div>
                <span>Route</span>
                <strong>{status.audioOutputLabel}</strong>
              </div>
              <div>
                <span>Volume</span>
                <strong>{`${audio.speakerVolumeValue}%`}</strong>
              </div>
            </>
          )
        };
      case 'wireless':
        return {
          target: 'system' as ControlTab,
          icon: <IconBluetooth size={18} />,
          title: 'Wireless',
          fields: (
            <>
              <div>
                <span>Signal</span>
                <strong className={`signal-value ${status.signalTone}`} title={status.signalTitle}>
                  {status.signalLabel}
                </strong>
              </div>
              <div>
                <span>Firmware</span>
                <strong>{status.firmwareLabel}</strong>
              </div>
            </>
          )
        };
      case 'haptics':
        return {
          target: 'haptics' as ControlTab,
          icon: <IconHapticsController size={18} />,
          title: 'Haptics',
          fields: (
            <>
              <div>
                <span>Status</span>
                <button
                  type="button"
                  className="overview-inline-edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    void window.bridge.setHapticsEnabled(!snapshot.settings.hapticsEnabled);
                  }}
                >
                  {snapshot.settings.hapticsEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <div>
                <span>Intensity</span>
                <strong>{`${feedback.hapticsValue}%`}</strong>
              </div>
            </>
          )
        };
      case 'triggers':
        return {
          target: 'triggers' as ControlTab,
          icon: <IconDeviceGamepad2 size={18} />,
          title: 'Adaptive Triggers',
          fields: (
            <>
              <div>
                <span>L2</span>
                <strong>{snapshot.settings.triggerEffects?.left?.mode ?? 'off'}</strong>
              </div>
              <div>
                <span>R2</span>
                <strong>{snapshot.settings.triggerEffects?.right?.mode ?? 'off'}</strong>
              </div>
            </>
          )
        };
      case 'lighting':
        return {
          target: 'lighting' as ControlTab,
          icon: <IconSunHigh size={18} />,
          title: 'Lighting',
          fields: (
            <>
              <div>
                <span>Brightness</span>
                <strong>{`${lighting.brightnessValue}%`}</strong>
              </div>
              <div>
                <span>Player LEDs</span>
                <button
                  type="button"
                  className="overview-inline-edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    void window.bridge.setPlayerSlotLedEnabled(!snapshot.settings.playerSlotLedEnabled);
                  }}
                >
                  {snapshot.settings.playerSlotLedEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </>
          )
        };
      case 'deadzones':
        return {
          target: 'deadzones' as ControlTab,
          icon: <IconViewfinder size={18} />,
          title: 'Stick Deadzones',
          fields: (
            <>
              <div>
                <span>Left</span>
                <strong>{`${snapshot.settings.stickDeadzones?.left ?? 0}%`}</strong>
              </div>
              <div>
                <span>Right</span>
                <strong>{`${snapshot.settings.stickDeadzones?.right ?? 0}%`}</strong>
              </div>
            </>
          )
        };
      case 'remapping':
        return {
          target: 'remapping' as ControlTab,
          icon: <IconDeviceGamepad3 size={18} />,
          title: 'Button Remapping',
          fields: (
            <>
              <div>
                <span>Profile</span>
                <strong>{snapshot.settings.activeButtonRemappingProfileId ? 'Custom' : 'Default'}</strong>
              </div>
              <div>
                <span>Status</span>
                <button
                  type="button"
                  className="overview-inline-edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    void window.bridge.setButtonRemappingEnabled(!snapshot.settings.buttonRemappingEnabled);
                  }}
                >
                  {snapshot.settings.buttonRemappingEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </>
          )
        };
      case 'chords':
        return {
          target: 'chords' as ControlTab,
          icon: <IconReplace size={18} />,
          title: 'Chords',
          fields: (
            <>
              <div>
                <span>Functions</span>
                <strong>{String(snapshot.settings.chordFunctions.length)}</strong>
              </div>
              <div>
                <span>Status</span>
                <button
                  type="button"
                  className="overview-inline-edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    void window.bridge.setChordsEnabled(!snapshot.settings.chordsEnabled);
                  }}
                >
                  {snapshot.settings.chordsEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </>
          )
        };
      case 'settings': {
        const themeMode = snapshot.settings.themeMode ?? 'dark';
        const themeLabel = themeMode === 'light' ? 'Light' : themeMode === 'system' ? 'System' : 'Dark';
        const nextTheme = themeMode === 'light' ? 'dark' : 'light';
        const langs = ['auto', 'en', 'es-ES', 'es-419', 'fr', 'it', 'pt-BR', 'pl', 'ko', 'zh-Hans'] as const;
        const currentLang = (snapshot.settings as { language?: string }).language ?? 'auto';
        const nextLang = langs[(langs.indexOf(currentLang as typeof langs[number]) + 1) % langs.length];
        return {
          target: 'settings' as ControlTab,
          icon: <IconSettings size={18} />,
          title: 'Settings',
          fields: (
            <>
              <div>
                <span>Language</span>
                <button
                  type="button"
                  className="overview-inline-edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    void window.bridge.setLanguage(nextLang as never);
                  }}
                >
                  {currentLang.toUpperCase()}
                </button>
              </div>
              <div>
                <span>Theme</span>
                <button
                  type="button"
                  className="overview-inline-edit-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    void window.bridge.setThemeMode(nextTheme);
                  }}
                >
                  {themeLabel}
                </button>
              </div>
            </>
          )
        };
      }
    }
  };

  return (
    <div
      className={`control-page overview-page ${active ? 'active' : ''} ${editing ? 'editing' : ''}`}
      role="tabpanel"
      id="control-panel-overview"
      aria-labelledby="control-tab-overview"
      aria-hidden={!active}
    >
      <div className="overview-customize-bar">
        {editing && (
          <button
            type="button"
            className="overview-customize-btn"
            onClick={() => setModules([...DEFAULT_DASHBOARD_MODULES])}
            title="Reset"
          >
            <IconRotateClockwise size={14} />
            <span>Reset</span>
          </button>
        )}
        <button
          type="button"
          className={`overview-customize-btn ${editing ? 'active' : ''}`}
          onClick={() => setEditing((v) => !v)}
          title={editing ? 'Done' : 'Edit'}
        >
          {editing ? <IconCheck size={14} /> : <IconPencil size={14} />}
          <span>{editing ? 'Done' : 'Edit'}</span>
        </button>
      </div>

      <div className="overview-card-grid">
        {modules.map((id) => {
          const card = renderModuleCard(id);
          return (
            <div
              key={id}
              className={`overview-card-wrap ${draggedId === id ? 'dragging' : ''}`}
              draggable={editing}
              onDragStart={() => setDraggedId(id)}
              onDragEnter={() => handleDragEnter(id)}
              onDragOver={(e) => {
                if (editing) e.preventDefault();
              }}
              onDrop={() => setDraggedId(null)}
              onDragEnd={() => setDraggedId(null)}
            >
              {editing && (
                <div className="overview-card-edit-controls">
                  <span className="overview-drag-handle" aria-hidden="true">
                    <IconGripVertical size={13} />
                  </span>
                  <div className="overview-card-edit-actions">
                    <button
                      type="button"
                      className="overview-mini-btn danger"
                      onClick={() => removeModule(id)}
                      aria-label="Remove"
                    >
                      <IconTrash size={13} />
                    </button>
                  </div>
                </div>
              )}
              <button
                className="overview-card"
                type="button"
                onClick={() => {
                  if (!editing) onOpenPage(card.target);
                }}
              >
                <div className="overview-card-title">
                  <span className="feature-icon overview-icon">{card.icon}</span>
                  <h3>{card.title}</h3>
                </div>
                <div className="overview-fields">
                  {card.fields}
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {editing && availableToAdd.length > 0 && (
        <div className="overview-add-tray" aria-label="Add module">
          {availableToAdd.map((item) => (
            <button
              key={item.id}
              type="button"
              className="overview-add-chip"
              onClick={() => addModule(item.id)}
            >
              <IconPlus size={13} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="overview-control-grid">
        <section className="overview-control-panel overview-quick-actions" aria-label="Quick actions">
          <div className="overview-panel-heading">
            <span className="feature-icon overview-icon"><Zap size={18} /></span>
            <div>
              <h3>Quick Actions</h3>
            </div>
          </div>
          <div className="overview-persona-grid" aria-label="Host controller persona">
            {HOST_PERSONA_OPTIONS.map(([label, mode]) => {
              const selected = status.hostPersonaMode === mode;
              const disabled = !system.hostPersonaSwitchAvailable
                || (!system.supportedHostPersonaModes.includes(mode) && !selected);
              return (
                <button
                  key={mode}
                  type="button"
                  className={`overview-persona-button persona-${mode} ${selected ? 'active' : ''}`}
                  aria-pressed={selected}
                  aria-label={`Switch to ${label} mode`}
                  disabled={disabled}
                  title={`Switch to ${label} mode`}
                  onClick={() => {
                    if (!selected) {
                      system.setHostPersonaMode(mode);
                    }
                  }}
                >
                  {mode === 'xbox' ? (
                    <IconBrandXbox className="overview-persona-logo" aria-hidden="true" />
                  ) : (
                    <span
                      className="overview-persona-logo playstation"
                      style={{ '--overview-persona-logo-mask': `url("${playStationLogoUrl}")` } as CSSProperties}
                      aria-hidden="true"
                    />
                  )}
                  <span>{HOST_PERSONA_ABBREVIATIONS[mode]}</span>
                </button>
              );
            })}
          </div>
          {/* Kitsune Input's layout: the personas, then one Sleep Controller row. */}
          <div className="overview-action-grid overview-sleep-row">
            <button
              type="button"
              className={overview.sleepConfirmVisible ? 'confirm' : undefined}
              disabled={overview.sleepUnavailable}
              onClick={overview.sleepController}
            >
              <IconZzz size={15} />
              {overview.sleepConfirmVisible ? 'Confirm Sleep' : 'Sleep Controller'}
            </button>
          </div>
        </section>

        <section className="overview-control-panel overview-sliders" aria-label="Quick controls">
          <div className="overview-panel-heading">
            <span className="feature-icon overview-icon"><IconAdjustmentsSpark size={18} /></span>
            <div>
              <h3>Quick Controls</h3>
            </div>
          </div>
          <div className="overview-slider-list">
            <OverviewRangeRow
              label="Haptics"
              value={feedback.hapticsValue}
              max={feedback.hapticsSliderMax}
              step={HAPTICS_STEP}
              disabled={!connected || !snapshot.settings.hapticsEnabled}
              ticks={feedback.hapticsSliderTicks}
              tickMax={feedback.hapticsSliderMax}
              editingRef={feedback.hapticsEditingRef}
              onChange={(value) => feedback.setHapticsValue(snapHapticsValue(value, feedback.hapticsSliderMax))}
              onCommit={() => void feedback.commitHapticsValue()}
            />
            <OverviewRangeRow
              label="Speaker"
              value={audio.speakerVolumeValue}
              max={100}
              step={SPEAKER_VOLUME_STEP}
              disabled={!connected || !speakerVolumeSupported || !snapshot.settings.speakerEnabled || audio.speakerVolumeCommitPending}
              ticks={PERCENT_SLIDER_TICKS}
              tickMax={100}
              editingRef={audio.speakerVolumeEditingRef}
              onChange={(value) => audio.setSpeakerVolumeValue(snapSpeakerVolume(value))}
              onCommit={() => void audio.commitSpeakerVolume()}
            />
            <OverviewRangeRow
              label="Mic"
              value={audio.micVolumeValue}
              max={100}
              step={MIC_VOLUME_STEP}
              disabled={!connected || !audio.duplexMicEnabled || audio.micVolumeCommitPending}
              ticks={PERCENT_SLIDER_TICKS}
              tickMax={100}
              editingRef={audio.micVolumeEditingRef}
              onChange={(value) => audio.setMicVolumeValue(snapMicVolume(value))}
              onCommit={() => void audio.commitMicVolume()}
            />
            <OverviewRangeRow
              label="Lightbar"
              value={lighting.lightbarBrightnessValue}
              max={lightbarSliderMax}
              step={LIGHTBAR_BRIGHTNESS_STEP}
              disabled={!connected || !lightbarSupported || !snapshot.settings.lightbarEnabled || lighting.lightbarCommitPending}
              ticks={PERCENT_SLIDER_TICKS}
              tickMax={100}
              editingRef={lighting.lightbarBrightnessEditingRef}
              onChange={(value) => lighting.setLightbarBrightnessValue(snapLightbarBrightness(value))}
              onCommit={() => void lighting.commitLightbar()}
            />
          </div>
        </section>
      </div>

      <section className="overview-status-panel" aria-label="Active settings summary">
        <div className="overview-status-group">
          <div className="overview-status-heading">
            <IconDeviceGamepad2 size={15} />
            <span>Shortcuts</span>
          </div>
          <div className="overview-chip-row">
            {status.shortcutItems.length > 0 ? (
              status.shortcutItems.map((item) => (
                <button
                  className="overview-chip overview-shortcut-chip active"
                  key={item.id}
                  type="button"
                  onClick={() => onSettingsFocusRequest(item.id === 'sleep' ? 'sleep-shortcut' : 'volume-shortcut')}
                >
                  {item.label}
                  {item.id === 'sleep' ? (
                    <span className="settings-shortcut-tooltip shortcut-glyph-tooltip overview-shortcut-tooltip" role="tooltip">
                      <span>Put controller to sleep with</span>
                      <span className="shortcut-glyph-row" aria-label="PlayStation Home and Triangle">
                        <span className="shortcut-glyph-key">
                          <img src={psHomeGlyphUrl} alt="PlayStation Home" />
                        </span>
                        <span className="shortcut-plus" aria-hidden="true">+</span>
                        <span className="shortcut-glyph-key">
                          <img src={triangleGlyphUrl} alt="Triangle" />
                        </span>
                      </span>
                    </span>
                  ) : (
                    <span className="settings-shortcut-tooltip shortcut-glyph-tooltip overview-shortcut-tooltip" role="tooltip">
                      <span>Controller volume up/down with</span>
                      <span className="shortcut-glyph-row" aria-label="PlayStation Home and D-pad Up or D-pad Down">
                        <span className="shortcut-glyph-key">
                          <img src={psHomeGlyphUrl} alt="PlayStation Home" />
                        </span>
                        <span className="shortcut-plus" aria-hidden="true">+</span>
                        <span className="shortcut-glyph-pair">
                          <span className="shortcut-glyph-key">
                            <img src={dpadUpGlyphUrl} alt="D-pad Up" />
                          </span>
                          <span className="shortcut-glyph-key">
                            <img src={dpadDownGlyphUrl} alt="D-pad Down" />
                          </span>
                        </span>
                      </span>
                    </span>
                  )}
                </button>
              ))
            ) : (
              <button className="overview-chip muted" type="button" onClick={() => onSettingsFocusRequest('shortcuts')}>
                None enabled
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
