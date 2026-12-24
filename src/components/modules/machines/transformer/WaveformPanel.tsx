'use client';

import { useCallback } from 'react';
import { machineLabel, type PlotTheme } from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import type { Source } from '@/lib/machines/transformer';
import type { MachineClock } from '../useMachineClock';

const CYCLES = 2;
/** DC switch-on: flux builds with the winding's L/R time, then stops changing. */
const DC_TAU = 0.18;
const DC_ON = 0.08;

interface Props {
  readonly source: Source;
  readonly clock: MachineClock;
  readonly labels: {
    readonly v: string;
    readonly phi: string;
    readonly e: string;
    readonly eDc: string;
    readonly time: string;
    readonly dcNote: string;
  };
  readonly ariaLabel: string;
}

/** Signals at time x (in cycles), each as a fraction of its own peak. */
function signals(x: number, source: Source): { v: number; phi: number; e: number } {
  if (source === 'ac') {
    const th = 2 * Math.PI * x;
    return { v: Math.sin(th), phi: -Math.cos(th), e: Math.sin(th) };
  }
  if (x < DC_ON) return { v: 0, phi: 0, e: 0 };
  const t = (x - DC_ON) / DC_TAU;
  return { v: 1, phi: 1 - Math.exp(-t), e: Math.exp(-t) };
}

/**
 * Supply voltage, core flux and secondary EMF over two cycles, with a
 * playhead at the instant the machine is showing. On AC the flux lags the
 * voltage by a quarter cycle and the EMF follows the supply. On DC the
 * flux builds once and stops, so the EMF is only a brief pulse at switch-on.
 */
export function WaveformPanel({ source, clock, labels, ariaLabel }: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const left = 36;
      const right = w - 12;
      const top = 24;
      const bottom = h - 26;
      const mid = (top + bottom) / 2;
      const amp = (bottom - top) / 2 - 6;
      const X = (x: number): number => left + (x / CYCLES) * (right - left);
      const Y = (v: number): number => mid - v * amp;

      ctx.save();
      ctx.strokeStyle = theme.structureFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, mid);
      ctx.lineTo(right, mid);
      for (let k = 0; k <= CYCLES * 4; k++) {
        const x = X(k / 4);
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
      }
      ctx.stroke();
      ctx.restore();
      machineLabel(ctx, theme, '+1', { x: left - 6, y: Y(1) }, { align: 'right' });
      machineLabel(ctx, theme, '0', { x: left - 6, y: mid }, { align: 'right' });
      machineLabel(ctx, theme, '−1', { x: left - 6, y: Y(-1) }, { align: 'right' });
      machineLabel(ctx, theme, labels.time, { x: right, y: h - 10 }, { align: 'right' });

      const series: readonly [keyof ReturnType<typeof signals>, string][] = [
        ['phi', theme.flux],
        ['v', theme.input],
      ];
      for (const [key, color] of series) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = key === 'phi' ? 2.5 : 2;
        ctx.beginPath();
        for (let k = 0; k <= 240; k++) {
          const x = (k / 240) * CYCLES;
          const y = Y(signals(x, source)[key]);
          if (k === 0) ctx.moveTo(X(x), y);
          else ctx.lineTo(X(x), y);
        }
        ctx.stroke();
        ctx.restore();
      }
      // e2 as beads: on AC it lies exactly on v1 (in step, by design) and still shows.
      ctx.save();
      for (let k = 0; k <= 48; k++) {
        const x = (k / 48) * CYCLES;
        const y = Y(signals(x, source).e);
        ctx.fillStyle = theme.surface;
        ctx.beginPath();
        ctx.arc(X(x), y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.input;
        ctx.beginPath();
        ctx.arc(X(x), y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Playhead at the machine's instant (AC only: DC is one event, not a cycle).
      if (source === 'ac') {
        const x = (((clock.angle() / (2 * Math.PI)) % CYCLES) + CYCLES) % CYCLES;
        const s = signals(x, source);
        ctx.save();
        ctx.strokeStyle = theme.text;
        ctx.globalAlpha = 0.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(X(x), top);
        ctx.lineTo(X(x), bottom);
        ctx.stroke();
        ctx.restore();
        for (const [val, color] of [
          [s.phi, theme.flux],
          [s.v, theme.input],
        ] as const) {
          ctx.save();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(X(x), Y(val), 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        machineLabel(
          ctx,
          theme,
          labels.dcNote,
          { x: X(1.1), y: Y(-0.55) },
          {
            align: 'center',
            color: theme.text,
          }
        );
      }

      // Direct labels at the right end where there is room; narrow canvases use the legend above.
      if (w < 560) return;
      const end = signals(CYCLES * 0.985, source);
      const tags: [number, string, string][] = [
        [end.phi, labels.phi, theme.flux],
        [end.v, labels.v, theme.input],
        [end.e, source === 'ac' ? labels.e : labels.eDc, theme.input],
      ];
      tags.sort((a, b) => b[0] - a[0]);
      let lastY = -Infinity;
      for (const [val, text, color] of tags) {
        const y = Math.max(Y(val) - 8, lastY + 15);
        lastY = y;
        machineLabel(
          ctx,
          theme,
          text,
          { x: right - 4, y: Math.min(bottom - 4, y) },
          {
            align: 'right',
            color,
            bold: true,
          }
        );
      }
    },
    [source, clock, labels]
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="machine-legend" aria-hidden="true">
        <span>
          <svg width="22" height="8">
            <line x1="1" y1="4" x2="21" y2="4" stroke="var(--plot-input)" strokeWidth="2" />
          </svg>
          {labels.v}
        </span>
        <span>
          <svg width="22" height="8">
            {[3, 11, 19].map((x) => (
              <circle key={x} cx={x} cy="4" r="2.6" fill="var(--plot-input)" />
            ))}
          </svg>
          {source === 'ac' ? labels.e : labels.eDc}
        </span>
        <span>
          <svg width="22" height="8">
            <line x1="1" y1="4" x2="21" y2="4" stroke="var(--plot-flux)" strokeWidth="2.5" />
          </svg>
          {labels.phi}
        </span>
      </div>
      <AnimatedCanvas
        height={210}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[source, clock.version, reducedMotion, labels]}
      />
    </div>
  );
}
