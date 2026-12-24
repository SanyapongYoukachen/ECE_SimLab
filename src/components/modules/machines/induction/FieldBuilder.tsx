'use client';

import { useCallback } from 'react';
import { drawArrow, machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { phaseCurrents, statorField } from '@/lib/machines/induction';
import { PHASE_COLOR, PHASE_LABEL } from '@/components/modules/ac/phaseColors';
import type { MachineClock } from '../useMachineClock';

const PHASES = ['a', 'b', 'c'] as const;

interface Props {
  readonly on: readonly [boolean, boolean, boolean];
  readonly clock: MachineClock;
  readonly labels: { readonly resultant: string; readonly currents: string };
  readonly ariaLabel: string;
}

/**
 * Build the rotating field one phase at a time. Left: three coils 120°
 * apart round a stator, each pushing a field along its own axis that
 * grows, shrinks and reverses with its current; their sum is the thick
 * violet arrow. One phase only pulses back and forth; three together make
 * one arrow of constant length (1.5×) that turns at the supply frequency.
 * Right: the three currents, with the same instant marked.
 */
export function FieldBuilder({ on, clock, labels, ariaLabel }: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const theta = clock.angle();
      const stacked = w < 560;
      const half = stacked ? w : w * 0.5;
      const secH = stacked ? h * 0.58 : h;
      const c = { x: half / 2, y: secH / 2 - 6 };
      const R = Math.min(half / 2 - 26, secH / 2 - 34);
      const unit = R * 0.5;

      // Stator ring and the three coil axes (canvas: anticlockwise = −angle).
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.lineWidth = 6;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const i = phaseCurrents(theta);
      PHASES.forEach((ph, k) => {
        const axis = -(k * 2 * Math.PI) / 3;
        const color = PHASE_COLOR[ph];
        const ux = Math.cos(axis);
        const uy = Math.sin(axis);
        // Coil sides on the ring, at ±90° from the axis.
        for (const side of [-1, 1]) {
          const a = axis + (side * Math.PI) / 2;
          ctx.save();
          ctx.fillStyle = on[k] ? color : withAlpha('#8a93a3', 0.35);
          ctx.beginPath();
          ctx.arc(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        machineLabel(
          ctx,
          theme,
          PHASE_LABEL[ph],
          { x: c.x + ux * (R + 16), y: c.y + uy * (R + 16) },
          {
            align: 'center',
            color: on[k] ? color : theme.structure,
            bold: true,
          }
        );
        // Its field: along its axis, sized and signed by its current.
        ctx.save();
        ctx.strokeStyle = withAlpha(color.startsWith('#') ? color : '#888888', 0.25);
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(c.x - ux * R * 0.85, c.y - uy * R * 0.85);
        ctx.lineTo(c.x + ux * R * 0.85, c.y + uy * R * 0.85);
        ctx.stroke();
        ctx.restore();
        if (on[k] && Math.abs(i[k]) > 0.04) {
          drawArrow(ctx, c, { x: c.x + ux * i[k] * unit, y: c.y + uy * i[k] * unit }, color, 3);
        }
      });
      // Resultant.
      const b = statorField(theta, on);
      const len = Math.hypot(b.x, b.y);
      if (on.every(Boolean)) {
        ctx.save();
        ctx.strokeStyle = withAlpha(theme.flux.startsWith('#') ? theme.flux : '#7c3aed', 0.35);
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(c.x, c.y, 1.5 * unit, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (len > 0.04) {
        drawArrow(ctx, c, { x: c.x + b.x * unit, y: c.y - b.y * unit }, theme.flux, 5);
      }
      machineLabel(
        ctx,
        theme,
        labels.resultant + ` = ${len.toFixed(2)}`,
        { x: c.x, y: secH - 8 },
        {
          align: 'center',
          color: theme.flux,
          bold: true,
        }
      );

      // Currents over one cycle.
      const ox = stacked ? 14 : half + 18;
      const oy = stacked ? secH + 10 : 20;
      const pw = (stacked ? w : w - half) - 36;
      const ph = (stacked ? h - secH : h) - 44;
      const X = (u: number): number => ox + 24 + u * (pw - 24);
      const Y = (v: number): number => oy + 14 + ph / 2 - (v * ph) / 2.5;
      machineLabel(ctx, theme, labels.currents, { x: ox, y: oy }, { bold: true });
      ctx.save();
      ctx.strokeStyle = theme.structureFaint;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      ctx.lineTo(X(1), Y(0));
      ctx.stroke();
      ctx.restore();
      PHASES.forEach((phName, k) => {
        ctx.save();
        ctx.strokeStyle = PHASE_COLOR[phName];
        ctx.globalAlpha = on[k] ? 1 : 0.2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let q = 0; q <= 120; q++) {
          const u = q / 120;
          const v = phaseCurrents(u * 2 * Math.PI)[k];
          if (q === 0) ctx.moveTo(X(u), Y(v));
          else ctx.lineTo(X(u), Y(v));
        }
        ctx.stroke();
        ctx.restore();
        machineLabel(
          ctx,
          theme,
          PHASE_LABEL[phName],
          { x: X(k / 3) + (k === 0 ? 10 : 0), y: Y(1) - 10 },
          {
            align: 'center',
            color: PHASE_COLOR[phName],
            bold: true,
          }
        );
      });
      const u = (((theta / (2 * Math.PI)) % 1) + 1) % 1;
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(X(u), Y(1.1));
      ctx.lineTo(X(u), Y(-1.1));
      ctx.stroke();
      ctx.restore();
    },
    [on, clock, labels]
  );

  const narrow = typeof window !== 'undefined' && window.innerWidth < 600;
  return (
    <AnimatedCanvas
      height={narrow ? 470 : 300}
      ariaLabel={ariaLabel}
      onDraw={handleDraw}
      deps={[on, clock.version, reducedMotion, labels]}
    />
  );
}
