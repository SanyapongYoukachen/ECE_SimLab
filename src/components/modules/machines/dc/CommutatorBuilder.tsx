'use client';

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  drawArrow,
  drawCurrentSymbol,
  drawTorqueArrow,
  machineFont,
  machineLabel,
  shade,
  withAlpha,
  type PlotTheme,
} from '@/lib/plot';
import { AnimatedCanvas, usePrefersReducedMotion } from '@/components/ui';
import { brushRipple, brushVoltage, coilEmf } from '@/lib/machines/dc';
import type { MachineClock } from '../useMachineClock';

export interface BuilderLabels {
  readonly coilEmf: string;
  readonly brushV: string;
  readonly mean: string;
  readonly angle: string;
  readonly force: string;
  readonly torque: string;
  readonly ripple: (pct: string) => string;
  readonly rings: string;
  readonly commutator: string;
  readonly drag: string;
}

interface Props {
  readonly coils: 1 | 2 | 4 | 8;
  readonly commutator: boolean;
  readonly clock: MachineClock;
  readonly labels: BuilderLabels;
  readonly ariaLabel: string;
}

const toDegrees = (a: number): number => Math.round((((a * 180) / Math.PI) % 360) + 360) % 360;

/** Turn rate of the coil while playing: a quarter of the clock rate, so one turn takes 8 s. */
const TURN_RATE = 0.25;

/**
 * One coil (or a few) between two magnet poles, seen end-on, next to the
 * voltage over one turn. The force on each coil side is B·I·L, always
 * vertical here because B is horizontal; its lever arm sets the torque.
 * With slip rings the coil keeps its own current, so the torque reverses
 * every half turn and the voltage the rings collect is AC. A commutator
 * swaps the connections as each coil passes the brushes: torque one way,
 * voltage rectified. More coils fill the dips in.
 *
 * Drag the coil round (or use the arrow keys) to set its angle.
 */
export function CommutatorBuilder({
  coils,
  commutator,
  clock,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const reducedMotion = usePrefersReducedMotion();
  const sizeRef = useRef({ width: 0, height: 0 });
  const stateRef = useRef<{ theta: number | null; phi: number; dragging: boolean }>({
    theta: null,
    phi: -0.5,
    dragging: false,
  });
  const wrapRef = useRef<HTMLDivElement>(null);
  // The angle last set by hand, for the slider's accessible value.
  const [deg, setDeg] = useState(331);
  const narrowViewport = typeof window !== 'undefined' && window.innerWidth < 640;
  const height = narrowViewport ? 440 : 300;

  const geometry = (w: number, h: number) => {
    const narrow = w < 560;
    const machineH = narrow ? h * 0.52 : h;
    const machineW = narrow ? w : w * 0.42;
    const R = Math.min(machineW / 2 - 50, machineH / 2 - 30);
    const c = { x: machineW / 2, y: narrow ? machineH / 2 + 4 : h / 2 };
    const plot = narrow
      ? { x: 44, y: machineH + 30, w: w - 60, h: h - machineH - 82 }
      : { x: machineW + 40, y: 34, w: w - machineW - 56, h: h - 96 };
    return { narrow, R, c, plot };
  };

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const st = stateRef.current;
      const theta = clock.angle();
      if (st.theta !== null && !st.dragging) st.phi += (theta - st.theta) * TURN_RATE;
      st.theta = theta;
      const phi = st.phi;
      const { R, c, plot } = geometry(w, h);

      // --- Magnet poles: N left, S right, with flux across ---
      const faceX = R + 16;
      for (const [side, letter] of [
        [-1, 'N'],
        [1, 'S'],
      ] as const) {
        const col = letter === 'N' ? theme.north : theme.south;
        ctx.save();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(c.x + side * (faceX + 26), c.y - R * 0.95);
        ctx.lineTo(c.x + side * faceX, c.y - R * 0.95);
        ctx.arc(
          c.x,
          c.y,
          faceX,
          side < 0 ? Math.PI + 1.25 : -1.25,
          side < 0 ? Math.PI - 1.25 : 1.25,
          side < 0
        );
        ctx.lineTo(c.x + side * (faceX + 26), c.y + R * 0.95);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.font = machineFont(14, 'bold');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, c.x + side * (faceX + 13), c.y);
        ctx.restore();
      }
      const fluxCol = withAlpha(theme.flux.startsWith('#') ? theme.flux : '#7c3aed', 0.45);
      for (const y of [-0.6, -0.2, 0.2, 0.6]) {
        drawArrow(
          ctx,
          { x: c.x - faceX + 4, y: c.y + y * R },
          { x: c.x + faceX - 4, y: c.y + y * R },
          fluxCol,
          1.3
        );
      }

      // --- Commutator (split ring, 2 segments per coil) or slip rings, at the centre ---
      const rc = Math.max(12, R * 0.2);
      if (commutator) {
        const segs = 2 * coils;
        for (let k = 0; k < segs; k++) {
          const a0 = phi + (k * Math.PI * 2) / segs + 0.06;
          const a1 = phi + ((k + 1) * Math.PI * 2) / segs - 0.06;
          ctx.save();
          ctx.fillStyle = k % 2 ? theme.copper : shade(theme.copper, 0.15);
          ctx.beginPath();
          ctx.arc(c.x, c.y, rc, a0, a1);
          ctx.arc(c.x, c.y, rc * 0.55, a1, a0, true);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else {
        for (const r of [rc, rc * 0.62]) {
          ctx.save();
          ctx.strokeStyle = theme.copper;
          ctx.lineWidth = rc * 0.28;
          ctx.beginPath();
          ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      // Brushes on the neutral axis (top and bottom).
      for (const sgn of [-1, 1]) {
        ctx.save();
        ctx.fillStyle = '#2b2d33';
        ctx.fillRect(c.x - 5, c.y + sgn * (rc + 1) - (sgn < 0 ? 12 : 0), 10, 12);
        ctx.restore();
      }

      // --- The coils: the first bold, the rest faint ---
      let torqueSum = 0;
      for (let k = coils - 1; k >= 0; k--) {
        const a = phi + (k * Math.PI) / coils;
        const pa = { x: c.x + R * Math.cos(a), y: c.y + R * Math.sin(a) };
        const pb = { x: c.x - R * Math.cos(a), y: c.y - R * Math.sin(a) };
        const main = k === 0;
        ctx.save();
        ctx.strokeStyle = main ? theme.copperDark : withAlpha('#7f4a17', 0.35);
        ctx.lineWidth = main ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
        ctx.restore();
        // Current in side a: through a commutator it depends on where the side is (fixed in
        // space: out under N); through slip rings it belongs to the coil and turns with it.
        const ia = commutator ? Math.max(-1, Math.min(1, -Math.cos(a) * 6)) : 1;
        // Force is vertical (B horizontal): F = B·I·L up for ⊙ on this field direction.
        torqueSum += -ia * Math.cos(a) * 2;
        for (const [p, i] of [
          [pa, ia],
          [pb, -ia],
        ] as const) {
          ctx.save();
          ctx.fillStyle = main ? theme.copper : withAlpha('#c07a33', 0.5);
          ctx.beginPath();
          ctx.arc(p.x, p.y, main ? 9 : 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawCurrentSymbol(ctx, p, main ? 8 : 5.5, i, theme.output, theme.surface);
          if (main && Math.abs(i) > 0.05) {
            const len = 30 * Math.abs(i);
            drawArrow(ctx, p, { x: p.x, y: p.y - Math.sign(i) * len }, theme.active, 2.5);
          }
        }
      }
      // Inside the bore, between the first coil side and the centre: clear of the poles.
      const pa0 = { x: c.x + R * 0.55 * Math.cos(phi), y: c.y + R * 0.55 * Math.sin(phi) - 16 };
      machineLabel(ctx, theme, labels.force, pa0, {
        color: theme.active,
        align: 'center',
        within: { min: 4, max: w - 4 },
      });
      // Net torque arrow round the centre (canvas clockwise = positive), normalised per coil.
      const tNet = torqueSum / (2 * coils);
      drawTorqueArrow(ctx, theme, c, rc + 16, -Math.PI * 0.85, tNet * 1.6, Math.abs(tNet));
      machineLabel(
        ctx,
        theme,
        `${labels.torque} ${tNet >= 0 ? '↻' : '↺'}`,
        { x: c.x, y: c.y + R + 22 },
        { align: 'center', color: theme.active, bold: true }
      );

      // --- Voltage over one turn ---
      const { x: px, y: py, w: pw, h: ph } = plot;
      const X = (deg: number): number => px + (deg / 360) * pw;
      const Y = (v: number): number => py + ph / 2 - (v / 1.15) * (ph / 2);
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, Y(0));
      ctx.lineTo(px + pw, Y(0));
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + ph);
      ctx.stroke();
      ctx.restore();
      for (const deg of [0, 90, 180, 270, 360]) {
        machineLabel(ctx, theme, `${deg}°`, { x: X(deg), y: Y(-1.15) + 14 }, { align: 'center' });
      }
      machineLabel(ctx, theme, labels.angle, { x: px + pw, y: Y(-1.15) + 30 }, { align: 'right' });
      // Coil angle as plotted: φ measured from the pole axis, wrapped into one turn.
      const toDeg = (a: number): number => ((((a * 180) / Math.PI) % 360) + 360) % 360;
      const trace = (f: (a: number) => number, color: string, width: number, dash: number[]) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        for (let k = 0; k <= 360; k += 2) {
          const v = f((k * Math.PI) / 180);
          if (k === 0) ctx.moveTo(X(k), Y(v));
          else ctx.lineTo(X(k), Y(v));
        }
        ctx.stroke();
        ctx.restore();
      };
      const coilV = (a: number): number => coilEmf(a);
      const brushV = (a: number): number =>
        commutator ? brushVoltage(a, coils, true) * (2 / Math.PI) : coilEmf(a);
      trace(
        coilV,
        withAlpha(theme.input.startsWith('#') ? theme.input : '#2563eb', 0.55),
        1.5,
        [5, 4]
      );
      trace(brushV, theme.input, 2.5, []);
      if (commutator) {
        ctx.save();
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(px, Y(2 / Math.PI));
        ctx.lineTo(px + pw, Y(2 / Math.PI));
        ctx.stroke();
        ctx.restore();
      }
      const cursor = toDeg(phi);
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(X(cursor), py);
      ctx.lineTo(X(cursor), py + ph);
      ctx.stroke();
      ctx.fillStyle = theme.input;
      ctx.beginPath();
      ctx.arc(X(cursor), Y(brushV(phi)), 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Legend above the plot.
      ctx.font = machineFont();
      const legendY = py - 14;
      const w1 = machineLabel(
        ctx,
        theme,
        `— ${labels.brushV}`,
        { x: px, y: legendY },
        {
          color: theme.input,
          bold: true,
        }
      );
      machineLabel(
        ctx,
        theme,
        `- - ${labels.coilEmf}`,
        { x: px + w1 + 14, y: legendY },
        {
          color: theme.input,
          within: { min: 4, max: w - 4 },
        }
      );
      machineLabel(
        ctx,
        theme,
        commutator
          ? `${labels.commutator} · ${labels.ripple((brushRipple(coils) * 100).toFixed(0))}`
          : labels.rings,
        { x: px, y: py + ph + 46 },
        { color: theme.structure, within: { min: 4, max: w - 4 } }
      );
    },
    [coils, commutator, clock, labels]
  );

  const setFromPointer = (e: PointerEvent<HTMLDivElement>): void => {
    const rect = wrapRef.current!.getBoundingClientRect();
    const { c } = geometry(sizeRef.current.width, sizeRef.current.height);
    const a = Math.atan2(e.clientY - rect.top - c.y, e.clientX - rect.left - c.x);
    stateRef.current.phi = a;
    setDeg(toDegrees(a));
  };
  const keys = (e: KeyboardEvent<HTMLDivElement>): void => {
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 15
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -15
          : 0;
    if (!d) return;
    e.preventDefault();
    stateRef.current.phi += (d * Math.PI) / 180;
    clock.step(0);
    setDeg(toDegrees(stateRef.current.phi));
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={wrapRef}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={deg}
        aria-valuetext={`${deg}°`}
        className="machine-drag"
        onKeyDown={keys}
        onPointerDown={(e) => {
          stateRef.current.dragging = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromPointer(e);
        }}
        onPointerMove={(e) => stateRef.current.dragging && setFromPointer(e)}
        onPointerUp={() => (stateRef.current.dragging = false)}
        onPointerCancel={() => (stateRef.current.dragging = false)}
      >
        <AnimatedCanvas
          height={height}
          ariaLabel={ariaLabel}
          onDraw={handleDraw}
          deps={[coils, commutator, clock.version, reducedMotion, labels]}
        />
      </div>
      <p className="muted text-sm">{labels.drag}</p>
    </div>
  );
}
