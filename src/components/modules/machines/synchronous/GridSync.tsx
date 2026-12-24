'use client';

import { useCallback, useRef, useState } from 'react';
import { machineLabel, withAlpha, type PlotTheme, type Point } from '@/lib/plot';
import { AnimatedCanvas, SegmentedControl, Slider, usePrefersReducedMotion } from '@/components/ui';
import {
  checkSync,
  GRID,
  lampVoltages,
  SYNC_LIMITS,
  type Incoming,
  type Sequence,
  type SyncCheck,
} from '@/lib/machines/synchronous';
import { PHASE_COLOR } from '@/components/modules/ac/phaseColors';

export interface GridSyncLabels {
  readonly grid: string;
  readonly incoming: string;
  readonly lamps: string;
  readonly scope: string;
  readonly fast: string;
  readonly slow: string;
  readonly waves: string;
  readonly voltage: string;
  readonly frequency: string;
  readonly sequence: string;
  readonly nudge: { readonly back: string; readonly ahead: string };
  readonly breaker: string;
  readonly reset: string;
  readonly checks: {
    readonly voltage: (dv: string) => string;
    readonly frequency: (df: string) => string;
    readonly sequence: (ok: boolean) => string;
    readonly phase: (d: string) => string;
  };
  readonly closed: (surge: string) => string;
  readonly tripped: (surge: string) => string;
  readonly faults: Readonly<Record<'sequence' | 'voltage' | 'frequency' | 'phase', string>>;
  readonly locked: string;
  readonly still: string;
  readonly realTime: string;
}

interface Props {
  readonly v: number;
  readonly f: number;
  readonly sequence: Sequence;
  readonly onChange: (patch: { gv?: number; gf?: number; seq?: Sequence }) => void;
  readonly onResult?: (r: SyncCheck) => void;
  readonly labels: GridSyncLabels;
  readonly ariaLabel: (lamps: string, phase: string) => string;
}

type Outcome = { readonly kind: 'closed' | 'tripped'; readonly check: SyncCheck } | null;

/**
 * Synchronising panel, dark-lamp method: one lamp across each pole of the
 * open breaker, between the running grid and the incoming machine. Lamp
 * brightness is the voltage across it, so the lamps beat at the frequency
 * difference and all go dark together when the two are in phase (with the
 * right sequence). The synchroscope needle turns at the slip frequency;
 * close the breaker as it passes 12 o'clock. Runs in real time.
 */
export function GridSync({
  v,
  f,
  sequence,
  onChange,
  onResult,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth < 640;
  const clock = useRef<{ phase: number; t0: number; f: number } | null>(null);
  const [outcome, setOutcome] = useState<Outcome>(null);

  /** The phase of the incoming machine relative to the grid now, degrees; rebased when f changes. */
  const phaseNow = useCallback((): number => {
    const now = reducedMotion ? 0 : performance.now();
    if (!clock.current) clock.current = { phase: 150, t0: now, f };
    const c = clock.current;
    const ph = c.phase + 360 * (c.f - GRID.f) * ((now - c.t0) / 1000);
    if (c.f !== f || Math.abs(ph) > 1e6) {
      c.phase = ph;
      c.t0 = now;
      c.f = f;
    }
    return ph;
  }, [f, reducedMotion]);

  const incoming = useCallback(
    (): Incoming => ({ v, f, sequence, phaseDeg: phaseNow() }),
    [v, f, sequence, phaseNow]
  );

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const narrow = w < 520;
      const closed = outcome?.kind === 'closed';
      const g = incoming();
      const lamps = closed ? [0, 0, 0] : lampVoltages(g, 0);
      const d = closed ? 0 : checkSync(g, 0).dPhaseDeg;
      const inside = { min: 4, max: w - 4 };

      // Bus bars: grid on the left/top, incoming machine on the right/bottom.
      const phases = ['a', 'b', 'c'] as const;
      const busW = narrow ? w - 24 : w * 0.56;
      const x0 = 12;
      const yGrid = 56;
      const yGen = narrow ? 166 : 186;
      const gap = busW / 3;
      const xs = phases.map((_, k) => x0 + gap * (k + 0.5));
      machineLabel(ctx, theme, labels.grid, { x: x0, y: 14 }, { bold: true, color: theme.input });
      machineLabel(
        ctx,
        theme,
        labels.incoming,
        { x: x0, y: yGen + 34 },
        { bold: true, color: theme.input }
      );
      const genOrder = sequence === 'abc' ? phases : (['a', 'c', 'b'] as const);
      phases.forEach((ph, k) => {
        ctx.save();
        ctx.strokeStyle = PHASE_COLOR[ph];
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x0, yGrid + k * 7 - 7);
        ctx.lineTo(x0 + busW, yGrid + k * 7 - 7);
        ctx.stroke();
        ctx.strokeStyle = PHASE_COLOR[genOrder[k]];
        ctx.beginPath();
        ctx.moveTo(x0, yGen + k * 7 - 7);
        ctx.lineTo(x0 + busW, yGen + k * 7 - 7);
        ctx.stroke();
        ctx.restore();
      });
      // Breaker poles with a lamp across each.
      phases.forEach((ph, k) => {
        const x = xs[k];
        const top = yGrid + (k - 1) * 7;
        const bot = yGen + (k - 1) * 7;
        const lampY = (yGrid + yGen) / 2;
        ctx.save();
        ctx.strokeStyle = theme.structure;
        ctx.lineWidth = 2;
        // Breaker contact: open (a gap) or closed.
        ctx.beginPath();
        ctx.moveTo(x - 14, top);
        ctx.lineTo(x - 14, lampY - 14);
        ctx.moveTo(x - 14, lampY + 14);
        ctx.lineTo(x - 14, bot);
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - 14, lampY + 14);
        if (closed) ctx.lineTo(x - 14, lampY - 14);
        else ctx.lineTo(x - 26, lampY - 10);
        ctx.stroke();
        // Lamp leads.
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 14, top + 4);
        ctx.lineTo(x + 12, top + 4);
        ctx.lineTo(x + 12, lampY - 13);
        ctx.moveTo(x + 12, lampY + 13);
        ctx.lineTo(x + 12, bot - 4);
        ctx.lineTo(x - 14, bot - 4);
        ctx.stroke();
        ctx.restore();
        // Lamp: glow by the voltage across it (up to 2 × 220 V).
        const glow = Math.min(1, lamps[k] / (2 * GRID.v));
        const at: Point = { x: x + 12, y: lampY };
        if (glow > 0.03) {
          const rg = ctx.createRadialGradient(at.x, at.y, 2, at.x, at.y, 30);
          rg.addColorStop(0, `rgba(255, 214, 90, ${0.85 * glow})`);
          rg.addColorStop(1, 'rgba(255, 214, 90, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(at.x, at.y, 30, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.save();
        ctx.fillStyle = glow > 0.03 ? `rgba(255, 226, 130, ${0.35 + 0.65 * glow})` : theme.surface;
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(at.x, at.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(at.x - 7, at.y - 7);
        ctx.lineTo(at.x + 7, at.y + 7);
        ctx.moveTo(at.x + 7, at.y - 7);
        ctx.lineTo(at.x - 7, at.y + 7);
        ctx.stroke();
        ctx.restore();
        machineLabel(
          ctx,
          theme,
          `${lamps[k].toFixed(0)} V`,
          narrow ? { x: at.x, y: at.y + 24 } : { x: at.x + 18, y: at.y },
          {
            align: narrow ? 'center' : 'left',
            bold: true,
            within: inside,
          }
        );
        machineLabel(
          ctx,
          theme,
          ph.toUpperCase(),
          { x: x - 14, y: yGrid - 22 },
          {
            align: 'center',
            color: PHASE_COLOR[ph],
            bold: true,
          }
        );
      });
      if (!narrow)
        machineLabel(
          ctx,
          theme,
          labels.lamps,
          { x: x0 + busW, y: yGen + 34 },
          {
            align: 'right',
            color: theme.structure,
            within: inside,
          }
        );

      // Synchroscope.
      const sc: Point = narrow ? { x: w * 0.27, y: yGen + 124 } : { x: w * 0.8, y: 92 };
      const sr = narrow ? 52 : 62;
      ctx.save();
      ctx.fillStyle = theme.surface;
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // The ±10° window at 12 o'clock.
      ctx.strokeStyle = withAlpha(theme.output.startsWith('#') ? theme.output : '#2f9e6f', 0.8);
      ctx.lineWidth = 8;
      const win = (SYNC_LIMITS.dPhaseDeg * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, sr - 6, -Math.PI / 2 - win, -Math.PI / 2 + win);
      ctx.stroke();
      // Needle: angle of the incoming machine ahead of the grid, clockwise when fast.
      const a = -Math.PI / 2 + (d * Math.PI) / 180;
      ctx.strokeStyle = theme.danger;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sc.x, sc.y);
      ctx.lineTo(sc.x + Math.cos(a) * (sr - 10), sc.y + Math.sin(a) * (sr - 10));
      ctx.stroke();
      ctx.fillStyle = theme.text;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.scope,
        { x: sc.x, y: sc.y - sr - 12 },
        {
          align: 'center',
          bold: true,
          within: inside,
        }
      );
      machineLabel(
        ctx,
        theme,
        labels.slow,
        { x: sc.x - sr * 0.55, y: sc.y + sr * 0.35 },
        { align: 'center' }
      );
      machineLabel(
        ctx,
        theme,
        labels.fast,
        { x: sc.x + sr * 0.55, y: sc.y + sr * 0.35 },
        { align: 'center' }
      );
      machineLabel(
        ctx,
        theme,
        `Δφ ${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(0)}°`,
        {
          x: sc.x,
          y: sc.y + sr + 14,
        },
        { align: 'center', bold: true }
      );

      // Phase A of each, over one grid cycle: the picture of the phase angle.
      const wv = narrow
        ? { x: w * 0.54, y: yGen + 80, w: w * 0.44, h: 110 }
        : { x: w * 0.62, y: 192, w: w * 0.36, h: h - 200 };
      // On a phone the caption is too long for the half-width panel, so it sits along the bottom.
      machineLabel(ctx, theme, labels.waves, narrow ? { x: 8, y: h - 8 } : { x: wv.x, y: wv.y }, {
        bold: true,
        within: inside,
      });
      const mid = wv.y + 14 + (wv.h - 14) / 2;
      const amp = (wv.h - 24) / 2;
      const trace = (ampV: number, phDeg: number, color: string, dash?: number[]): void => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        for (let k = 0; k <= 80; k++) {
          const th = (k / 80) * 2 * Math.PI;
          const y = mid - (ampV / 260) * amp * Math.sin(th + (phDeg * Math.PI) / 180);
          const x = wv.x + (k / 80) * wv.w;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };
      trace(GRID.v, 0, PHASE_COLOR.a);
      trace(closed ? GRID.v : v, d, theme.text, [5, 3]);
    },
    [incoming, outcome, sequence, v, labels]
  );

  const close = (): void => {
    const r = checkSync(incoming(), 0);
    setOutcome({ kind: r.ok ? 'closed' : 'tripped', check: r });
    onResult?.(r);
  };
  const nudge = (deg: number): void => {
    phaseNow();
    if (clock.current) clock.current.phase += deg;
  };

  // Current values for the check list (read at render; the canvas shows the live phase).
  const dv = v - GRID.v;
  const df = f - GRID.f;
  const vOk = Math.abs(dv) <= SYNC_LIMITS.dvFrac * GRID.v;
  const fOk = Math.abs(df) <= SYNC_LIMITS.df;
  const sOk = sequence === 'abc';
  const closed = outcome?.kind === 'closed';
  const mark = (ok: boolean): string => (ok ? '✓' : '✗');

  return (
    <div className="flex flex-col gap-3">
      <AnimatedCanvas
        height={narrowViewport ? 400 : 320}
        ariaLabel={ariaLabel(
          `${v.toFixed(0)} V, ${f.toFixed(2)} Hz, ${sequence.toUpperCase()}`,
          outcome ? outcome.check.dPhaseDeg.toFixed(0) : '—'
        )}
        onDraw={handleDraw}
        deps={[handleDraw]}
      />
      <p className="muted text-sm">{reducedMotion ? labels.still : labels.realTime}</p>
      <ul className="machine-checks">
        <li data-ok={vOk}>
          <span aria-hidden="true">{mark(vOk)}</span>{' '}
          {labels.checks.voltage(`${dv >= 0 ? '+' : '−'}${Math.abs(dv).toFixed(0)}`)}
        </li>
        <li data-ok={fOk}>
          <span aria-hidden="true">{mark(fOk)}</span>{' '}
          {labels.checks.frequency(`${df >= 0 ? '+' : '−'}${Math.abs(df).toFixed(2)}`)}
        </li>
        <li data-ok={sOk}>
          <span aria-hidden="true">{mark(sOk)}</span> {labels.checks.sequence(sOk)}
        </li>
        <li>
          <span aria-hidden="true">◷</span> {labels.checks.phase(String(SYNC_LIMITS.dPhaseDeg))}
        </li>
      </ul>
      {!closed && (
        <>
          <Slider
            id="sm-gv"
            label={labels.voltage}
            value={v}
            min={180}
            max={260}
            step={1}
            formatValue={(x) => `${x.toFixed(0)} V`}
            onChange={(gv) => onChange({ gv })}
          />
          <Slider
            id="sm-gf"
            label={labels.frequency}
            value={f}
            min={49}
            max={51}
            step={0.01}
            formatValue={(x) => `${x.toFixed(2)} Hz`}
            onChange={(gf) => onChange({ gf: Math.round(gf * 100) / 100 })}
          />
          <SegmentedControl
            label={labels.sequence}
            value={sequence}
            onChange={(seq) => onChange({ seq })}
            options={[
              { value: 'abc', label: 'A-B-C' },
              { value: 'acb', label: 'A-C-B' },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="machine-btn button-secondary"
              onClick={() => nudge(-10)}
            >
              {labels.nudge.back}
            </button>
            <button
              type="button"
              className="machine-btn button-secondary"
              onClick={() => nudge(10)}
            >
              {labels.nudge.ahead}
            </button>
            <button type="button" className="machine-btn machine-breaker" onClick={close}>
              {labels.breaker}
            </button>
          </div>
        </>
      )}
      {outcome && (
        <div className={outcome.kind === 'closed' ? 'machine-ok' : 'machine-warn'} role="status">
          <p>
            <strong>
              {outcome.kind === 'closed'
                ? labels.closed(outcome.check.surgePu.toFixed(2))
                : labels.tripped(outcome.check.surgePu.toFixed(1))}
            </strong>
          </p>
          {outcome.kind === 'tripped' && (
            <ul>
              {outcome.check.faults.map((k) => (
                <li key={k}>{labels.faults[k]}</li>
              ))}
            </ul>
          )}
          {outcome.kind === 'closed' && <p>{labels.locked}</p>}
          <button
            type="button"
            className="machine-btn button-secondary"
            onClick={() => setOutcome(null)}
          >
            {labels.reset}
          </button>
        </div>
      )}
    </div>
  );
}
