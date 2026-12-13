import { useEffect, useRef, type ComponentType, type ReactNode } from 'react';
import {
  IconArrowLeft, IconBattery3, IconBell, IconSunHigh, IconInfoCircle, IconKeyboard, IconPalette,
  IconSettings, IconTools, IconUsb
} from '@tabler/icons-react';
import { SETTINGS_NAV_GROUPS, SETTINGS_SECTIONS, type SettingsSectionId } from './settings-navigation';
import type { SettingsNavigation } from './use-settings-navigation';
import './settings-sidebar.css';

const SECTION_ICONS = {
  general: IconSettings,
  'connection-power': IconBattery3,
  lights: IconSunHigh,
  shortcuts: IconKeyboard,
  'pc-wake': IconUsb
} satisfies Record<SettingsSectionId, ComponentType<{ readonly size?: number }>>;

export function SettingsSidebar({ navigation, onBack, header }: {
  readonly navigation: SettingsNavigation;
  readonly onBack: () => void;
  readonly header?: ReactNode;
}) {
  const { currentNavigationSection, selectNavigationSection, searching } = navigation;
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { backRef.current?.focus({ preventScroll: true }); }, []);

  return (
    <aside className="settings-sidebar" aria-label="Settings">
      {header && <div className="settings-sidebar-header">{header}</div>}
      <nav className="settings-section-nav" aria-label="Settings sections">
        {SETTINGS_NAV_GROUPS.map((group) => (
          <div key={group.id} className="settings-nav-group" role="group">
            {group.sections.map((id) => {
              const { label } = SETTINGS_SECTIONS.find((section) => section.id === id)!;
              const Icon = SECTION_ICONS[id];
              const selected = !searching && currentNavigationSection.id === id;
              return (
                <button key={id} type="button" className={`settings-section-button ${selected ? 'active' : ''}`}
                  aria-current={selected ? 'page' : undefined}
                  aria-controls="control-panel-settings"
                  onClick={() => selectNavigationSection(id)}>
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <button ref={backRef} type="button" className="settings-back-button" onClick={onBack}>
        <IconArrowLeft size={18} aria-hidden="true" />
        <span>Back</span>
      </button>
    </aside>
  );
}
