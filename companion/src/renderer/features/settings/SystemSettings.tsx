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
import { LastRestartRow } from './LastRestartRow';

export const DS5_BRIDGE_GITHUB_URL = 'https://github.com/laloj77/DSControl';
export const DS5_BRIDGE_DISCORD_URL = 'https://discord.gg/By5jhh73wr';

export function FirmwareSettings({ model, actions, matchingSettingIds }: SettingsCategoryProps) {
  const { pendingAction } = model;
  return <>
    <h3 className="settings-menu-section-label">Firmware</h3>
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
  const firmwareVersion = model.bridgeHealth.firmwareVersion;
  const versionText = firmwareVersion
    ? `App v${model.appVersion} · Firmware v${firmwareVersion}`
    : model.bridgeHealth.firmwareUpdateRequired
      ? `App v${model.appVersion} · Firmware update required`
      : `App v${model.appVersion} · Firmware not connected`;
  return <>
    <SearchableSetting id="version" matchingSettingIds={matchingSettingIds}>
      <div className="settings-menu-row">
        <div className="settings-menu-copy">
          <strong>Version</strong>
          <span>{`DSControl v${model.appVersion || '0.1.0'}`}</span>
        </div>
      </div>
    </SearchableSetting>
    <SearchableSetting id="github" matchingSettingIds={matchingSettingIds}>
      <button type="button" className="settings-menu-link-row" onClick={() => actions.openExternal(DS5_BRIDGE_GITHUB_URL)}>
        <span className="settings-menu-link-icon" aria-hidden="true"><IconBrandGithub size={18} /></span>
        <span className="settings-menu-link-copy">
          <strong>GitHub</strong>
          <span>laloj77/DSControl</span>
        </span>
        <IconChevronRight className="settings-menu-link-chevron" size={16} aria-hidden="true" />
      </button>
    </SearchableSetting>
  </>;
}
