'use client';

import { useCallback } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';

interface Props {
  /** Duty, 0–1. */
  readonly duty: number;
  readonly bus: number;
  readonly labels: {
    readonly title: string;
    readonly average: (v: string) => string;
    readonly time: string;
  };
  readonly ariaLabel: string;
}

const PERIODS = 4;
/** Chopper switching period, ms (2 kHz). */
const PERIOD_MS = 0.5;

/**
 * A chopper (PWM) switches the full bus voltage on and off thousands of
 * times a second. The armature's inductance smooths the current, so the
 * motor responds to the average: duty × bus.
 */
export function PwmStrip({ duty, bus, labels, ariaLabel }: Props): React.JSX.Element {
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const pad = { l: 46, r: 12, t: 30, b: 34 };
      const X = (t: number): number => pad.l + (t / (PERIODS * PERIOD_MS)) * (w - pad.l - pad.r);
      const Y = (v: number): number => pad.t + (1 - v / (bus * 1.1)) * (h - pad.t - pad.b);
      machineLabel(ctx, theme, labels.title, { x: pad.l, y: 12 }, { bold: true });
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.beginPath();
      ctx.moveTo(pad.l, Y(0));
      ctx.lineTo(w - pad.r, Y(0));
      ctx.stroke();
      ctx.restore();
      for (const v of [0, bus]) {
        machineLabel(ctx, theme, `${v}`, { x: pad.l - 6, y: Y(v) }, { align: 'right' });
      }
      ctx.save();
      ctx.fillStyle = withAlpha(theme.input.startsWith('#') ? theme.input : '#2563eb', 0.15);
      ctx.strokeStyle = theme.input;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      for (let k = 0; k < PERIODS; k++) {
        const t0 = k * PERIOD_MS;
        const t1 = t0 + duty * PERIOD_MS;
        ctx.lineTo(X(t0), Y(0));
        ctx.lineTo(X(t0), Y(bus));
        ctx.lineTo(X(t1), Y(bus));
        ctx.lineTo(X(t1), Y(0));
      }
      ctx.lineTo(X(PERIODS * PERIOD_MS), Y(0));
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.l, Y(duty * bus));
      ctx.lineTo(w - pad.r, Y(duty * bus));
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.average((duty * bus).toFixed(0)),
        { x: w - pad.r - 4, y: Math.max(pad.t + 2, Y(duty * bus) - 12) },
        { align: 'right', bold: true }
      );
      for (let k = 0; k <= PERIODS; k += 2) {
        machineLabel(
          ctx,
          theme,
          `${(k * PERIOD_MS).toFixed(1)}`,
          { x: X(k * PERIOD_MS), y: h - pad.b + 14 },
          { align: 'center' }
        );
      }
      machineLabel(ctx, theme, labels.time, { x: w - pad.r, y: h - 8 }, { align: 'right' });
    },
    [duty, bus, labels]
  );
  return <PlotCanvas height={150} ariaLabel={ariaLabel} onDraw={handleDraw} deps={[handleDraw]} />;
}
