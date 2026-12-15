import type { MouseEventHandler, ReactNode } from 'react';
import { AppUpdateFooter } from './AppUpdateFooter';
import { ShellSidebarHeader } from './ShellSidebarHeader';
import {
  CONTROL_TAB_DEFINITIONS,
  CONTROL_TAB_GROUPS,
  controlTabGroupFor,
  sidebarTabFor,
  type ControlTab,
  type ControlTabDefinition,
  type ControlTabGroupId
} from './control-tabs';
import './shell-sidebar.css';

export type ShellSidebarProps = Readonly<{
  activeTab: ControlTab;
  /** The device card and bridge selector. */
  device: ReactNode;
  onChromeMouseDown: MouseEventHandler<HTMLElement>;
  onSelectTab: (tab: ControlTab) => void;
  panelIdForTab: (tab: ControlTab) => string;
}>;

export function ShellSidebar({
  activeTab,
  device,
  onChromeMouseDown,
  onSelectTab,
  panelIdForTab
}: ShellSidebarProps) {
  // Audio, Haptics, Triggers and Lighting all show the DualSense entry as current.
  const currentTab = sidebarTabFor(activeTab);

  function selectTab(tab: ControlTab): void {
    onSelectTab(tab);
  }

  function renderTabButton(
    definition: ControlTabDefinition,
    options: { nested?: boolean; groupExpanded?: boolean; utility?: boolean } = {}
  ) {
    const { id, label, Icon } = definition;
    const active = currentTab === id;
    const nested = Boolean(options.nested);
    const className = [
      'control-tab-button',
      nested ? 'nested' : '',
      options.utility ? 'utility' : '',
      active ? 'active' : ''
    ].filter(Boolean).join(' ');

    return (
      <button
        key={id}
        id={`control-tab-${id}`}
        type="button"
        aria-label={options.utility ? label : undefined}
        title={options.utility ? label : undefined}
        aria-current={active ? 'page' : undefined}
        aria-controls={panelIdForTab(id)}
        className={className}
        tabIndex={nested && !options.groupExpanded ? -1 : undefined}
        onClick={() => selectTab(id)}
      >
        {!nested && <Icon size={18} stroke={2} />}
        {!options.utility && <span>{label}</span>}
      </button>
    );
  }

  return (
    <section className="hero-card" onMouseDown={onChromeMouseDown}>
      <ShellSidebarHeader />
      {device}
      <div className="sidebar-controls">
        <nav className="control-tabs" aria-label="Controls">
          <div className="control-tab-list">
            {renderTabButton(CONTROL_TAB_DEFINITIONS.overview)}
            {CONTROL_TAB_GROUPS.map(({ id, label, Icon, tabs }) => {
              if (tabs.length === 1) {
                return renderTabButton({ id: tabs[0].id, label, Icon });
              }
              const expanded = true;
              const containsActiveTab = tabs.some(({ id: tabId }) => tabId === currentTab);
              const triggerId = `control-group-${id}`;
              const panelId = `control-group-panel-${id}`;
              return (
                <div
                  key={id}
                  className={`control-tab-group expanded ${containsActiveTab ? 'contains-active' : ''}`}
                >
                  <div
                    id={triggerId}
                    className="control-tab-group-trigger"
                    style={{ cursor: 'default' }}
                  >
                    <Icon size={18} stroke={2} />
                    <span>{label}</span>
                  </div>
                  <div id={panelId} className="control-tab-group-panel" aria-hidden={false}>
                    <div className="control-tab-group-clip">
                      <div className="control-tab-group-items" role="group" aria-labelledby={triggerId}>
                        {tabs.map((tab) => renderTabButton(tab, { nested: true, groupExpanded: expanded }))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="sidebar-footer-row">
            {renderTabButton(CONTROL_TAB_DEFINITIONS.settings, { utility: true })}
            <AppUpdateFooter appVersion="" />
          </div>
        </nav>
      </div>
    </section>
  );
}
