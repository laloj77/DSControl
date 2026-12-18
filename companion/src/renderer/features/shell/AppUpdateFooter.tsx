import { useEffect, useState } from 'react';
import { IconBrandGithub, IconCoffee, IconDownload, IconRefresh, IconX } from '@tabler/icons-react';

interface UpdateInfo {
  readonly currentVersion: string;
  readonly latestVersion: string | null;
  readonly updateAvailable: boolean;
  readonly downloadUrl: string | null;
  readonly releaseUrl: string | null;
}

export function AppUpdateFooter({ appVersion }: { readonly appVersion: string }) {
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [progress, setProgress] = useState<{
    percent: number;
    status: 'idle' | 'downloading' | 'installing' | 'error';
    error?: string;
  }>({ percent: 0, status: 'idle' });

  async function checkUpdates() {
    if (checking) return;
    setChecking(true);
    try {
      const info = await window.bridge.checkForUpdates();
      setUpdateInfo(info);
      if (info.updateAvailable) {
        setModalOpen(true);
      }
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    void checkUpdates();
    const unsubscribe = window.bridge.onUpdateProgress((p) => {
      setProgress(p);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const displayVersion = `v${updateInfo?.currentVersion || appVersion || '0.1.0'}`;
  const hasUpdate = Boolean(updateInfo?.updateAvailable);

  useEffect(() => {
    if (!modalOpen || hasUpdate || checking || progress.status !== 'idle') return;
    const timer = window.setTimeout(() => setModalOpen(false), 2000);
    return () => window.clearTimeout(timer);
  }, [modalOpen, hasUpdate, checking, progress.status]);

  return (
    <>
      <div className="app-update-footer" data-l10n="off">
        <button
          type="button"
          className="app-update-icon-button"
          aria-label="Buy me a coffee"
          title="Regálame un café"
          onClick={() => {
            const coffeeUrl = '';
            if (coffeeUrl) {
              void window.bridge.openExternal(coffeeUrl);
            }
          }}
        >
          <IconCoffee size={14} stroke={2} />
        </button>
        <button
          type="button"
          className="app-update-icon-button"
          aria-label="GitHub"
          title="laloj77/DSControl"
          onClick={() => void window.bridge.openExternal('https://github.com/laloj77/DSControl')}
        >
          <IconBrandGithub size={14} stroke={2} />
        </button>
        <span className="app-update-version">{displayVersion}</span>
        <button
          type="button"
          className={`app-update-icon-button ${hasUpdate ? 'has-update' : 'up-to-date'}`}
          aria-label={hasUpdate ? 'Update available' : 'Up to date'}
          title={hasUpdate ? `Update available: v${updateInfo?.latestVersion}` : 'Up to date'}
          onClick={() => {
            setModalOpen(true);
            void checkUpdates();
          }}
        >
          {hasUpdate ? <IconDownload size={14} stroke={2.2} /> : <IconRefresh size={14} stroke={2.2} />}
        </button>
      </div>

      <div
        className={`app-update-popover ${modalOpen ? 'visible' : ''}`}
        role="dialog"
        aria-label="DSControl Update"
        aria-hidden={!modalOpen}
      >
          <div className="app-update-popover-header">
            <span className="app-update-popover-title">
              <span className={`app-update-dot ${hasUpdate ? 'has-update' : 'up-to-date'}`} />
              {hasUpdate ? `v${updateInfo?.latestVersion}` : displayVersion}
            </span>
            {hasUpdate && (progress.status === 'idle' || progress.status === 'error') ? (
              <button type="button" className="app-update-close-btn" aria-label="Close" onClick={() => setModalOpen(false)}>
                <IconX size={13} />
              </button>
            ) : null}
          </div>

          <p className="app-update-popover-copy">
            {hasUpdate
              ? `Update available (${displayVersion} → v${updateInfo?.latestVersion})`
              : 'DSControl is up to date.'}
          </p>

          {progress.status === 'downloading' || progress.status === 'installing' ? (
            <div className="app-update-progress-wrap">
              <div className="app-update-progress-track">
                <div className="app-update-progress-bar" style={{ width: `${progress.percent}%` }} />
              </div>
              <span className="app-update-progress-label">
                {progress.status === 'installing'
                  ? 'Launching installer…'
                  : `Downloading… ${progress.percent}%`}
              </span>
            </div>
          ) : null}

          {progress.status === 'error' && progress.error ? (
            <p className="app-update-error" role="alert">{progress.error}</p>
          ) : null}

          {hasUpdate && updateInfo?.downloadUrl && progress.status === 'idle' ? (
            <div className="app-update-popover-actions">
              <button
                type="button"
                className="app-update-action-btn primary"
                onClick={() => void window.bridge.downloadUpdate(updateInfo.downloadUrl!)}
              >
                Download &amp; Install
              </button>
            </div>
          ) : null}
      </div>
    </>
  );
}
