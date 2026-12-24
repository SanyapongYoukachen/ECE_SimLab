'use client';

import { useCallback, useRef } from 'react';
import {
  drawArrow,
  drawCoil,
  drawFocusRing,
  drawResistor,
  drawSource,
  drawWire,
  inRect,
  machineLabel,
  type PlotTheme,
  type Rect,
} from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import { SYNC_REF, type Operating } from '@/lib/machines/synchronous';
import type { SyncPart } from './SyncScene';

type Element = 'E' | 'Xs' | 'Ra' | 'F';

const ELEMENT_PART: Readonly<Record<Element, SyncPart>> = {
  E: 'rotor',
  Xs: 'winding',
  Ra: 'winding',
  F: 'fieldWinding',
};

export interface SyncCircuitLabels {
  readonly field: string;
  readonly grid: string;
  readonly caption: string;
}

interface Props {
  readonly op: Operating;
  readonly focus: SyncPart | null;
  readonly onFocus: (part: SyncPart | null) => void;
  readonly labels: SyncCircuitLabels;
  readonly ariaLabel: string;
}

function layout(w: number, h: number) {
  const narrow = w < 480;
  const top = 56;
  const bottom = h - 40;
  const mid = (top + bottom) / 2;
  const xf = narrow ? 30 : 60;
  const xe = xf + (narrow ? 64 : 90);
  const xT = w - (narrow ? 40 : 70);
  const x1 = xe + (xT - xe) * 0.18;
  const x2 = xe + (xT - xe) * 0.5;
  const x3 = xe + (xT - xe) * 0.58;
  const x4 = xe + (xT - xe) * 0.82;
  const rects: Record<Element, Rect> = {
    E: { x: xe - 22, y: mid - 22, w: 44, h: 44 },
    Xs: { x: x1, y: top - 14, w: x2 - x1, h: 28 },
    Ra: { x: x3, y: top - 14, w: x4 - x3, h: 28 },
    F: { x: xf - 14, y: mid - 30, w: 28, h: 60 },
  };
  return { narrow, top, bottom, mid, xf, xe, xT, x1, x2, x3, x4, rects };
}

/**
 * One phase of the machine: the EMF E that the rotor's field induces,
 * behind the synchronous reactance Xs and the small winding resistance Ra,
 * connected to the grid at V. The DC field coil beside E is what sets its
 * size. The current arrow points out to the grid when generating, in when
 * motoring.
 */
export function SyncCircuit({ op, focus, onFocus, labels, ariaLabel }: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = layout(w, h);
      const lit = (el: Element): boolean => focus !== null && ELEMENT_PART[el] === focus;
      const lw = (el: Element): number => (lit(el) ? 3 : 2);
      for (const el of Object.keys(l.rects) as Element[]) {
        if (lit(el)) drawFocusRing(ctx, theme, l.rects[el], el === 'E' ? 'circle' : 'rect');
      }
      const wire = (pts: { x: number; y: number }[]): void =>
        drawWire(ctx, pts, theme.structure, 2);
      // Main loop.
      wire([
        { x: l.xe, y: l.mid - 20 },
        { x: l.xe, y: l.top },
        { x: l.x1, y: l.top },
      ]);
      wire([
        { x: l.x2, y: l.top },
        { x: l.x3, y: l.top },
      ]);
      wire([
        { x: l.x4, y: l.top },
        { x: l.xT, y: l.top },
      ]);
      wire([
        { x: l.xe, y: l.mid + 20 },
        { x: l.xe, y: l.bottom },
        { x: l.xT, y: l.bottom },
      ]);
      drawSource(ctx, theme, { x: l.xe, y: l.mid }, 20, 'ac');
      drawCoil(ctx, {
        from: { x: l.x1, y: l.top },
        to: { x: l.x2, y: l.top },
        color: theme.copperDark,
        lineWidth: lw('Xs'),
        loops: 4,
      });
      drawResistor(ctx, {
        from: { x: l.x3, y: l.top },
        to: { x: l.x4, y: l.top },
        color: theme.copperDark,
        lineWidth: lw('Ra'),
        ampPx: 6,
      });
      machineLabel(
        ctx,
        theme,
        `jXs = j${SYNC_REF.xs}`,
        { x: (l.x1 + l.x2) / 2, y: l.top - 22 },
        {
          align: 'center',
          color: theme.copperDark,
          bold: true,
        }
      );
      machineLabel(
        ctx,
        theme,
        `Ra ≈ 0`,
        { x: (l.x3 + l.x4) / 2, y: l.top - 22 },
        { align: 'center', color: theme.copperDark, bold: true }
      );
      // Terminals: the grid.
      for (const y of [l.top, l.bottom]) {
        ctx.save();
        ctx.fillStyle = theme.surface;
        ctx.strokeStyle = theme.input;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(l.xT, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = theme.input;
      ctx.lineWidth = 1.5;
      drawArrow(ctx, { x: l.xT, y: l.bottom - 8 }, { x: l.xT, y: l.top + 8 }, theme.input, 1.5);
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        'V',
        { x: l.xT + 10, y: l.mid - 8 },
        { color: theme.input, bold: true }
      );
      machineLabel(
        ctx,
        theme,
        labels.grid,
        { x: l.xT + 10, y: l.mid + 10 },
        {
          color: theme.input,
          within: { min: 4, max: w - 4 },
        }
      );
      // E label and the field coil beside it, coupled by a dashed link.
      if (op.synchronous) {
        machineLabel(
          ctx,
          theme,
          `E ${op.e.toFixed(2)}∠${op.deltaDeg.toFixed(0)}°`,
          { x: l.xe + 26, y: l.mid + 4 },
          {
            color: theme.input,
            bold: true,
          }
        );
      } else {
        machineLabel(
          ctx,
          theme,
          `E ${op.e.toFixed(2)}`,
          { x: l.xe + 26, y: l.mid + 4 },
          { color: theme.input, bold: true }
        );
      }
      drawCoil(ctx, {
        from: { x: l.xf, y: l.mid - 26 },
        to: { x: l.xf, y: l.mid + 26 },
        color: theme.copperDark,
        lineWidth: lw('F'),
        loops: 4,
      });
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(l.xf + 10, l.mid);
      ctx.lineTo(l.xe - 22, l.mid);
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.field,
        { x: l.xf, y: l.bottom + 22 },
        {
          align: 'center',
          color: theme.copperDark,
          within: { min: 4, max: w - 4 },
        }
      );
      // Current arrow on the top rail.
      if (op.synchronous && op.i > 0.02) {
        const out = op.p >= 0;
        const y = l.top + 18;
        const a = { x: l.x2 + 4, y };
        const b = { x: l.x3 + (l.x4 - l.x3) * 0.6, y };
        drawArrow(ctx, out ? a : b, out ? b : a, theme.output, 2.5);
        machineLabel(
          ctx,
          theme,
          `I ${op.i.toFixed(2)} pu`,
          { x: (a.x + b.x) / 2, y: y + 14 },
          {
            align: 'center',
            color: theme.output,
            bold: true,
          }
        );
      }
      machineLabel(
        ctx,
        theme,
        labels.caption,
        { x: 8, y: 14 },
        { color: theme.structure, within: { min: 4, max: w - 4 } }
      );
    },
    [op, focus, labels]
  );
  const hit = (x: number, y: number): SyncPart | null => {
    const l = layout(sizeRef.current.width, sizeRef.current.height);
    for (const el of Object.keys(l.rects) as Element[])
      if (inRect({ x, y }, l.rects[el], 4)) return ELEMENT_PART[el];
    return null;
  };
  return (
    <PlotCanvas
      height={240}
      ariaLabel={ariaLabel}
      onDraw={handleDraw}
      deps={[handleDraw]}
      interactive
      onPointerDown={(pos) => onFocus(hit(pos.x, pos.y))}
      onPointerMoveCanvas={(pos, ev) => {
        if (ev.pointerType !== 'mouse') return;
        const part = hit(pos.x, pos.y);
        if (part !== focus) onFocus(part);
      }}
    />
  );
}
