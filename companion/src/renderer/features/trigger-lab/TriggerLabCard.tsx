import type { CSSProperties } from 'react';
import {
  IconDeviceFloppy as Save,
  IconLink as LinkIcon,
  IconLinkOff as LinkOffIcon,
  IconPencil as Pencil,
  IconPlayerPlay as Play,
  IconRefresh as RefreshCcw,
  IconTrash as Trash2
} from '@tabler/icons-react';
import l2GlyphUrl from '@product-assets/glyphs/ps5-buttons-outline-white/svg/L2.svg';
import r2GlyphUrl from '@product-assets/glyphs/ps5-buttons-outline-white/svg/R2.svg';
import type { BridgeSnapshot } from '@shared/types';
import { InlineSelect as CustomSelect } from '../../components/InlineSelect';
import { TRIGGER_TEST_MODE_OPTIONS } from '../adaptive-triggers/model';
import type { TriggerLabSide } from './model';
import { TriggerLabMeter } from './TriggerLabMeter';
import type { TriggerLabController } from './use-trigger-lab-controller';

export interface TriggerLabCardProps {
  readonly side: TriggerLabSide;
  readonly lab: TriggerLabController;
  readonly snapshot: BridgeSnapshot;
  readonly connected: boolean;
  readonly adaptiveTriggersSupported: boolean;
  readonly adaptiveTriggerOutputActive: boolean;
  readonly triggerTestLocked: boolean;
  readonly pendingAction: string | null;
}

/** One trigger's lab effect: profile, mode, start/wall/force, preview, and the persistent switch. */
export function TriggerLabCard({
  side,
  lab,
  snapshot,
  connected,
  adaptiveTriggersSupported,
  adaptiveTriggerOutputActive,
  triggerTestLocked,
  pendingAction
}: TriggerLabCardProps) {
  const {
    triggerLabDrafts,
    triggerLabEnabled,
    triggerLabLinked,
    triggerLabProfileOptions,
    triggerLabProfileDialog,
    triggerLabActiveForSide,
    toggleTriggerLabActive,
    setTriggerLabProfile,
    triggerLabProfileIsCustom,
    openTriggerLabProfileDialog,
    toggleTriggerLabLinked,
    setTriggerLabMode,
    setTriggerLabPercent,
    commitTriggerLabPercent,
    previewTriggerLab,
    testDurationSeconds,
    setTestDurationSeconds,
    resetTriggerLab
  } = lab;
  const draft = triggerLabDrafts[side];
  const label = side === 'l2' ? 'Left Trigger' : 'Right Trigger';
  const glyphUrl = side === 'l2' ? l2GlyphUrl : r2GlyphUrl;
  const targetLabel = side.toUpperCase();
  const active = triggerLabActiveForSide(side);
  const labActionDisabled = !connected
    || !adaptiveTriggersSupported
    || pendingAction !== null;
  const activeDisabled = labActionDisabled || (!active && draft.forcePercent <= 0);
  const previewDisabled = labActionDisabled
    || triggerTestLocked
    || adaptiveTriggerOutputActive
    || Boolean(snapshot.status?.testAdaptiveTriggersBusy);

  return (
    <section className="feature-card trigger-lab-card trigger-lab-trigger-card" key={side}>
      <div className="feature-card-title title-only" style={{ gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center' }}>
        <div className="title-copy">
          <h3>{label}</h3>
        </div>
        <div className="inline-switch trigger-lab-card-active">
          <span>Active</span>
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={`${label} persistent lab effect`}
            className={`switch trigger-lab-active-switch ${active ? 'on' : ''}`}
            disabled={activeDisabled}
            onClick={() => toggleTriggerLabActive(side, !active)}
          >
            <span />
          </button>
        </div>
      </div>
      <div className="trigger-lab-editor">
        <div className="trigger-lab-profile-row">
          <CustomSelect
            value={draft.profileId}
            options={triggerLabProfileOptions}
            ariaLabel={`${label} lab profile`}
            className="trigger-lab-profile-select"
            closeOnSelect={false}
            floatingMenu
            suspendOutsideClose={triggerLabProfileDialog?.side === side}
            onChange={(profileId) => setTriggerLabProfile(side, profileId)}
            renderMenuFooter={() => {
              const customProfile = triggerLabProfileIsCustom(draft.profileId);
              return (
                <div className="trigger-lab-profile-actions">
                  <button
                    type="button"
                    aria-label="Save new trigger profile"
                    title="Save New"
                    onClick={() => {
                      openTriggerLabProfileDialog('save', side);
                    }}
                  >
                    <Save size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Rename trigger profile"
                    title="Rename"
                    disabled={!customProfile}
                    onClick={() => {
                      openTriggerLabProfileDialog('rename', side);
                    }}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete trigger profile"
                    title="Delete"
                    disabled={!customProfile}
                    onClick={() => {
                      openTriggerLabProfileDialog('delete', side);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            }}
          />
          <button
            type="button"
            className={`trigger-lab-chip compact ${triggerLabLinked ? 'active' : ''}`}
            aria-pressed={triggerLabLinked}
            onClick={() => toggleTriggerLabLinked(side)}
          >
            {triggerLabLinked ? <LinkIcon size={13} /> : <LinkOffIcon size={13} />}
            <span className="trigger-lab-chip-label">{triggerLabLinked ? 'Linked' : 'Split'}</span>
          </button>
        </div>
        <div className="trigger-lab-mode-grid">
          {TRIGGER_TEST_MODE_OPTIONS.map(([modeLabel, mode]) => (
            <button
              key={mode}
              type="button"
              className={`trigger-lab-mode-button ${draft.mode === mode ? 'active' : ''}`}
              onClick={() => setTriggerLabMode(side, mode)}
            >
              {modeLabel}
            </button>
          ))}
        </div>
        <div className="trigger-lab-meter-row">
          <span>Start</span>
          <div style={{ minWidth: 0, maxWidth: 220, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: 2 }}>
              <strong>{draft.startPercent}%</strong>
            </div>
            <TriggerLabMeter
              label={`${label} start`}
              value={draft.startPercent}
              onChange={(value) => setTriggerLabPercent(side, 'startPercent', value)}
              onCommit={(value) => commitTriggerLabPercent(side, 'startPercent', value)}
            />
          </div>
        </div>
        <div className="trigger-lab-meter-row">
          <span>Wall</span>
          <div style={{ minWidth: 0, maxWidth: 220, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: 2 }}>
              <strong>{draft.wallPercent}%</strong>
            </div>
            <TriggerLabMeter
              label={`${label} wall`}
              value={draft.wallPercent}
              onChange={(value) => setTriggerLabPercent(side, 'wallPercent', value)}
              onCommit={(value) => commitTriggerLabPercent(side, 'wallPercent', value)}
            />
          </div>
        </div>
        <div className="trigger-lab-meter-row">
          <span>Force</span>
          <div style={{ minWidth: 0, maxWidth: 220, width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%', marginBottom: 2 }}>
              <strong>{draft.forcePercent}%</strong>
            </div>
            <TriggerLabMeter
              label={`${label} force`}
              value={draft.forcePercent}
              onChange={(value) => setTriggerLabPercent(side, 'forcePercent', value)}
              onCommit={(value) => commitTriggerLabPercent(side, 'forcePercent', value)}
            />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <label className="test-duration-row" style={{ marginTop: 0 }}>
            <span>Test duration (s)</span>
            <select
              className="test-duration-select"
              value={testDurationSeconds}
              onChange={(event) => setTestDurationSeconds(Number(event.currentTarget.value))}
            >
              {[3, 5, 7, 10, 15].map((sec) => (
                <option key={sec} value={sec}>{sec} s</option>
              ))}
            </select>
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className={`audio-test-icon-btn ${triggerTestLocked || snapshot.status?.testAdaptiveTriggersBusy ? 'active' : ''}`}
              title="Preview"
              aria-label="Preview"
              disabled={previewDisabled}
              onClick={() => previewTriggerLab(side)}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true"><path d="M6 4v16l13-8z" /></svg>
            </button>
            <button
              type="button"
              className="audio-test-icon-btn"
              title="Reset"
              aria-label="Reset"
              disabled={labActionDisabled}
              onClick={resetTriggerLab}
            >
              <RefreshCcw size={12} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
