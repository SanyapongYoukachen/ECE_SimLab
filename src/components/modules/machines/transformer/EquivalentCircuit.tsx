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
  withGlow,
  type PlotTheme,
  type Point,
  type Rect,
} from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import type { Circuit } from '@/lib/machines/transformer';
import type { TransformerPart } from './TransformerScene';

type Element = 'V1' | 'Rc' | 'Xm' | 'R1' | 'X1' | 'R2' | 'X2' | 'ZL';

/** Which part of the real transformer each circuit element stands for. */
export const ELEMENT_PART: Readonly<Record<Element, TransformerPart>> = {
  V1: 'supply',
  Rc: 'core',
  Xm: 'core',
  R1: 'primary',
  X1: 'primary',
  R2: 'secondary',
  X2: 'secondary',
  ZL: 'load',
};

const NAMES: Readonly<Record<Element, string>> = {
  V1: 'V₁',
  Rc: 'Rc',
  Xm: 'Xm',
  R1: 'R₁',
  X1: 'X₁',
  R2: 'R₂′',
  X2: 'X₂′',
  ZL: 'Z′load',
};

interface Layout {
  readonly narrow: boolean;
  readonly top: number;
  readonly bottom: number;
  readonly rects: Readonly<Record<Element, Rect>>;
  readonly xs: {
    readonly src: number;
    readonly rc: number;
    readonly xm: number;
    readonly series: readonly number[];
    readonly load: number;
  };
}

function layout(w: number, h: number): Layout {
  const narrow = w < 560;
  const top = narrow ? 56 : 64;
  const bottom = h - (narrow ? 40 : 46);
  const src = narrow ? 24 : 46;
  const rc = src + (narrow ? 40 : 84);
  const xm = rc + (narrow ? 34 : 64);
  const load = w - (narrow ? 22 : 46);
  const s0 = xm + (narrow ? 22 : 44);
  const s1 = load - (narrow ? 16 : 40);
  const seg = (s1 - s0) / 4;
  const series = [0, 1, 2, 3, 4].map((k) => s0 + k * seg);
  const vert = (x: number): Rect => ({ x: x - 12, y: top + 10, w: 24, h: bottom - top - 20 });
  const horiz = (k: number): Rect => ({ x: series[k] + 4, y: top - 14, w: seg - 8, h: 28 });
  return {
    narrow,
    top,
    bottom,
    xs: { src, rc, xm, series, load },
    rects: {
      V1: { x: src - 16, y: (top + bottom) / 2 - 16, w: 32, h: 32 },
      Rc: vert(rc),
      Xm: vert(xm),
      R1: horiz(0),
      X1: horiz(1),
      R2: horiz(2),
      X2: horiz(3),
      ZL: vert(load),
    },
  };
}

interface Props {
  readonly circuit: Circuit;
  readonly focus: TransformerPart | null;
  readonly onFocus: (part: TransformerPart | null) => void;
  readonly caption: string;
  readonly ariaLabel: string;
}

const ohms = (v: number): string =>
  v >= 1000 ? `${(v / 1000).toFixed(1)} kΩ` : v >= 10 ? `${v.toFixed(1)} Ω` : `${v.toFixed(2)} Ω`;

/**
 * The approximate equivalent circuit referred to the HV side. Every element
 * is a part of the real transformer: Rc and Xm the core, R₁ and X₁ the
 * primary winding, R₂' and X₂' the secondary seen through a². Hover an
 * element and the part lights up in the machine, and the other way round.
 */
export function EquivalentCircuit({
  circuit: c,
  focus,
  onFocus,
  caption,
  ariaLabel,
}: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const values = useMemo(
    (): Readonly<Record<Element, string>> => ({
      V1: '2200 V',
      Rc: ohms(c.rc),
      Xm: ohms(c.xm),
      R1: ohms(c.r1),
      X1: ohms(c.x1),
      R2: ohms(c.r2Ref),
      X2: ohms(c.x2Ref),
      ZL: '',
    }),
    [c]
  );

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = layout(w, h);
      const { top, bottom } = l;
      const { src, rc, xm, series, load } = l.xs;
      const lit = (e: Element): boolean => focus !== null && ELEMENT_PART[e] === focus;
      const colorOf = (e: Element): string =>
        e === 'V1'
          ? theme.input
          : e === 'ZL'
            ? theme.active
            : ELEMENT_PART[e] === 'core'
              ? theme.flux
              : theme.copperDark;

      drawWire(
        ctx,
        [
          { x: src, y: (top + bottom) / 2 - 16 },
          { x: src, y: top },
          { x: series[0], y: top },
        ],
        theme.structure,
        2
      );
      drawWire(
        ctx,
        [
          { x: series[4], y: top },
          { x: load, y: top },
          { x: load, y: top + 10 },
        ],
        theme.structure,
        2
      );
      drawWire(
        ctx,
        [
          { x: src, y: (top + bottom) / 2 + 16 },
          { x: src, y: bottom },
          { x: load, y: bottom },
          { x: load, y: bottom - 10 },
        ],
        theme.structure,
        2
      );
      for (const x of [rc, xm]) {
        drawWire(
          ctx,
          [
            { x, y: top },
            { x, y: top + 10 },
          ],
          theme.structure,
          2
        );
        drawWire(
          ctx,
          [
            { x, y: bottom - 10 },
            { x, y: bottom },
          ],
          theme.structure,
          2
        );
      }

      const withLight = (e: Element, draw: () => void): void => {
        if (lit(e)) withGlow(ctx, colorOf(e), draw);
        else draw();
      };
      withLight('V1', () => drawSource(ctx, theme, { x: src, y: (top + bottom) / 2 }, 16, 'ac'));
      withLight('Rc', () =>
        drawResistor(ctx, {
          from: { x: rc, y: top + 10 },
          to: { x: rc, y: bottom - 10 },
          color: colorOf('Rc'),
          lineWidth: lit('Rc') ? 3 : 2,
        })
      );
      withLight('Xm', () =>
        drawCoil(ctx, {
          from: { x: xm, y: top + 10 },
          to: { x: xm, y: bottom - 10 },
          color: colorOf('Xm'),
          lineWidth: lit('Xm') ? 3 : 2,
        })
      );
      const seriesEls: readonly Element[] = ['R1', 'X1', 'R2', 'X2'];
      seriesEls.forEach((e, k) => {
        const from: Point = { x: series[k], y: top };
        const to: Point = { x: series[k + 1], y: top };
        withLight(e, () =>
          e.startsWith('R')
            ? drawResistor(ctx, {
                from,
                to,
                color: colorOf(e),
                lineWidth: lit(e) ? 3 : 2,
                ampPx: 6,
              })
            : drawCoil(ctx, { from, to, color: colorOf(e), lineWidth: lit(e) ? 3 : 2, loops: 3 })
        );
      });
      withLight('ZL', () =>
        drawResistor(ctx, {
          from: { x: load, y: top + 10 },
          to: { x: load, y: bottom - 10 },
          color: colorOf('ZL'),
          lineWidth: lit('ZL') ? 3 : 2,
        })
      );

      for (const e of Object.keys(l.rects) as Element[]) {
        if (lit(e)) drawFocusRing(ctx, theme, l.rects[e], e === 'V1' ? 'circle' : 'rect');
      }

      // Names (always) and values (when there is room; the list below has them otherwise).
      const label = (e: Element, at: Point, align: CanvasTextAlign, valueBelow = true): void => {
        machineLabel(ctx, theme, NAMES[e], at, { align, color: colorOf(e), bold: true });
        if (!l.narrow && values[e]) {
          machineLabel(
            ctx,
            theme,
            values[e],
            { x: at.x, y: at.y + (valueBelow ? 15 : -15) },
            { align, color: theme.text }
          );
        }
      };
      seriesEls.forEach((e, k) =>
        label(e, { x: (series[k] + series[k + 1]) / 2, y: top - (l.narrow ? 22 : 38) }, 'center')
      );
      const midY = (top + bottom) / 2;
      label('Rc', { x: rc + 14, y: midY - 6 }, 'left');
      label('Xm', { x: xm + 14, y: midY - 6 }, 'left');
      label('ZL', { x: load - 14, y: midY - 6 }, 'right');
      label('V1', { x: src, y: bottom + (l.narrow ? 16 : 18) }, 'center');
      if (!l.narrow) {
        // Brackets naming which part each pair of elements stands for.
        machineLabel(
          ctx,
          theme,
          caption,
          { x: w / 2, y: h - 14 },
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
      deps={[focus, c, caption]}
      onPointerMoveCanvas={(pos, e) => {
        if (e.pointerType !== 'mouse') return;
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
