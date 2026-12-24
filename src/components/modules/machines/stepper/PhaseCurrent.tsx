'use client';

import { useCallback, useMemo } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import { I_RATED, phaseCurrentTrace, TAU, type StepperMode } from '@/lib/machines/stepper';

export interface PhaseCurrentLabels {
  readonly title: string;
  readonly time: string;
  readonly current: string;
  readonly full: (a: string) => string;
  readonly on: string;
  readonly tau: (ms: string) => string;
}

interface Props {
  readonly rate: number;
  readonly mode: StepperMode;
  readonly labels: PhaseCurrentLabels;
  readonly ariaLabel: string;
}

/**
 * Phase A's current over two cycles of the drive sequence. Each time the
 * driver switches the phase on, the current rises towards V/R with time
 * constant τ = L/R; at a high step rate the phase is switched off again
 * before it gets there.
 */
export function PhaseCurrent({ rate, mode, labels, ariaLabel }: Props): React.JSX.Element {
  const trace = useMemo(() => phaseCurrentTrace(rate, mode, 2), [rate, mode]);
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const pad = { l: 46, r: 14, t: 34, b: 40 };
      const tEnd = trace.length ? trace[trace.length - 1].t : 1;
      const X = (t: number): number => pad.l + (t / tEnd) * (w - pad.l - pad.r);
      const Y = (i: number): number => pad.t + (1 - i / (I_RATED * 1.15)) * (h - pad.t - pad.b);
      machineLabel(ctx, theme, labels.title, { x: pad.l, y: 14 }, { bold: true });
      // Shade where the phase is switched on.
      ctx.save();
      ctx.fillStyle = withAlpha(theme.input.startsWith('#') ? theme.input : '#2563eb', 0.1);
      let start: number | null = null;
      trace.forEach((p, k) => {
        if (p.on && start === null) start = p.t;
        if ((!p.on || k === trace.length - 1) && start !== null) {
          ctx.fillRect(X(start), pad.t, X(p.t) - X(start), h - pad.t - pad.b);
          start = null;
        }
      });
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.beginPath();
      ctx.moveTo(pad.l, Y(0));
      ctx.lineTo(w - pad.r, Y(0));
      ctx.stroke();
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.l, Y(I_RATED));
      ctx.lineTo(w - pad.r, Y(I_RATED));
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.full(I_RATED.toFixed(1)),
        { x: w - pad.r, y: Y(I_RATED) - 10 },
        { align: 'right' }
      );
      for (const i of [0, 0.6, 1.2]) {
        machineLabel(ctx, theme, i.toFixed(1), { x: pad.l - 6, y: Y(i) }, { align: 'right' });
      }
      machineLabel(ctx, theme, labels.current, { x: 4, y: pad.t - 12 }, { color: theme.output });
      ctx.save();
      ctx.strokeStyle = theme.output;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      trace.forEach((p, k) => (k === 0 ? ctx.moveTo(X(p.t), Y(p.i)) : ctx.lineTo(X(p.t), Y(p.i))));
      ctx.stroke();
      ctx.restore();
      for (const f of [0, 0.5, 1]) {
        machineLabel(
          ctx,
          theme,
          `${(f * tEnd * 1000).toFixed(tEnd < 0.02 ? 1 : 0)}`,
          { x: X(f * tEnd), y: h - pad.b + 14 },
          { align: 'center' }
        );
      }
      machineLabel(ctx, theme, labels.time, { x: w - pad.r, y: h - 8 }, { align: 'right' });
      machineLabel(
        ctx,
        theme,
        `${labels.on} · ${labels.tau((TAU * 1000).toFixed(0))}`,
        { x: pad.l, y: h - 8 },
        { color: theme.input, within: { min: 4, max: w - 120 } }
      );
    },
    [trace, labels]
  );
  return <PlotCanvas height={220} ariaLabel={ariaLabel} onDraw={handleDraw} deps={[handleDraw]} />;
}
