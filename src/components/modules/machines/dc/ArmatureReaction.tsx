'use client';

import { useCallback } from 'react';
import { drawArrow, machineLabel, shade, withAlpha, type PlotTheme } from '@/lib/plot';
import { PlotCanvas } from '@/components/ui';

export interface ReactionLabels {
  readonly main: string;
  readonly armature: string;
  readonly resultant: string;
  readonly neutral: string;
  readonly brushes: string;
  readonly interpole: string;
  readonly shift: (deg: string) => string;
  readonly clean: string;
}

interface Props {
  /** Armature current as a fraction of rated, signed (negative: generating). */
  readonly ia: number;
  /** Main flux as a fraction of rated. */
  readonly flux: number;
  readonly interpoles: boolean;
  readonly labels: ReactionLabels;
  readonly ariaLabel: string;
}

/** How strong the armature's own field is, at rated current, against the main field. */
const CROSS_AT_RATED = 0.35;

/** How far the magnetic neutral moves from the brushes, degrees. */
export function neutralShiftDeg(ia: number, flux: number): number {
  if (flux <= 0.01) return 90 * Math.sign(ia);
  return (Math.atan((CROSS_AT_RATED * ia) / flux) * 180) / Math.PI;
}

/**
 * Armature reaction, as arrows. The main field runs across from N to S;
 * the armature current makes a field of its own at right angles to it. The
 * two add up to a field twisted round, so the place where the conductors
 * cut no flux (the magnetic neutral) moves away from the brushes. Interpoles
 * on the neutral axis carry the armature current and push back exactly
 * there, so the coils the brushes switch have no voltage in them.
 */
export function ArmatureReaction({
  ia,
  flux,
  interpoles,
  labels,
  ariaLabel,
}: Props): React.JSX.Element {
  const handleDraw = useCallback(
    (ctx: CanvasRenderingContext2D, size: { width: number; height: number }, theme: PlotTheme) => {
      const { width: w, height: h } = size;
      ctx.clearRect(0, 0, w, h);
      const narrow = w < 560;
      const c = { x: narrow ? w / 2 : w * 0.34, y: h / 2 + 6 };
      const R = Math.min(h / 2 - 34, narrow ? w / 2 - 70 : w * 0.18);
      const fluxCol = theme.flux;
      const inside = { min: 4, max: w - 4 };

      // Pole faces and the armature.
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.fillStyle = side < 0 ? theme.north : theme.south;
        ctx.beginPath();
        ctx.arc(c.x, c.y, R + 12, side < 0 ? Math.PI - 0.8 : -0.8, side < 0 ? Math.PI + 0.8 : 0.8);
        ctx.arc(
          c.x,
          c.y,
          R + 22,
          side < 0 ? Math.PI + 0.8 : 0.8,
          side < 0 ? Math.PI - 0.8 : -0.8,
          true
        );
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = withAlpha(shade(theme.steel, 0.2), 0.6);
      ctx.strokeStyle = theme.steelDark;
      ctx.beginPath();
      ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Brushes on the geometric neutral (vertical).
      ctx.save();
      ctx.fillStyle = '#2b2d33';
      ctx.fillRect(c.x - 5, c.y - R - 12, 10, 12);
      ctx.fillRect(c.x - 5, c.y + R, 10, 12);
      ctx.restore();

      const main = Math.min(1.3, flux);
      const cross = CROSS_AT_RATED * ia;
      const L = R * 0.85;
      // Main field, left to right.
      drawArrow(ctx, { x: c.x - L * main, y: c.y }, { x: c.x + L * main, y: c.y }, fluxCol, 3);
      // Armature field, at right angles (downwards for motor current in this picture).
      if (Math.abs(cross) > 0.02) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        drawArrow(ctx, { x: c.x, y: c.y }, { x: c.x, y: c.y + L * cross * 2 }, fluxCol, 2.5, 0.8);
        ctx.restore();
      }
      // Resultant.
      const rx = main;
      const ry = cross;
      const mag = Math.hypot(rx, ry) || 1;
      drawArrow(
        ctx,
        { x: c.x - (L * rx) / mag, y: c.y - (L * ry) / mag },
        { x: c.x + (L * rx) / mag, y: c.y + (L * ry) / mag },
        shade(fluxCol, -0.25),
        2,
        0.65
      );

      // Magnetic neutral: at right angles to the resultant.
      const shift = interpoles ? 0 : neutralShiftDeg(ia, flux);
      const a = Math.PI / 2 + (shift * Math.PI) / 180;
      ctx.save();
      ctx.strokeStyle = interpoles ? theme.output : theme.danger;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(c.x - Math.cos(a) * (R + 30), c.y - Math.sin(a) * (R + 30));
      ctx.lineTo(c.x + Math.cos(a) * (R + 30), c.y + Math.sin(a) * (R + 30));
      ctx.stroke();
      ctx.restore();

      // Interpoles: small poles at the brushes, pushing back on the armature field.
      if (interpoles && Math.abs(cross) > 0.02) {
        for (const side of [-1, 1]) {
          const y = c.y + side * (R + 20);
          ctx.save();
          ctx.fillStyle = theme.steelDark;
          ctx.fillRect(c.x - 16, y - 5, 32, 10);
          ctx.restore();
        }
        drawArrow(
          ctx,
          { x: c.x + 26, y: c.y + R * 0.5 * Math.sign(cross) },
          { x: c.x + 26, y: c.y - R * 0.5 * Math.sign(cross) },
          fluxCol,
          2.5
        );
        machineLabel(
          ctx,
          theme,
          labels.interpole,
          { x: c.x + 34, y: c.y - R * 0.62 },
          { color: fluxCol, within: inside }
        );
      }

      // Legend / readout.
      const tx = narrow ? 8 : w * 0.62;
      let ty = narrow ? 16 : c.y - 52;
      const line = (text: string, color: string, bold = false): void => {
        machineLabel(ctx, theme, text, { x: tx, y: ty }, { color, bold, within: inside });
        ty += 18;
      };
      if (!narrow) {
        line(`— ${labels.main}`, fluxCol, true);
        line(`- - ${labels.armature}`, fluxCol);
        line(`— ${labels.resultant}`, shade(fluxCol, -0.25));
        line(`- - ${labels.neutral}`, interpoles ? theme.output : theme.danger);
        ty += 6;
      }
      line(
        interpoles ? labels.clean : labels.shift(Math.abs(neutralShiftDeg(ia, flux)).toFixed(0)),
        interpoles ? theme.output : theme.danger,
        true
      );
      if (narrow) {
        machineLabel(
          ctx,
          theme,
          labels.brushes,
          { x: c.x + 10, y: c.y - R - 6 },
          { within: inside }
        );
      }
    },
    [ia, flux, interpoles, labels]
  );

  return <PlotCanvas height={240} ariaLabel={ariaLabel} onDraw={handleDraw} deps={[handleDraw]} />;
}
