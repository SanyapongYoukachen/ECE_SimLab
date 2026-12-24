'use client';

import { useCallback, useMemo, useRef, type KeyboardEvent } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import { pullOutTorque, type StepperMode } from '@/lib/machines/stepper';

export interface PullOutLabels {
  readonly title: string;
  readonly rate: string;
  readonly torque: string;
  readonly runs: string;
  readonly loses: string;
  readonly modes: Readonly<Record<StepperMode, string>>;
  readonly drag: string;
}

interface Props {
  readonly mode: StepperMode;
  readonly rate: number;
  readonly load: number;
  readonly onChange: (rate: number, load: number) => void;
  readonly labels: PullOutLabels;
  readonly ariaLabel: string;
}

const PAD = { l: 52, r: 16, t: 34, b: 44 };
const R_MIN = 1;
const R_MAX = 2000;
const T_MAX = 0.07;
const MODES: readonly StepperMode[] = ['wave', 'full', 'half'];

export const clampRate = (r: number): number => Math.min(R_MAX, Math.max(R_MIN, r));
/** Round a step rate to two significant figures, so the URL stays readable. */
export const tidyRate = (r: number): number => Number(clampRate(r).toPrecision(2));

/**
 * The most load the motor can carry at each step rate without losing
 * steps (pull-out torque), for the three drive sequences, on a log scale
 * of step rate. Under the curve it keeps step; above it, it slips. Drag
 * the point (rate sideways, load up and down) or use the arrow keys.
 */
export function PullOutCurve({
  mode,
  rate,
  load,
  onChange,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragging = useRef(false);
  const curves = useMemo(
    () =>
      MODES.map((m) => ({
        m,
        pts: Array.from({ length: 121 }, (_, k) => {
          const r = R_MIN * (R_MAX / R_MIN) ** (k / 120);
          return { r, t: pullOutTorque(r, m) };
        }),
      })),
    []
  );

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const X = (r: number): number =>
        PAD.l + (Math.log(r / R_MIN) / Math.log(R_MAX / R_MIN)) * (w - PAD.l - PAD.r);
      const Y = (t: number): number => PAD.t + (1 - t / T_MAX) * (h - PAD.t - PAD.b);
      const inside = { min: 4, max: w - 4 };
      machineLabel(ctx, theme, labels.title, { x: PAD.l, y: 14 }, { bold: true });
      const active = curves.find((c) => c.m === mode)!;
      // Above the active curve: loses steps.
      ctx.save();
      ctx.fillStyle = withAlpha(theme.danger.startsWith('#') ? theme.danger : '#c0553f', 0.08);
      ctx.beginPath();
      ctx.moveTo(X(R_MIN), Y(T_MAX));
      active.pts.forEach((p) => ctx.lineTo(X(p.r), Y(p.t)));
      ctx.lineTo(X(R_MAX), Y(T_MAX));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(0));
      ctx.lineTo(w - PAD.r, Y(0));
      ctx.moveTo(PAD.l, PAD.t);
      ctx.lineTo(PAD.l, h - PAD.b);
      ctx.stroke();
      ctx.restore();
      for (const r of [1, 10, 100, 1000]) {
        machineLabel(ctx, theme, `${r}`, { x: X(r), y: h - PAD.b + 14 }, { align: 'center' });
      }
      machineLabel(ctx, theme, labels.rate, { x: w - PAD.r, y: h - 10 }, { align: 'right' });
      for (const t of [0, 0.02, 0.04, 0.06]) {
        machineLabel(
          ctx,
          theme,
          `${(t * 1000).toFixed(0)}`,
          { x: PAD.l - 6, y: Y(t) },
          { align: 'right' }
        );
      }
      machineLabel(ctx, theme, labels.torque, { x: 4, y: PAD.t - 12 }, { color: theme.active });
      for (const c of curves) {
        const on = c.m === mode;
        ctx.save();
        ctx.strokeStyle = on ? theme.active : withAlpha('#7d8597', 0.6);
        ctx.lineWidth = on ? 2.5 : 1.5;
        ctx.beginPath();
        c.pts.forEach((p, k) =>
          k === 0 ? ctx.moveTo(X(p.r), Y(p.t)) : ctx.lineTo(X(p.r), Y(p.t))
        );
        ctx.stroke();
        ctx.restore();
        machineLabel(
          ctx,
          theme,
          labels.modes[c.m],
          { x: PAD.l + 6, y: Y(c.pts[0].t) - (c.m === 'half' ? -12 : 10) },
          { color: on ? theme.active : theme.structure, bold: on }
        );
      }
      machineLabel(
        ctx,
        theme,
        labels.loses,
        { x: w - PAD.r - 6, y: PAD.t + 12 },
        { align: 'right', color: theme.danger, bold: true }
      );
      machineLabel(
        ctx,
        theme,
        labels.runs,
        { x: X(3), y: Y(0.008) },
        { color: theme.output, bold: true, within: inside }
      );
      // Operating point.
      const ok = load <= pullOutTorque(rate, mode);
      ctx.save();
      ctx.fillStyle = ok ? theme.surface : theme.danger;
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(rate), Y(load), 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const leftHalf = X(rate) < w / 2;
      machineLabel(
        ctx,
        theme,
        `${rate} /s · ${(load * 1000).toFixed(0)} mN·m`,
        { x: X(rate) + (leftHalf ? 12 : -12), y: Y(load) - 14 },
        { align: leftHalf ? 'left' : 'right', bold: true, within: inside }
      );
    },
    [curves, mode, rate, load, labels]
  );

  const setFrom = (x: number, y: number): void => {
    const { width: w, height: h } = sizeRef.current;
    const f = Math.min(1, Math.max(0, (x - PAD.l) / (w - PAD.l - PAD.r)));
    const r = R_MIN * (R_MAX / R_MIN) ** f;
    const t = T_MAX * (1 - (y - PAD.t) / (h - PAD.t - PAD.b));
    onChange(tidyRate(r), Math.round(Math.min(0.08, Math.max(0, t)) * 1000) / 1000);
  };
  const keys = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    let r = rate;
    let t = load;
    if (e.key === 'ArrowRight') r = tidyRate(rate * 1.25);
    else if (e.key === 'ArrowLeft') r = tidyRate(rate / 1.25);
    else if (e.key === 'ArrowUp') t = Math.min(0.08, Math.round((load + 0.002) * 1000) / 1000);
    else if (e.key === 'ArrowDown') t = Math.max(0, Math.round((load - 0.002) * 1000) / 1000);
    else return;
    e.preventDefault();
    onChange(r, t);
  };

  return (
    <div className="flex flex-col gap-2">
      <PlotCanvas
        height={300}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[handleDraw]}
        interactive
        onPointerDown={(pos, e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFrom(pos.x, pos.y);
        }}
        onPointerMoveCanvas={(pos) => dragging.current && setFrom(pos.x, pos.y)}
        onPointerUpCanvas={() => (dragging.current = false)}
        onKeyDownCanvas={keys}
      />
      <p className="muted text-sm">{labels.drag}</p>
    </div>
  );
}
