'use client';

import { useCallback, useMemo, useRef } from 'react';
import {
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
import type { InductionParams } from '@/lib/machines/induction';
import type { InductionPart } from './InductionScene';

type Element = 'V1' | 'R1' | 'X1' | 'Xm' | 'X2' | 'R2' | 'RL';

/** The part of the real motor each element stands for. */
const ELEMENT_PART: Readonly<Record<Element, InductionPart>> = {
  V1: 'winding',
  R1: 'winding',
  X1: 'winding',
  Xm: 'field',
  X2: 'cage',
  R2: 'cage',
  RL: 'shaft',
};

const NAMES: Readonly<Record<Element, string>> = {
  V1: 'V₁',
  R1: 'R₁',
  X1: 'X₁',
  Xm: 'Xm',
  X2: 'X₂′',
  R2: 'R₂′',
  RL: 'R₂′(1−s)/s',
};

interface Layout {
  readonly narrow: boolean;
  readonly top: number;
  readonly bottom: number;
  readonly x: Readonly<Record<'src' | 'a' | 'b' | 'm' | 'c' | 'd' | 'e' | 'load', number>>;
  readonly rects: Readonly<Record<Element, Rect>>;
}

function layout(w: number, h: number): Layout {
  const narrow = w < 560;
  const top = narrow ? 54 : 62;
  const bottom = h - (narrow ? 40 : 46);
  const src = narrow ? 22 : 44;
  const load = w - (narrow ? 26 : 70);
  const span = load - src - (narrow ? 14 : 30);
  const x0 = src + (narrow ? 14 : 30);
  // R1, X1 | node m | X2, R2 | load
  const a = x0;
  const b = a + span * 0.22;
  const m = b + span * 0.2;
  const c = m + span * 0.06;
  const d = c + span * 0.24;
  const e = d + span * 0.24;
  const horiz = (x1: number, x2: number): Rect => ({
    x: x1 + 3,
    y: top - 14,
    w: x2 - x1 - 6,
    h: 28,
  });
  const vert = (x: number): Rect => ({ x: x - 12, y: top + 10, w: 24, h: bottom - top - 20 });
  return {
    narrow,
    top,
    bottom,
    x: { src, a, b, m, c, d, e, load },
    rects: {
      V1: { x: src - 16, y: (top + bottom) / 2 - 16, w: 32, h: 32 },
      R1: horiz(a, b),
      X1: horiz(b, m),
      Xm: vert(m),
      X2: horiz(c, d),
      R2: horiz(d, e),
      RL: vert(load),
    },
  };
}

const ohms = (v: number): string =>
  !Number.isFinite(v) ? '∞' : Math.abs(v) >= 10 ? `${v.toFixed(1)} Ω` : `${v.toFixed(2)} Ω`;

interface Props {
  readonly params: InductionParams;
  readonly s: number;
  readonly focus: InductionPart | null;
  readonly onFocus: (part: InductionPart | null) => void;
  readonly caption: string;
  readonly ariaLabel: string;
}

/**
 * Per-phase equivalent circuit, the transformer's with a turning
 * secondary: R₂′/s split into the rotor's own resistance R₂′ and
 * R₂′(1−s)/s, the "resistor" whose power is the mechanical output.
 * Hovering an element lights up its part in the motor, and back.
 */
export function InductionCircuit({
  params: p,
  s,
  focus,
  onFocus,
  caption,
  ariaLabel,
}: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const rl = Math.abs(s) < 1e-9 ? Infinity : (p.r2 * (1 - s)) / s;
  const values = useMemo<Readonly<Record<Element, string>>>(
    () => ({
      V1: `${(p.vLine / Math.sqrt(3)).toFixed(0)} V`,
      R1: ohms(p.r1),
      X1: ohms(p.x1),
      Xm: ohms(p.xm),
      X2: ohms(p.x2),
      R2: ohms(p.r2),
      RL: ohms(rl),
    }),
    [p, rl]
  );

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = layout(w, h);
      const { top, bottom } = l;
      const { src, a, b, m, c, d, e, load } = l.x;
      const lit = (el: Element): boolean => focus !== null && ELEMENT_PART[el] === focus;
      const colorOf = (el: Element): string =>
        el === 'V1'
          ? theme.input
          : el === 'Xm'
            ? theme.flux
            : el === 'RL'
              ? theme.active
              : theme.copperDark;
      const midY = (top + bottom) / 2;
      drawWire(
        ctx,
        [
          { x: src, y: midY - 16 },
          { x: src, y: top },
          { x: a, y: top },
        ],
        theme.structure,
        2
      );
      drawWire(
        ctx,
        [
          { x: m, y: top },
          { x: c, y: top },
        ],
        theme.structure,
        2
      );
      drawWire(
        ctx,
        [
          { x: e, y: top },
          { x: load, y: top },
          { x: load, y: top + 10 },
        ],
        theme.structure,
        2
      );
      drawWire(
        ctx,
        [
          { x: src, y: midY + 16 },
          { x: src, y: bottom },
          { x: load, y: bottom },
          { x: load, y: bottom - 10 },
        ],
        theme.structure,
        2
      );
      drawWire(
        ctx,
        [
          { x: m, y: top },
          { x: m, y: top + 10 },
        ],
        theme.structure,
        2
      );
      drawWire(
        ctx,
        [
          { x: m, y: bottom - 10 },
          { x: m, y: bottom },
        ],
        theme.structure,
        2
      );

      for (const el of Object.keys(l.rects) as Element[]) {
        if (lit(el)) drawFocusRing(ctx, theme, l.rects[el], el === 'V1' ? 'circle' : 'rect');
      }
      const lw = (el: Element): number => (lit(el) ? 3 : 2);
      drawSource(ctx, theme, { x: src, y: midY }, 16, 'ac');
      drawResistor(ctx, {
        from: { x: a, y: top },
        to: { x: b, y: top },
        color: colorOf('R1'),
        lineWidth: lw('R1'),
        ampPx: 6,
      });
      drawCoil(ctx, {
        from: { x: b, y: top },
        to: { x: m, y: top },
        color: colorOf('X1'),
        lineWidth: lw('X1'),
        loops: 3,
      });
      drawCoil(ctx, {
        from: { x: m, y: top + 10 },
        to: { x: m, y: bottom - 10 },
        color: colorOf('Xm'),
        lineWidth: lw('Xm'),
      });
      drawCoil(ctx, {
        from: { x: c, y: top },
        to: { x: d, y: top },
        color: colorOf('X2'),
        lineWidth: lw('X2'),
        loops: 3,
      });
      drawResistor(ctx, {
        from: { x: d, y: top },
        to: { x: e, y: top },
        color: colorOf('R2'),
        lineWidth: lw('R2'),
        ampPx: 6,
      });
      drawResistor(ctx, {
        from: { x: load, y: top + 10 },
        to: { x: load, y: bottom - 10 },
        color: colorOf('RL'),
        lineWidth: lw('RL'),
      });

      const label = (el: Element, at: Point, align: CanvasTextAlign): void => {
        machineLabel(ctx, theme, NAMES[el], at, { align, color: colorOf(el), bold: true });
        if (!l.narrow || el === 'RL') {
          machineLabel(
            ctx,
            theme,
            values[el],
            { x: at.x, y: at.y + 15 },
            { align, color: theme.text }
          );
        }
      };
      const ly = top - (l.narrow ? 22 : 38);
      label('R1', { x: (a + b) / 2, y: ly }, 'center');
      label('X1', { x: (b + m) / 2, y: ly }, 'center');
      label('X2', { x: (c + d) / 2, y: ly }, 'center');
      label('R2', { x: (d + e) / 2, y: ly }, 'center');
      label('Xm', { x: m + 14, y: midY - 6 }, 'left');
      label('RL', { x: load - 14, y: midY - 6 }, 'right');
      label('V1', { x: src, y: bottom + (l.narrow ? 16 : 18) }, 'center');
      if (!l.narrow) {
        machineLabel(
          ctx,
          theme,
          caption,
          { x: w / 2, y: h - 12 },
          { align: 'center', color: theme.structure }
        );
      }
    },
    [focus, values, caption]
  );

  return (
    <PlotCanvas
      height={250}
      ariaLabel={ariaLabel}
      onDraw={handleDraw}
      deps={[handleDraw]}
      onPointerMoveCanvas={(pos, ev) => {
        if (ev.pointerType !== 'mouse') return;
        const l = layout(sizeRef.current.width, sizeRef.current.height);
        const hit = (Object.keys(l.rects) as Element[]).find((k) => inRect(pos, l.rects[k], 4));
        const part = hit ? ELEMENT_PART[hit] : null;
        if (part !== focus) onFocus(part);
      }}
      onPointerDown={(pos) => {
        const l = layout(sizeRef.current.width, sizeRef.current.height);
        const hit = (Object.keys(l.rects) as Element[]).find((k) => inRect(pos, l.rects[k], 6));
        onFocus(hit ? ELEMENT_PART[hit] : null);
      }}
    />
  );
}
