import {
  IconBrandDiscord,
  IconBrandGithub,
  IconChevronRight,
  IconRadioactive,
  IconUpload,
  IconUsb
} from '@tabler/icons-react';
import { KITSUNE_INPUT_PURCHASE_URL, KITSUNE_INPUT_URL, KitsuneInputSupportCard } from '../kitsune-promotion';
import { SearchableSetting, type SettingsCategoryProps } from './SettingsCategoryContentSupport';
import { ToggleRow } from './SettingsToggleRow';
import { LastRestartRow } from './LastRestartRow';

export const DS5_BRIDGE_GITHUB_URL = 'https://github.com/laloj77/DSControl';
export const DS5_BRIDGE_DISCORD_URL = 'https://discord.gg/By5jhh73wr';

export function FirmwareSettings({ model, actions, matchingSettingIds }: SettingsCategoryProps) {
  const { pendingAction } = model;
  return <>
    <h3 className="settings-menu-section-label">Firmware</h3>
    <SearchableSetting id="pico-led" matchingSettingIds={matchingSettingIds}>
      <ToggleRow
        label="Bridge LED"
        description="Light the Pico status LED"
        checked={model.settings.ledEnabled}
        disabled={!model.connected || model.busy}
        onToggle={actions.toggleLed}
      />
    </SearchableSetting>
    <SearchableSetting id="pico-tools" matchingSettingIds={matchingSettingIds}>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Erase Pico Flash</strong>
        </div>
        <button type="button" className="heading-action danger" disabled={model.busy} onClick={actions.nukePicoFlash}>
          <IconRadioactive size={14} />
          {pendingAction === 'pico-firmware-nuke' ? 'Nuking…' : 'Nuke'}
        </button>
      </div>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Reboot Pico into UF2 mode</strong>
        </div>
        <button type="button" className="heading-action" disabled={model.busy} onClick={actions.mountPicoBootloader}>
          <IconUsb size={14} />
          {pendingAction === 'pico-firmware-mount' ? 'Mounting…' : 'Mount'}
        </button>
      </div>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Select UF2 firmware</strong>
        </div>
        <button type="button" className="heading-action" disabled={model.busy} onClick={actions.flashPicoFirmware}>
          <IconUpload size={14} />
          {pendingAction === 'pico-firmware-flash' ? 'Flashing…' : 'Flash'}
        </button>
      </div>
      {model.picoFirmware.message ? (
        <span className="pico-firmware-message good" role="status">{model.picoFirmware.message}</span>
      ) : null}
      {model.picoFirmware.error ? (
        <span className="pico-firmware-message bad" role="alert">{model.picoFirmware.error}</span>
      ) : null}
    </SearchableSetting>
    {model.bridgeHealth.resetEvidence ? (
      <SearchableSetting id="last-restart" matchingSettingIds={matchingSettingIds}>
        <LastRestartRow evidence={model.bridgeHealth.resetEvidence} firmwareVersion={model.bridgeHealth.firmwareVersion} />
      </SearchableSetting>
    ) : null}
  </>;
}

export function AboutSettings({ model, actions, matchingSettingIds }: SettingsCategoryProps) {
  return <>
    <SearchableSetting id="version" matchingSettingIds={matchingSettingIds}>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Version</strong>
          <span>{`DSControl v${model.appVersion || '0.1.0'}`}</span>
        </div>
        <button type="button" className="heading-action" onClick={() => actions.openExternal(DS5_BRIDGE_GITHUB_URL)}>
          <IconBrandGithub size={14} aria-hidden="true" />
          GitHub
        </button>
      </div>
    </SearchableSetting>
  </>;
}
