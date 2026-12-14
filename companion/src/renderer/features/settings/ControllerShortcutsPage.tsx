import type { ReactNode } from 'react';
import { ShortcutSettings } from './ControllerBridgeSettings';
import type { SettingsController } from './use-settings-controller';

export interface ControllerShortcutsCardProps {
  readonly settings: SettingsController;
}

export interface ControllerShortcutsPageProps extends ControllerShortcutsCardProps {
  readonly active: boolean;
  readonly navigation: ReactNode;
}

export function ControllerShortcutsPage({ active, navigation, settings }: ControllerShortcutsPageProps) {
  return (
    <div
      className={`control-page shortcuts-page ${active ? 'active' : ''}`}
      role="tabpanel"
      id="control-panel-shortcuts"
      aria-labelledby="control-tab-dualsense"
      aria-hidden={!active}
    >
      {navigation}
      <div className="feature-card-grid">
        <ControllerShortcutsCard settings={settings} />
      </div>
    </div>
  );
}

export function ControllerShortcutsCard({ settings }: ControllerShortcutsCardProps) {
  return (
        <section className="feature-card shortcuts-compact-card">
          <div className="settings-list">
            <ShortcutSettings
              model={settings.model}
              actions={settings.actions}
              matchingSettingIds={null}
            />
          </div>
        </section>
  );
}
