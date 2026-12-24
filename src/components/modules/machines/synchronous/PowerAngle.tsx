'use client';

import { useCallback, useMemo, useRef, type KeyboardEvent } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import { powerAngle, pullOut, reluctancePower, SYNC_REF } from '@/lib/machines/synchronous';
import type { RotorType } from './SyncScene';

export interface PowerAngleLabels {
  readonly title: string;
  readonly delta: string;
  readonly power: string;
  readonly generating: string;
  readonly motoring: string;
  readonly lost: string;
  readonly shaft: (p: string) => string;
  readonly peak: (p: string, deg: string) => string;
  readonly field: string;
  readonly reluctance: string;
  readonly drag: string;
}

interface Props {
  readonly e: number;
  readonly p: number;
  readonly rotor: RotorType;
  /** The solved load angle, or null once synchronism is lost. */
  readonly delta: number | null;
  readonly onPower: (p: number) => void;
  readonly labels: PowerAngleLabels;
  readonly ariaLabel: string;
}

const PAD = { l: 46, r: 14, t: 34, b: 44 };
export const curveOptions = (e: number, rotor: RotorType) =>
  rotor === 'salient' ? { e, xd: SYNC_REF.xd, xq: SYNC_REF.xq } : { e, xd: SYNC_REF.xs };

/**
 * Electrical power against load angle δ, from −180° (motoring) to +180°
 * (generating). The machine runs where the curve meets the shaft power;
 * past the peak no angle can balance it and the rotor slips poles. For a
 * salient rotor the two parts of the curve (field and reluctance) are
 * drawn faintly underneath. Drag along the curve, or use the arrow keys.
 */
export function PowerAngle({
  e,
  p,
  rotor,
  delta,
  onPower,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragging = useRef(false);
  const opts = useMemo(() => curveOptions(e, rotor), [e, rotor]);
  const peak = useMemo(() => pullOut(opts), [opts]);
  const yMax = Math.max(1.5, peak.pMax * 1.18, Math.abs(p) * 1.1);

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const X = (d: number): number => PAD.l + ((d + 180) / 360) * (w - PAD.l - PAD.r);
      const Y = (v: number): number => PAD.t + ((yMax - v) / (2 * yMax)) * (h - PAD.t - PAD.b);
      const inside = { min: 4, max: w - 4 };
      machineLabel(ctx, theme, labels.title, { x: PAD.l, y: 14 }, { bold: true });
      // Beyond the peaks: no balance, synchronism lost.
      ctx.save();
      ctx.fillStyle = withAlpha(theme.danger.startsWith('#') ? theme.danger : '#c0553f', 0.08);
      ctx.fillRect(X(peak.deltaDeg), PAD.t, X(180) - X(peak.deltaDeg), h - PAD.t - PAD.b);
      ctx.fillRect(X(-180), PAD.t, X(-peak.deltaDeg) - X(-180), h - PAD.t - PAD.b);
      ctx.strokeStyle = theme.structure;
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(0));
      ctx.lineTo(w - PAD.r, Y(0));
      ctx.moveTo(X(0), PAD.t);
      ctx.lineTo(X(0), h - PAD.b);
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.lost,
        { x: X(peak.deltaDeg) + 6, y: h - PAD.b - 10 },
        {
          color: theme.danger,
          within: inside,
        }
      );
      for (const d of [-180, -90, 0, 90, 180]) {
        machineLabel(ctx, theme, `${d}°`, { x: X(d), y: h - PAD.b + 14 }, { align: 'center' });
      }
      if (w >= 480)
        machineLabel(ctx, theme, labels.delta, { x: w - PAD.r, y: h - 10 }, { align: 'right' });
      for (const v of [-1, 0, 1]) {
        machineLabel(ctx, theme, v.toFixed(0), { x: PAD.l - 6, y: Y(v) }, { align: 'right' });
      }
      machineLabel(ctx, theme, labels.power, { x: 4, y: PAD.t - 12 }, { color: theme.active });
      // Which side is which, under the zero line of the δ axis.
      machineLabel(
        ctx,
        theme,
        `← ${labels.motoring}`,
        { x: X(0) - 8, y: h - 10 },
        {
          align: 'right',
          color: theme.structure,
        }
      );
      machineLabel(
        ctx,
        theme,
        `${labels.generating} →`,
        { x: X(0) + 8, y: h - 10 },
        {
          color: theme.structure,
        }
      );

      const trace = (
        f: (d: number) => number,
        color: string,
        width: number,
        dash?: number[]
      ): void => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        for (let k = 0; k <= 240; k++) {
          const d = -180 + (360 * k) / 240;
          const v = f(d);
          if (k === 0) ctx.moveTo(X(d), Y(v));
          else ctx.lineTo(X(d), Y(v));
        }
        ctx.stroke();
        ctx.restore();
      };
      if (rotor === 'salient') {
        trace(
          (d) => powerAngle(d, opts) - reluctancePower(d, opts),
          withAlpha('#7d8597', 0.7),
          1.5,
          [5, 4]
        );
        trace((d) => reluctancePower(d, opts), withAlpha('#7d8597', 0.7), 1.5, [2, 3]);
      }
      trace((d) => powerAngle(d, opts), theme.active, 2.5);
      machineLabel(
        ctx,
        theme,
        labels.peak(peak.pMax.toFixed(2), peak.deltaDeg.toFixed(0)),
        {
          x: X(peak.deltaDeg),
          y: Y(peak.pMax) - 12,
        },
        { align: 'center', color: theme.active, bold: true, within: inside }
      );

      // Shaft power.
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(p));
      ctx.lineTo(w - PAD.r, Y(p));
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.shaft(p.toFixed(2)),
        {
          x: p >= 0 ? PAD.l + 6 : w - PAD.r - 6,
          y: Y(p) + (p >= 0 ? -10 : 14),
        },
        { align: p >= 0 ? 'left' : 'right', bold: true }
      );

      if (delta !== null) {
        ctx.save();
        ctx.fillStyle = theme.surface;
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(X(delta), Y(p), 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        machineLabel(
          ctx,
          theme,
          `δ = ${delta.toFixed(1)}°`,
          {
            x: X(delta) + (delta >= 0 ? -10 : 10),
            y: Y(p) + (p >= 0 ? 18 : -14),
          },
          { align: delta >= 0 ? 'right' : 'left', bold: true, within: inside }
        );
      }
    },
    [opts, peak, yMax, p, delta, rotor, labels]
  );

  const setFromX = (x: number): void => {
    const w = sizeRef.current.width;
    const d = -180 + ((x - PAD.l) / (w - PAD.l - PAD.r)) * 360;
    const clamped = Math.max(-peak.deltaDeg, Math.min(peak.deltaDeg, d));
    onPower(Math.round(powerAngle(clamped, opts) * 100) / 100);
  };
  const keys = (ev: KeyboardEvent<HTMLCanvasElement>): void => {
    const step =
      ev.key === 'ArrowRight' || ev.key === 'ArrowUp'
        ? 0.05
        : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown'
          ? -0.05
          : 0;
    if (!step) return;
    ev.preventDefault();
    onPower(Math.round(Math.max(-1.5, Math.min(1.5, p + step)) * 100) / 100);
  };

  return (
    <div className="flex flex-col gap-2">
      <PlotCanvas
        height={280}
        ariaLabel={ariaLabel}
        onDraw={handleDraw}
        deps={[handleDraw]}
        interactive
        onPointerDown={(pos, ev) => {
          dragging.current = true;
          ev.currentTarget.setPointerCapture(ev.pointerId);
          setFromX(pos.x);
        }}
        onPointerMoveCanvas={(pos) => dragging.current && setFromX(pos.x)}
        onPointerUpCanvas={() => (dragging.current = false)}
        onKeyDownCanvas={keys}
      />
      {rotor === 'salient' && (
        <p className="muted text-sm">
          {labels.field} {labels.reluctance}
        </p>
      )}
      <p className="muted text-sm">{labels.drag}</p>
    </div>
  );
}
