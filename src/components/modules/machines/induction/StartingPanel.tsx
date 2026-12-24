'use client';

import { SegmentedControl, Slider } from '@/components/ui';
import type { Start } from '@/lib/machines/induction';

export type StartMethod = 'dol' | 'stardelta' | 'soft';

interface Props {
  readonly method: StartMethod;
  readonly soft: number;
  readonly onMethod: (method: StartMethod) => void;
  readonly onSoft: (percent: number) => void;
  readonly starts: { readonly dol: Start; readonly starDelta: Start; readonly soft: Start };
  /** Running current and the load torque at standstill, for comparison. */
  readonly runningCurrent: number;
  readonly loadTorque: number;
  readonly labels: {
    readonly method: string;
    readonly dol: string;
    readonly stardelta: string;
    readonly soft: string;
    readonly softLevel: string;
    readonly current: string;
    readonly torque: string;
    readonly running: string;
    readonly load: string;
    readonly times: (k: string) => string;
    readonly starts: string;
    readonly stalls: string;
  };
}

/**
 * Starting compared side by side: the line current and torque at
 * standstill for each method, as bars against the running current and
 * the load torque. Torque goes with V², so cutting the voltage to cut the
 * current costs torque twice as fast.
 */
export function StartingPanel(props: Props): React.JSX.Element {
  const { method, soft, onMethod, onSoft, starts, runningCurrent, loadTorque, labels: t } = props;
  const rows: readonly [StartMethod, string, Start][] = [
    ['dol', t.dol, starts.dol],
    ['stardelta', t.stardelta, starts.starDelta],
    ['soft', `${t.soft} (${soft} %)`, starts.soft],
  ];
  const iScale = starts.dol.iLine;
  const tScale = Math.max(starts.dol.torque, loadTorque, 1);
  return (
    <div className="flex flex-col gap-3">
      <SegmentedControl
        label={t.method}
        value={method}
        onChange={onMethod}
        options={[
          { value: 'dol', label: t.dol },
          { value: 'stardelta', label: t.stardelta },
          { value: 'soft', label: t.soft },
        ]}
      />
      {method === 'soft' && (
        <Slider
          id="im-soft"
          label={t.softLevel}
          value={soft}
          min={30}
          max={100}
          step={5}
          formatValue={(v) => `${v} %`}
          onChange={onSoft}
        />
      )}
      <div className="machine-start-grid" role="table" aria-label={t.method}>
        <div role="row" className="machine-start-head">
          <span role="columnheader" />
          <span role="columnheader">{t.current}</span>
          <span role="columnheader">{t.torque}</span>
        </div>
        {rows.map(([id, name, st]) => {
          const starts = st.torque > loadTorque;
          return (
            <div
              role="row"
              key={id}
              className={id === method ? 'machine-start-row is-active' : 'machine-start-row'}
            >
              <span role="rowheader">{name}</span>
              <span role="cell">
                <span
                  className="machine-bar"
                  style={{
                    width: `${(st.iLine / iScale) * 100}%`,
                    background: 'var(--plot-output)',
                  }}
                />
                <span className="font-mono text-sm">{st.iLine.toFixed(1)} A</span>
                <span className="machine-start-note">
                  {t.times((st.iLine / runningCurrent).toFixed(1))}
                </span>
              </span>
              <span role="cell">
                <span
                  className="machine-bar"
                  style={{
                    width: `${(st.torque / tScale) * 100}%`,
                    background: 'var(--plot-active)',
                  }}
                />
                <span className="font-mono text-sm">{st.torque.toFixed(1)} N·m</span>
                <span
                  className="machine-start-note"
                  style={{ color: starts ? 'var(--plot-output)' : 'var(--plot-danger)' }}
                >
                  {starts ? `✓ ${t.starts}` : `✗ ${t.stalls}`}
                </span>
              </span>
            </div>
          );
        })}
      </div>
      <p className="muted text-sm">
        {t.running}: {runningCurrent.toFixed(1)} A · {t.load}: {loadTorque.toFixed(1)} N·m
      </p>
    </div>
  );
}
