import { useEffect, useState } from 'react';
import { IconPin, IconPinFilled } from '@tabler/icons-react';

export type DashboardModuleId =
  | 'connection'
  | 'audio'
  | 'wireless'
  | 'haptics'
  | 'triggers'
  | 'lighting'
  | 'deadzones'
  | 'remapping'
  | 'chords'
  | 'settings';

export const DEFAULT_DASHBOARD_MODULES: readonly DashboardModuleId[] = [
  'connection',
  'audio',
  'wireless'
];

export const DASHBOARD_STORAGE_KEY = 'dscontrol.dashboard.modules.v1';
const DASHBOARD_EVENT = 'dscontrol:dashboard-modules-changed';

export const ALL_DASHBOARD_MODULES: readonly {
  readonly id: DashboardModuleId;
  readonly label: string;
}[] = [
  { id: 'connection', label: 'Connection' },
  { id: 'audio', label: 'Audio' },
  { id: 'wireless', label: 'Wireless' },
  { id: 'haptics', label: 'Haptics' },
  { id: 'triggers', label: 'Adaptive Triggers' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'deadzones', label: 'Stick Deadzones' },
  { id: 'remapping', label: 'Button Remapping' },
  { id: 'chords', label: 'Chords' },
  { id: 'settings', label: 'Settings' }
];

export function loadDashboardModules(): DashboardModuleId[] {
  try {
    const raw = window.localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (!raw) return [...DEFAULT_DASHBOARD_MODULES];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_DASHBOARD_MODULES];
    const valid = parsed.filter((id): id is DashboardModuleId =>
      ALL_DASHBOARD_MODULES.some((m) => m.id === id)
    );
    return valid.length > 0 ? valid : [...DEFAULT_DASHBOARD_MODULES];
  } catch {
    return [...DEFAULT_DASHBOARD_MODULES];
  }
}

export function saveDashboardModules(modules: DashboardModuleId[]): void {
  try {
    window.localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(modules));
    window.dispatchEvent(new CustomEvent(DASHBOARD_EVENT, { detail: modules }));
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

export function useDashboardModules(): [
  DashboardModuleId[],
  (updater: DashboardModuleId[] | ((prev: DashboardModuleId[]) => DashboardModuleId[])) => void
] {
  const [modules, setModulesState] = useState<DashboardModuleId[]>(loadDashboardModules);

  useEffect(() => {
    const onChanged = (event: Event) => {
      const detail = (event as CustomEvent<DashboardModuleId[]>).detail;
      if (Array.isArray(detail)) {
        setModulesState(detail);
      } else {
        setModulesState(loadDashboardModules());
      }
    };
    window.addEventListener(DASHBOARD_EVENT, onChanged);
    return () => window.removeEventListener(DASHBOARD_EVENT, onChanged);
  }, []);

  const setModules = (
    updater: DashboardModuleId[] | ((prev: DashboardModuleId[]) => DashboardModuleId[])
  ) => {
    setModulesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveDashboardModules(next);
      return next;
    });
  };

  return [modules, setModules];
}

export function DashboardPinButton({ moduleId }: { readonly moduleId: DashboardModuleId }) {
  const [modules, setModules] = useDashboardModules();
  const pinned = modules.includes(moduleId);

  return (
    <button
      type="button"
      className={`dashboard-pin-btn ${pinned ? 'pinned' : ''}`}
      aria-pressed={pinned}
      aria-label={pinned ? 'Unpin from Dashboard' : 'Pin to Dashboard'}
      title={pinned ? 'Unpin from Dashboard' : 'Pin to Dashboard'}
      onClick={() => {
        setModules((prev) =>
          prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
        );
      }}
    >
      {pinned ? <IconPinFilled size={14} /> : <IconPin size={14} />}
    </button>
  );
}
