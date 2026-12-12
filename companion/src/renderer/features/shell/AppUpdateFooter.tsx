import { useEffect, useState } from 'react';
import { IconBrandGithub, IconDownload, IconRefresh, IconX } from '@tabler/icons-react';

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

  return (
    <>
      <div className="app-update-footer" data-l10n="off">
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
          onClick={() => setModalOpen(true)}
        >
          {hasUpdate ? <IconDownload size={14} stroke={2.2} /> : <IconRefresh size={14} stroke={2.2} />}
        </button>
      </div>

      {modalOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={() => progress.status === 'idle' && setModalOpen(false)}>
          <section
            className="settings-menu bridge-settings-modal app-update-modal"
            role="dialog"
            aria-modal="true"
            aria-label="DSControl Update"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="settings-menu-heading bridge-settings-modal-heading">
              <div className="modal-heading-copy">
                <span>DSControl Update</span>
              </div>
              {progress.status === 'idle' || progress.status === 'error' ? (
                <button type="button" className="heading-action" aria-label="Close" onClick={() => setModalOpen(false)}>
                  <IconX size={14} />
                </button>
              ) : null}
            </div>

            <div className="app-update-modal-body">
              <p>
                {hasUpdate
                  ? `New version available: v${updateInfo?.latestVersion} (current: ${displayVersion})`
                  : `DSControl is up to date (${displayVersion}).`}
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

              <div className="app-update-modal-actions">
                {hasUpdate && updateInfo?.downloadUrl && progress.status === 'idle' ? (
                  <button
                    type="button"
                    className="primary-action"
                    onClick={() => void window.bridge.downloadUpdate(updateInfo.downloadUrl!)}
                  >
                    Download &amp; Install
                  </button>
                ) : (
                  <button
                    type="button"
                    className="heading-action"
                    disabled={checking || progress.status === 'downloading' || progress.status === 'installing'}
                    onClick={() => void checkUpdates()}
                  >
                    {checking ? 'Checking…' : 'Check again'}
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
