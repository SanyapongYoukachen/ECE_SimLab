'use client';

import { useCallback, useRef, type KeyboardEvent } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import { staticTorque } from '@/lib/machines/stepper';

export interface TorqueAngleLabels {
  readonly title: string;
  readonly angle: string;
  readonly torque: string;
  readonly holding: (mnm: string) => string;
  readonly load: (mnm: string) => string;
  readonly detent: string;
  readonly fullStep: string;
  readonly drag: string;
  readonly now: (deg: string, mnm: string) => string;
}

interface Props {
  readonly holding: number;
  readonly pairs: number;
  readonly load: number;
  /** Where the rotor rests under this load, shaft degrees from the unloaded detent. */
  readonly restDeg: number | null;
  /** The extra twist being applied by hand, degrees. */
  readonly nudgeDeg: number;
  readonly onNudge: (deg: number) => void;
  readonly labels: TorqueAngleLabels;
  readonly ariaLabel: string;
}

const PAD = { l: 52, r: 16, t: 34, b: 44 };
const T_MAX = 0.07;

/**
 * The torque that pulls the rotor back to its detent, against how far it
 * has been turned away: a sine, zero at the detent, strongest one full
 * step away, and pushing the wrong way beyond two. A load moves the
 * resting point to where the curve meets the load line. Drag the point to
 * twist the rotor by hand; let go and it springs back.
 */
export function TorqueAngle({
  holding,
  pairs,
  load,
  restDeg,
  nudgeDeg,
  onNudge,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragging = useRef(false);
  const span = (2 * 90) / pairs;
  const rest = restDeg ?? 0;
  const at = rest + nudgeDeg;

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const X = (d: number): number => PAD.l + ((d + span) / (2 * span)) * (w - PAD.l - PAD.r);
      // On a narrow screen the live readout gets its own line under the title.
      const narrow = w < 480;
      const top = narrow ? PAD.t + 18 : PAD.t;
      const Y = (t: number): number => top + ((T_MAX - t) / (2 * T_MAX)) * (h - top - PAD.b);
      const inside = { min: 4, max: w - 4 };
      machineLabel(ctx, theme, labels.title, { x: PAD.l, y: 14 }, { bold: true });
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(0));
      ctx.lineTo(w - PAD.r, Y(0));
      ctx.moveTo(X(0), top);
      ctx.lineTo(X(0), h - PAD.b);
      ctx.stroke();
      ctx.setLineDash([3, 4]);
      for (const d of [-span / 2, span / 2]) {
        ctx.beginPath();
        ctx.moveTo(X(d), top);
        ctx.lineTo(X(d), h - PAD.b);
        ctx.stroke();
      }
      ctx.restore();
      for (const d of [-span, -span / 2, 0, span / 2, span]) {
        machineLabel(
          ctx,
          theme,
          `${d.toFixed(0)}°`,
          { x: X(d), y: h - PAD.b + 14 },
          { align: 'center' }
        );
      }
      machineLabel(ctx, theme, labels.angle, { x: w - PAD.r, y: h - 10 }, { align: 'right' });
      machineLabel(
        ctx,
        theme,
        labels.fullStep,
        { x: X(span / 2) + 4, y: top + 10 },
        { color: theme.structure, within: inside }
      );
      for (const t of [-0.06, 0, 0.06]) {
        machineLabel(
          ctx,
          theme,
          `${(t * 1000).toFixed(0)}`,
          { x: PAD.l - 6, y: Y(t) },
          { align: 'right' }
        );
      }
      machineLabel(ctx, theme, labels.torque, { x: 4, y: top - 12 }, { color: theme.active });

      // Restoring torque.
      ctx.save();
      ctx.strokeStyle = theme.active;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let k = 0; k <= 200; k++) {
        const d = -span + (2 * span * k) / 200;
        const t = staticTorque(d, holding, pairs);
        if (k === 0) ctx.moveTo(X(d), Y(t));
        else ctx.lineTo(X(d), Y(t));
      }
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.holding((holding * 1000).toFixed(1)),
        { x: X(-span / 2) + 6, y: Y(holding) - 12 },
        { color: theme.active, within: inside }
      );

      // Load line.
      if (load > 0) {
        ctx.save();
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.moveTo(PAD.l, Y(load));
        ctx.lineTo(w - PAD.r, Y(load));
        ctx.stroke();
        ctx.restore();
        machineLabel(
          ctx,
          theme,
          labels.load((load * 1000).toFixed(0)),
          { x: w - PAD.r - 4, y: Y(load) - 10 },
          { align: 'right', bold: true }
        );
      }
      // Detent (at rest) and the point being dragged.
      ctx.save();
      ctx.fillStyle = withAlpha(theme.text.startsWith('#') ? theme.text : '#1b1f33', 0.35);
      ctx.beginPath();
      ctx.arc(X(rest), Y(staticTorque(rest, holding, pairs)), 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.surface;
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(at), Y(staticTorque(at, holding, pairs)), 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.detent,
        { x: X(rest) + 8, y: Y(staticTorque(rest, holding, pairs)) + 16 },
        { color: theme.structure, within: inside }
      );
      machineLabel(
        ctx,
        theme,
        labels.now(at.toFixed(1), (staticTorque(at, holding, pairs) * 1000).toFixed(1)),
        narrow ? { x: PAD.l, y: 34 } : { x: w - PAD.r, y: 14 },
        { align: narrow ? 'left' : 'right', bold: true, within: inside }
      );
    },
    [span, holding, pairs, load, rest, at, labels]
  );

  const setFromX = (x: number): void => {
    const w = sizeRef.current.width;
    const d = -span + ((x - PAD.l) / (w - PAD.l - PAD.r)) * 2 * span;
    onNudge(Math.max(-span, Math.min(span, d)) - rest);
  };
  const keys = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -1
          : 0;
    if (e.key === 'Escape' || e.key === 'Enter') {
      onNudge(0);
      return;
    }
    if (!d) return;
    e.preventDefault();
    onNudge(Math.max(-span - rest, Math.min(span - rest, nudgeDeg + d)));
  };

  return (
    <div className="flex flex-col gap-2">
      <PlotCanvas
        height={260}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[handleDraw]}
        interactive
        onPointerDown={(pos, e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromX(pos.x);
        }}
        onPointerMoveCanvas={(pos) => dragging.current && setFromX(pos.x)}
        onPointerUpCanvas={() => {
          dragging.current = false;
          onNudge(0);
        }}
        onKeyDownCanvas={keys}
      />
      <p className="muted text-sm">{labels.drag}</p>
    </div>
  );
}
