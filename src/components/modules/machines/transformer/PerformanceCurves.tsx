'use client';

import { useCallback, useMemo, useRef, type KeyboardEvent } from 'react';
import { machineLabel, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';
import {
  efficiency,
  maxEfficiencyLoad,
  regulation,
  type Circuit,
  type PfKind,
} from '@/lib/machines/transformer';

interface Props {
  readonly circuit: Circuit;
  /** Load, % of rated current. */
  readonly load: number;
  readonly pf: number;
  readonly kind: PfKind;
  readonly onLoad: (load: number) => void;
  readonly onPf: (pf: number, kind: PfKind) => void;
  readonly labels: {
    readonly etaTitle: string;
    readonly etaAxis: string;
    readonly etaMax: (load: string) => string;
    readonly regTitle: string;
    readonly lag: string;
    readonly lead: string;
    readonly unity: string;
    readonly drag: string;
  };
  readonly etaAria: string;
  readonly regAria: string;
}

const PAD = { l: 50, r: 16, t: 34, b: 40 };
const MAX_LOAD = 125;
/** Load angle range shown: θ = acos(pf), lagging negative. 60° is pf 0.5. */
const MAX_ANGLE = 60;

const angleOf = (pf: number, kind: PfKind): number =>
  ((kind === 'lag' ? -1 : 1) * Math.acos(Math.min(1, pf)) * 180) / Math.PI;

/**
 * "Use it": efficiency against load at this power factor, and regulation
 * against power factor at this load, each with a live operating point that
 * can be dragged (or moved with the arrow keys) to change the load.
 */
export function PerformanceCurves(props: Props): React.JSX.Element {
  const { circuit: c, load, pf, kind, onLoad, onPf, labels } = props;
  const etaSize = useRef({ width: 0, height: 0 });
  const regSize = useRef({ width: 0, height: 0 });
  const dragging = useRef<'eta' | 'reg' | null>(null);
  const xMax = maxEfficiencyLoad(c) * 100;

  const etaCurve = useMemo(() => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 1; k <= 125; k++) {
      xs.push(k);
      ys.push(efficiency(c, k / 100, pf).eta * 100);
    }
    return { xs, ys };
  }, [c, pf]);

  const regCurve = useMemo(() => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let a = -MAX_ANGLE; a <= MAX_ANGLE; a += 1) {
      const p = Math.cos((a * Math.PI) / 180);
      xs.push(a);
      ys.push(regulation(c, load / 100, p, a < 0 ? 'lag' : 'lead') * 100);
    }
    return { xs, ys };
  }, [c, load]);

  const drawFrame = (
    ctx: CanvasRenderingContext2D,
    theme: PlotTheme,
    w: number,
    h: number,
    x: [number, number],
    y: [number, number],
    title: string
  ): { X: (v: number) => number; Y: (v: number) => number } => {
    const X = (v: number): number => PAD.l + ((v - x[0]) / (x[1] - x[0])) * (w - PAD.l - PAD.r);
    const Y = (v: number): number => h - PAD.b - ((v - y[0]) / (y[1] - y[0])) * (h - PAD.t - PAD.b);
    ctx.save();
    ctx.strokeStyle = theme.structureFaint;
    ctx.lineWidth = 1;
    ctx.strokeRect(PAD.l, PAD.t, w - PAD.l - PAD.r, h - PAD.t - PAD.b);
    ctx.restore();
    machineLabel(ctx, theme, title, { x: PAD.l, y: 14 }, { bold: true });
    return { X, Y };
  };

  const line = (
    ctx: CanvasRenderingContext2D,
    xs: readonly number[],
    ys: readonly number[],
    X: (v: number) => number,
    Y: (v: number) => number,
    color: string
  ): void => {
    ctx.save();
    const { width: cw, height: ch } = ctx.canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.rect(PAD.l, PAD.t, cw - PAD.l - PAD.r, ch - PAD.t - PAD.b);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    xs.forEach((v, i) => (i === 0 ? ctx.moveTo(X(v), Y(ys[i])) : ctx.lineTo(X(v), Y(ys[i]))));
    ctx.stroke();
    ctx.restore();
  };

  const point = (ctx: CanvasRenderingContext2D, theme: PlotTheme, x: number, y: number): void => {
    ctx.save();
    ctx.fillStyle = theme.surface;
    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const etaRange = useMemo((): [number, number] => {
    const lo = Math.min(...etaCurve.ys.slice(9));
    return [Math.max(0, Math.floor(lo - 1)), 100];
  }, [etaCurve]);

  const drawEta = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      etaSize.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const { X, Y } = drawFrame(ctx, theme, w, h, [0, MAX_LOAD], etaRange, labels.etaTitle);
      for (const v of [0, 25, 50, 75, 100, 125]) {
        machineLabel(ctx, theme, `${v}`, { x: X(v), y: h - PAD.b + 14 }, { align: 'center' });
      }
      for (const v of [etaRange[0], (etaRange[0] + 100) / 2, 100]) {
        machineLabel(ctx, theme, `${v.toFixed(0)}%`, { x: PAD.l - 6, y: Y(v) }, { align: 'right' });
      }
      machineLabel(ctx, theme, labels.etaAxis, { x: w - PAD.r, y: h - 8 }, { align: 'right' });
      // The peak, where copper loss = core loss.
      ctx.save();
      ctx.strokeStyle = withAlpha(theme.active.startsWith('#') ? theme.active : '#d9531e', 0.7);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(X(xMax), PAD.t);
      ctx.lineTo(X(xMax), h - PAD.b);
      ctx.stroke();
      ctx.restore();
      machineLabel(
        ctx,
        theme,
        labels.etaMax(xMax.toFixed(1)),
        { x: X(xMax) + (X(xMax) > w * 0.6 ? -6 : 6), y: PAD.t + 14 },
        {
          align: X(xMax) > w * 0.6 ? 'right' : 'left',
          color: theme.active,
        }
      );
      line(ctx, etaCurve.xs, etaCurve.ys, X, Y, theme.output);
      const eNow = efficiency(c, load / 100, pf).eta * 100;
      point(ctx, theme, X(load), Y(Math.max(etaRange[0], eNow)));
    },
    [etaCurve, etaRange, labels, xMax, c, load, pf]
  );

  const drawReg = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      regSize.current = size;
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const lo = Math.min(-2, Math.floor(Math.min(...regCurve.ys) - 0.5));
      const hi = Math.max(2, Math.ceil(Math.max(...regCurve.ys) + 0.5));
      const { X, Y } = drawFrame(
        ctx,
        theme,
        w,
        h,
        [-MAX_ANGLE, MAX_ANGLE],
        [lo, hi],
        labels.regTitle
      );
      // Zero regulation line.
      ctx.save();
      ctx.strokeStyle = theme.structure;
      ctx.beginPath();
      ctx.moveTo(PAD.l, Y(0));
      ctx.lineTo(w - PAD.r, Y(0));
      ctx.stroke();
      ctx.restore();
      for (const v of [lo, 0, hi]) {
        machineLabel(ctx, theme, `${v}%`, { x: PAD.l - 6, y: Y(v) }, { align: 'right' });
      }
      const ticks: readonly [number, string][] = [
        [-60, '0.5'],
        [-36.87, '0.8'],
        [0, '1'],
        [36.87, '0.8'],
        [60, '0.5'],
      ];
      for (const [a, text] of ticks) {
        machineLabel(ctx, theme, text, { x: X(a), y: h - PAD.b + 14 }, { align: 'center' });
      }
      machineLabel(ctx, theme, `← ${labels.lag}`, { x: PAD.l, y: h - 8 }, {});
      machineLabel(ctx, theme, `${labels.lead} →`, { x: w - PAD.r, y: h - 8 }, { align: 'right' });
      line(ctx, regCurve.xs, regCurve.ys, X, Y, theme.input);
      const a = angleOf(pf, kind);
      point(ctx, theme, X(a), Y(regulation(c, load / 100, pf, kind) * 100));
    },
    [regCurve, labels, pf, kind, c, load]
  );

  const setFromEta = (x: number): void => {
    const w = etaSize.current.width;
    const v = ((x - PAD.l) / (w - PAD.l - PAD.r)) * MAX_LOAD;
    onLoad(Math.round(Math.min(MAX_LOAD, Math.max(0, v))));
  };
  const setFromReg = (x: number): void => {
    const w = regSize.current.width;
    const a = -MAX_ANGLE + ((x - PAD.l) / (w - PAD.l - PAD.r)) * 2 * MAX_ANGLE;
    const clamped = Math.min(MAX_ANGLE, Math.max(-MAX_ANGLE, a));
    const p = Math.round(Math.cos((clamped * Math.PI) / 180) * 100) / 100;
    onPf(p, clamped < 0 ? 'lag' : 'lead');
  };

  const etaKeys = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 5
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -5
          : 0;
    if (d) {
      e.preventDefault();
      onLoad(Math.min(MAX_LOAD, Math.max(0, load + d)));
    }
  };
  const regKeys = (e: KeyboardEvent<HTMLCanvasElement>): void => {
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 5
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -5
          : 0;
    if (d) {
      e.preventDefault();
      const a = Math.min(MAX_ANGLE, Math.max(-MAX_ANGLE, angleOf(pf, kind) + d));
      onPf(Math.round(Math.cos((a * Math.PI) / 180) * 100) / 100, a < 0 ? 'lag' : 'lead');
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="machine-card">
        <PlotCanvas
          height={260}
          ariaLabel={props.etaAria}
          onDraw={drawEta}
          deps={[drawEta]}
          interactive
          onPointerDown={(pos, e) => {
            dragging.current = 'eta';
            e.currentTarget.setPointerCapture(e.pointerId);
            setFromEta(pos.x);
          }}
          onPointerMoveCanvas={(pos) => dragging.current === 'eta' && setFromEta(pos.x)}
          onPointerUpCanvas={() => (dragging.current = null)}
          onKeyDownCanvas={etaKeys}
        />
      </div>
      <div className="machine-card">
        <PlotCanvas
          height={260}
          ariaLabel={props.regAria}
          onDraw={drawReg}
          deps={[drawReg]}
          interactive
          onPointerDown={(pos, e) => {
            dragging.current = 'reg';
            e.currentTarget.setPointerCapture(e.pointerId);
            setFromReg(pos.x);
          }}
          onPointerMoveCanvas={(pos) => dragging.current === 'reg' && setFromReg(pos.x)}
          onPointerUpCanvas={() => (dragging.current = null)}
          onKeyDownCanvas={regKeys}
        />
      </div>
      <p className="muted text-sm md:col-span-2">{labels.drag}</p>
    </div>
  );
}
