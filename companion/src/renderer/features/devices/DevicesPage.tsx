import { ControllerDevicesPage } from './ControllerDevicesPage';
import type { DevicesController } from './use-devices-controller';
import type { SettingsController } from '../settings/use-settings-controller';
import type { SystemController } from '../system-controls/use-system-controller';
import type { BridgeSnapshot } from '@shared/types';

export interface DevicesPageProps {
  readonly active: boolean;
  readonly controller: DevicesController;
  readonly settings?: SettingsController;
  readonly system?: SystemController;
  readonly snapshot?: BridgeSnapshot;
  readonly connected?: boolean;
  readonly pendingAction: string | null;
}

export function DevicesPage({ active, controller, settings, system, snapshot, connected, pendingAction }: DevicesPageProps) {
  return (
    <ControllerDevicesPage
      active={active}
      model={controller.model}
      settings={settings}
      system={system}
      snapshot={snapshot}
      connected={connected}
      openMenuKey={controller.openMenuKey}
      renameDialog={controller.renameDialog}
      forgetDialog={controller.forgetDialog}
      pendingAction={pendingAction}
      actionError={controller.actionError}
      onStartPairing={() => void controller.startPairing()}
      onToggleMenu={controller.toggleMenu}
      onOpenRename={controller.openRename}
      onUpdateRename={controller.updateRename}
      onCloseRename={controller.closeRename}
      onConfirmRename={controller.confirmRename}
      onOpenForgetAll={controller.openForgetAll}
      onOpenForgetOne={controller.openForgetOne}
      onCloseForget={controller.closeForget}
      onConfirmForget={() => void controller.confirmForget()}
    />
  );
}
