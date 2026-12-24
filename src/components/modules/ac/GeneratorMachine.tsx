'use client';

import { useCallback, useRef, type PointerEvent } from 'react';
import {
  drawArrow,
  drawCurrentFlowDots,
  drawCurrentSymbol,
  drawFieldPole,
  drawPoleWinding,
  drawResistor,
  drawWire,
  machineFont,
  machineLabel,
  shade,
  withAlpha,
  type PlotTheme,
  type Point,
} from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { generatorInstant, type GeneratorResult } from '@/lib/circuits/generator';
import type { RotorClock } from './rotorClock';

const MACHINE_HEIGHT = 300;
const CIRCUIT_HEIGHT = 128;
interface Props {
  readonly result: GeneratorResult;
  readonly poles: number;
  readonly rLoad: number;
  readonly ra: number;
  readonly clock: RotorClock;
  readonly labels: {
    readonly angle: (thetaE: number, thetaM: number) => string;
    readonly drag: string;
    readonly circuit: string;
  };
  readonly ariaLabel: string;
  readonly circuitAria: string;
}

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'center',
  px = 12
): void {
  ctx.save();
  ctx.fillStyle = color;
  // Canvas cannot resolve CSS variables in a font, so use the resolved machine font.
  ctx.font = machineFont(px);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
  ctx.restore();
}

function arrowHead(ctx: CanvasRenderingContext2D, tip: Point, angle: number, color: string): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(tip.x - 9 * Math.cos(angle - 0.4), tip.y - 9 * Math.sin(angle - 0.4));
  ctx.lineTo(tip.x - 9 * Math.cos(angle + 0.4), tip.y - 9 * Math.sin(angle + 0.4));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Geometry shared by drawing and pointer hit-testing. */
function layout(w: number, h: number): { cx: number; cy: number; rOuter: number; rRotor: number } {
  const rOuter = Math.min(w / 2 - 20, h / 2 - 34);
  return { cx: w / 2, cy: h / 2 - 8, rOuter, rRotor: rOuter * 0.5 };
}

const wrap = (a: number): number => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

/**
 * End view along the shaft: P stator poles, alternately N and S, and a
 * rotor carrying one coil. The coil's two sides show the current direction
 * (⊙ out of the page, ⊗ into it) whenever it cuts flux; n is the coil's
 * normal and θ its angle from the field, so the flux through it is B·A·cos θ.
 * Drag the rotor to turn it by hand.
 */
export function GeneratorMachine({
  result,
  poles,
  rLoad,
  ra,
  clock,
  labels,
  ariaLabel,
  circuitAria,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const pairs = poles / 2;

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const { cx, cy, rOuter, rRotor } = layout(w, h);
      const c = { x: cx, y: cy };
      const thetaE = clock.angle();
      const thetaM = thetaE / pairs;
      const now = generatorInstant(result, thetaE);
      const rPoleIn = rRotor + 12;
      const rYokeIn = rOuter * 0.86;
      const label = (
        s: string,
        at: Point,
        opts: { align?: CanvasTextAlign; color?: string; bold?: boolean } = {}
      ): void => {
        machineLabel(ctx, theme, s, at, {
          align: 'center',
          ...opts,
          within: { min: 4, max: w - 4 },
        });
      };

      // Stator yoke: a steel ring, lit from the top left.
      ctx.save();
      const yg = ctx.createLinearGradient(cx - rOuter, cy - rOuter, cx + rOuter, cy + rOuter);
      yg.addColorStop(0, shade(theme.steel, 0.3));
      yg.addColorStop(1, shade(theme.steel, -0.2));
      ctx.fillStyle = yg;
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
      ctx.arc(cx, cy, rYokeIn, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
      ctx.strokeStyle = theme.steelDark;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Field poles: pole k centred at 180° + k·360°/P (so a 2-pole machine has N on the left),
      // each a laminated pole with its DC field coil.
      const pitch = (2 * Math.PI) / poles;
      const faceHalf = pitch * 0.36;
      const rShoe = rPoleIn + Math.max(6, rOuter * 0.08);
      const bodyHalf = Math.min(rShoe * Math.sin(pitch * 0.16), rOuter * 0.2);
      const coilR0 = rShoe + 2;
      const depth = Math.max(
        3,
        Math.min(coilR0 * Math.sin(pitch / 2) * 0.85 - bodyHalf, rOuter * 0.09)
      );
      for (let k = 0; k < poles; k++) {
        const cMath = Math.PI + k * pitch;
        // Canvas angles run clockwise with y down; negate to keep maths orientation.
        const a = -cMath;
        drawFieldPole(
          ctx,
          theme,
          c,
          a,
          { rBase: rYokeIn, rShoe, rFace: rPoleIn, bodyHalf, faceHalf },
          k % 2 === 0 ? 'N' : 'S'
        );
        drawPoleWinding(
          ctx,
          theme,
          c,
          a,
          { r0: coilR0, r1: rYokeIn - 2, bodyHalf, depth },
          k % 2 === 0 ? 0.6 : -0.6
        );
      }

      // Two-pole machines get the textbook field lines straight across, behind the rotor.
      if (poles === 2) {
        ctx.save();
        ctx.strokeStyle = theme.flux;
        ctx.globalAlpha = 0.45;
        ctx.setLineDash([5, 4]);
        for (const dy of [-0.6, -0.3, 0, 0.3, 0.6]) {
          const y = cy + dy * rRotor * 1.4;
          ctx.beginPath();
          ctx.moveTo(cx - rPoleIn, y);
          ctx.lineTo(cx + rPoleIn, y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Rotor: a laminated steel armature with two slots for the coil sides.
      ctx.save();
      const rg = ctx.createRadialGradient(
        cx - rRotor * 0.3,
        cy - rRotor * 0.3,
        rRotor * 0.1,
        cx,
        cy,
        rRotor
      );
      rg.addColorStop(0, shade(theme.steel, 0.4));
      rg.addColorStop(1, shade(theme.steel, -0.12));
      ctx.fillStyle = rg;
      ctx.strokeStyle = theme.steelDark;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, rRotor, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = withAlpha('#5d6676', 0.22);
      ctx.lineWidth = 0.6;
      for (let r = rRotor * 0.3; r < rRotor - 2; r += 3) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // The coil spans one pole pitch: sides at θm ± 90°/pairs, its normal n along θm.
      const span = Math.PI / 2 / pairs;
      const sideR = rRotor - 12;
      const s1 = {
        x: cx + sideR * Math.cos(thetaM + span),
        y: cy - sideR * Math.sin(thetaM + span),
      };
      const s2 = {
        x: cx + sideR * Math.cos(thetaM - span),
        y: cy - sideR * Math.sin(thetaM - span),
      };
      // The end connection, copper, behind the shaft.
      ctx.save();
      ctx.strokeStyle = theme.copper;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(s2.x, s2.y);
      ctx.stroke();
      ctx.restore();

      // Normal n and the angle θ it makes with the field at θ = 0.
      const nLen = rRotor * 0.78;
      const nTip = { x: cx + nLen * Math.cos(thetaM), y: cy - nLen * Math.sin(thetaM) };
      drawArrow(ctx, c, nTip, theme.text, 2);
      label(
        'n',
        {
          x: nTip.x + 12 * Math.cos(thetaM + 0.35),
          y: nTip.y - 12 * Math.sin(thetaM + 0.35),
        },
        { bold: true }
      );
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, rRotor * 0.32, 0, -wrap(thetaM), true);
      ctx.stroke();
      ctx.restore();
      label('θ', {
        x: cx + rRotor * 0.45 * Math.cos(wrap(thetaM) / 2),
        y: cy - rRotor * 0.45 * Math.sin(wrap(thetaM) / 2),
      });

      // Coil sides in their slots: ⊙ current out of the page, ⊗ into it, sized by the EMF.
      const strength = result.ePeak > 0 ? now.e / result.ePeak : 0;
      for (const [side, sign] of [
        [s1, 1],
        [s2, -1],
      ] as const) {
        ctx.save();
        ctx.fillStyle = theme.copper;
        ctx.strokeStyle = theme.copperDark;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(side.x, side.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawCurrentSymbol(ctx, side, 8, strength * sign, theme.output, theme.surface);
      }

      // Shaft.
      ctx.save();
      const sg = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 8);
      sg.addColorStop(0, '#f2f4f7');
      sg.addColorStop(1, '#7c8594');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ω: anticlockwise rotation arrow outside the stator.
      const ar = rOuter + 10;
      const a0 = Math.PI * 0.18;
      const a1 = Math.PI * 0.42;
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, ar, -a0, -a1, true);
      ctx.stroke();
      ctx.restore();
      arrowHead(
        ctx,
        { x: cx + ar * Math.cos(a1), y: cy - ar * Math.sin(a1) },
        -a1 - Math.PI / 2,
        theme.text
      );
      label(
        'ω',
        { x: cx + (ar + 12) * Math.cos(a0), y: cy - (ar + 12) * Math.sin(a0) },
        { bold: true }
      );
      if (poles === 2) {
        label('B →', { x: cx, y: cy + rRotor + 6 }, { color: theme.flux, bold: true });
      }

      label(labels.angle(wrap(thetaE), wrap(thetaM)), { x: cx, y: h - 26 }, { bold: true });
      label(labels.drag, { x: cx, y: h - 9 }, { color: theme.structure });
    },
    [result, poles, pairs, clock, labels]
  );

  const drawCircuit = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      size: { width: number; height: number },
      theme: PlotTheme,
      phase: number
    ) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const now = generatorInstant(result, clock.angle());
      const top = 30;
      const bottom = h - 30;
      const x0 = Math.max(40, w / 2 - 170);
      const x1 = Math.min(w - 40, w / 2 + 170);
      // Slip rings: two rings on the shaft, brushes pressing on them.
      // Slip rings on the shaft, with brushes carrying the coil's current out to the load.
      for (const y of [top, bottom]) {
        ctx.save();
        ctx.strokeStyle = theme.active;
        ctx.fillStyle = theme.surface;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x0, y, 6, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      const raEnd: Point = { x: x0 + (x1 - x0) * 0.4, y: top };
      drawResistor(ctx, {
        from: { x: x0 + 8, y: top },
        to: raEnd,
        color: theme.structure,
        peaks: 4,
        ampPx: 6,
      });
      drawWire(ctx, [raEnd, { x: x1, y: top }], theme.structure);
      drawResistor(ctx, { from: { x: x1, y: top }, to: { x: x1, y: bottom }, color: theme.output });
      drawWire(
        ctx,
        [
          { x: x1, y: bottom },
          { x: x0 + 8, y: bottom },
        ],
        theme.structure
      );
      text(ctx, `Ra ${ra} Ω`, (x0 + raEnd.x) / 2 + 4, top - 16, theme.text);
      text(ctx, `R ${rLoad} Ω`, x1 - 12, (top + bottom) / 2, theme.output, 'right');
      text(ctx, labels.circuit, x0 - 6, h - 8, theme.text, 'left');
      const maxI = Math.max(result.iPeak, 1e-9);
      if (!reducedMotion) {
        const loop = [
          { from: { x: x0 + 8, y: top }, to: { x: x1, y: top } },
          { from: { x: x1, y: top }, to: { x: x1, y: bottom } },
          { from: { x: x1, y: bottom }, to: { x: x0 + 8, y: bottom } },
        ];
        for (const seg of loop) {
          drawCurrentFlowDots(
            ctx,
            { ...seg, current: now.i },
            { color: theme.output, phase, maxCurrent: maxI, maxSpeedPxPerSec: 60 }
          );
        }
      }
      // Two lines on a phone, so the reading stays clear of the load label.
      const vText = `v = ${now.v.toFixed(1)} V`;
      const iText = `i = ${now.i.toFixed(2)} A`;
      const mid = (top + bottom) / 2;
      if (w < 480) {
        text(ctx, vText, (x0 + x1) / 2 - 20, mid - 9, theme.text, 'center', 13);
        text(ctx, iText, (x0 + x1) / 2 - 20, mid + 9, theme.text, 'center', 13);
      } else {
        text(ctx, `${vText}   ${iText}`, (x0 + x1) / 2, mid, theme.text, 'center', 13);
      }
    },
    [result, clock, rLoad, ra, labels, reducedMotion]
  );

  const angleFromPointer = (e: PointerEvent<HTMLDivElement>): number | null => {
    const el = wrapRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const { cx, cy, rOuter } = layout(rect.width, MACHINE_HEIGHT);
    const x = e.clientX - rect.left - cx;
    const y = cy - (e.clientY - rect.top);
    if (Math.hypot(x, y) > rOuter) return null;
    return Math.atan2(y, x);
  };

  // Dragging sets the mechanical angle; keep whole electrical turns so the plot doesn't jump.
  const applyDrag = (thetaM: number): void => {
    const current = clock.angle();
    const target = thetaM * pairs;
    const turns = Math.round((current - target) / (2 * Math.PI));
    clock.setAngle(target + turns * 2 * Math.PI);
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={wrapRef}
        className="cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(e) => {
          const a = angleFromPointer(e);
          if (a === null) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          applyDrag(a);
        }}
        onPointerMove={(e) => {
          if (!dragging.current) return;
          const a = angleFromPointer(e);
          if (a !== null) applyDrag(a);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
      >
        <AnimatedCanvas
          height={MACHINE_HEIGHT}
          ariaLabel={ariaLabel}
          onDraw={handleDraw}
          deps={[reducedMotion ? `${result.ePeak}|${poles}|${clock.version}` : poles]}
        />
      </div>
      <AnimatedCanvas
        height={CIRCUIT_HEIGHT}
        ariaLabel={circuitAria}
        onDraw={drawCircuit}
        deps={[reducedMotion ? `${result.iPeak}|${rLoad}|${ra}|${clock.version}` : 0]}
      />
    </div>
  );
}
