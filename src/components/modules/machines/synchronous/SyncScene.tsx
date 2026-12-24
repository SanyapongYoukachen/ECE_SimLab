'use client';

import { useCallback, useRef, type PointerEvent } from 'react';
import {
  drawArrow,
  drawBadge,
  drawCallouts,
  drawCurrentSymbol,
  drawFieldBand,
  drawFocusRing,
  drawMotorFrame,
  drawRoundRotor,
  drawSalientRotor,
  drawSlipRingInset,
  drawStatorCore,
  inRect,
  layoutCallouts,
  machineLabel,
  type Callout,
  type PlotTheme,
  type Point,
  type Rect,
} from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { argDeg, type Operating } from '@/lib/machines/synchronous';
import { PHASE_COLOR } from '@/components/modules/ac/phaseColors';
import { CYCLE_SECONDS, type MachineClock } from '../useMachineClock';

export type SyncPart =
  'frame' | 'stator' | 'winding' | 'field' | 'rotor' | 'fieldWinding' | 'slipRings' | 'shaft';

export const SYNC_PARTS: readonly SyncPart[] = [
  'frame',
  'stator',
  'winding',
  'field',
  'rotor',
  'fieldWinding',
  'slipRings',
  'shaft',
];

export type RotorType = 'round' | 'salient';
/** A round rotor is drawn as a 2-pole turbo-generator, a salient one with 4 poles. */
export const POLES: Readonly<Record<RotorType, number>> = { round: 2, salient: 4 };

export interface SyncLabels {
  readonly parts: Readonly<Record<SyncPart, string>>;
  readonly statorField: string;
  readonly rotorField: string;
  readonly delta: (deg: string, electrical: boolean) => string;
  readonly losing: string;
  /** The rotor's speed, e.g. "3000 rpm, locked". */
  readonly speed: string;
  readonly inset: { readonly title: string; readonly dc: string };
}

interface Layout {
  readonly narrow: boolean;
  readonly c: Point;
  readonly rFrame: number;
  readonly rStator: number;
  readonly rBore: number;
  readonly rRotor: number;
  readonly rShaft: number;
  readonly inset: Rect | null;
}

function sceneLayout(w: number, h: number): Layout {
  const narrow = w < 560;
  const rFrame = Math.min((h - 34) / 2.2, narrow ? w / 2 - 22 : w * 0.25);
  const rStator = rFrame * 0.88;
  const rBore = rFrame * 0.6;
  const rRotor = rBore - Math.max(8, rFrame * 0.05);
  const c = { x: narrow ? w / 2 : w * 0.46, y: 14 + rFrame + 4 };
  const iw = Math.min(170, w - (c.x + rFrame + 40));
  return {
    narrow,
    c,
    rFrame,
    rStator,
    rBore,
    rRotor,
    rShaft: rRotor * 0.16,
    inset: narrow || iw < 120 ? null : { x: w - iw - 6, y: h - 104, w: iw, h: 96 },
  };
}

function hitTest(p: Point, l: Layout, rotor: RotorType): SyncPart | null {
  if (l.inset && inRect(p, l.inset)) return 'slipRings';
  const r = Math.hypot(p.x - l.c.x, p.y - l.c.y);
  if (r <= l.rShaft + 3) return 'shaft';
  if (r <= l.rShaft * 1.8) return 'slipRings';
  if (r <= l.rRotor) {
    const f = r / l.rRotor;
    if (rotor === 'salient') return f > 0.42 && f < 0.8 ? 'fieldWinding' : 'rotor';
    return f > 0.8 ? 'fieldWinding' : 'rotor';
  }
  if (r <= l.rBore + 1) return 'field';
  if (r <= l.rBore + (l.rStator - l.rBore) * 0.5) return 'winding';
  if (r <= l.rStator) return 'stator';
  if (r <= l.rFrame + 8) return 'frame';
  return null;
}

interface Props {
  readonly op: Operating;
  readonly rotor: RotorType;
  /** Field current as a fraction of the largest, for how strongly the poles are drawn. */
  readonly field: number;
  readonly focus: SyncPart | null;
  readonly onFocus: (part: SyncPart | null) => void;
  readonly clock: MachineClock;
  readonly labels: SyncLabels;
  readonly ariaLabel: string;
}

/** Hunting: the rotor swings about its new load angle like a mass on a spring. */
const SPRING_K = 40;
const SPRING_C = 5;
/** Pole slipping, once synchronism is lost: one pole pitch every this many seconds on screen. */
const SLIP_PERIOD = 1.6;

const fix0 = (x: number): string => (Math.abs(x) < 0.5 ? 0 : x).toFixed(0).replace('-', '−');

/**
 * The hero: a synchronous machine cut across, seen along the shaft. The
 * stator's three-phase currents make a field that turns round the bore;
 * the DC-excited rotor turns with it, locked, a load angle δ ahead when
 * generating (behind when motoring). Change the load and the rotor swings
 * about its new angle before settling; push past the peak and it slips
 * poles. An inset shows the slip rings that carry the DC field current in.
 */
export function SyncScene({
  op,
  rotor,
  field,
  focus,
  onFocus,
  clock,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const sizeRef = useRef({ width: 0, height: 0 });
  const motionRef = useRef<{ theta: number | null; d: number; v: number }>({
    theta: null,
    d: op.synchronous ? (op.deltaDeg * Math.PI) / 180 : 0,
    v: 0,
  });
  const wrapRef = useRef<HTMLDivElement>(null);
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth < 640;
  const height = narrowViewport ? 300 : 400;
  const poles = POLES[rotor];
  const pairs = poles / 2;

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = sceneLayout(w, h);
      const { c } = l;
      const theta = clock.angle();
      const lit = (part: SyncPart): boolean => focus === part;

      // Load angle on screen, electrical radians: a damped spring towards the solved δ,
      // or a steady slip once synchronism is lost.
      const m = motionRef.current;
      const dTheta = m.theta === null ? 0 : theta - m.theta;
      m.theta = theta;
      const dt = Math.min(0.05, Math.abs(dTheta) * (CYCLE_SECONDS / (2 * Math.PI)));
      const target = op.synchronous ? (op.deltaDeg * Math.PI) / 180 : null;
      if (reducedMotion) {
        m.d = target ?? m.d;
        m.v = 0;
      } else if (target !== null) {
        // Unwind any slipped poles first, so it settles on the nearest equivalent angle.
        while (m.d - target > Math.PI) m.d -= 2 * Math.PI;
        while (target - m.d > Math.PI) m.d += 2 * Math.PI;
        const a = SPRING_K * (target - m.d) - SPRING_C * m.v;
        m.v += a * dt;
        m.d += m.v * dt;
      } else {
        const dir = op.p < 0 ? -1 : 1;
        m.v = (dir * 2 * Math.PI) / SLIP_PERIOD;
        m.d += m.v * dt;
      }

      const fieldElec = theta;
      const rotorElec = fieldElec + m.d;
      // Canvas angles: mechanical, anticlockwise on screen (negated).
      const fieldCanvas = -fieldElec / pairs;
      const rotorCanvas = -rotorElec / pairs;

      drawMotorFrame(ctx, theme, c, l.rFrame, l.rStator - 1, { highlight: lit('frame') });
      const slots = 6 * poles * (poles === 2 ? 3 : 2);
      const slotR = drawStatorCore(ctx, theme, c, l.rStator, l.rBore, slots, {
        highlight: lit('stator'),
      });

      // Stator conductors: three phase belts, currents at the armature current's phase.
      const iNorm = op.synchronous ? Math.min(1.5, op.i) : 1.5;
      const iPhase = op.synchronous ? (argDeg(op.I) * Math.PI) / 180 : 0;
      const slotW = Math.min(((2 * Math.PI * l.rBore) / slots) * 0.5, (l.rStator - l.rBore) * 0.32);
      for (let k = 0; k < slots; k++) {
        const mech = (k / slots) * 2 * Math.PI;
        const elec = (((pairs * mech) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        let phase = 0;
        let sign = 1;
        for (let q = 0; q < 3; q++) {
          const axis = (q * 2 * Math.PI) / 3;
          const d =
            ((((elec - axis - Math.PI / 2) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) -
            Math.PI;
          if (Math.abs(d) <= Math.PI / 6 + 1e-9) {
            phase = q;
            sign = 1;
          } else if (Math.abs(Math.abs(d) - Math.PI) <= Math.PI / 6 + 1e-9) {
            phase = q;
            sign = -1;
          }
        }
        const at = { x: c.x + Math.cos(-mech) * slotR, y: c.y + Math.sin(-mech) * slotR };
        const color = PHASE_COLOR[(['a', 'b', 'c'] as const)[phase]];
        ctx.save();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(at.x, at.y, slotW * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        const cur = Math.cos(theta + iPhase - (phase * 2 * Math.PI) / 3);
        drawCurrentSymbol(ctx, at, slotW * 0.42, sign * cur * iNorm, '#ffffff', color);
      }
      if (lit('winding')) {
        ctx.save();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(c.x, c.y, slotR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Air gap: the stator's rotating field.
      drawFieldBand(ctx, theme, c, l.rRotor + 1, l.rBore + 2, poles, fieldCanvas, 0.55, {
        highlight: lit('field'),
        labels: false,
      });

      // Rotor.
      const fieldCurrent = Math.max(0.15, Math.min(1, field));
      if (rotor === 'salient') {
        drawSalientRotor(
          ctx,
          theme,
          c,
          l.rRotor * 0.42,
          l.rRotor,
          poles,
          rotorCanvas,
          fieldCurrent,
          {
            highlightCore: lit('rotor'),
            highlightWinding: lit('fieldWinding'),
          }
        );
      } else {
        drawRoundRotor(ctx, theme, c, l.rRotor, poles, rotorCanvas, fieldCurrent, {
          highlightCore: lit('rotor'),
          highlightWinding: lit('fieldWinding'),
        });
      }

      // Collector ring round the shaft, and the shaft itself.
      ctx.save();
      ctx.strokeStyle = theme.copper;
      ctx.lineWidth = Math.max(3, l.rShaft * 0.5);
      ctx.beginPath();
      ctx.arc(c.x, c.y, l.rShaft * 1.45, 0, Math.PI * 2);
      ctx.stroke();
      const sg = ctx.createRadialGradient(c.x - 3, c.y - 3, 1, c.x, c.y, l.rShaft);
      sg.addColorStop(0, '#f2f4f7');
      sg.addColorStop(1, '#7c8594');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(c.x, c.y, l.rShaft, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (lit('slipRings')) {
        drawFocusRing(
          ctx,
          theme,
          {
            x: c.x - l.rShaft * 1.9,
            y: c.y - l.rShaft * 1.9,
            w: l.rShaft * 3.8,
            h: l.rShaft * 3.8,
          },
          'circle'
        );
      }

      // Field axes and the load angle between them.
      const tipOf = (a: number, r: number): Point => ({
        x: c.x + Math.cos(a) * r,
        y: c.y + Math.sin(a) * r,
      });
      drawArrow(
        ctx,
        tipOf(fieldCanvas, l.rShaft * 2),
        tipOf(fieldCanvas, l.rBore + 12),
        theme.flux,
        3
      );
      ctx.save();
      ctx.setLineDash([6, 4]);
      drawArrow(
        ctx,
        tipOf(rotorCanvas, l.rShaft * 2),
        tipOf(rotorCanvas, l.rRotor * 0.98),
        theme.north,
        3
      );
      ctx.restore();
      const shownDelta = op.synchronous
        ? op.deltaDeg
        : (((((m.d * 180) / Math.PI) % 360) + 540) % 360) - 180;
      if (op.synchronous && Math.abs(op.deltaDeg) > 1.5) {
        const ra = l.rRotor * 0.78;
        ctx.save();
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(c.x, c.y, ra, fieldCanvas, rotorCanvas, rotorCanvas < fieldCanvas);
        ctx.stroke();
        ctx.restore();
      }
      // The angle's value at a fixed place (it would collide with callouts if it followed the arc),
      // and just the symbol beside the arc.
      if (op.synchronous && Math.abs(op.deltaDeg) > 6) {
        const mid = (fieldCanvas + rotorCanvas) / 2;
        machineLabel(ctx, theme, 'δ', tipOf(mid, l.rRotor * 0.78 - 12), {
          align: 'center',
          bold: true,
        });
      }
      machineLabel(
        ctx,
        theme,
        labels.delta(fix0(shownDelta), pairs > 1),
        { x: l.narrow ? 8 : c.x - l.rFrame - 30, y: 14 },
        { bold: true, within: { min: 4, max: w - 4 } }
      );
      // Phones hide the title, so the speed is stated on the drawing itself.
      if (l.narrow) {
        machineLabel(ctx, theme, labels.speed, { x: 8, y: 30 }, { within: { min: 4, max: w - 4 } });
      }

      // Labels.
      const at = (r: number, deg: number): Point => ({
        x: c.x + r * Math.cos((deg * Math.PI) / 180),
        y: c.y + r * Math.sin((deg * Math.PI) / 180),
      });
      const anchorOf = (part: SyncPart): Point => {
        switch (part) {
          case 'frame':
            return at(l.rFrame - 4, 192);
          case 'stator':
            return at((l.rStator + slotR) / 2 + 4, 166);
          case 'winding':
            return at(slotR, 140);
          case 'field':
            return at((l.rRotor + l.rBore) / 2, 216);
          case 'rotor':
            return at(l.rRotor * (l.narrow ? 0.55 : 0.3), l.narrow ? 30 : 20);
          case 'fieldWinding':
            return at(l.rRotor * (rotor === 'salient' ? 0.62 : 0.88), -38);
          case 'slipRings':
            return l.narrow ? at(l.rShaft * 1.45 + 12, 225) : at(l.rShaft * 1.45, 60);
          case 'shaft':
            return l.narrow ? c : at(l.rShaft * 0.5, 100);
        }
      };
      if (!l.narrow) {
        const shown = SYNC_PARTS.filter((p) => !(l.inset && p === 'slipRings'));
        const items: Callout[] = shown.map((p) => ({
          id: p,
          anchor: anchorOf(p),
          text: labels.parts[p],
          side: ['frame', 'stator', 'winding', 'field'].includes(p) ? 'left' : 'right',
        }));
        const placed = layoutCallouts(
          items,
          { left: c.x - l.rFrame - 22, right: c.x + l.rFrame + 22 },
          { top: 22, bottom: (l.inset?.y ?? h) - 12 },
          24
        );
        drawCallouts(ctx, theme, placed, focus);
        machineLabel(
          ctx,
          theme,
          labels.statorField,
          { x: 8, y: h - 26 },
          { color: theme.flux, bold: true }
        );
        machineLabel(
          ctx,
          theme,
          labels.rotorField,
          { x: 8, y: h - 10 },
          { color: theme.north, bold: true }
        );
      } else {
        SYNC_PARTS.forEach((p, i) => drawBadge(ctx, theme, anchorOf(p), String(i + 1), lit(p)));
      }
      if (l.inset) {
        drawSlipRingInset(ctx, theme, l.inset, labels.inset, { highlight: lit('slipRings') });
      }
      if (!op.synchronous) {
        machineLabel(
          ctx,
          theme,
          labels.losing,
          { x: c.x, y: h - 10 },
          { align: 'center', color: theme.danger, bold: true, within: { min: 4, max: w - 4 } }
        );
      }
    },
    [op, rotor, poles, pairs, field, focus, clock, labels, reducedMotion]
  );

  const pointAt = (e: PointerEvent<HTMLDivElement>): Point => {
    const rect = wrapRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const layoutNow = (): Layout => sceneLayout(sizeRef.current.width, sizeRef.current.height);

  return (
    <div
      ref={wrapRef}
      onPointerDown={(e) => onFocus(hitTest(pointAt(e), layoutNow(), rotor))}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const part = hitTest(pointAt(e), layoutNow(), rotor);
        wrapRef.current!.style.cursor = part ? 'pointer' : 'default';
        if (part !== focus) onFocus(part);
      }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onFocus(null)}
    >
      <AnimatedCanvas
        height={height}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[op, rotor, field, focus, clock.version, reducedMotion, labels]}
      />
    </div>
  );
}
