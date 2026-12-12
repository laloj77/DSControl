import { IconMoon, IconSun } from '@tabler/icons-react';
import { CustomSelect } from '../../components/CustomSelect';
import { useLocalization } from '../../common/localization';
import { UI_SCALE_PERCENTS, UI_TEXT_SCALE_PERCENTS, type UiScalePercent, type UiTextScalePercent } from '@shared/types';
import { UI_THEME_OPTIONS } from '../../ui-themes';
import { createLanguageOptionAriaLabel, renderLanguageOption } from './LanguageSelectOption';
import { ToggleRow } from './SettingsToggleRow';
import { renderThemeOption } from './ThemeOption';
import { SearchableSetting, SettingsGroupLabel, type SettingsCategoryProps } from './SettingsCategoryContentSupport';

export const SETTINGS_UI_SCALE_OPTIONS: Array<[string, UiScalePercent]> = UI_SCALE_PERCENTS.map((value) => [`${value}%`, value]);
export const SETTINGS_UI_TEXT_SCALE_OPTIONS: Array<[string, UiTextScalePercent]> = UI_TEXT_SCALE_PERCENTS.map((value) => [`${value}%`, value]);

export function GeneralSettings({ model, actions, matchingSettingIds }: SettingsCategoryProps) {
  const localization = useLocalization();
  const { settings } = model;
  return <>
    <SearchableSetting id="launch-startup" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Launch at Startup"
        checked={settings.launchAtStartupEnabled}
        disabled={model.busy}
        onToggle={actions.toggleLaunchAtStartup}
      />
    </SearchableSetting>
    <SearchableSetting id="language" matchingSettingIds={matchingSettingIds}>
      <div className={`settings-menu-row ${model.focusTarget === 'language' ? 'settings-menu-row-highlight' : ''}`}>
        <div className="settings-menu-copy">
          <strong>Language</strong>
        </div>
        <CustomSelect
          value={localization.preference}
          options={localization.options}
          className="settings-theme-select settings-language-select"
          floatingMenu
          floatingMenuFitContent
          floatingMenuAlign="end"
          showSelectedCheck={false}
          ariaLabel="Application language"
          disabled={model.busy}
          renderValue={renderLanguageOption}
          renderOption={renderLanguageOption}
          getOptionAriaLabel={createLanguageOptionAriaLabel(localization.translate('AI-translated'))}
          onChange={actions.setLocale}
        />
      </div>
    </SearchableSetting>
  </>;
}

export function SystemTraySettings({ model, actions, matchingSettingIds }: SettingsCategoryProps) {
  return <>
    <SearchableSetting id="battery-tray" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Battery Tray Icon"
        checked={model.settings.showBatteryPercentTrayIcon}
        disabled={model.busy}
        onToggle={actions.toggleBatteryTrayIcon}
      />
    </SearchableSetting>
    <SearchableSetting id="close-button-quits" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Quit on Close"
        checked={model.settings.closeButtonQuits}
        disabled={model.busy}
        onToggle={actions.toggleCloseButtonQuits}
      />
    </SearchableSetting>
  </>;
}

export function AppearanceSettings({ model, actions, matchingSettingIds }: SettingsCategoryProps) {
  const { settings } = model;
  return <>
    <h3 className="settings-menu-section-label">Appearance</h3>
    <SearchableSetting id="ui-scale" matchingSettingIds={matchingSettingIds}>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>UI Scale</strong>
        </div>
        <CustomSelect
          value={settings.uiScalePercent}
          options={SETTINGS_UI_SCALE_OPTIONS}
          className="settings-scale-select"
          floatingMenu
          floatingMenuAlign="end"
          showSelectedCheck={false}
          ariaLabel="UI scale"
          disabled={model.busy}
          onChange={actions.setUiScale}
        />
      </div>
    </SearchableSetting>
    <SearchableSetting id="text-scale" matchingSettingIds={matchingSettingIds}>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Text Scale</strong>
        </div>
        <CustomSelect
          value={settings.uiTextScalePercent}
          options={SETTINGS_UI_TEXT_SCALE_OPTIONS}
          className="settings-scale-select"
          floatingMenu
          floatingMenuAlign="end"
          showSelectedCheck={false}
          ariaLabel="UI text scale"
          disabled={model.busy}
          onChange={actions.setTextScale}
        />
      </div>
    </SearchableSetting>
    <SearchableSetting id="theme" matchingSettingIds={matchingSettingIds}>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Theme</strong>
        </div>
        <div className="pico-firmware-dual-action" role="group" aria-label="UI theme">
          <button
            type="button"
            className={`heading-action ${settings.uiThemePreset === 'light' ? 'active' : ''}`}
            aria-label="Light theme"
            aria-pressed={settings.uiThemePreset === 'light'}
            disabled={model.busy}
            onClick={() => actions.setTheme('light')}
          >
            <IconSun size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`heading-action ${settings.uiThemePreset !== 'light' ? 'active' : ''}`}
            aria-label="Dark theme"
            aria-pressed={settings.uiThemePreset !== 'light'}
            disabled={model.busy}
            onClick={() => actions.setTheme('dark')}
          >
            <IconMoon size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </SearchableSetting>
    <SearchableSetting id="theme-neon" matchingSettingIds={matchingSettingIds}>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Neon</strong>
        </div>
        <div className="pico-firmware-dual-action" role="group" aria-label="Neon themes">
          <button
            type="button"
            className={`heading-action ${settings.uiThemePreset === 'neon-cyan' ? 'active' : ''}`}
            disabled={model.busy}
            onClick={() => actions.setTheme('neon-cyan')}
          >
            Cyan
          </button>
          <button
            type="button"
            className={`heading-action ${settings.uiThemePreset === 'neon-magenta' ? 'active' : ''}`}
            disabled={model.busy}
            onClick={() => actions.setTheme('neon-magenta')}
          >
            Magenta
          </button>
          <button
            type="button"
            className={`heading-action ${settings.uiThemePreset === 'neon-violet' ? 'active' : ''}`}
            disabled={model.busy}
            onClick={() => actions.setTheme('neon-violet')}
          >
            Violet
          </button>
          <button
            type="button"
            className={`heading-action ${settings.uiThemePreset === 'neon-pulse' ? 'active' : ''}`}
            disabled={model.busy}
            onClick={() => actions.setTheme('neon-pulse')}
          >
            Pulse
          </button>
        </div>
      </div>
    </SearchableSetting>
  </>;
}

export function NotificationSettings({ model, actions, matchingSettingIds }: SettingsCategoryProps) {
  const { settings } = model;
  return <>
    <SearchableSetting id="controller-notifications" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Controller Status"
        checked={settings.notifyControllerConnection}
        disabled={model.busy}
        onToggle={actions.toggleControllerNotifications}
      />
    </SearchableSetting>
    <SearchableSetting id="low-battery-notifications" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Low Battery"
        checked={settings.notifyLowBattery}
        disabled={model.busy}
        onToggle={actions.toggleLowBatteryNotifications}
      />
    </SearchableSetting>
    <SearchableSetting id="persona-notifications" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Host Controller Switch"
        checked={settings.notifyPersonaChange}
        disabled={model.busy}
        onToggle={actions.togglePersonaNotifications}
      />
    </SearchableSetting>
    <SearchableSetting id="mic-mute-notifications" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Mic Mute"
        checked={settings.notifyMicMute}
        disabled={model.busy}
        onToggle={actions.toggleMicMuteNotifications}
      />
    </SearchableSetting>
  </>;
}
