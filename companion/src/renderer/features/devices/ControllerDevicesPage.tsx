import {
  IconPencil as Pencil,
  IconScan,
  IconTrash as Trash2,
  IconX as X
} from '@tabler/icons-react';
import { playStationControllerArt } from '../../common/playstation-controller-art';
import type { DevicesModel } from './controller-devices';
import { ConnectionPowerSettings } from '../settings/ControllerBridgeSettings';
import { FirmwareSettings } from '../settings/SystemSettings';
import type { SettingsController } from '../settings/use-settings-controller';
import { SystemDeviceCard } from '../system-controls/SystemPage';
import type { SystemController } from '../system-controls/use-system-controller';
import type { BridgeSnapshot } from '@shared/types';

export interface ControllerDeviceRenameDialog {
  key: string;
  title: string;
  value: string;
}

export type ControllerDeviceForgetDialog =
  | { kind: 'all' }
  | {
      kind: 'controller';
      key: string;
      title: string;
      bluetoothAddress: string;
    };

export interface ControllerDevicesPageProps {
  active: boolean;
  model: DevicesModel;
  openMenuKey: string | null;
  renameDialog: ControllerDeviceRenameDialog | null;
  forgetDialog: ControllerDeviceForgetDialog | null;
  pendingAction: string | null;
  actionError: string | null;
  onStartPairing(): void;
  onToggleMenu(key: string): void;
  onOpenRename(key: string): void;
  onUpdateRename(value: string): void;
  onCloseRename(): void;
  onConfirmRename(): void;
  onOpenForgetAll(): void;
  onOpenForgetOne(key: string): void;
  onCloseForget(): void;
  onConfirmForget(): void;
}

export function ControllerDevicesPage({
  active,
  model,
  settings,
  system,
  snapshot,
  connected,
  openMenuKey,
  renameDialog,
  forgetDialog,
  pendingAction,
  actionError,
  onStartPairing,
  onToggleMenu,
  onOpenRename,
  onUpdateRename,
  onCloseRename,
  onConfirmRename,
  onOpenForgetAll,
  onOpenForgetOne,
  onCloseForget,
  onConfirmForget
}: ControllerDevicesPageProps) {
  const forgetting = pendingAction === 'controller-forget-all'
    || pendingAction === 'controller-forget-one';

  return (
    <>
      <div
        className={`control-page devices-page ${active ? 'active' : ''}`}
        role="tabpanel"
        id="control-panel-devices"
        aria-labelledby="control-tab-devices"
        aria-hidden={!active}
      >
        <div className="devices-actions">
          <div className="devices-action-strip" aria-label="Controller pairing actions">
            <button
              className="primary-action"
              type="button"
              disabled={model.pairingAction.disabled}
              title={model.pairingAction.title}
              onClick={onStartPairing}
            >
              <IconScan size={16} />
              {model.pairingAction.label}
            </button>
            <button
              className="secondary-action devices-danger-action"
              type="button"
              disabled={model.forgetAllAction.disabled}
              title={model.forgetAllAction.title}
              onClick={onOpenForgetAll}
            >
              <Trash2 size={16} />
              {model.forgetAllAction.label}
            </button>
          </div>
          {actionError && !forgetDialog && (
            <div className="devices-action-error" role="alert">
              {actionError}
            </div>
          )}
        </div>

        <div className="trusted-device-scroll" aria-label="Controller devices">
          <div className="trusted-device-grid">
            {model.cards.length > 0 ? (
              model.cards.map((device) => (
                <section
                  key={device.key}
                  className={`trusted-device-card ${device.tone}`}
                  aria-label={device.title}
                >
                  <div className="trusted-device-inline-actions" style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 5 }}>
                    <button
                      className="trusted-device-menu-button"
                      style={{ position: 'static', width: 22, height: 22 }}
                      type="button"
                      title="Rename"
                      aria-label="Rename"
                      onClick={() => onOpenRename(device.key)}
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      className="trusted-device-menu-button danger"
                      style={{ position: 'static', width: 22, height: 22 }}
                      type="button"
                      disabled={device.forgetDisabled}
                      title={device.forgetTitle}
                      aria-label="Delete"
                      onClick={() => onOpenForgetOne(device.key)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="trusted-device-copy">
                    <span className="trusted-device-slot">{device.label}</span>
                    <h3>{device.title}</h3>
                    <div className="trusted-device-meta-list">
                      {device.infoRows.map((row) => (
                        <div className="trusted-device-meta-row" key={row.id}>
                          <span>{row.label}</span>
                          <strong>{row.value}</strong>
                        </div>
                      ))}
                    </div>
                    {system && snapshot && (
                      <div style={{ marginTop: 10 }}>
                        <SystemDeviceCard
                          active={active}
                          controller={system}
                          snapshot={snapshot}
                          connected={Boolean(connected)}
                          pendingAction={pendingAction}
                          hideModeTabs
                        />
                      </div>
                    )}
                  </div>
                  <div className="trusted-device-art" aria-hidden="true">
                    <img
                      className={`playstation-controller-art ${playStationControllerArt(device.controllerType).variant}`}
                      src={playStationControllerArt(device.controllerType).source}
                      alt=""
                    />
                  </div>
                  {settings && (
                    <div className="trusted-device-power-settings">
                      <ConnectionPowerSettings
                        model={settings.model}
                        actions={settings.actions}
                        matchingSettingIds={null}
                      />
                    </div>
                  )}
                </section>
              ))
            ) : (
              <div className="trusted-device-empty">
                <h3>No controller history</h3>
                <p>{model.emptyStatus}</p>
              </div>
            )}
            {settings ? (
              <div className="devices-right-column" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
                <section className="feature-card">
                  <div className="settings-list">
                    <FirmwareSettings
                      model={settings.model}
                      actions={settings.actions}
                      matchingSettingIds={null}
                    />
                  </div>
                </section>
              </div>
            ) : null}
          </div>
          <span className="trusted-device-scroll-fade" aria-hidden="true" />
        </div>
      </div>

      {forgetDialog && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={onCloseForget}
        >
          <form
            className="settings-menu bridge-settings-modal controller-forget-modal"
            role="dialog"
            aria-modal="true"
            aria-label={forgetDialog.kind === 'all' ? 'Forget controllers' : 'Delete controller'}
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              onConfirmForget();
            }}
          >
            <div className="settings-menu-heading bridge-settings-modal-heading">
              <div className="modal-heading-copy">
                <Trash2 size={16} />
                <span>{forgetDialog.kind === 'all' ? 'Forget Controllers' : 'Delete Controller'}</span>
              </div>
              <button
                className="modal-close-button"
                type="button"
                aria-label="Close controller forget dialog"
                disabled={forgetting}
                onClick={onCloseForget}
              >
                <X size={16} />
              </button>
            </div>
            <div className="device-cleanup-copy">
              {forgetDialog.kind === 'all' ? (
                <>
                  <p>Forget every controller stored on the bridge?</p>
                  <p>The Pico will clear known controller pairings and return to pairing mode.</p>
                </>
              ) : (
                <>
                  <p>Delete {forgetDialog.title} from the Pico?</p>
                  <p>
                    This removes only this controller pairing from the bridge. The controller will
                    need to pair again before it can reconnect.
                  </p>
                </>
              )}
              {actionError && (
                <div className="device-cleanup-alert bad" role="alert">
                  {actionError}
                </div>
              )}
            </div>
            <div className="remap-profile-dialog-actions">
              <button
                type="button"
                className="secondary-action"
                disabled={forgetting}
                onClick={onCloseForget}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-action danger"
                disabled={pendingAction !== null || !model.bridgeConnected}
              >
                {forgetting
                  ? 'Forgetting...'
                  : forgetDialog.kind === 'all'
                    ? 'Forget Controllers'
                    : 'Delete Controller'}
              </button>
            </div>
          </form>
        </div>
      )}

      {renameDialog && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={onCloseRename}
        >
          <form
            className="settings-menu bridge-settings-modal controller-forget-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Rename controller"
            onMouseDown={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              onConfirmRename();
            }}
          >
            <div className="settings-menu-heading bridge-settings-modal-heading">
              <div className="modal-heading-copy">
                <Pencil size={16} />
                <span>Rename Controller</span>
              </div>
              <button
                className="modal-close-button"
                type="button"
                aria-label="Close controller rename dialog"
                onClick={onCloseRename}
              >
                <X size={16} />
              </button>
            </div>
            <label className="remap-profile-name-field">
              Controller name
              <input
                type="text"
                value={renameDialog.value}
                maxLength={40}
                autoFocus
                onChange={(event) => onUpdateRename(event.currentTarget.value)}
              />
            </label>
            <div className="remap-profile-dialog-actions">
              <button
                type="button"
                className="secondary-action"
                onClick={onCloseRename}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-action"
                disabled={renameDialog.value.trim().length === 0}
              >
                Rename
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
