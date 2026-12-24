'use client';

import { useCallback, useMemo, useRef, type KeyboardEvent } from 'react';
import { drawArrow, machineFont, machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import {
  SAFE_RPM,
  speedTorqueCurve,
  type DcConnection,
  type DcInput,
  type DcPoint,
} from '@/lib/machines/dc';

type CurveInput = Omit<DcInput, 'loadTorque'>;

export interface DcCurveLabels {
  readonly title: string;
  readonly speed: string;
  readonly torque: string;
  readonly safe: string;
  readonly runaway: string;
  readonly ghost: string;
  readonly drag: string;
  readonly motoring: string;
  readonly generating: string;
  readonly connNames: Readonly<Record<DcConnection, string>>;
}

interface Props {
  readonly input: CurveInput;
  /** The same machine at full field and full voltage, drawn dashed for comparison. */
  readonly ghost: CurveInput | null;
  /** Other connections, drawn faintly. */
  readonly others?: readonly DcConnection[];
  readonly point: DcPoint;
  readonly loadTorque: number;
  /** Lowest load torque the slider allows (negative only where generating is possible). */
  readonly tMin: number;
  /** Omit for a picture only; give it to make the operating point draggable. */
  readonly onLoad?: (torque: number) => void;
  readonly labels: DcCurveLabels;
  readonly ariaLabel: string;
  readonly height?: number;
}

const PAD_WIDE = { l: 58, r: 24, t: 40, b: 46 };
const PAD_NARROW = { l: 46, r: 14, t: 40, b: 46 };
const padFor = (w: number): typeof PAD_WIDE => (w < 560 ? PAD_NARROW : PAD_WIDE);
const T_LO = -150;
const T_HI = 200;
const N_MAX = 3000;

/**
 * Speed against shaft torque: positive torque is a load the machine drives
 * (motor), negative is a torque driving the shaft (generator). The white
 * point is where the machine settles; drag it sideways, or use the arrow
 * keys, to change the load. A dashed curve keeps full field in view while
 * the field is weakened or the armature voltage is turned down.
 */
export function DcSpeedCurve(props: Props): React.JSX.Element {
  const { input, ghost, others = [], point, loadTorque, tMin, onLoad, labels } = props;
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragging = useRef(false);
  const lo = Math.max(T_LO, tMin);

  const curve = useMemo(() => speedTorqueCurve(input, lo, T_HI, 140), [input, lo]);
  const ghostCurve = useMemo(
    () => (ghost ? speedTorqueCurve(ghost, lo, T_HI, 140) : null),
    [ghost, lo]
  );
  const otherCurves = useMemo(
    () =>
      others.map((c) => ({
        c,
        pts: speedTorqueCurve(
          { connection: c },
          c === 'separate' || c === 'shunt' ? lo : 0,
          T_HI,
          140
        ),
      })),
    [others, lo]
  );

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const PAD = padFor(w);
      const inside = { min: 4, max: w - 4 };
      const X = (t: number): number => PAD.l + ((t - lo) / (T_HI - lo)) * (w - PAD.l - PAD.r);
      const Y = (n: number): number => PAD.t + (1 - n / N_MAX) * (h - PAD.t - PAD.b);

      // Regions: generating left of zero torque, motoring right.
      const region = (from: number, to: number, label: string, tint: string): void => {
        if (to <= from) return;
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
            { align: 'center', color: theme.structure }
          );
        }
      };
      region(lo, 0, labels.generating, theme.input);
      region(0, T_HI, labels.motoring, theme.output);

      // Axes and grid.
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(0));
      ctx.lineTo(w - PAD.r, Y(0));
      ctx.moveTo(X(0), PAD.t);
      ctx.lineTo(X(0), h - PAD.b);
      ctx.stroke();
      ctx.strokeStyle = withAlpha(theme.danger.startsWith('#') ? theme.danger : '#c0553f', 0.8);
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(SAFE_RPM));
      ctx.lineTo(w - PAD.r, Y(SAFE_RPM));
      ctx.stroke();
      ctx.restore();
      machineLabel(ctx, theme, labels.title, { x: PAD.l, y: 14 }, { bold: true });
      machineLabel(
        ctx,
        theme,
        labels.safe,
        { x: w - PAD.r - 4, y: Y(SAFE_RPM) - 10 },
        { align: 'right', color: theme.danger }
      );
      for (const n of [0, 1000, 2000, 3000]) {
        machineLabel(ctx, theme, `${n}`, { x: PAD.l - 6, y: Y(n) }, { align: 'right' });
      }
      machineLabel(ctx, theme, labels.speed, { x: 4, y: PAD.t - 10 }, {});
      const ticks = lo < 0 ? [-100, 0, 100, 200] : [0, 50, 100, 150, 200];
      for (const t of ticks) {
        machineLabel(ctx, theme, `${t}`, { x: X(t), y: h - PAD.b + 14 }, { align: 'center' });
      }
      machineLabel(
        ctx,
        theme,
        labels.torque,
        { x: (PAD.l + w - PAD.r) / 2, y: h - 10 },
        { align: 'center', color: theme.active }
      );

      const plot = (
        pts: readonly { torque: number; rpm: number }[],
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
        pts.forEach((q, k) =>
          k === 0
            ? ctx.moveTo(X(q.torque), Y(Math.min(q.rpm, N_MAX * 1.5)))
            : ctx.lineTo(X(q.torque), Y(Math.min(q.rpm, N_MAX * 1.5)))
        );
        ctx.stroke();
        ctx.restore();
      };
      for (const o of otherCurves) {
        plot(o.pts, withAlpha('#7d8597', 0.55), 1.5, []);
      }
      if (ghostCurve) plot(ghostCurve, theme.structure, 1.5, [5, 4]);
      plot(curve, theme.active, 2.5, []);
      // Where the curve leaves the top of the chart, say so.
      const exit = curve.find((q) => q.rpm <= N_MAX);
      if (curve.length && curve[0].rpm > N_MAX && exit) {
        drawArrow(
          ctx,
          { x: X(exit.torque) + 4, y: PAD.t + 26 },
          { x: X(exit.torque) + 4, y: PAD.t + 4 },
          theme.danger,
          2
        );
        machineLabel(
          ctx,
          theme,
          labels.runaway,
          { x: X(exit.torque) + 12, y: PAD.t + 18 },
          { color: theme.danger, bold: true, within: inside }
        );
      }
      machineLabel(
        ctx,
        theme,
        labels.connNames[input.connection],
        { x: w - PAD.r - 4, y: h - PAD.b - 12 },
        { align: 'right', color: theme.active, bold: true }
      );
      if (ghostCurve) {
        machineLabel(
          ctx,
          theme,
          labels.ghost,
          { x: w - PAD.r - 4, y: h - PAD.b - 28 },
          { align: 'right', color: theme.structure }
        );
      }

      // Load line and operating point.
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(X(loadTorque), PAD.t);
      ctx.lineTo(X(loadTorque), h - PAD.b);
      ctx.stroke();
      ctx.restore();
      const n = Math.min(point.rpm, N_MAX);
      ctx.save();
      ctx.fillStyle = point.stalled || point.overspeed ? theme.danger : theme.surface;
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(loadTorque), Y(n), 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const label = `${point.rpm > N_MAX ? '>' : ''}${n.toFixed(0)} rpm · ${loadTorque.toFixed(1)} N·m`;
      const leftHalf = X(loadTorque) < (PAD.l + w - PAD.r) / 2;
      machineLabel(
        ctx,
        theme,
        label,
        { x: X(loadTorque) + (leftHalf ? 12 : -12), y: Math.max(PAD.t + 10, Y(n) - 16) },
        { align: leftHalf ? 'left' : 'right', bold: true, within: inside }
      );
    },
    [curve, ghostCurve, otherCurves, labels, loadTorque, lo, point, input.connection]
  );

  const setFromX = (x: number): void => {
    if (!onLoad) return;
    const w = sizeRef.current.width;
    const PAD = padFor(w);
    const t = lo + ((x - PAD.l) / (w - PAD.l - PAD.r)) * (T_HI - lo);
    onLoad(Math.round(Math.min(T_HI, Math.max(lo, t)) * 2) / 2);
  };
  const keys = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    if (!onLoad) return;
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 5
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -5
          : 0;
    if (d) {
      e.preventDefault();
      onLoad(Math.min(T_HI, Math.max(lo, Math.round((loadTorque + d) * 2) / 2)));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <PlotCanvas
        height={props.height ?? 320}
        ariaLabel={props.ariaLabel}
        onDraw={handleDraw}
        deps={[handleDraw]}
        interactive={!!onLoad}
        onPointerDown={(pos, e) => {
          if (!onLoad) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromX(pos.x);
        }}
        onPointerMoveCanvas={(pos) => dragging.current && setFromX(pos.x)}
        onPointerUpCanvas={() => (dragging.current = false)}
        onKeyDownCanvas={keys}
      />
      {onLoad && <p className="muted text-sm">{labels.drag}</p>}
    </div>
  );
}
