'use client';

import { useCallback, useMemo, useRef, type KeyboardEvent } from 'react';
import { machineFont, machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import { solveAt, type InductionParams, type OperatingPoint } from '@/lib/machines/induction';

interface Props {
  readonly params: InductionParams;
  /** The same motor with the reference rotor resistance, drawn faintly for comparison. */
  readonly ghost: InductionParams | null;
  readonly op: OperatingPoint;
  readonly loadTorque: number;
  readonly onLoad: (torque: number) => void;
  readonly labels: {
    readonly title: string;
    readonly speed: string;
    readonly torqueAxis: string;
    readonly currentAxis: string;
    readonly start: string;
    readonly breakdown: string;
    readonly load: string;
    readonly ns: string;
    readonly plugging: string;
    readonly motoring: string;
    readonly generating: string;
    readonly ghost: string;
    readonly drag: string;
  };
  readonly ariaLabel: string;
}

const PAD_WIDE = { l: 52, r: 52, t: 54, b: 46 };
const PAD_NARROW = { l: 40, r: 30, t: 54, b: 46 };
const padFor = (w: number): typeof PAD_WIDE => (w < 560 ? PAD_NARROW : PAD_WIDE);
const S_MAX = 1.3;
const S_MIN = -0.35;
const T_MIN = -200;
const T_MAX = 210;
const TL_MIN = -150;
const TL_MAX = 200;

/**
 * Torque against speed across plugging (n < 0), motoring and generating
 * (n > ns), with the stator current on the right axis. The horizontal load
 * line can be dragged (or moved with the arrow keys); the white point is
 * where the motor settles. A faint curve keeps the reference rotor
 * resistance in view, to show that changing R₂′ moves the peak, not its height.
 */
export function TorqueSpeedCurve(props: Props): React.JSX.Element {
  const { params: p, ghost, op, loadTorque, onLoad, labels } = props;
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragging = useRef(false);
  const nSync = op.point.nSync;

  const curve = useMemo(() => {
    const out: { n: number; t: number; i: number }[] = [];
    for (let k = 0; k <= 260; k++) {
      const s = S_MAX + ((S_MIN - S_MAX) * k) / 260;
      const pt = solveAt(p, s === 0 ? 1e-6 : s);
      out.push({ n: pt.n, t: pt.torque, i: pt.i1 });
    }
    return out;
  }, [p]);
  const ghostCurve = useMemo(() => {
    if (!ghost) return null;
    const out: { n: number; t: number }[] = [];
    for (let k = 0; k <= 260; k++) {
      const s = S_MAX + ((S_MIN - S_MAX) * k) / 260;
      const pt = solveAt(ghost, s === 0 ? 1e-6 : s);
      out.push({ n: pt.n, t: pt.torque });
    }
    return out;
  }, [ghost]);

  const iMax = useMemo(() => Math.max(...curve.map((c) => c.i)) * 1.1, [curve]);

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const PAD = padFor(w);
      const inside = { min: 4, max: w - 4 };
      const nLo = nSync * (1 - S_MAX);
      const nHi = nSync * (1 - S_MIN);
      const X = (n: number): number => PAD.l + ((n - nLo) / (nHi - nLo)) * (w - PAD.l - PAD.r);
      const Y = (t: number): number =>
        PAD.t + ((T_MAX - t) / (T_MAX - T_MIN)) * (h - PAD.t - PAD.b);
      const YI = (i: number): number => h - PAD.b - (i / iMax) * (h - PAD.t - PAD.b);

      // Regions.
      const region = (from: number, to: number, label: string, tint: string): void => {
        ctx.save();
        ctx.fillStyle = withAlpha(tint.startsWith('#') ? tint : '#888888', 0.07);
        ctx.fillRect(X(from), PAD.t, X(to) - X(from), h - PAD.t - PAD.b);
        ctx.restore();
        ctx.font = machineFont();
        if (ctx.measureText(label).width + 8 < X(to) - X(from)) {
          machineLabel(
            ctx,
            theme,
            label,
            { x: (X(from) + X(to)) / 2, y: PAD.t - 10 },
            {
              align: 'center',
              color: theme.structure,
            }
          );
        }
      };
      region(nLo, 0, labels.plugging, theme.danger);
      region(0, nSync, labels.motoring, theme.output);
      region(nSync, nHi, labels.generating, theme.input);

      // Axes.
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(0));
      ctx.lineTo(w - PAD.r, Y(0));
      ctx.moveTo(X(0), PAD.t);
      ctx.lineTo(X(0), h - PAD.b);
      ctx.stroke();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(X(nSync), PAD.t);
      ctx.lineTo(X(nSync), h - PAD.b);
      ctx.stroke();
      ctx.restore();
      machineLabel(ctx, theme, labels.title, { x: PAD.l, y: 14 }, { bold: true });
      for (const t of [-200, -100, 0, 100, 200]) {
        machineLabel(ctx, theme, `${t}`, { x: PAD.l - 6, y: Y(t) }, { align: 'right' });
      }
      machineLabel(
        ctx,
        theme,
        labels.torqueAxis,
        { x: PAD.l - 6, y: h - 10 },
        { align: 'right', color: theme.active }
      );
      for (const i of [0, Math.round(iMax / 2 / 10) * 10]) {
        machineLabel(ctx, theme, `${i}`, { x: w - PAD.r + 6, y: YI(i) }, { color: theme.output });
      }
      machineLabel(
        ctx,
        theme,
        labels.currentAxis,
        { x: w - 6, y: h - 10 },
        { align: 'right', color: theme.output }
      );
      for (const n of [0, nSync]) {
        machineLabel(
          ctx,
          theme,
          n === 0 ? '0' : `${labels.ns} ${n.toFixed(0)}`,
          { x: X(n), y: h - PAD.b + 14 },
          {
            align: 'center',
          }
        );
      }
      machineLabel(
        ctx,
        theme,
        labels.speed,
        { x: (PAD.l + w - PAD.r) / 2, y: h - 10 },
        { align: 'center' }
      );

      const plot = (
        pts: readonly { n: number; t: number }[],
        color: string,
        width: number,
        dash: number[]
      ): void => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(PAD.l, PAD.t, w - PAD.l - PAD.r, h - PAD.t - PAD.b);
        ctx.clip();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        pts.forEach((q, k) => (k === 0 ? ctx.moveTo(X(q.n), Y(q.t)) : ctx.lineTo(X(q.n), Y(q.t))));
        ctx.stroke();
        ctx.restore();
      };
      if (ghostCurve) {
        plot(ghostCurve, theme.structure, 1.5, [5, 4]);
      }
      // Stator current, right axis.
      ctx.save();
      ctx.strokeStyle = withAlpha(theme.output.startsWith('#') ? theme.output : '#0e9468', 0.7);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      curve.forEach((q, k) =>
        k === 0 ? ctx.moveTo(X(q.n), YI(q.i)) : ctx.lineTo(X(q.n), YI(q.i))
      );
      ctx.stroke();
      ctx.restore();
      plot(curve, theme.active, 2.5, []);

      // Load line.
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(loadTorque));
      ctx.lineTo(w - PAD.r, Y(loadTorque));
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        `${labels.load} ${loadTorque.toFixed(1)} N·m`,
        { x: PAD.l + 6, y: Y(loadTorque) - 10 },
        { bold: true, within: inside }
      );

      // Start and breakdown.
      const dot = (n: number, t: number, label: string, color: string, below = false): void => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(X(n), Y(t), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        machineLabel(
          ctx,
          theme,
          label,
          { x: X(n) + 7, y: Y(t) + (below ? 14 : -12) },
          {
            color,
            within: inside,
          }
        );
      };
      const start = solveAt(p, 1);
      dot(0, start.torque, `${labels.start} ${start.torque.toFixed(1)}`, theme.active, true);
      const bdPt = solveAt(p, op.breakdown.s);
      dot(
        bdPt.n,
        op.breakdown.torque,
        `${labels.breakdown} ${op.breakdown.torque.toFixed(1)}`,
        theme.active
      );

      // Operating point.
      const opn = op.point;
      ctx.save();
      ctx.fillStyle = theme.surface;
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(opn.n), Y(opn.torque), 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (ghostCurve) {
        machineLabel(
          ctx,
          theme,
          labels.ghost,
          { x: PAD.l + 6, y: h - PAD.b - 10 },
          { color: theme.structure }
        );
      }
    },
    [curve, ghostCurve, iMax, labels, loadTorque, nSync, op, p]
  );

  const setFromY = (y: number): void => {
    const h = sizeRef.current.height;
    const PAD = padFor(sizeRef.current.width);
    const t = T_MAX - ((y - PAD.t) / (h - PAD.t - PAD.b)) * (T_MAX - T_MIN);
    onLoad(Math.round(Math.min(TL_MAX, Math.max(TL_MIN, t)) * 2) / 2);
  };
  const keys = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    const d =
      e.key === 'ArrowUp' || e.key === 'ArrowRight'
        ? 5
        : e.key === 'ArrowDown' || e.key === 'ArrowLeft'
          ? -5
          : 0;
    if (d) {
      e.preventDefault();
      onLoad(Math.min(TL_MAX, Math.max(TL_MIN, Math.round((loadTorque + d) * 2) / 2)));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <PlotCanvas
        height={340}
        ariaLabel={props.ariaLabel}
        onDraw={handleDraw}
        deps={[handleDraw]}
        interactive
        onPointerDown={(pos, e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromY(pos.y);
        }}
        onPointerMoveCanvas={(pos) => dragging.current && setFromY(pos.y)}
        onPointerUpCanvas={() => (dragging.current = false)}
        onKeyDownCanvas={keys}
      />
      <p className="muted text-sm">{labels.drag}</p>
    </div>
  );
}
