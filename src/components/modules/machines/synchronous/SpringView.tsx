'use client';

import { useCallback } from 'react';
import { drawArrow, machineLabel, type PlotTheme, type Point } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';

export interface SpringLabels {
  readonly stator: string;
  readonly rotor: string;
  readonly pull: (p: string) => string;
  readonly snapped: string;
}

interface Props {
  /** Load angle, degrees, or null once synchronism is lost. */
  readonly delta: number | null;
  /** Electrical power, pu: how hard the spring pulls. */
  readonly p: number;
  readonly pMax: number;
  readonly labels: SpringLabels;
  readonly ariaLabel: string;
}

/**
 * The magnetic link between the two fields, drawn as a spring: the stator
 * field's axis and the rotor's, an angle δ apart, joined by a spring that
 * stretches with δ and pulls with the power P. Past the peak it can no
 * longer hold, and is drawn snapped.
 */
export function SpringView({ delta, p, pMax, labels, ariaLabel }: Props): React.JSX.Element {
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const c = { x: w / 2, y: h - 30 };
      const r = Math.min(h - 60, w / 2 - 30);
      const d = delta ?? 120;
      // Stator field straight up; the rotor δ ahead (anticlockwise when generating).
      const aS = -Math.PI / 2;
      const aR = aS - (d * Math.PI) / 180;
      const tip = (a: number, rr: number): Point => ({
        x: c.x + Math.cos(a) * rr,
        y: c.y + Math.sin(a) * rr,
      });
      drawArrow(ctx, c, tip(aS, r), theme.flux, 4);
      ctx.save();
      ctx.setLineDash([6, 4]);
      drawArrow(ctx, c, tip(aR, r), theme.north, 4);
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.stator,
        { ...tip(aS, r + 12) },
        { align: 'center', color: theme.flux, bold: true }
      );
      machineLabel(ctx, theme, labels.rotor, tip(aR, r + 14), {
        align: Math.cos(aR) < 0 ? 'right' : 'left',
        color: theme.north,
        bold: true,
        within: { min: 4, max: w - 4 },
      });
      // The spring, between points on the two axes.
      const a = tip(aS, r * 0.72);
      const b = tip(aR, r * 0.72);
      const tension = Math.min(1, Math.abs(p) / Math.max(0.01, pMax));
      ctx.save();
      ctx.strokeStyle = theme.active;
      ctx.lineWidth = 1.5 + 2 * tension;
      const n = 10;
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ux = (b.x - a.x) / (len || 1);
      const uy = (b.y - a.y) / (len || 1);
      const amp = Math.max(3, 9 - len / 25);
      ctx.beginPath();
      if (delta === null) {
        // Snapped: two loose ends.
        for (const [from, sgn] of [
          [a, 1],
          [b, -1],
        ] as const) {
          ctx.moveTo(from.x, from.y);
          for (let k = 1; k <= 4; k++) {
            const t = (k / n) * len * 0.8;
            const side = k % 2 ? 1 : -1;
            ctx.lineTo(
              from.x + sgn * ux * t - uy * amp * side,
              from.y + sgn * uy * t + ux * amp * side
            );
          }
        }
      } else {
        ctx.moveTo(a.x, a.y);
        for (let k = 1; k < n; k++) {
          const t = (k / n) * len;
          const side = k % 2 ? 1 : -1;
          ctx.lineTo(a.x + ux * t - uy * amp * side, a.y + uy * t + ux * amp * side);
        }
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        delta === null ? labels.snapped : labels.pull(p.toFixed(2)),
        { x: w / 2, y: h - 10 },
        {
          align: 'center',
          bold: true,
          color: delta === null ? theme.danger : theme.active,
          within: { min: 4, max: w - 4 },
        }
      );
    },
    [delta, p, pMax, labels]
  );
  return <PlotCanvas height={240} ariaLabel={ariaLabel} onDraw={handleDraw} deps={[handleDraw]} />;
}
