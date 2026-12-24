'use client';

import { useCallback } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import type { InductionPoint } from '@/lib/machines/induction';
import type { MachineClock } from '../useMachineClock';

interface Props {
  readonly point: InductionPoint;
  readonly clock: MachineClock;
  readonly labels: {
    readonly input: string;
    readonly stator: string;
    readonly gap: string;
    readonly rotor: string;
    readonly shaft: string;
    readonly ratio: (s: string, one: string) => string;
    readonly reverse: string;
  };
  readonly ariaLabel: string;
}

const kw = (w: number): string => `${(w / 1000).toFixed(2)} kW`;

/**
 * Where the power goes, as one band whose width is the power: in from the
 * supply, stator copper loss peeling off, across the air gap, rotor copper
 * loss peeling off, and out at the shaft. Dashes run the way power flows,
 * so a generating machine visibly runs backwards.
 */
export function PowerFlow({ point: p, clock, labels, ariaLabel }: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const narrow = w < 560;
      const scale = Math.max(Math.abs(p.pIn), Math.abs(p.pAg), Math.abs(p.pConv), 1);
      const maxT = narrow ? 40 : 60;
      const thick = (v: number): number => Math.max(2, (Math.abs(v) / scale) * maxT);
      const cy = narrow ? 70 : 80;
      const x0 = 16;
      const x1 = w * 0.3;
      const x2 = w * 0.62;
      const x3 = w - 16;
      const t = (clock.angle() / (2 * Math.PI)) * 2;
      const dir = p.pAg >= 0 ? 1 : -1;
      const segs: readonly [number, number, number, string][] = [
        [x0, x1, p.pIn, theme.input],
        [x1, x2, p.pAg, theme.flux],
        [x2, x3, p.pConv, theme.active],
      ];
      for (const [a, b, v, color] of segs) {
        const th = thick(v);
        ctx.save();
        ctx.fillStyle = withAlpha(color.startsWith('#') ? color : '#888888', 0.3);
        ctx.fillRect(a, cy - th / 2, b - a, th);
        // Flow dashes along the band.
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = reducedMotion ? 0 : -dir * Math.sign(v || 1) * t * 30;
        ctx.beginPath();
        ctx.moveTo(a, cy);
        ctx.lineTo(b, cy);
        ctx.stroke();
        ctx.restore();
      }
      // Losses peel off downwards.
      const drop = (x: number, v: number, label: string): void => {
        const th = thick(v);
        ctx.save();
        ctx.fillStyle = withAlpha(theme.danger.startsWith('#') ? theme.danger : '#c0392b', 0.3);
        ctx.fillRect(x - th / 2, cy + 4, th, narrow ? 60 : 64);
        ctx.restore();
        machineLabel(
          ctx,
          theme,
          label,
          { x, y: cy + (narrow ? 80 : 84) },
          {
            align: 'center',
            color: theme.danger,
            bold: true,
            within: { min: 4, max: w - 4 },
          }
        );
        machineLabel(
          ctx,
          theme,
          kw(v),
          { x, y: cy + (narrow ? 96 : 100) },
          {
            align: 'center',
            within: { min: 4, max: w - 4 },
          }
        );
      };
      drop(x1, p.pScu, labels.stator);
      drop(x2, p.pRcu, labels.rotor);
      const top = (x: number, title: string, v: number, align: CanvasTextAlign): void => {
        machineLabel(ctx, theme, title, { x, y: 16 }, { align, bold: true });
        machineLabel(ctx, theme, kw(v), { x, y: 32 }, { align });
      };
      top(x0, labels.input, p.pIn, 'left');
      top((x1 + x2) / 2, labels.gap, p.pAg, 'center');
      top(x3, labels.shaft, p.pConv, 'right');
      machineLabel(
        ctx,
        theme,
        p.pAg < 0 ? labels.reverse : labels.ratio(p.s.toFixed(3), (1 - p.s).toFixed(3)),
        { x: w / 2, y: h - 12 },
        { align: 'center', color: theme.text, within: { min: 4, max: w - 4 } }
      );
    },
    [p, clock, labels, reducedMotion]
  );

  return (
    <AnimatedCanvas
      height={220}
      ariaLabel={ariaLabel}
      onDraw={handleDraw}
      deps={[p, clock.version, reducedMotion, labels]}
    />
  );
}
