'use client';

import { useCallback, useMemo, useRef, type KeyboardEvent } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import {
  stabilityLimitFor,
  vCurveFor,
  vCurveLandmarks,
  type Operating,
  type RotorKind,
} from '@/lib/machines/synchronous';

export interface VCurveLabels {
  readonly title: string;
  readonly e: string;
  readonly i: string;
  readonly under: string;
  readonly over: string;
  readonly unity: string;
  readonly limit: string;
  readonly curve: (p: string) => string;
  readonly drag: string;
}

interface Props {
  readonly op: Operating;
  readonly rotor: RotorKind;
  readonly p: number;
  readonly e: number;
  readonly onE: (e: number) => void;
  readonly labels: VCurveLabels;
  readonly ariaLabel: string;
}

const E_MIN = 0.3;
const E_MAX = 2.5;
const I_MAX = 2.4;
const PAD = { l: 44, r: 14, t: 40, b: 40 };
const FAMILY = [0, 0.4, 0.8, 1.2] as const;

/**
 * Armature current against field (E) at fixed shaft power: the V-curves.
 * Each curve bottoms out at unity power factor; to the left the machine is
 * under-excited (leading, absorbing vars), to the right over-excited
 * (lagging, supplying vars). The dashed line joins the minima; the left
 * edge is where it loses synchronism. Drag the point sideways to change
 * the field.
 */
export function VCurves({ op, rotor, p, e, onE, labels, ariaLabel }: Props): React.JSX.Element {
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragging = useRef(false);
  const family = useMemo(() => {
    const ps: number[] = [...FAMILY];
    if (!ps.some((x) => Math.abs(x - Math.abs(p)) < 0.02)) ps.push(Math.abs(p));
    return ps.map((pp) => {
      const pts = vCurveFor(pp, rotor, E_MIN, E_MAX, 160);
      return { p: pp, pts, marks: vCurveLandmarks(pts) };
    });
  }, [p, rotor]);
  // The unity-pf line and the stability limit join the landmarks of many curves, worked out on
  // each curve so they hold for either rotor.
  const guides = useMemo(() => {
    const unity: { e: number; i: number }[] = [];
    const limit: { e: number; i: number }[] = [];
    for (let k = 0; k <= 14; k++) {
      const marks = vCurveLandmarks(vCurveFor(k * 0.1, rotor, E_MIN, E_MAX, 110));
      if (!marks) continue;
      unity.push(marks.unity);
    }
    for (let k = 1; k <= 28; k++) {
      const lim = stabilityLimitFor(k * 0.05, rotor);
      if (lim && lim.e >= E_MIN) limit.push(lim);
    }
    return { unity, limit };
  }, [rotor]);

  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      sizeRef.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const X = (v: number): number =>
        PAD.l + ((v - E_MIN) / (E_MAX - E_MIN)) * (w - PAD.l - PAD.r);
      const Y = (v: number): number => PAD.t + (1 - v / I_MAX) * (h - PAD.t - PAD.b);
      const inside = { min: 4, max: w - 4 };
      machineLabel(ctx, theme, labels.title, { x: PAD.l, y: 14 }, { bold: true });
      // Axes.
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.beginPath();
      ctx.moveTo(PAD.l, PAD.t);
      ctx.lineTo(PAD.l, h - PAD.b);
      ctx.lineTo(w - PAD.r, h - PAD.b);
      ctx.stroke();
      ctx.restore();
      for (const v of [0.5, 1, 1.5, 2, 2.5]) {
        machineLabel(ctx, theme, v.toFixed(1), { x: X(v), y: h - PAD.b + 14 }, { align: 'center' });
      }
      for (const v of [0, 1, 2]) {
        machineLabel(ctx, theme, v.toFixed(0), { x: PAD.l - 6, y: Y(v) }, { align: 'right' });
      }
      machineLabel(ctx, theme, labels.e, { x: w - PAD.r, y: h - 8 }, { align: 'right' });
      machineLabel(ctx, theme, labels.i, { x: 4, y: PAD.t - 12 }, { color: theme.output });
      // Regions, either side of the unity line at the current power.
      const here = family.find((f) => Math.abs(f.p - Math.abs(p)) < 0.02)?.marks;
      const xu = X(here ? here.unity.e : 1);
      machineLabel(
        ctx,
        theme,
        labels.under,
        { x: (PAD.l + xu) / 2, y: PAD.t + 8 },
        {
          align: 'center',
          color: theme.structure,
        }
      );
      machineLabel(
        ctx,
        theme,
        labels.over,
        { x: (xu + w - PAD.r) / 2, y: PAD.t + (w < 480 ? 22 : 8) },
        {
          align: 'center',
          color: theme.structure,
        }
      );
      // Curves.
      for (const f of family) {
        const current = Math.abs(f.p - Math.abs(p)) < 0.02;
        ctx.save();
        ctx.strokeStyle = current
          ? theme.output
          : withAlpha(theme.output.startsWith('#') ? theme.output : '#2f9e6f', 0.35);
        ctx.lineWidth = current ? 2.5 : 1.5;
        ctx.beginPath();
        f.pts.forEach((pt, k) => {
          const y = Y(Math.min(I_MAX, pt.i));
          if (k === 0) ctx.moveTo(X(pt.e), y);
          else ctx.lineTo(X(pt.e), y);
        });
        ctx.stroke();
        ctx.restore();
        // Label each curve at its lowest point, where the power factor is unity.
        const eu = f.marks ? f.marks.unity.e : 1;
        machineLabel(
          ctx,
          theme,
          labels.curve(f.p.toFixed(1)),
          f.p < 0.05 ? { x: X(eu) + 6, y: Y(0) - 8 } : { x: X(eu) + 8, y: Y(f.p) + 13 },
          {
            align: 'left',
            color: current ? theme.output : theme.structure,
            bold: current,
          }
        );
      }
      // Unity-pf line through the minima, and the stability limit.
      ctx.save();
      ctx.strokeStyle = theme.text;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      const polyline = (pts: readonly { e: number; i: number }[]): void => {
        ctx.beginPath();
        pts.forEach((pt, k) => {
          const y = Y(Math.min(I_MAX, pt.i));
          if (k === 0) ctx.moveTo(X(pt.e), y);
          else ctx.lineTo(X(pt.e), y);
        });
        ctx.stroke();
      };
      polyline(guides.unity);
      ctx.strokeStyle = theme.danger;
      polyline(guides.limit);
      ctx.restore();
      const uEnd = guides.unity[guides.unity.length - 1];
      if (uEnd) {
        machineLabel(
          ctx,
          theme,
          labels.unity,
          { x: X(uEnd.e) + 6, y: Y(Math.min(I_MAX, uEnd.i)) },
          { bold: true, within: inside }
        );
      }
      const lEnd = guides.limit[guides.limit.length - 1];
      if (lEnd) {
        machineLabel(
          ctx,
          theme,
          labels.limit,
          { x: X(lEnd.e) + 6, y: Y(Math.min(I_MAX, lEnd.i)) },
          { color: theme.danger, within: inside }
        );
      }
      // Operating point.
      if (op.synchronous) {
        ctx.save();
        ctx.fillStyle = theme.surface;
        ctx.strokeStyle = theme.output;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(X(e), Y(Math.min(I_MAX, op.i)), 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // The reading goes in the title row, where no curve can run through it.
        machineLabel(
          ctx,
          theme,
          `I = ${op.i.toFixed(2)} pu · pf ${op.pf.toFixed(2)}`,
          w < 480 ? { x: PAD.l, y: 28 } : { x: w - PAD.r, y: 14 },
          { align: w < 480 ? 'left' : 'right', bold: true, color: theme.output, within: inside }
        );
      }
    },
    [family, guides, p, e, op, labels]
  );

  const setFromX = (x: number): void => {
    const w = sizeRef.current.width;
    const v = E_MIN + ((x - PAD.l) / (w - PAD.l - PAD.r)) * (E_MAX - E_MIN);
    onE(Math.round(Math.max(E_MIN, Math.min(E_MAX, v)) * 100) / 100);
  };
  const keys = (ev: KeyboardEvent<HTMLCanvasElement>): void => {
    const d =
      ev.key === 'ArrowRight' || ev.key === 'ArrowUp'
        ? 0.02
        : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown'
          ? -0.02
          : 0;
    if (!d) return;
    ev.preventDefault();
    onE(Math.round(Math.max(E_MIN, Math.min(E_MAX, e + d)) * 100) / 100);
  };

  return (
    <div className="flex flex-col gap-2">
      <PlotCanvas
        height={300}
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
      <p className="muted text-sm">{labels.drag}</p>
    </div>
  );
}
