'use client';

import { useCallback, useRef, type PointerEvent } from 'react';
import {
  drawArmature,
  drawArrow,
  drawBadge,
  drawBrush,
  drawCallouts,
  drawCommutator,
  drawFieldPole,
  drawFocusRing,
  drawMotorFrame,
  drawPoleWinding,
  drawTorqueArrow,
  layoutCallouts,
  machineLabel,
  withAlpha,
  type Callout,
  type PlotTheme,
  type Point,
} from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { DC_REF, KPHI_RATED, type DcPoint } from '@/lib/machines/dc';
import { CYCLE_SECONDS, type MachineClock } from '../useMachineClock';

export type DcPart =
  | 'frame'
  | 'pole'
  | 'fieldWinding'
  | 'interpole'
  | 'armature'
  | 'conductors'
  | 'commutator'
  | 'brush'
  | 'shaft';

export const DC_PARTS: readonly DcPart[] = [
  'frame',
  'pole',
  'fieldWinding',
  'interpole',
  'armature',
  'conductors',
  'commutator',
  'brush',
  'shaft',
];

/** The armature is drawn this many times slower than it really turns. */
export const DC_SLOW = 20;
/** Above this speed the drawing stops speeding up (and says so). */
export const DC_DRAW_RPM_MAX = 3000;
const SLOTS = 16;
const SEGMENTS = 16;
const FACE_HALF = 0.85;

export interface DcSceneLabels {
  readonly parts: Readonly<Record<DcPart, string>>;
  readonly stalled: string;
  readonly runaway: string;
  readonly sparks: string;
}

interface Layout {
  readonly narrow: boolean;
  readonly c: Point;
  readonly rFrame: number;
  readonly rYoke: number;
  readonly rArm: number;
  readonly rFace: number;
  readonly rShoe: number;
  readonly bodyHalf: number;
  readonly coil: { readonly r0: number; readonly r1: number; readonly depth: number };
  readonly rComm: number;
  readonly rShaft: number;
  readonly brush: { readonly length: number; readonly width: number };
}

function sceneLayout(w: number, h: number): Layout {
  const narrow = w < 560;
  const rFrame = Math.min((h - 34) / 2.2, narrow ? w / 2 - 22 : w * 0.25);
  const rYoke = rFrame * 0.86;
  const rArm = rFrame * 0.5;
  const rFace = rArm + Math.max(5, rFrame * 0.035);
  const rShoe = rFace + rFrame * 0.09;
  const bodyHalf = rFrame * 0.17;
  const rComm = rArm * 0.36;
  return {
    narrow,
    c: { x: w / 2, y: 14 + rFrame + 4 },
    rFrame,
    rYoke,
    rArm,
    rFace,
    rShoe,
    bodyHalf,
    coil: { r0: rShoe + 3, r1: rYoke - 3, depth: rFrame * 0.09 },
    rComm,
    rShaft: rComm * 0.45,
    brush: { length: rComm * 0.5, width: rComm * 0.5 },
  };
}

/** Which part a point (canvas px) is over. */
function hitTest(p: Point, l: Layout): DcPart | null {
  const dx = p.x - l.c.x;
  const dy = p.y - l.c.y;
  const r = Math.hypot(dx, dy);
  if (r <= l.rShaft + 2) return 'shaft';
  if (r <= l.rComm + 2) return 'commutator';
  if (Math.abs(dx) <= l.brush.width / 2 + 4 && r <= l.rComm + l.brush.length * 1.8) return 'brush';
  if (r <= l.rArm * 0.8) return 'armature';
  if (r <= l.rArm + 2) return 'conductors';
  if (r <= l.rYoke) {
    const a = Math.atan2(dy, dx);
    const fromHorizontal = Math.min(Math.abs(a), Math.PI - Math.abs(a));
    if (fromHorizontal <= FACE_HALF + 0.05) {
      return Math.abs(dy) > l.bodyHalf && r >= l.coil.r0 ? 'fieldWinding' : 'pole';
    }
    if (Math.abs(Math.abs(a) - Math.PI / 2) <= 0.3) return 'interpole';
    return null;
  }
  if (r <= l.rFrame + 6) return 'frame';
  return null;
}

interface Props {
  readonly point: DcPoint;
  readonly interpoles: boolean;
  readonly focus: DcPart | null;
  readonly onFocus: (part: DcPart | null) => void;
  readonly clock: MachineClock;
  readonly labels: DcSceneLabels;
  readonly ariaLabel: string;
}

/**
 * The hero: a two-pole DC machine cut across, seen along the shaft. The
 * field poles (N left, S right) push flux across the armature. The
 * conductors under each pole carry current one way (⊙ out, ⊗ in, sized by
 * |Ia|); the commutator swaps each coil's connection as it passes the
 * brushes, so the pattern stays fixed in space while the armature turns,
 * and the torque always acts the same way. As a generator the same
 * rotation drives the current the other way round.
 */
export function DcScene({
  point,
  interpoles,
  focus,
  onFocus,
  clock,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const sizeRef = useRef({ width: 0, height: 0 });
  const motionRef = useRef<{ theta: number | null; angle: number }>({ theta: null, angle: 0.3 });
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
      const lit = (part: DcPart): boolean => focus === part;

      // Armature angle: integrate the real speed, slowed by DC_SLOW, frame by frame.
      const motion = motionRef.current;
      const theta = clock.angle();
      const dTheta = motion.theta === null ? 0 : theta - motion.theta;
      motion.theta = theta;
      const dt = (dTheta * CYCLE_SECONDS) / (2 * Math.PI);
      const rpmDrawn = Math.min(point.rpm, DC_DRAW_RPM_MAX);
      motion.angle += ((rpmDrawn * 2 * Math.PI) / 60) * (dt / DC_SLOW);
      const angle = motion.angle;

      const flux = Math.min(1.5, point.kPhi / KPHI_RATED);
      const iaNorm = point.ia / DC_REF.iaRated;
      const dir = Math.sign(point.ia) || 1;

      // --- Frame (yoke) ---
      drawMotorFrame(ctx, theme, c, l.rFrame, l.rYoke, { fins: 0, highlight: lit('frame') });

      // --- Main poles and field coils ---
      const fieldCurrent =
        point.connection === 'series' ? Math.abs(iaNorm) : point.iField / (DC_REF.vt / DC_REF.rf);
      const geo = {
        rBase: l.rYoke,
        rShoe: l.rShoe,
        rFace: l.rFace,
        bodyHalf: l.bodyHalf,
        faceHalf: FACE_HALF,
      };
      const coilGeo = { ...l.coil, bodyHalf: l.bodyHalf };
      for (const [poleAngle, polarity, sign] of [
        [Math.PI, 'N', 1],
        [0, 'S', -1],
      ] as const) {
        drawFieldPole(ctx, theme, c, poleAngle, geo, polarity, {
          highlight: lit('pole'),
          strength: Math.min(1, flux),
        });
        drawPoleWinding(ctx, theme, c, poleAngle, coilGeo, sign * Math.min(1.2, fieldCurrent), {
          highlight: lit('fieldWinding'),
        });
      }

      // --- Interpoles on the neutral axis, carrying the armature current ---
      if (interpoles) {
        const ipGeo = {
          rBase: l.rYoke,
          rShoe: l.rFace + 4,
          rFace: l.rFace,
          bodyHalf: l.rFrame * 0.05,
          faceHalf: 0.13,
        };
        const ipCoil = {
          r0: l.rFace + 8,
          r1: l.rYoke - 6,
          depth: l.rFrame * 0.05,
          bodyHalf: l.rFrame * 0.05,
        };
        for (const [ipAngle, sign] of [
          [-Math.PI / 2, 1],
          [Math.PI / 2, -1],
        ] as const) {
          drawFieldPole(ctx, theme, c, ipAngle, ipGeo, null, { highlight: lit('interpole') });
          drawPoleWinding(ctx, theme, c, ipAngle, ipCoil, sign * Math.min(1.2, iaNorm), {
            highlight: lit('interpole'),
          });
        }
      }

      // --- Armature: the conductor pattern is fixed in space by the commutator ---
      const iDraw = Math.min(1.3, Math.abs(iaNorm)) * dir;
      drawArmature(
        ctx,
        theme,
        c,
        l.rArm,
        SLOTS,
        angle,
        // Under the N pole (left) motor current comes out (⊙); it swaps at the neutral axis.
        (a) => Math.max(-1, Math.min(1, -Math.cos(a) * 3)) * iDraw,
        { highlightCore: lit('armature'), highlightConductors: lit('conductors') }
      );

      // --- Main flux: N → across the armature → S, back round the yoke ---
      if (flux > 0.02) {
        const col = withAlpha(
          theme.flux.startsWith('#') ? theme.flux : '#7c3aed',
          0.35 + 0.4 * Math.min(1, flux)
        );
        const width = 1.2 + 1.2 * Math.min(1, flux);
        for (const off of [-0.55, 0, 0.55]) {
          const y = c.y + off * l.rArm;
          const x0 = c.x - Math.sqrt(l.rFace ** 2 - (off * l.rArm) ** 2);
          const x1 = c.x + Math.sqrt(l.rFace ** 2 - (off * l.rArm) ** 2);
          if (off === 0) {
            drawArrow(ctx, { x: x0, y }, { x: c.x - l.rComm - 6, y }, col, width);
            drawArrow(ctx, { x: c.x + l.rComm + 6, y }, { x: x1, y }, col, width);
          } else {
            drawArrow(ctx, { x: x0, y }, { x: x1, y }, col, width);
          }
        }
        // Return through the yoke, from S (right) back to N (left), over the top and under the bottom.
        const rY = (l.rYoke + l.rFrame) / 2;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        for (const half of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(
            c.x,
            c.y,
            rY,
            half < 0 ? -0.35 : 0.35,
            half < 0 ? -Math.PI + 0.35 : Math.PI - 0.35,
            half < 0
          );
          ctx.stroke();
          const tip = half * (Math.PI / 2 + 0.25);
          const tail = half * (Math.PI / 2 - 0.05);
          drawArrow(
            ctx,
            { x: c.x + rY * Math.cos(tail), y: c.y + rY * Math.sin(tail) },
            { x: c.x + rY * Math.cos(tip), y: c.y + rY * Math.sin(tip) },
            col,
            width
          );
        }
        ctx.restore();
      }

      // --- Commutator, brushes and shaft ---
      drawCommutator(ctx, theme, c, l.rComm, SEGMENTS, angle, {
        highlight: lit('commutator'),
        shaft: l.rShaft,
      });
      if (lit('shaft')) {
        drawFocusRing(
          ctx,
          theme,
          { x: c.x - l.rShaft, y: c.y - l.rShaft, w: 2 * l.rShaft, h: 2 * l.rShaft },
          'circle'
        );
      }
      for (const [brushAngle, sign] of [
        [-Math.PI / 2, '+'],
        [Math.PI / 2, '−'],
      ] as const) {
        drawBrush(ctx, theme, c, l.rComm, brushAngle, l.brush, { highlight: lit('brush') });
        const y = c.y + Math.sin(brushAngle) * (l.rComm + l.brush.length * 0.6);
        machineLabel(
          ctx,
          theme,
          sign,
          { x: c.x - l.brush.width / 2 - 9, y },
          { align: 'center', bold: true, px: 14 }
        );
      }

      // --- Sparking at the brushes when armature reaction is not cancelled ---
      const sparking = !interpoles && Math.abs(iaNorm) > 0.3 && point.rpm > 1;
      if (sparking) {
        ctx.save();
        ctx.strokeStyle = theme.danger;
        ctx.lineWidth = 1.5;
        const n = Math.min(5, Math.round(Math.abs(iaNorm) * 3));
        for (const side of [-1, 1]) {
          const base = { x: c.x, y: c.y + side * l.rComm };
          for (let k = 0; k < n; k++) {
            const a =
              (k / Math.max(1, n - 1) - 0.5) * 1.6 + (side < 0 ? -Math.PI / 2 : Math.PI / 2);
            const len = 6 + 4 * ((k * 7 + Math.floor(theta * 4)) % 3);
            ctx.beginPath();
            ctx.moveTo(base.x + Math.cos(a) * 2, base.y + Math.sin(a) * 2);
            ctx.lineTo(
              base.x + Math.cos(a + 0.25) * len * 0.5,
              base.y + Math.sin(a + 0.25) * len * 0.5
            );
            ctx.lineTo(base.x + Math.cos(a) * len, base.y + Math.sin(a) * len);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // --- Torque on the armature: with the rotation as a motor, against it as a generator ---
      const tNorm = Math.max(-1.3, Math.min(1.3, point.torque / (KPHI_RATED * DC_REF.iaRated)));
      if (Math.abs(tNorm) > 0.03) {
        drawTorqueArrow(
          ctx,
          theme,
          c,
          l.rArm * 0.72,
          // The same arc either way (clear of both brushes): clockwise as a motor, back as a generator.
          tNorm > 0 ? Math.PI * 0.62 : Math.PI * 0.62 + Math.abs(tNorm) * 1.9,
          tNorm * 1.9,
          Math.abs(tNorm)
        );
      }

      // --- Labels ---
      const at = (r: number, deg: number): Point => ({
        x: c.x + r * Math.cos((deg * Math.PI) / 180),
        y: c.y + r * Math.sin((deg * Math.PI) / 180),
      });
      const anchorOf = (part: DcPart): Point => {
        // On a phone the centre is too small for three badges at their callout anchors.
        if (l.narrow && part === 'shaft') return c;
        if (l.narrow && part === 'commutator') return { x: c.x + l.rComm + 8, y: c.y };
        if (l.narrow && part === 'brush') {
          return { x: c.x + l.brush.width / 2 + 10, y: c.y - l.rComm - l.brush.length };
        }
        switch (part) {
          case 'frame':
            return at(l.rFrame - 5, 222);
          case 'pole':
            return at((l.rFace + l.rShoe) / 2, 212);
          case 'fieldWinding':
            return {
              x: c.x - (l.coil.r0 + l.coil.r1) / 2,
              y: c.y + l.bodyHalf + l.coil.depth / 2,
            };
          case 'interpole':
            return at(l.rFace + 10, 262);
          case 'armature':
            return at(l.rArm * 0.72, 32);
          case 'conductors':
            return at(l.rArm * 0.92, -28);
          case 'commutator':
            return at(l.rComm * 0.78, 28);
          case 'brush':
            return { x: c.x + l.brush.width / 2, y: c.y - l.rComm - l.brush.length * 0.5 };
          case 'shaft':
            return at(l.rShaft * 0.5, 50);
        }
      };
      const parts = DC_PARTS.filter((p) => interpoles || p !== 'interpole');
      if (!l.narrow) {
        const left: readonly DcPart[] = ['frame', 'pole', 'fieldWinding', 'interpole'];
        const items: Callout[] = parts.map((p) => ({
          id: p,
          anchor: anchorOf(p),
          text: labels.parts[p],
          side: left.includes(p) ? 'left' : 'right',
        }));
        const placed = layoutCallouts(
          items,
          { left: c.x - l.rFrame - 22, right: c.x + l.rFrame + 22 },
          { top: 22, bottom: h - 26 },
          24
        );
        drawCallouts(ctx, theme, placed, focus);
      } else {
        DC_PARTS.forEach((p, i) => {
          if (!interpoles && p === 'interpole') return;
          drawBadge(ctx, theme, anchorOf(p), String(i + 1), lit(p));
        });
      }

      const note = point.stalled
        ? { text: labels.stalled, color: theme.danger }
        : point.rpm > DC_DRAW_RPM_MAX
          ? { text: labels.runaway, color: theme.danger }
          : sparking
            ? { text: labels.sparks, color: theme.danger }
            : null;
      if (note) {
        machineLabel(
          ctx,
          theme,
          note.text,
          { x: w / 2, y: h - 10 },
          { align: 'center', color: note.color, bold: true, within: { min: 4, max: w - 4 } }
        );
      }
    },
    [point, interpoles, focus, clock, labels]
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
        deps={[point, interpoles, focus, clock.version, reducedMotion, labels]}
      />
    </div>
  );
}
