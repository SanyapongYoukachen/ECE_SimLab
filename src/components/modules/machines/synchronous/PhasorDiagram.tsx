'use client';

import { useCallback, useRef, type KeyboardEvent } from 'react';
import { drawArrow, machineLabel, type PlotTheme, type Point } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import type { SyncPoint } from '@/lib/machines/synchronous';

export interface PhasorLabels {
  readonly title: string;
  readonly drop: string;
  readonly drag: string;
  readonly pq: (p: string, q: string, state: string) => string;
  readonly states: { readonly under: string; readonly normal: string; readonly over: string };
}

interface Props {
  readonly point: SyncPoint;
  readonly onChange: (e: number, deltaDeg: number) => void;
  readonly labels: PhasorLabels;
  readonly ariaLabel: string;
}

/** The view, in per unit: fixed, so the diagram does not rescale while you drag. */
const VIEW = { x0: -0.6, x1: 2.6, y0: -1.6, y1: 2.2 };
export const E_RANGE = { min: 0.3, max: 2.5 } as const;
export const DELTA_LIMIT = 89;

/**
 * The phasor diagram, E = V + jXs·I: V along the reference, I at its power
 * factor angle, the drop jXs·I from V's tip to E's tip, and the load angle δ
 * between V and E. Drag E's tip (or use the arrow keys): longer is more
 * field current, round to a bigger δ is more power.
 */
export function PhasorDiagram({ point, onChange, labels, ariaLabel }: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragging = useRef(false);

  const geometry = (w: number, h: number) => {
    const s = Math.min((w - 24) / (VIEW.x1 - VIEW.x0), (h - 44) / (VIEW.y1 - VIEW.y0));
    // Centred across the width; the height usually sets the scale.
    const o = { x: (w - (VIEW.x1 - VIEW.x0) * s) / 2 - VIEW.x0 * s, y: 34 + VIEW.y1 * s };
    return { s, o, P: (x: number, y: number): Point => ({ x: o.x + x * s, y: o.y - y * s }) };
  };

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const { s, o, P } = geometry(w, h);
      const inside = { min: 4, max: w - 4 };
      machineLabel(ctx, theme, labels.title, { x: 8, y: 14 }, { bold: true });
      machineLabel(
        ctx,
        theme,
        labels.pq(
          point.p.toFixed(2),
          `${point.q >= 0 ? '+' : '−'}${Math.abs(point.q).toFixed(2)}`,
          labels.states[point.excitation]
        ),
        // A second line on a phone, where it would run into the title.
        w < 480 ? { x: 8, y: 30 } : { x: w - 8, y: 14 },
        { align: w < 480 ? 'left' : 'right', bold: true, within: inside }
      );
      // Reference axis.
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(P(VIEW.x0, 0).x, o.y);
      ctx.lineTo(P(VIEW.x1, 0).x, o.y);
      ctx.stroke();
      ctx.restore();
      const { V, E, I } = point;
      const vTip = P(V.re, V.im);
      const eTip = P(E.re, E.im);
      const iTip = P(I.re, I.im);
      // δ arc between V and E, φ arc between V and I.
      const arc = (r: number, a0: number, a1: number, color: string, text: string): void => {
        if (Math.abs(a1 - a0) < 0.02) return;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(o.x, o.y, r, -a0, -a1, a1 > a0);
        ctx.stroke();
        ctx.restore();
        const m = (a0 + a1) / 2;
        machineLabel(
          ctx,
          theme,
          text,
          { x: o.x + Math.cos(m) * (r + 12), y: o.y - Math.sin(m) * (r + 12) },
          {
            align: 'center',
            color,
            bold: true,
          }
        );
      };
      const eAng = Math.atan2(E.im, E.re);
      const iAng = Math.atan2(I.im, I.re);
      arc(s * 0.75, 0, eAng, theme.input, 'δ');
      if (point.i > 0.05) arc(s * 0.45, 0, iAng, theme.output, 'φ');
      // Drop jXs·I, from V to E.
      ctx.save();
      ctx.setLineDash([6, 4]);
      drawArrow(ctx, vTip, eTip, theme.input, 2);
      ctx.restore();
      const dm = { x: (vTip.x + eTip.x) / 2, y: (vTip.y + eTip.y) / 2 };
      machineLabel(
        ctx,
        theme,
        labels.drop,
        { x: dm.x + 8, y: dm.y },
        { color: theme.input, within: inside }
      );
      // V, I and E.
      drawArrow(ctx, o, vTip, theme.input, 3);
      machineLabel(
        ctx,
        theme,
        `V = ${Math.hypot(V.re, V.im).toFixed(2)}`,
        { x: vTip.x + 4, y: vTip.y + 16 },
        {
          color: theme.input,
          bold: true,
        }
      );
      if (point.i > 0.02) drawArrow(ctx, o, iTip, theme.output, 3);
      machineLabel(
        ctx,
        theme,
        `I = ${point.i.toFixed(2)}`,
        {
          x: iTip.x + (I.re >= 0 ? 6 : -6),
          y: iTip.y + (I.im >= 0 ? -10 : 14),
        },
        { align: I.re >= 0 ? 'left' : 'right', color: theme.output, bold: true, within: inside }
      );
      drawArrow(ctx, o, eTip, theme.input, 4);
      ctx.save();
      ctx.fillStyle = theme.surface;
      ctx.strokeStyle = theme.input;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(eTip.x, eTip.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        `E = ${point.e.toFixed(2)} ∠ ${point.deltaDeg.toFixed(1)}°`,
        {
          x: eTip.x + 12,
          y: eTip.y - 12,
        },
        { color: theme.input, bold: true, within: inside }
      );
    },
    [point, labels]
  );

  const setFrom = (x: number, y: number): void => {
    const { width: w, height: h } = sizeRef.current;
    const { s, o } = geometry(w, h);
    const ex = (x - o.x) / s;
    const ey = (o.y - y) / s;
    const e = Math.min(E_RANGE.max, Math.max(E_RANGE.min, Math.hypot(ex, ey)));
    const d = Math.max(
      -DELTA_LIMIT,
      Math.min(DELTA_LIMIT, (Math.atan2(ey, Math.max(ex, 0.001)) * 180) / Math.PI)
    );
    onChange(Math.round(e * 100) / 100, d);
  };
  const keys = (ev: KeyboardEvent<HTMLCanvasElement>): void => {
    let e = point.e;
    let d = point.deltaDeg;
    if (ev.key === 'ArrowUp') e = Math.min(E_RANGE.max, e + 0.02);
    else if (ev.key === 'ArrowDown') e = Math.max(E_RANGE.min, e - 0.02);
    else if (ev.key === 'ArrowLeft') d = Math.min(DELTA_LIMIT, d + 1);
    else if (ev.key === 'ArrowRight') d = Math.max(-DELTA_LIMIT, d - 1);
    else return;
    ev.preventDefault();
    onChange(Math.round(e * 100) / 100, d);
  };

  return (
    <div className="flex flex-col gap-2">
      <PlotCanvas
        height={440}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[handleDraw]}
        interactive
        onPointerDown={(pos, ev) => {
          dragging.current = true;
          ev.currentTarget.setPointerCapture(ev.pointerId);
          setFrom(pos.x, pos.y);
        }}
        onPointerMoveCanvas={(pos) => dragging.current && setFrom(pos.x, pos.y)}
        onPointerUpCanvas={() => (dragging.current = false)}
        onKeyDownCanvas={keys}
      />
      <p className="muted text-sm">{labels.drag}</p>
    </div>
  );
}
