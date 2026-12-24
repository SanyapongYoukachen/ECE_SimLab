'use client';

import { useCallback, useRef, type PointerEvent } from 'react';
import {
  drawBadge,
  drawDotsAlong,
  drawFocusRing,
  drawFluxLoop,
  drawMeter,
  drawResistor,
  drawSource,
  drawWindowCore,
  drawWinding,
  drawWire,
  inRect,
  machineLabel,
  windowCoreBlocks,
  withAlpha,
  withGlow,
  type PlotTheme,
  type Point,
  type Rect,
  type WindowCore,
} from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { B_RATED, instant, type TransformerResult } from '@/lib/machines/transformer';
import type { MachineClock } from '../useMachineClock';

export type TransformerPart = 'core' | 'primary' | 'secondary' | 'flux' | 'supply' | 'load';

/** The order parts are numbered in, here and in the part list. */
export const TRANSFORMER_PARTS: readonly TransformerPart[] = [
  'core',
  'primary',
  'secondary',
  'flux',
  'supply',
  'load',
];

export interface SceneLabels {
  readonly core: string;
  readonly primary: string;
  readonly secondary: string;
  readonly turns: (n: number) => string;
  readonly supply: string;
  readonly load: string;
  readonly loadDetail: string;
  readonly open: string;
  readonly short: string;
  readonly saturated: string;
  readonly dcWarning: string;
  readonly flux: string;
}

interface Layout {
  readonly narrow: boolean;
  readonly core: WindowCore;
  readonly depth: number;
  readonly primary: Rect;
  readonly secondary: Rect;
  readonly window: Rect;
  readonly left: { readonly at: Point; readonly r: number };
  readonly right: { readonly at: Point; readonly r: number };
  readonly loadBox: Rect;
}

/** Geometry shared by drawing and pointer hit-testing. */
function sceneLayout(w: number, h: number): Layout {
  const narrow = w < 560;
  const depth = narrow ? 7 : 11;
  const topBand = narrow ? 46 : 58;
  const bottomBand = narrow ? 46 : 54;
  const coreH = h - topBand - bottomBand - depth;
  const coreW = Math.min(w * (narrow ? 0.5 : 0.44), coreH * 1.3, 380);
  const outer: Rect = { x: w / 2 - coreW / 2, y: topBand + depth, w: coreW, h: coreH };
  const limb = Math.round(coreW * 0.17);
  const core: WindowCore = { outer, limb };
  const coilW = limb * 1.9;
  const coilTop = outer.y + limb + 6;
  const coilBottom = outer.y + outer.h - limb - 6;
  const primary: Rect = {
    x: outer.x + limb / 2 - coilW / 2,
    y: coilTop,
    w: coilW,
    h: coilBottom - coilTop,
  };
  const secondary: Rect = {
    x: outer.x + outer.w - limb / 2 - coilW / 2,
    y: coilTop,
    w: coilW,
    h: coilBottom - coilTop,
  };
  const zone = primary.x;
  const r = narrow ? 15 : 20;
  const midY = outer.y + outer.h / 2;
  const leftX = Math.max(r + 6, zone * 0.42);
  const rightX = w - leftX;
  const loadW = narrow ? 22 : 28;
  return {
    narrow,
    core,
    depth,
    primary,
    secondary,
    window: windowCoreBlocks(core).window,
    left: { at: { x: leftX, y: midY }, r },
    right: { at: { x: rightX, y: midY }, r },
    loadBox: { x: rightX - loadW / 2, y: coilTop + 10, w: loadW, h: coilBottom - coilTop - 20 },
  };
}

function hitTest(
  p: Point,
  l: Layout,
  bench: TransformerResult['input']['bench']
): TransformerPart | null {
  if (inRect(p, l.primary, 4)) return 'primary';
  if (inRect(p, l.secondary, 4)) return 'secondary';
  const supplyRight = bench === 'oc';
  const src = supplyRight ? l.right : l.left;
  if (Math.hypot(p.x - src.at.x, p.y - src.at.y) <= src.r + 8) return 'supply';
  if (bench === 'load' && inRect(p, l.loadBox, 8)) return 'load';
  if (inRect(p, l.window, -4)) return 'flux';
  if (inRect(p, l.core.outer)) return 'core';
  return null;
}

interface Props {
  readonly result: TransformerResult;
  readonly focus: TransformerPart | null;
  readonly onFocus: (part: TransformerPart | null) => void;
  readonly onTurns: (winding: 'n1' | 'n2', turns: number) => void;
  readonly clock: MachineClock;
  readonly labels: SceneLabels;
  readonly ariaLabel: string;
}

const HEIGHT_WIDE = 430;
const HEIGHT_NARROW = 270;

/**
 * The hero: a core-type transformer cut open on the bench. Flux arrows in
 * the core grow, shrink and reverse with the supply; charge dots in the
 * wires swing by the current's size; the windings show their current's
 * direction. Drag a winding up or down to wind more or fewer turns.
 */
export function TransformerScene({
  result,
  focus,
  onFocus,
  onTurns,
  clock,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const sizeRef = useRef({ width: 0, height: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ winding: 'n1' | 'n2'; y0: number; n0: number } | null>(null);
  const { input } = result;
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth < 640;
  const height = narrowViewport ? HEIGHT_NARROW : HEIGHT_WIDE;

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = sceneLayout(w, h);
      const theta = clock.angle();
      const dc = input.source === 'dc';
      const now = instant(theta, input.source);
      const supplyRight = input.bench === 'oc';
      const c = result.circuit;

      // Instantaneous currents as fractions of rated, and their phase.
      const phi1 = Math.acos(Math.min(1, Math.max(-1, result.pf1)));
      const loadPhi = input.kind === 'lag' ? Math.acos(input.pf) : -Math.acos(input.pf);
      const i1Frac = dc ? (supplyRight ? 0 : 1) : result.i1 / c.i1Rated;
      const i2Frac = dc ? (supplyRight ? 1 : 0) : result.i2 / c.i2Rated;
      const i1Now = Math.sin(theta - phi1);
      const i2Now = Math.sin(theta - loadPhi);
      // Dots move by the integral of the current: −cos for AC, a steady stream for DC.
      const swing = (frac: number, phase: number): number =>
        dc ? theta * 40 * Math.min(3, frac) : -18 * Math.min(1.6, frac) * Math.cos(theta - phase);

      const coreTop = l.core.outer.y;
      const coreBottom = l.core.outer.y + l.core.outer.h;
      const pTopY = l.primary.y + 10;
      const pBotY = l.primary.y + l.primary.h - 10;

      // --- Wires, drawn first so the coils sit on top of their leads ---
      const leftTop = [
        { x: l.left.at.x, y: l.left.at.y - l.left.r },
        { x: l.left.at.x, y: pTopY },
        { x: l.primary.x + 2, y: pTopY },
      ];
      const leftBot = [
        { x: l.primary.x + 2, y: pBotY },
        { x: l.left.at.x, y: pBotY },
        { x: l.left.at.x, y: l.left.at.y + l.left.r },
      ];
      const rightTop = [
        { x: l.secondary.x + l.secondary.w - 2, y: pTopY },
        { x: l.right.at.x, y: pTopY },
        { x: l.right.at.x, y: supplyRight ? l.right.at.y - l.right.r : l.loadBox.y },
      ];
      const rightBot = [
        { x: l.right.at.x, y: supplyRight ? l.right.at.y + l.right.r : l.loadBox.y + l.loadBox.h },
        { x: l.right.at.x, y: pBotY },
        { x: l.secondary.x + l.secondary.w - 2, y: pBotY },
      ];
      const hvOpen = input.bench === 'oc';
      const lvShort = input.bench === 'sc';
      if (!hvOpen) {
        drawWire(ctx, leftTop, theme.structure, 2);
        drawWire(ctx, leftBot, theme.structure, 2);
      } else {
        // HV side open: short stubs to terminals.
        drawWire(ctx, leftTop.slice(1), theme.structure, 2);
        drawWire(ctx, leftBot.slice(0, 2), theme.structure, 2);
      }
      if (lvShort) {
        const x = l.right.at.x - 18;
        drawWire(
          ctx,
          [rightTop[0], { x, y: pTopY }, { x, y: pBotY }, rightBot[2]],
          theme.text,
          3.5
        );
      } else {
        drawWire(ctx, rightTop, theme.structure, 2);
        drawWire(ctx, rightBot, theme.structure, 2);
      }

      // --- Core, coils, flux ---
      const fluxPath = drawWindowCore(ctx, theme, l.core, {
        depth: l.depth,
        highlight: focus === 'core',
      });
      if (result.saturated && !dc) {
        ctx.save();
        ctx.strokeStyle = withAlpha(theme.danger.startsWith('#') ? theme.danger : '#c0392b', 0.85);
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(
          l.core.outer.x - 3,
          l.core.outer.y - 3,
          l.core.outer.w + 6,
          l.core.outer.h + 6
        );
        ctx.restore();
      }
      const turnsShown = (n: number, max: number): number => 6 + (n / max) * 22;
      drawWinding(ctx, theme, {
        cx: l.primary.x + l.primary.w / 2,
        top: l.primary.y,
        bottom: l.primary.y + l.primary.h,
        width: l.primary.w,
        turns: turnsShown(input.n1, 1000),
        highlight: focus === 'primary',
        current: hvOpen ? undefined : (dc ? 1 : i1Now) * Math.min(1, i1Frac),
      });
      drawWinding(ctx, theme, {
        cx: l.secondary.x + l.secondary.w / 2,
        top: l.secondary.y,
        bottom: l.secondary.y + l.secondary.h,
        width: l.secondary.w,
        turns: turnsShown(input.n2, 200),
        highlight: focus === 'secondary',
        current:
          input.bench === 'load' && input.load === 0
            ? undefined
            : (dc ? 1 : -i2Now) * Math.min(1, i2Frac),
      });
      const fluxScale = dc ? 1.25 : result.bMax / B_RATED;
      drawFluxLoop(ctx, theme, fluxPath, now.phi * fluxScale, {
        highlight: focus === 'flux',
        spacing: l.narrow ? 34 : 44,
      });

      // --- Charge dots: swing shows the current's size ---
      const dot = theme.output;
      if (!hvOpen) {
        const off = swing(i1Frac, phi1);
        drawDotsAlong(ctx, leftTop, off, dot);
        drawDotsAlong(ctx, leftBot, off, dot);
      }
      // No dots where no current flows: an unloaded secondary, or the far side on DC.
      if (dc ? supplyRight : input.bench !== 'load' || input.load > 0) {
        const off = supplyRight ? swing(i2Frac, phi1) : swing(i2Frac, loadPhi);
        if (lvShort) {
          const x = l.right.at.x - 18;
          drawDotsAlong(
            ctx,
            [rightTop[0], { x, y: pTopY }, { x, y: pBotY }, rightBot[2]],
            off,
            dot
          );
        } else {
          drawDotsAlong(ctx, rightTop, -off, dot);
          drawDotsAlong(ctx, rightBot, -off, dot);
        }
      }

      // --- Supply, load, terminals ---
      const src = supplyRight ? l.right : l.left;
      const drawSrc = (): void => drawSource(ctx, theme, src.at, src.r, input.source);
      if (focus === 'supply') withGlow(ctx, theme.input, drawSrc);
      else drawSrc();
      if (input.bench === 'load') {
        const drawLoad = (): void => {
          ctx.save();
          ctx.fillStyle = theme.surface;
          ctx.fillRect(l.loadBox.x, l.loadBox.y, l.loadBox.w, l.loadBox.h);
          ctx.restore();
          drawResistor(ctx, {
            from: { x: l.right.at.x, y: l.loadBox.y },
            to: { x: l.right.at.x, y: l.loadBox.y + l.loadBox.h },
            color: theme.active,
            ampPx: l.loadBox.w / 3,
          });
        };
        if (focus === 'load') withGlow(ctx, theme.active, drawLoad);
        else drawLoad();
      }
      if (hvOpen) {
        for (const y of [pTopY, pBotY]) {
          ctx.save();
          ctx.fillStyle = theme.surface;
          ctx.strokeStyle = theme.danger;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(l.left.at.x, y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // --- Focus ring round the part being pointed at (here, in the circuit or in the text) ---
      if (focus) {
        const ring: Record<TransformerPart, Rect | null> = {
          core: {
            x: l.core.outer.x,
            y: l.core.outer.y - l.depth,
            w: l.core.outer.w + l.depth,
            h: l.core.outer.h + l.depth,
          },
          primary: l.primary,
          secondary: l.secondary,
          flux: l.window,
          supply: { x: src.at.x - src.r, y: src.at.y - src.r, w: 2 * src.r, h: 2 * src.r },
          load: input.bench === 'load' ? l.loadBox : null,
        };
        const r = ring[focus];
        if (r) drawFocusRing(ctx, theme, r, focus === 'supply' ? 'circle' : 'rect');
      }

      // --- Labels ---
      const t = theme.text;
      const hl = (part: TransformerPart): boolean => focus === part;
      const coilLabel = (r: Rect, name: string, n: number, part: TransformerPart): void => {
        const cx = r.x + r.w / 2;
        const y0 = coreTop - l.depth - (l.narrow ? 30 : 36);
        machineLabel(ctx, theme, name, { x: cx, y: y0 }, { align: 'center', bold: true, color: t });
        machineLabel(
          ctx,
          theme,
          labels.turns(n),
          { x: cx, y: y0 + 16 },
          {
            align: 'center',
            color: hl(part) ? theme.copperDark : t,
            bold: hl(part),
          }
        );
      };
      coilLabel(l.primary, labels.primary, input.n1, 'primary');
      coilLabel(l.secondary, labels.secondary, input.n2, 'secondary');
      machineLabel(
        ctx,
        theme,
        labels.core,
        { x: w / 2, y: coreBottom + (l.narrow ? 16 : 20) },
        {
          align: 'center',
          bold: hl('core'),
        }
      );
      if (result.saturated && !dc) {
        machineLabel(
          ctx,
          theme,
          labels.saturated,
          { x: w / 2, y: coreBottom + (l.narrow ? 32 : 38) },
          {
            align: 'center',
            color: theme.danger,
            bold: true,
          }
        );
      }
      if (!l.narrow) {
        machineLabel(
          ctx,
          theme,
          labels.flux,
          { x: w / 2, y: l.window.y + 18 },
          {
            align: 'center',
            color: theme.flux,
            bold: true,
            px: 13,
          }
        );
      }
      const below = (
        at: Point,
        r: number,
        lines: readonly string[],
        color: string,
        bold: boolean
      ): void => {
        lines.forEach((line, i) =>
          machineLabel(
            ctx,
            theme,
            line,
            { x: at.x, y: at.y + r + 14 + i * 15 },
            {
              align: 'center',
              color,
              bold,
              within: { min: 4, max: w - 4 },
            }
          )
        );
      };
      below(src.at, src.r, labels.supply.split('\n'), theme.input, hl('supply'));
      if (input.bench === 'load') {
        below(
          { x: l.right.at.x, y: l.loadBox.y + l.loadBox.h },
          0,
          [labels.load, ...labels.loadDetail.split('\n')],
          theme.active,
          hl('load')
        );
      }
      if (hvOpen) {
        below({ x: l.left.at.x, y: pBotY }, 4, labels.open.split('\n'), theme.danger, true);
      }
      if (lvShort) {
        below({ x: l.right.at.x - 18, y: pBotY }, 4, labels.short.split('\n'), t, true);
      }

      // Instruments for the two tests, in a row in the bottom corner on the supply side.
      if (result.meter && !dc && !l.narrow) {
        const m = result.meter;
        const items: readonly (readonly [string, string, string])[] = [
          ['V', `${m.v.toFixed(0)} V`, theme.input],
          ['A', `${m.i.toFixed(2)} A`, theme.output],
          ['W', `${m.p.toFixed(0)} W`, theme.active],
        ];
        items.forEach(([letter, reading, color], i) => {
          const x = supplyRight ? w - 30 - i * 52 : 30 + i * 52;
          drawMeter(ctx, theme, { x, y: h - 44 }, 14, letter, reading, color);
        });
      }

      if (dc) {
        machineLabel(
          ctx,
          theme,
          labels.dcWarning,
          { x: w / 2, y: h - 12 },
          {
            align: 'center',
            color: theme.danger,
            bold: true,
          }
        );
      }

      // Narrow canvases: numbered badges match the part list underneath.
      if (l.narrow) {
        const badge = (part: TransformerPart, at: Point): void =>
          drawBadge(ctx, theme, at, String(TRANSFORMER_PARTS.indexOf(part) + 1), hl(part));
        badge('core', { x: l.core.outer.x + l.core.outer.w / 2, y: coreTop + l.core.limb / 2 });
        badge('primary', { x: l.primary.x + l.primary.w / 2, y: l.primary.y + l.primary.h / 2 });
        badge('secondary', {
          x: l.secondary.x + l.secondary.w / 2,
          y: l.secondary.y + l.secondary.h / 2,
        });
        badge('flux', { x: w / 2, y: l.window.y + l.window.h / 2 });
        badge('supply', { x: src.at.x, y: src.at.y - src.r - 12 });
        if (input.bench === 'load') badge('load', { x: l.right.at.x, y: l.loadBox.y - 12 });
      }
    },
    [result, input, focus, clock, labels]
  );

  const pointAt = (e: PointerEvent<HTMLDivElement>): Point => {
    const rect = wrapRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div
      ref={wrapRef}
      className="touch-pan-y select-none"
      onPointerDown={(e) => {
        const p = pointAt(e);
        const l = sceneLayout(sizeRef.current.width, sizeRef.current.height);
        const part = hitTest(p, l, input.bench);
        onFocus(part);
        if (part === 'primary' || part === 'secondary') {
          drag.current = {
            winding: part === 'primary' ? 'n1' : 'n2',
            y0: p.y,
            n0: part === 'primary' ? input.n1 : input.n2,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerMove={(e) => {
        const p = pointAt(e);
        const d = drag.current;
        if (d) {
          const perPx = d.winding === 'n1' ? 4 : 1;
          const n = d.n0 + (d.y0 - p.y) * perPx;
          onTurns(d.winding, d.winding === 'n1' ? Math.round(n / 10) * 10 : Math.round(n));
          return;
        }
        if (e.pointerType === 'mouse') {
          const l = sceneLayout(sizeRef.current.width, sizeRef.current.height);
          const part = hitTest(p, l, input.bench);
          wrapRef.current!.style.cursor =
            part === 'primary' || part === 'secondary' ? 'ns-resize' : part ? 'pointer' : 'default';
          if (part !== focus) onFocus(part);
        }
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse' && !drag.current) onFocus(null);
      }}
    >
      <AnimatedCanvas
        height={height}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[result, focus, clock.version, reducedMotion, labels]}
      />
    </div>
  );
}
