import { ControllerDevicesPage } from './ControllerDevicesPage';
import type { DevicesController } from './use-devices-controller';
import type { SettingsController } from '../settings/use-settings-controller';

export interface DevicesPageProps {
  readonly active: boolean;
  readonly controller: DevicesController;
  readonly settings?: SettingsController;
  readonly pendingAction: string | null;
}

export function DevicesPage({ active, controller, settings, pendingAction }: DevicesPageProps) {
  return (
    <ControllerDevicesPage
      active={active}
      model={controller.model}
      settings={settings}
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
