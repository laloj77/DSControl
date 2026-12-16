import { useState, type CSSProperties } from 'react';
import {
  IconDeviceFloppy as Save,
  IconLink as LinkIcon,
  IconLinkOff as LinkOffIcon,
  IconPencil as Pencil,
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

/** One trigger's lab effect: profile, mode, start/wall/force, and the persistent switch. */
export function TriggerLabCard({
  side,
  lab,
  connected,
  adaptiveTriggersSupported,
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
    resetTriggerLab
  } = lab;
  const draft = triggerLabDrafts[side];
  const label = side === 'l2' ? 'Left Trigger' : 'Right Trigger';
  const glyphUrl = side === 'l2' ? l2GlyphUrl : r2GlyphUrl;
  const targetLabel = side.toUpperCase();
  const active = triggerLabActiveForSide(side);
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('weapon');
  const weaponPresets = [
    { id: 'weapon', label: 'Weapon', mode: 'weapon' as const, start: 25, wall: 60, force: 85 },
    { id: 'pistol', label: 'Pistol', mode: 'weapon' as const, start: 15, wall: 45, force: 90 },
    { id: 'shotgun', label: 'Shotgun', mode: 'weapon' as const, start: 35, wall: 85, force: 100 },
    { id: 'assault-rifle', label: 'Assault Rifle', mode: 'vibration' as const, start: 25, wall: 75, force: 75 },
    { id: 'sniper', label: 'Sniper', mode: 'resistance' as const, start: 10, wall: 95, force: 100 },
    { id: 'smg', label: 'SMG', mode: 'vibration' as const, start: 10, wall: 50, force: 45 },
    { id: 'bow', label: 'Bow', mode: 'resistance' as const, start: 5, wall: 95, force: 70 },
  ];
  const labActionDisabled = !connected
    || !adaptiveTriggersSupported
    || pendingAction !== null;
  const activeDisabled = labActionDisabled;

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
          {TRIGGER_TEST_MODE_OPTIONS.map(([modeLabel, mode]) => {
            if (mode === 'weapon') {
              const isWeaponActive = draft.mode === 'weapon' || selectedWeaponId !== 'weapon';
              return (
                <select
                  key={mode}
                  aria-label={modeLabel}
                  className={`trigger-lab-mode-button ${isWeaponActive ? 'active' : ''}`}
                  style={{ textAlign: 'center', cursor: 'pointer' }}
                  value={selectedWeaponId}
                  onClick={() => {
                    if (draft.mode !== 'weapon' && selectedWeaponId === 'weapon') {
                      setTriggerLabMode(side, 'weapon');
                    }
                  }}
                  onChange={(event) => {
                    const nextId = event.currentTarget.value;
                    setSelectedWeaponId(nextId);
                    const preset = weaponPresets.find((p) => p.id === nextId);
                    if (!preset) return;
                    setTriggerLabMode(side, preset.mode);
                    setTriggerLabPercent(side, 'startPercent', preset.start);
                    setTriggerLabPercent(side, 'wallPercent', preset.wall);
                    setTriggerLabPercent(side, 'forcePercent', preset.force);
                    commitTriggerLabPercent(side, 'forcePercent', preset.force);
                  }}
                >
                  {weaponPresets.map((preset) => (
                    <option
                      key={preset.id}
                      value={preset.id}
                      style={{ color: '#f1f5f9', backgroundColor: '#1b202b' }}
                    >
                      {preset.id === 'weapon' ? modeLabel : preset.label}
                    </option>
                  ))}
                </select>
              );
            }
            return (
              <button
                key={mode}
                type="button"
                className={`trigger-lab-mode-button ${draft.mode === mode && selectedWeaponId === 'weapon' ? 'active' : ''}`}
                onClick={() => {
                  setSelectedWeaponId('weapon');
                  setTriggerLabMode(side, mode);
                }}
              >
                {modeLabel}
              </button>
            );
          })}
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
          <button
            type="button"
            className="audio-test-icon-btn"
            title="Reset"
            aria-label="Reset"
            disabled={labActionDisabled}
            onClick={() => {
              const preset = weaponPresets.find((p) => p.id === selectedWeaponId);
              if (preset && selectedWeaponId !== 'weapon') {
                setTriggerLabMode(side, preset.mode);
                setTriggerLabPercent(side, 'startPercent', preset.start);
                setTriggerLabPercent(side, 'wallPercent', preset.wall);
                setTriggerLabPercent(side, 'forcePercent', preset.force);
                commitTriggerLabPercent(side, 'forcePercent', preset.force);
              } else {
                resetTriggerLab();
              }
            }}
          >
            <RefreshCcw size={12} />
          </button>
        </div>
      </div>
    </section>
  );
}
