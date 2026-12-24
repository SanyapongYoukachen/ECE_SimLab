'use client';

import { useCallback, useMemo } from 'react';
import { drawArrow, drawLaminatedBlock, machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { hysteresisLoop } from '@/lib/machines/transformer';
import type { MachineClock } from '../useMachineClock';

/** Silicon steel is "soft": a narrow loop. Plain steel is harder: a wide one. */
const SILICON = { hc: 40, bs: 1.7, h0: 120, hMax: 900 };
const PLAIN = { hc: 320, bs: 1.7, h0: 160, hMax: 900 };

interface Props {
  readonly core: 'laminated' | 'solid';
  readonly clock: MachineClock;
  readonly labels: {
    readonly section: string;
    readonly laminated: string;
    readonly solid: string;
    readonly loop: string;
    readonly silicon: string;
    readonly plain: string;
    readonly area: string;
  };
  readonly ariaLabel: string;
}

/**
 * Left: a slice through one limb, with the eddy currents the changing flux
 * drives round it: one big loop through solid iron, a thin one in each
 * insulated sheet of a laminated core. Right: the steel's B–H loop, with a
 * point riding round it in step with the machine; the loop's area is the
 * energy lost to hysteresis every cycle.
 */
export function CoreLossPanel({ core, clock, labels, ariaLabel }: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const loops = useMemo(
    () => ({
      silicon: hysteresisLoop(SILICON.hc, SILICON.bs, SILICON.h0, SILICON.hMax),
      plain: hysteresisLoop(PLAIN.hc, PLAIN.bs, PLAIN.h0, PLAIN.hMax),
    }),
    []
  );

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const theta = clock.angle();
      // Eddy currents follow dΦ/dt: strongest as the flux crosses zero.
      const dphi = Math.sin(theta);
      const stacked = w < 560;
      const half = stacked ? w : w / 2;
      const secH = stacked ? h / 2 : h;

      // --- Limb slice with eddy currents ---
      const box = {
        x: half * 0.22,
        y: 34,
        w: half * 0.56,
        h: secH - 70,
      };
      machineLabel(
        ctx,
        theme,
        labels.section,
        { x: half / 2, y: 14 },
        { align: 'center', bold: true }
      );
      if (core === 'laminated') {
        drawLaminatedBlock(ctx, theme, { rect: box, direction: 'v', pitch: box.w / 9 });
      } else {
        drawLaminatedBlock(ctx, theme, { rect: box, direction: 'v', pitch: box.w * 2 });
      }
      const strength = Math.abs(dphi);
      const dir = Math.sign(dphi) || 1;
      ctx.save();
      ctx.strokeStyle = theme.output;
      ctx.lineWidth = core === 'solid' ? 3 : 1.6;
      ctx.globalAlpha = 0.25 + 0.75 * strength;
      if (core === 'solid') {
        for (const k of [0.82, 0.55, 0.3]) {
          ctx.beginPath();
          ctx.ellipse(
            box.x + box.w / 2,
            box.y + box.h / 2,
            (box.w / 2) * k,
            (box.h / 2) * k * 0.9,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
        drawArrow(
          ctx,
          { x: box.x + box.w / 2 - 6 * dir, y: box.y + box.h * 0.09 },
          { x: box.x + box.w / 2 + 6 * dir, y: box.y + box.h * 0.09 },
          theme.output,
          2.5
        );
      } else {
        const pitch = box.w / 9;
        for (let k = 0; k < 9; k++) {
          ctx.beginPath();
          ctx.ellipse(
            box.x + pitch * (k + 0.5),
            box.y + box.h / 2,
            pitch * 0.28,
            box.h * 0.4,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
      }
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        core === 'laminated' ? labels.laminated : labels.solid,
        {
          x: half / 2,
          y: box.y + box.h + 18,
        },
        { align: 'center', color: theme.output, bold: true }
      );

      // --- B–H loop ---
      const ox = stacked ? 0 : half;
      const oy = stacked ? secH : 0;
      const pl = ox + 44;
      const pr = ox + half - 14;
      const pt = oy + 34;
      const pb = oy + secH - 40;
      const cx = (pl + pr) / 2;
      const cy = (pt + pb) / 2;
      const sx = (pr - pl) / 2 / SILICON.hMax;
      const sy = (pb - pt) / 2 / 1.9;
      machineLabel(
        ctx,
        theme,
        labels.loop,
        { x: (pl + pr) / 2, y: oy + 14 },
        { align: 'center', bold: true }
      );
      ctx.save();
      ctx.strokeStyle = theme.structureFaint;
      ctx.beginPath();
      ctx.moveTo(pl, cy);
      ctx.lineTo(pr, cy);
      ctx.moveTo(cx, pt);
      ctx.lineTo(cx, pb);
      ctx.stroke();
      ctx.restore();
      machineLabel(ctx, theme, 'H', { x: pr, y: cy + 12 }, { align: 'right' });
      machineLabel(ctx, theme, 'B', { x: cx + 6, y: pt + 2 });

      const path = (loop: typeof loops.silicon): void => {
        ctx.beginPath();
        loop.upper.forEach(([hh, b], i) => {
          const x = cx + hh * sx;
          const y = cy - b * sy;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        for (let i = loop.lower.length - 1; i >= 0; i--) {
          ctx.lineTo(cx + loop.lower[i][0] * sx, cy - loop.lower[i][1] * sy);
        }
        ctx.closePath();
      };
      ctx.save();
      path(loops.plain);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = theme.structure;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      ctx.save();
      path(loops.silicon);
      ctx.fillStyle = withAlpha(theme.flux.startsWith('#') ? theme.flux : '#7c3aed', 0.18);
      ctx.fill();
      ctx.strokeStyle = theme.flux;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      // The operating point: B is set by the supply (−cos θ); H depends on which way B is moving.
      const bNow = -Math.cos(theta) * 1.45;
      const rising = Math.sin(theta) > 0;
      const atanh = (x: number): number => 0.5 * Math.log((1 + x) / (1 - x));
      const hNow =
        SILICON.h0 * atanh(Math.max(-0.999, Math.min(0.999, bNow / SILICON.bs))) +
        (rising ? SILICON.hc : -SILICON.hc);
      ctx.save();
      ctx.fillStyle = theme.flux;
      ctx.beginPath();
      ctx.arc(cx + hNow * sx, cy - bNow * sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      machineLabel(
        ctx,
        theme,
        labels.silicon,
        { x: cx + 8, y: pb + 16 },
        { color: theme.flux, bold: true }
      );
      machineLabel(
        ctx,
        theme,
        labels.plain,
        { x: cx - 8, y: pb + 16 },
        { align: 'right', color: theme.structure }
      );
      machineLabel(ctx, theme, labels.area, { x: pl, y: pt + 12 }, { color: theme.text });
    },
    [core, clock, labels, loops]
  );

  const narrow = typeof window !== 'undefined' && window.innerWidth < 600;
  return (
    <AnimatedCanvas
      height={narrow ? 520 : 300}
      ariaLabel={ariaLabel}
      onDraw={handleDraw}
      deps={[core, clock.version, reducedMotion, labels]}
    />
  );
}
