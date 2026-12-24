'use client';

import { useCallback, useRef, type PointerEvent } from 'react';
import {
  drawBadge,
  drawCageRotor,
  drawCurrentSymbol,
  drawFieldBand,
  drawFocusRing,
  drawMotorFrame,
  drawStatorCore,
  drawTorqueArrow,
  drawCallouts,
  layoutCallouts,
  machineLabel,
  type Callout,
  type PlotTheme,
  type Point,
} from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { phaseCurrents, type OperatingPoint } from '@/lib/machines/induction';
import { PHASE_COLOR } from '@/components/modules/ac/phaseColors';
import { slowMotionFactor, type MachineClock } from '../useMachineClock';

export type InductionPart = 'frame' | 'stator' | 'winding' | 'field' | 'cage' | 'rotor' | 'shaft';

export const INDUCTION_PARTS: readonly InductionPart[] = [
  'frame',
  'stator',
  'winding',
  'field',
  'cage',
  'rotor',
  'shaft',
];

/** Riding with the field, the rotor's slip is shown this many times slower than real. */
export const RIDE_SLOW = 10;
/** Normalising currents: the reference motor at its 76.5 N·m operating point. */
const I1_REF = 21.36;
const I2_REF = 20.0;
const BARS = 28;
const SLOTS_PER_POLE_PHASE: Readonly<Record<number, number>> = { 2: 4, 4: 2, 6: 2, 8: 1 };

export interface InductionLabels {
  readonly parts: Readonly<Record<InductionPart, string>>;
  readonly rideNote: string;
  readonly stalled: string;
}

interface Layout {
  readonly narrow: boolean;
  readonly c: Point;
  readonly rFrame: number;
  readonly rStator: number;
  readonly rBore: number;
  readonly rRotor: number;
  readonly rShaft: number;
}

function sceneLayout(w: number, h: number): Layout {
  const narrow = w < 560;
  const rFrame = Math.min((h - 34) / 2.2, narrow ? w / 2 - 22 : w * 0.25);
  const rStator = rFrame * 0.88;
  const rBore = rFrame * 0.56;
  const gap = Math.max(10, rFrame * 0.06);
  const rRotor = rBore - gap;
  return {
    narrow,
    c: { x: w / 2, y: 14 + rFrame + 4 },
    rFrame,
    rStator,
    rBore,
    rRotor,
    rShaft: rRotor * 0.2,
  };
}

/** Which part a point (canvas px) is over, by radius. */
function hitTest(p: Point, l: Layout): InductionPart | null {
  const r = Math.hypot(p.x - l.c.x, p.y - l.c.y);
  if (r <= l.rShaft + 3) return 'shaft';
  if (r <= l.rRotor * 0.74) return 'rotor';
  if (r <= l.rRotor + 2) return 'cage';
  if (r <= l.rBore + 1) return 'field';
  if (r <= l.rBore + (l.rStator - l.rBore) * 0.5) return 'winding';
  if (r <= l.rStator) return 'stator';
  if (r <= l.rFrame + 8) return 'frame';
  return null;
}

interface Props {
  readonly op: OperatingPoint;
  readonly poles: number;
  /** Supply frequency, Hz (sets the slow-motion factor). */
  readonly f: number;
  readonly view: 'stator' | 'field';
  /** Rotor impedance angle, atan(s·X2'/R2'): how far the bar currents lag the field. */
  readonly psi: number;
  readonly focus: InductionPart | null;
  readonly onFocus: (part: InductionPart | null) => void;
  readonly clock: MachineClock;
  readonly labels: InductionLabels;
  readonly ariaLabel: string;
}

/**
 * The hero: a squirrel-cage motor cut across, seen along the shaft. The
 * stator's three-phase conductors carry their currents (⊙ out, ⊗ in, sized
 * by current); together they make the N and S regions that turn round the
 * bore. The rotor turns a little slower (slip), so its bars cut the field
 * and carry induced currents of their own; the torque arrow shows the
 * result. In the "ride with the field" view the field holds still and the
 * rotor visibly drifts backwards at slip speed.
 */
export function InductionScene({
  op,
  poles,
  f,
  view,
  psi,
  focus,
  onFocus,
  clock,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const sizeRef = useRef({ width: 0, height: 0 });
  const motionRef = useRef<{ theta: number | null; lag: number }>({ theta: null, lag: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth < 640;
  const height = narrowViewport ? 300 : 400;
  const pt = op.point;

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = sceneLayout(w, h);
      const { c } = l;
      const pairs = poles / 2;
      const theta = clock.angle();
      const s = op.stalled ? 1 : pt.s;
      const ride = view === 'field';

      // How far the rotor has fallen behind the field (mechanical rad), integrated frame by
      // frame so that changing the load never makes the rotor jump. From the stator the
      // whole machine is slowed by the same factor; riding with the field, the slip is
      // shown only RIDE_SLOW times slower than real.
      const motion = motionRef.current;
      const dTheta = motion.theta === null ? 0 : theta - motion.theta;
      motion.theta = theta;
      const gain = ride ? slowMotionFactor(f) / RIDE_SLOW : 1;
      motion.lag += (s * dTheta * gain) / pairs;

      // Mechanical angles (maths convention, anticlockwise positive), then canvas (negated).
      const fieldMech = ride ? Math.PI / 2 / pairs : theta / pairs;
      const rotorMech = fieldMech - motion.lag;
      const fieldCanvas = -fieldMech;
      const rotorCanvas = -rotorMech;
      const lit = (part: InductionPart): boolean => focus === part;

      // --- Frame and stator ---
      drawMotorFrame(ctx, theme, c, l.rFrame, l.rStator - 1, { highlight: lit('frame') });
      const slots = 3 * poles * (SLOTS_PER_POLE_PHASE[poles] ?? 2);
      const slotR = drawStatorCore(ctx, theme, c, l.rStator, l.rBore, slots, {
        highlight: lit('stator'),
      });

      // --- Stator conductors: phase belts of 60° electrical, ⊙/⊗ by current ---
      const i1n = Math.min(1.6, pt.i1 / I1_REF);
      if (!ride) {
        const currents = phaseCurrents(theta);
        const slotW = Math.min(
          ((2 * Math.PI * l.rBore) / slots) * 0.5,
          (l.rStator - l.rBore) * 0.46 * 0.7
        );
        for (let k = 0; k < slots; k++) {
          const mech = (k / slots) * 2 * Math.PI;
          const elec = (((pairs * mech) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          // Phase m has its axis at m·120°; its + side sits 90° ahead of the axis, its − side 90° behind.
          let phase = 0;
          let sign = 1;
          for (let m = 0; m < 3; m++) {
            const axis = (m * 2 * Math.PI) / 3;
            const d =
              ((((elec - axis - Math.PI / 2) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) -
              Math.PI;
            if (Math.abs(d) <= Math.PI / 6 + 1e-9) {
              phase = m;
              sign = 1;
            } else if (Math.abs(Math.abs(d) - Math.PI) <= Math.PI / 6 + 1e-9) {
              phase = m;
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
          drawCurrentSymbol(ctx, at, slotW * 0.42, sign * currents[phase] * i1n, '#ffffff', color);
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
      }

      // --- Air gap: the rotating field ---
      const fieldStrength = Math.min(1, pt.eAg / 210);
      drawFieldBand(ctx, theme, c, l.rRotor - 4, l.rBore + 3, poles, fieldCanvas, fieldStrength, {
        highlight: lit('field'),
      });

      // --- Rotor, cage and bar currents ---
      const barPoints = drawCageRotor(ctx, theme, c, l.rRotor - 1, l.rShaft, BARS, rotorCanvas, {
        highlightCore: lit('rotor'),
        highlightBars: lit('cage'),
        highlightShaft: lit('shaft'),
      });
      const i2n = Math.min(1.6, pt.i2 / I2_REF);
      // Induced bar current follows the field the bar sits in, lagging by the rotor's impedance angle.
      const barSize = Math.min(l.rRotor * 0.07, ((2 * Math.PI * l.rRotor * 0.84) / BARS) * 0.3);
      barPoints.forEach((p, k) => {
        const barMech = rotorMech + (k / BARS) * 2 * Math.PI;
        const current = Math.sign(s) * i2n * Math.cos(pairs * (barMech - fieldMech) - psi);
        drawCurrentSymbol(ctx, p, barSize * 1.05, current, theme.output, theme.surface);
      });

      // --- Torque on the shaft ---
      const tNorm = Math.max(-1.2, Math.min(1.2, pt.torque / 120));
      if (Math.abs(tNorm) > 0.03) {
        // Anticlockwise on screen is negative canvas sweep.
        drawTorqueArrow(ctx, theme, c, l.rShaft * 2.3, -Math.PI / 2, -tNorm * 2.2, Math.abs(tNorm));
      }

      // --- Labels ---
      const parts = INDUCTION_PARTS;
      const anchorOf = (part: InductionPart): Point => {
        const at = (r: number, deg: number): Point => ({
          x: c.x + r * Math.cos((deg * Math.PI) / 180),
          y: c.y + r * Math.sin((deg * Math.PI) / 180),
        });
        switch (part) {
          case 'frame':
            return at(l.rFrame - 4, 205);
          case 'stator':
            return at((l.rStator + slotR) / 2 + 4, 160);
          case 'winding':
            return at(slotR, 130);
          case 'field':
            return at((l.rRotor + l.rBore) / 2, 228);
          case 'cage':
            return at(l.rRotor * 0.84, -25);
          case 'rotor':
            return at(l.rRotor * 0.55, 15);
          case 'shaft':
            return at(l.rShaft * 0.6, 40);
        }
      };
      if (!l.narrow) {
        const items: Callout[] = parts
          .filter((p) => !(ride && p === 'winding'))
          .map((p) => ({
            id: p,
            anchor: anchorOf(p),
            text: labels.parts[p],
            side: ['frame', 'stator', 'winding', 'field'].includes(p) ? 'left' : 'right',
          }));
        const placed = layoutCallouts(
          items,
          { left: c.x - l.rFrame - 22, right: c.x + l.rFrame + 22 },
          { top: 22, bottom: h - 26 },
          24
        );
        drawCallouts(ctx, theme, placed, focus);
      } else {
        parts.forEach((p, i) => {
          if (ride && p === 'winding') return;
          drawBadge(ctx, theme, anchorOf(p), String(i + 1), lit(p));
        });
      }
      if (focus === 'shaft') {
        drawFocusRing(
          ctx,
          theme,
          { x: c.x - l.rShaft, y: c.y - l.rShaft, w: 2 * l.rShaft, h: 2 * l.rShaft },
          'circle'
        );
      }
      if (ride && !op.stalled) {
        machineLabel(
          ctx,
          theme,
          labels.rideNote,
          { x: w / 2, y: h - 10 },
          { align: 'center', within: { min: 4, max: w - 4 } }
        );
      }
      if (op.stalled) {
        machineLabel(
          ctx,
          theme,
          labels.stalled,
          { x: w / 2, y: h - 10 },
          {
            align: 'center',
            color: theme.danger,
            bold: true,
            within: { min: 4, max: w - 4 },
          }
        );
      }
    },
    [op, pt, poles, f, view, psi, focus, clock, labels]
  );

  const pointAt = (e: PointerEvent<HTMLDivElement>): Point => {
    const rect = wrapRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div
      ref={wrapRef}
      onPointerDown={(e) =>
        onFocus(hitTest(pointAt(e), sceneLayout(sizeRef.current.width, sizeRef.current.height)))
      }
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const part = hitTest(
          pointAt(e),
          sceneLayout(sizeRef.current.width, sizeRef.current.height)
        );
        wrapRef.current!.style.cursor = part ? 'pointer' : 'default';
        if (part !== focus) onFocus(part);
      }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onFocus(null)}
    >
      <AnimatedCanvas
        height={height}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[op, poles, f, view, focus, clock.version, reducedMotion, labels]}
      />
    </div>
  );
}
