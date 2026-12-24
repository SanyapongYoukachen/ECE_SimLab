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
  type Point,
  type Rect,
} from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import { DC_REF, type DcConnection, type DcPoint } from '@/lib/machines/dc';
import type { DcPart } from './DcScene';

type Element = 'Ra' | 'Ea' | 'Rf' | 'F' | 'S';

/** The part of the real machine each element stands for. */
const ELEMENT_PART: Readonly<Record<Element, DcPart>> = {
  Ra: 'conductors',
  Ea: 'armature',
  Rf: 'fieldWinding',
  F: 'fieldWinding',
  S: 'fieldWinding',
};

export interface DcCircuitLabels {
  readonly supply: string;
  readonly fieldSupply: string;
  readonly field: string;
  readonly seriesField: string;
  readonly caption: string;
}

interface Layout {
  readonly narrow: boolean;
  readonly top: number;
  readonly bottom: number;
  readonly src: number;
  /** Shunt field branch (or the separate field loop's coil). */
  readonly xf: number;
  /** Armature branch. */
  readonly xa: number;
  /** The separate field's own source. */
  readonly xs: number;
  /** Series field, on the top rail between these two x. */
  readonly series: readonly [number, number] | null;
  readonly rects: Partial<Record<Element, Rect>>;
  readonly armY: number;
}

function layout(w: number, h: number, conn: DcConnection): Layout {
  const narrow = w < 560;
  const top = 52;
  const bottom = h - (narrow ? 34 : 44);
  const src = narrow ? 26 : 56;
  const right = w - (narrow ? 70 : 120);
  const span = right - src;
  const armY = (top + bottom) / 2 + 22;
  let xf = src + span * 0.45;
  let xa = right;
  let xs = 0;
  let series: readonly [number, number] | null = null;
  if (conn === 'separate') {
    xa = src + span * 0.42;
    xs = src + span * 0.68;
    xf = right;
  } else if (conn === 'series') {
    series = [src + span * 0.3, src + span * 0.7];
  } else if (conn === 'compound') {
    xf = src + span * 0.32;
    series = [src + span * 0.5, src + span * 0.82];
  }
  const vert = (x: number, y0: number, y1: number): Rect => ({
    x: x - 13,
    y: y0,
    w: 26,
    h: y1 - y0,
  });
  const fieldMid = (top + bottom) / 2;
  const rects: Partial<Record<Element, Rect>> = {
    Ra: vert(xa, top + 8, armY - 22),
    Ea: { x: xa - 20, y: armY - 20, w: 40, h: 40 },
  };
  if (conn !== 'series') {
    rects.Rf = vert(xf, top + 8, fieldMid - 2);
    rects.F = vert(xf, fieldMid + 2, bottom - 8);
  }
  if (series) rects.S = { x: series[0] + 2, y: top - 13, w: series[1] - series[0] - 4, h: 26 };
  return { narrow, top, bottom, src, xf, xa, xs, series, rects, armY };
}

interface Props {
  readonly point: DcPoint;
  readonly rf: number;
  readonly focus: DcPart | null;
  readonly onFocus: (part: DcPart | null) => void;
  readonly labels: DcCircuitLabels;
  readonly ariaLabel: string;
}

const amps = (i: number): string => `${Math.abs(i) >= 100 ? i.toFixed(0) : i.toFixed(1)} A`;

/**
 * The machine's circuit for the chosen field connection, with the three
 * currents drawn as arrows. Ea and Ra are the armature; the field is a
 * coil (with its rheostat) across the supply, in series with the
 * armature, both (compound) or on its own supply (separately excited).
 * As a generator the armature and line current arrows turn round.
 */
export function DcCircuit({
  point,
  rf,
  focus,
  onFocus,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const conn = point.connection;

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = layout(w, h, conn);
      const { top, bottom, src, xf, xa, xs, series, armY } = l;
      const lit = (el: Element): boolean => focus !== null && ELEMENT_PART[el] === focus;
      const lw = (el: Element): number => (lit(el) ? 3 : 2);
      const wire = (pts: readonly Point[]): void => drawWire(ctx, pts, theme.structure, 2);
      const midY = (top + bottom) / 2;
      const gen = point.generating;

      for (const el of Object.keys(l.rects) as Element[]) {
        const r = l.rects[el];
        if (r && lit(el)) drawFocusRing(ctx, theme, r, el === 'Ea' ? 'circle' : 'rect');
      }

      // --- Supply and rails ---
      const railEnd = conn === 'separate' ? xa : xa;
      drawSource(ctx, theme, { x: src, y: midY }, 16, 'dc');
      wire([
        { x: src, y: midY - 16 },
        { x: src, y: top },
        { x: series ? series[0] : railEnd, y: top },
      ]);
      if (series)
        wire([
          { x: series[1], y: top },
          { x: railEnd, y: top },
        ]);
      wire([
        { x: src, y: midY + 16 },
        { x: src, y: bottom },
        { x: xa, y: bottom },
      ]);
      if (conn === 'shunt' || conn === 'compound') {
        wire([
          { x: xf, y: top },
          { x: xf, y: top + 8 },
        ]);
        wire([
          { x: xf, y: bottom - 8 },
          { x: xf, y: bottom },
        ]);
      }
      machineLabel(
        ctx,
        theme,
        labels.supply,
        { x: src + 22, y: midY - 4 },
        { color: theme.input, bold: true }
      );
      machineLabel(ctx, theme, `${point.va.toFixed(0)} V`, { x: src + 22, y: midY + 12 }, {});

      // --- Series field ---
      if (series) {
        drawCoil(ctx, {
          from: { x: series[0], y: top },
          to: { x: series[1], y: top },
          color: theme.copperDark,
          lineWidth: lw('S'),
          loops: 4,
        });
        machineLabel(
          ctx,
          theme,
          labels.seriesField,
          { x: (series[0] + series[1]) / 2, y: top - 22 },
          { align: 'center', color: theme.copperDark, bold: true }
        );
      }

      // --- Field branch (shunt and compound across the supply; separate on its own) ---
      const drawField = (x: number): void => {
        drawResistor(ctx, {
          from: { x, y: top + 8 },
          to: { x, y: midY - 2 },
          color: theme.copperDark,
          lineWidth: lw('Rf'),
          ampPx: 6,
        });
        drawCoil(ctx, {
          from: { x, y: midY + 2 },
          to: { x, y: bottom - 8 },
          color: theme.copperDark,
          lineWidth: lw('F'),
          loops: 4,
        });
        machineLabel(
          ctx,
          theme,
          `Rf ${rf.toFixed(0)} Ω`,
          { x: x - 16, y: (top + midY) / 2 },
          { align: 'right', color: theme.copperDark, bold: true }
        );
        machineLabel(
          ctx,
          theme,
          labels.field,
          { x: x - 16, y: (midY + bottom) / 2 },
          { align: 'right', color: theme.copperDark }
        );
        // If arrow, beside the branch, always downwards through the field.
        if (point.iField > 0.01) {
          drawArrow(ctx, { x: x + 16, y: midY - 18 }, { x: x + 16, y: midY + 18 }, theme.output, 2);
          machineLabel(
            ctx,
            theme,
            `If ${amps(point.iField)}`,
            { x: x + 22, y: midY },
            { color: theme.output, bold: true, within: { min: 4, max: w - 4 } }
          );
        }
      };
      if (conn === 'shunt' || conn === 'compound') drawField(xf);
      if (conn === 'separate') {
        // A loop of its own: source at xs, field at xf, joined top and bottom.
        drawSource(ctx, theme, { x: xs, y: midY }, 14, 'dc');
        wire([
          { x: xs, y: midY - 14 },
          { x: xs, y: top },
          { x: xf, y: top },
          { x: xf, y: top + 8 },
        ]);
        wire([
          { x: xs, y: midY + 14 },
          { x: xs, y: bottom },
          { x: xf, y: bottom },
          { x: xf, y: bottom - 8 },
        ]);
        drawField(xf);
        machineLabel(
          ctx,
          theme,
          labels.fieldSupply,
          { x: (xs + xf) / 2, y: top - 12 },
          { align: 'center', color: theme.input }
        );
      }

      // --- Armature: Ra, then the armature with its brushes and Ea ---
      drawResistor(ctx, {
        from: { x: xa, y: top + 8 },
        to: { x: xa, y: armY - 22 },
        color: theme.copperDark,
        lineWidth: lw('Ra'),
        ampPx: 6,
      });
      wire([
        { x: xa, y: top },
        { x: xa, y: top + 8 },
      ]);
      wire([
        { x: xa, y: armY + 20 },
        { x: xa, y: bottom },
      ]);
      ctx.save();
      ctx.fillStyle = theme.surface;
      ctx.strokeStyle = lit('Ea') ? theme.accent : theme.text;
      ctx.lineWidth = lw('Ea');
      ctx.beginPath();
      ctx.arc(xa, armY, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b2d33';
      ctx.fillRect(xa - 6, armY - 22, 12, 5);
      ctx.fillRect(xa - 6, armY + 17, 12, 5);
      ctx.restore();
      machineLabel(ctx, theme, 'A', { x: xa, y: armY }, { align: 'center', bold: true });
      machineLabel(ctx, theme, '+', { x: xa - 24, y: armY - 12 }, { align: 'center', bold: true });
      machineLabel(ctx, theme, '−', { x: xa - 24, y: armY + 14 }, { align: 'center', bold: true });
      const right = { min: 4, max: w - 4 };
      machineLabel(
        ctx,
        theme,
        `Ra ${DC_REF.ra} Ω`,
        { x: xa + 16, y: (top + armY - 22) / 2 },
        { color: theme.copperDark, bold: true, within: right }
      );
      machineLabel(
        ctx,
        theme,
        `Ea ${point.ea.toFixed(0)} V`,
        { x: xa + 26, y: armY },
        { color: theme.input, bold: true, within: right }
      );
      // Ia arrow beside the armature: down into the machine as a motor, up out as a generator.
      if (Math.abs(point.ia) > 0.05) {
        const y0 = armY + 30;
        const y1 = Math.min(bottom - 6, armY + 62);
        drawArrow(
          ctx,
          { x: xa + 18, y: gen ? y1 : y0 },
          { x: xa + 18, y: gen ? y0 : y1 },
          theme.output,
          2.5
        );
        machineLabel(
          ctx,
          theme,
          `Ia ${amps(Math.abs(point.ia))}`,
          { x: xa + 26, y: (y0 + y1) / 2 },
          { color: theme.output, bold: true, within: right }
        );
      }
      // IL arrow on the top rail, just after the supply.
      if (Math.abs(point.iLine) > 0.05) {
        const x0 = src + 12;
        const x1 = src + (l.narrow ? 46 : 62);
        drawArrow(
          ctx,
          { x: gen ? x1 : x0, y: top + 14 },
          { x: gen ? x0 : x1, y: top + 14 },
          theme.output,
          2.5
        );
        machineLabel(
          ctx,
          theme,
          `IL ${amps(Math.abs(point.iLine))}`,
          { x: x0, y: top + 30 },
          { color: theme.output, bold: true }
        );
      }
      if (!l.narrow) {
        machineLabel(
          ctx,
          theme,
          labels.caption,
          { x: w / 2, y: h - 12 },
          { align: 'center', color: theme.structure, within: right }
        );
      }
    },
    [conn, focus, labels, point, rf]
  );

  const hitAt = (pos: Point, pad: number): DcPart | null => {
    const l = layout(sizeRef.current.width, sizeRef.current.height, conn);
    const hit = (Object.keys(l.rects) as Element[]).find((k) => {
      const r = l.rects[k];
      return r ? inRect(pos, r, pad) : false;
    });
    return hit ? ELEMENT_PART[hit] : null;
  };

  return (
    <PlotCanvas
      height={270}
      ariaLabel={ariaLabel}
      onDraw={handleDraw}
      deps={[handleDraw]}
      onPointerMoveCanvas={(pos, ev) => {
        if (ev.pointerType !== 'mouse') return;
        const part = hitAt(pos, 4);
        if (part !== focus) onFocus(part);
      }}
      onPointerDown={(pos) => onFocus(hitAt(pos, 6))}
    />
  );
}
