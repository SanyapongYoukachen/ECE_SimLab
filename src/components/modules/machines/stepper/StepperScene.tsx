'use client';

import { useCallback, useRef, type PointerEvent } from 'react';
import {
  drawArrow,
  drawBadge,
  drawCallouts,
  drawFieldPole,
  drawFocusRing,
  drawMotorFrame,
  drawPoleWinding,
  layoutCallouts,
  machineFont,
  machineLabel,
  shade,
  withAlpha,
  type Callout,
  type PlotTheme,
  type Point,
} from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import {
  COIL_ANGLES_DEG,
  fieldAngleDeg,
  polePairs,
  poleFaces,
  rotorDetentDeg,
  sequenceFor,
  type StepperMode,
} from '@/lib/machines/stepper';
import { PHASE_COLOR } from '@/components/modules/ac/phaseColors';
import { CYCLE_SECONDS, type MachineClock } from '../useMachineClock';

export type StepperPart = 'frame' | 'pole' | 'winding' | 'rotor' | 'shaft';
export const STEPPER_PARTS: readonly StepperPart[] = ['frame', 'pole', 'winding', 'rotor', 'shaft'];

/** Stepping faster than this is drawn slowed down (and says so). */
export const SHOWN_RATE_MAX = 4;
export const shownRate = (rate: number): number => Math.min(rate, SHOWN_RATE_MAX);
const FACE_HALF = 0.42;
/** Which phase each pole belongs to: A and C are phase A's two poles, B and D phase B's. */
const PHASE_OF: Readonly<Record<string, 'a' | 'b'>> = { A: 'a', B: 'b', C: 'a', D: 'b' };

export interface StepperSceneLabels {
  readonly parts: Readonly<Record<StepperPart, string>>;
  readonly losing: string;
  readonly phaseA: string;
  readonly phaseB: string;
}

interface Layout {
  readonly narrow: boolean;
  readonly c: Point;
  readonly rFrame: number;
  readonly rYoke: number;
  readonly rRotor: number;
  readonly rFace: number;
  readonly rShoe: number;
  readonly bodyHalf: number;
  readonly coil: { readonly r0: number; readonly r1: number; readonly depth: number };
  readonly rShaft: number;
}

function sceneLayout(w: number, h: number): Layout {
  const narrow = w < 560;
  const rFrame = Math.min((h - 34) / 2.2, narrow ? w / 2 - 22 : w * 0.25);
  const rYoke = rFrame * 0.86;
  const rRotor = rFrame * 0.42;
  const rFace = rRotor + Math.max(4, rFrame * 0.03);
  const rShoe = rFace + rFrame * 0.08;
  return {
    narrow,
    c: { x: w / 2, y: 14 + rFrame + 4 },
    rFrame,
    rYoke,
    rRotor,
    rFace,
    rShoe,
    bodyHalf: rFrame * 0.13,
    coil: { r0: rShoe + 3, r1: rYoke - 3, depth: rFrame * 0.08 },
    rShaft: rRotor * 0.22,
  };
}

function hitTest(p: Point, l: Layout): StepperPart | null {
  const dx = p.x - l.c.x;
  const dy = p.y - l.c.y;
  const r = Math.hypot(dx, dy);
  if (r <= l.rShaft + 2) return 'shaft';
  if (r <= l.rRotor + 2) return 'rotor';
  if (r <= l.rYoke) {
    // Nearest pole axis.
    const a = Math.atan2(dy, dx);
    const k = Math.round(a / (Math.PI / 2));
    const off = Math.abs(a - k * (Math.PI / 2));
    const perp = Math.abs(r * Math.sin(off));
    if (off > 0.6) return null;
    return perp > l.bodyHalf && r >= l.coil.r0 ? 'winding' : 'pole';
  }
  if (r <= l.rFrame + 6) return 'frame';
  return null;
}

/** A damped step response: the rotor overshoots its new detent a little, then settles. */
function settle(t: number): number {
  if (t <= 0) return 0;
  return 1 - Math.exp(-t / 0.035) * Math.cos(t * 45);
}

interface Props {
  readonly mode: StepperMode;
  readonly rate: number;
  readonly stepsPerRev: number;
  readonly dir: 'cw' | 'ccw';
  /** How far the load holds the rotor behind its detent, shaft degrees; null: losing steps. */
  readonly lagDeg: number | null;
  /** Winding current as a fraction of rated (falls at high step rates). */
  readonly current: number;
  /** An extra twist from dragging the rotor on the torque–angle curve, shaft degrees. */
  readonly nudgeDeg: number;
  readonly focus: StepperPart | null;
  readonly onFocus: (part: StepperPart | null) => void;
  readonly clock: MachineClock;
  readonly labels: StepperSceneLabels;
  readonly ariaLabel: string;
}

/**
 * The hero: a two-phase permanent-magnet stepping motor cut across. Four
 * stator poles (phase A top and bottom, phase B left and right) become
 * electromagnets in turn; the magnet rotor's poles are pulled into line,
 * one step at a time. The marked rotor pole makes each step's angle
 * visible. Above a few steps per second the stepping is drawn slowed down.
 */
export function StepperScene({
  mode,
  rate,
  stepsPerRev,
  dir,
  lagDeg,
  current,
  nudgeDeg,
  focus,
  onFocus,
  clock,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const sizeRef = useRef({ width: 0, height: 0 });
  const motionRef = useRef<{ theta: number | null; steps: number; stuck: number | null }>({
    theta: null,
    steps: 0,
    stuck: null,
  });
  const wrapRef = useRef<HTMLDivElement>(null);
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth < 640;
  const height = narrowViewport ? 300 : 400;

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const l = sceneLayout(w, h);
      const { c } = l;
      const lit = (part: StepperPart): boolean => focus === part;
      const pairs = polePairs(stepsPerRev);
      const sgn = dir === 'cw' ? 1 : -1;

      // Steps taken: integrate the shown step rate frame by frame.
      const motion = motionRef.current;
      const theta = clock.angle();
      const dTheta = motion.theta === null ? 0 : theta - motion.theta;
      motion.theta = theta;
      motion.steps += ((dTheta * CYCLE_SECONDS) / (2 * Math.PI)) * shownRate(rate);
      const whole = Math.floor(motion.steps);
      const since = (motion.steps - whole) / shownRate(rate);
      const losing = lagDeg === null;
      // Losing steps: the field moves on but the rotor stays behind, jerking back and forth.
      if (losing && motion.stuck === null) motion.stuck = whole;
      if (!losing) motion.stuck = null;
      const k = sgn * whole;
      const seq = sequenceFor(mode);
      const active = seq[((k % seq.length) + seq.length) % seq.length];
      const faces = poleFaces(active);
      let rho: number;
      if (losing) {
        const base = rotorDetentDeg(sgn * (motion.stuck ?? whole), mode, stepsPerRev);
        rho = base + sgn * (90 / pairs) * 0.35 * Math.sin(motion.steps * Math.PI);
      } else {
        const prev = rotorDetentDeg(k - sgn, mode, stepsPerRev);
        const next = rotorDetentDeg(k, mode, stepsPerRev);
        const f = reducedMotion ? 1 : settle(since);
        rho = prev + (next - prev) * f - sgn * (lagDeg ?? 0);
      }
      rho += sgn * nudgeDeg;

      // --- Frame ---
      drawMotorFrame(ctx, theme, c, l.rFrame, l.rYoke, { fins: 0, highlight: lit('frame') });

      // --- Stator poles and windings ---
      const geo = {
        rBase: l.rYoke,
        rShoe: l.rShoe,
        rFace: l.rFace,
        bodyHalf: l.bodyHalf,
        faceHalf: FACE_HALF,
      };
      const coilGeo = { ...l.coil, bodyHalf: l.bodyHalf };
      for (const coil of ['A', 'B', 'C', 'D'] as const) {
        const a = (COIL_ANGLES_DEG[coil] * Math.PI) / 180;
        const face = faces[coil];
        drawFieldPole(ctx, theme, c, a, geo, face, { highlight: lit('pole') });
        drawPoleWinding(
          ctx,
          theme,
          c,
          a,
          coilGeo,
          face === null ? 0 : (face === 'N' ? 1 : -1) * Math.max(0.3, current),
          { highlight: lit('winding') }
        );
        // Phase tag on the yoke, beside the pole.
        const tagAt = a + 0.42;
        const r = (l.rYoke + l.rFrame) / 2;
        const tag = { x: c.x + r * Math.cos(tagAt), y: c.y + r * Math.sin(tagAt) };
        ctx.save();
        ctx.fillStyle = PHASE_COLOR[PHASE_OF[coil]];
        ctx.beginPath();
        ctx.arc(tag.x, tag.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = machineFont(12, 'bold');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(PHASE_OF[coil] === 'a' ? labels.phaseA : labels.phaseB, tag.x, tag.y + 0.5);
        ctx.restore();
      }

      // --- Rotor: a ring magnet with 2·Nr poles, N and S in turn ---
      const rIn = l.rShaft * 1.7;
      const poleArc = Math.PI / pairs;
      const rhoRad = (rho * Math.PI) / 180;
      const draw = (): void => {
        for (let j = 0; j < 2 * pairs; j++) {
          const mid = rhoRad + j * poleArc;
          const north = j % 2 === 0;
          const base = north ? theme.north : theme.south;
          const g = ctx.createRadialGradient(c.x, c.y, rIn, c.x, c.y, l.rRotor);
          g.addColorStop(0, shade(base, -0.15));
          g.addColorStop(1, shade(base, 0.2));
          ctx.save();
          ctx.fillStyle = g;
          ctx.strokeStyle = withAlpha('#000000', 0.25);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(c.x, c.y, l.rRotor, mid - poleArc / 2, mid + poleArc / 2);
          ctx.arc(c.x, c.y, rIn, mid + poleArc / 2, mid - poleArc / 2, true);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          if (l.rRotor * poleArc >= 22) {
            const at = {
              x: c.x + Math.cos(mid) * (l.rRotor * 0.72),
              y: c.y + Math.sin(mid) * (l.rRotor * 0.72),
            };
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.font = machineFont(12, 'bold');
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(north ? 'N' : 'S', at.x, at.y + 0.5);
            ctx.restore();
          }
        }
        // The marked pole: a white notch on the rim, so each step shows.
        const tip = { x: c.x + Math.cos(rhoRad) * l.rRotor, y: c.y + Math.sin(rhoRad) * l.rRotor };
        ctx.save();
        ctx.fillStyle = theme.surface;
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tip.x - Math.cos(rhoRad) * 6, tip.y - Math.sin(rhoRad) * 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      if (lit('rotor')) {
        ctx.save();
        ctx.shadowColor = theme.accent;
        ctx.shadowBlur = 16;
        draw();
        ctx.restore();
      } else {
        draw();
      }
      // Hub and shaft.
      ctx.save();
      ctx.fillStyle = theme.steelDark;
      ctx.beginPath();
      ctx.arc(c.x, c.y, rIn, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(
        c.x - l.rShaft * 0.4,
        c.y - l.rShaft * 0.4,
        0,
        c.x,
        c.y,
        l.rShaft
      );
      g.addColorStop(0, shade(theme.steel, 0.7));
      g.addColorStop(1, theme.steelDark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, l.rShaft, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (lit('shaft')) {
        drawFocusRing(
          ctx,
          theme,
          { x: c.x - l.rShaft, y: c.y - l.rShaft, w: 2 * l.rShaft, h: 2 * l.rShaft },
          'circle'
        );
      }

      // --- Stator field: from the N face across the bore to the S face ---
      if (active.length) {
        const fa = (fieldAngleDeg(active) * Math.PI) / 180;
        const L = l.rFace * 0.95;
        drawArrow(
          ctx,
          { x: c.x - Math.cos(fa) * L, y: c.y - Math.sin(fa) * L },
          { x: c.x + Math.cos(fa) * L, y: c.y + Math.sin(fa) * L },
          withAlpha(theme.flux.startsWith('#') ? theme.flux : '#7c3aed', 0.75),
          2.5
        );
      }

      // --- Labels ---
      const at = (r: number, deg: number): Point => ({
        x: c.x + r * Math.cos((deg * Math.PI) / 180),
        y: c.y + r * Math.sin((deg * Math.PI) / 180),
      });
      const anchorOf = (part: StepperPart): Point => {
        switch (part) {
          case 'frame':
            return at(l.rFrame - 5, 225);
          case 'pole':
            return at((l.rFace + l.rShoe) / 2, 196);
          case 'winding':
            return {
              x: c.x - (l.coil.r0 + l.coil.r1) / 2,
              y: c.y + l.bodyHalf + l.coil.depth / 2,
            };
          case 'rotor':
            return at(l.rRotor * 0.85, -35);
          case 'shaft':
            return at(l.rShaft * 0.4, 30);
        }
      };
      if (!l.narrow) {
        const items: Callout[] = STEPPER_PARTS.map((p) => ({
          id: p,
          anchor: anchorOf(p),
          text: labels.parts[p],
          side: p === 'rotor' || p === 'shaft' ? 'right' : 'left',
        }));
        drawCallouts(
          ctx,
          theme,
          layoutCallouts(
            items,
            { left: c.x - l.rFrame - 22, right: c.x + l.rFrame + 22 },
            { top: 22, bottom: h - 26 },
            24
          ),
          focus
        );
      } else {
        STEPPER_PARTS.forEach((p, i) => drawBadge(ctx, theme, anchorOf(p), String(i + 1), lit(p)));
      }
      if (losing) {
        machineLabel(
          ctx,
          theme,
          labels.losing,
          { x: w / 2, y: h - 10 },
          { align: 'center', color: theme.danger, bold: true, within: { min: 4, max: w - 4 } }
        );
      }
    },
    [mode, rate, stepsPerRev, dir, lagDeg, current, nudgeDeg, focus, clock, labels, reducedMotion]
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
        deps={[
          mode,
          rate,
          stepsPerRev,
          dir,
          lagDeg,
          nudgeDeg,
          focus,
          clock.version,
          reducedMotion,
          labels,
        ]}
      />
    </div>
  );
}
