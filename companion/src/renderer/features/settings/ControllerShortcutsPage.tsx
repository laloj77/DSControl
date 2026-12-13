import type { ReactNode } from 'react';
import { IconKeyboard } from '@tabler/icons-react';
import { ShortcutSettings } from './ControllerBridgeSettings';
import type { SettingsController } from './use-settings-controller';

export interface ControllerShortcutsPageProps {
  readonly active: boolean;
  readonly navigation: ReactNode;
  readonly settings: SettingsController;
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
      <div className="feature-heading studio-feature-heading">
        <div className="studio-heading-copy">
          <span className="feature-icon icon-medium" aria-hidden="true">
            <IconKeyboard size={20} />
          </span>
          <div>
            <h2>Shortcuts</h2>
            <p>Controller button combinations for quick actions.</p>
          </div>
        </div>
      </div>
      <div className="feature-card-grid">
        <section className="feature-card">
          <div className="settings-list">
            <ShortcutSettings
              model={settings.model}
              actions={settings.actions}
              matchingSettingIds={null}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
