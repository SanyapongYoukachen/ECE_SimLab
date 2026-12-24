import type { PlotTheme } from './theme';
import type { Point } from './schematic';

/**
 * A small kit for drawing electrical machines in a believable cutaway:
 * laminated steel with depth, copper windings with cylindrical shading,
 * flux arrows, a shaft and bearing, a torque arrow, test instruments and
 * leader-line callouts that never overlap. Every function takes a context
 * and plain data, like the rest of lib/plot.
 *
 * Colour meanings are fixed (see PlotTheme): flux violet, voltage blue
 * (input), current green (output), torque orange (active), N red, S slate.
 * The two materials, steel and copper, are rendered as materials, not data.
 */

/** Smallest text a machine canvas draws, px. */
export const MACHINE_FONT_PX = 12;

let fontFamily: string | null = null;

/**
 * The page's real font stack. Canvas fonts cannot use CSS variables (a font
 * string containing var() is rejected and the canvas falls back to 10px
 * sans-serif), so resolve next/font's variables once: Geist for Latin text,
 * Noto Sans Thai behind it for Thai.
 */
function canvasFontFamily(): string {
  if (fontFamily) return fontFamily;
  if (typeof document === 'undefined') return 'system-ui, sans-serif';
  const styles = getComputedStyle(document.documentElement);
  const sans = styles.getPropertyValue('--font-geist-sans').trim();
  const thai = styles.getPropertyValue('--font-thai').trim();
  fontFamily = [sans, thai, 'system-ui', 'sans-serif'].filter(Boolean).join(', ');
  return fontFamily;
}

export function machineFont(px = MACHINE_FONT_PX, weight: 'normal' | 'bold' = 'normal'): string {
  return `${weight === 'bold' ? '600 ' : ''}${px}px ${canvasFontFamily()}`;
}

/** Mix a hex colour towards white (amount > 0) or black (amount < 0). */
export function shade(color: string, amount: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return color;
  const n = parseInt(m[1], 16);
  const target = amount > 0 ? 255 : 0;
  const t = Math.min(1, Math.abs(amount));
  const ch = (shift: number): number => {
    const c = (n >> shift) & 0xff;
    return Math.round(c + (target - c) * t);
  };
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

/** Same colour at an opacity, for hex colours; other formats pass through. */
export function withAlpha(color: string, alpha: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return color;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 0xff}, ${(n >> 8) & 0xff}, ${n & 0xff}, ${alpha})`;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export function inRect(p: Point, r: Rect, pad = 0): boolean {
  return p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
}

/** Soft focus glow around whatever `draw` strokes or fills. */
export function withGlow(ctx: CanvasRenderingContext2D, color: string, draw: () => void): void {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  draw();
  ctx.restore();
}

/**
 * The focus mark: an accent ring with a soft glow round a part, the same in
 * the machine, its circuit and its curves, so "this is the part you are
 * pointing at" always looks the same.
 */
export function drawFocusRing(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  r: Rect,
  shape: 'rect' | 'circle' = 'rect'
): void {
  const pad = 5;
  ctx.save();
  ctx.shadowColor = theme.accent;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = theme.accent;
  ctx.fillStyle = withAlpha(theme.accent.startsWith('#') ? theme.accent : '#087d72', 0.1);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) / 2 + pad, 0, Math.PI * 2);
  } else {
    ctx.roundRect(r.x - pad, r.y - pad, r.w + 2 * pad, r.h + 2 * pad, 8);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** A drop shadow under a part, so it sits on the page rather than floating. */
export function drawShadow(ctx: CanvasRenderingContext2D, r: Rect, theme: PlotTheme): void {
  ctx.save();
  ctx.fillStyle = withAlpha(theme.text.startsWith('#') ? theme.text : '#000000', 0.12);
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + r.h + 6, r.w * 0.52, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface LaminatedBlockOptions {
  readonly rect: Rect;
  /** Sheets run along x ('h': stripes are horizontal lines) or along y ('v'). */
  readonly direction: 'h' | 'v';
  /** Pseudo-3D depth offset of the stack; 0 for a flat front view. */
  readonly depth?: number;
  /** Draw the top and right faces (false when another block hides them). */
  readonly topFace?: boolean;
  readonly sideFace?: boolean;
  readonly highlight?: boolean;
  /** Approximate sheet pitch on screen, px. */
  readonly pitch?: number;
}

/**
 * One stack of electrical-steel laminations: a shaded front face with the
 * sheet edges showing as fine lines, plus a top and side face for depth.
 */
export function drawLaminatedBlock(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  opts: LaminatedBlockOptions
): void {
  const { rect: r, direction, depth = 0, topFace = true, sideFace = true } = opts;
  const pitch = opts.pitch ?? 3;
  const light = shade(theme.steel, 0.28);
  const dark = theme.steelDark;
  ctx.save();

  if (depth > 0 && topFace) {
    ctx.beginPath();
    ctx.moveTo(r.x, r.y);
    ctx.lineTo(r.x + depth, r.y - depth);
    ctx.lineTo(r.x + r.w + depth, r.y - depth);
    ctx.lineTo(r.x + r.w, r.y);
    ctx.closePath();
    ctx.fillStyle = light;
    ctx.fill();
    // The sheets show their edges on the top face as lines running into depth.
    ctx.strokeStyle = withAlpha(dark, 0.35);
    ctx.lineWidth = 0.6;
    if (direction === 'v') {
      for (let x = r.x + pitch; x < r.x + r.w; x += pitch) {
        ctx.beginPath();
        ctx.moveTo(x, r.y);
        ctx.lineTo(x + depth, r.y - depth);
        ctx.stroke();
      }
    } else {
      for (let k = pitch; k < depth; k += pitch) {
        ctx.beginPath();
        ctx.moveTo(r.x + k, r.y - k);
        ctx.lineTo(r.x + r.w + k, r.y - k);
        ctx.stroke();
      }
    }
  }
  if (depth > 0 && sideFace) {
    ctx.beginPath();
    ctx.moveTo(r.x + r.w, r.y);
    ctx.lineTo(r.x + r.w + depth, r.y - depth);
    ctx.lineTo(r.x + r.w + depth, r.y + r.h - depth);
    ctx.lineTo(r.x + r.w, r.y + r.h);
    ctx.closePath();
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = withAlpha(shade(theme.steel, 0.2), 0.35);
    ctx.lineWidth = 0.6;
    if (direction === 'h') {
      for (let y = r.y + pitch; y < r.y + r.h; y += pitch) {
        ctx.beginPath();
        ctx.moveTo(r.x + r.w, y);
        ctx.lineTo(r.x + r.w + depth, y - depth);
        ctx.stroke();
      }
    } else {
      for (let k = pitch; k < depth; k += pitch) {
        ctx.beginPath();
        ctx.moveTo(r.x + r.w + k, r.y - k);
        ctx.lineTo(r.x + r.w + k, r.y + r.h - k);
        ctx.stroke();
      }
    }
  }

  // Front face: brushed steel, lit from the top left.
  const g =
    direction === 'v'
      ? ctx.createLinearGradient(r.x, 0, r.x + r.w, 0)
      : ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, light);
  g.addColorStop(0.45, theme.steel);
  g.addColorStop(1, shade(theme.steel, -0.22));
  ctx.fillStyle = g;
  ctx.fillRect(r.x, r.y, r.w, r.h);

  // Sheet edges, alternating so the stack reads as many thin plates.
  ctx.lineWidth = 0.7;
  let k = 0;
  if (direction === 'h') {
    for (let y = r.y + pitch; y < r.y + r.h; y += pitch, k++) {
      ctx.strokeStyle = withAlpha(k % 2 ? dark : shade(theme.steel, 0.45), k % 2 ? 0.45 : 0.5);
      ctx.beginPath();
      ctx.moveTo(r.x, y);
      ctx.lineTo(r.x + r.w, y);
      ctx.stroke();
    }
  } else {
    for (let x = r.x + pitch; x < r.x + r.w; x += pitch, k++) {
      ctx.strokeStyle = withAlpha(k % 2 ? dark : shade(theme.steel, 0.45), k % 2 ? 0.45 : 0.5);
      ctx.beginPath();
      ctx.moveTo(x, r.y);
      ctx.lineTo(x, r.y + r.h);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
  ctx.restore();
}

export interface WindowCore {
  readonly outer: Rect;
  /** Limb and yoke width, px. */
  readonly limb: number;
}

/** The four blocks of a core-type ("window") transformer core. */
export function windowCoreBlocks(core: WindowCore): {
  readonly top: Rect;
  readonly bottom: Rect;
  readonly left: Rect;
  readonly right: Rect;
  readonly window: Rect;
} {
  const { outer: o, limb } = core;
  return {
    top: { x: o.x, y: o.y, w: o.w, h: limb },
    bottom: { x: o.x, y: o.y + o.h - limb, w: o.w, h: limb },
    left: { x: o.x, y: o.y + limb, w: limb, h: o.h - 2 * limb },
    right: { x: o.x + o.w - limb, y: o.y + limb, w: limb, h: o.h - 2 * limb },
    window: { x: o.x + limb, y: o.y + limb, w: o.w - 2 * limb, h: o.h - 2 * limb },
  };
}

/**
 * A core-type transformer core: yokes stacked horizontally, limbs
 * vertically, with depth on the top and right, and the core's centre line
 * returned as the closed path the flux follows.
 */
export function drawWindowCore(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  core: WindowCore,
  opts: { readonly depth?: number; readonly highlight?: boolean } = {}
): readonly Point[] {
  const depth = opts.depth ?? 10;
  const b = windowCoreBlocks(core);
  drawShadow(ctx, core.outer, theme);
  const draw = (): void => {
    drawLaminatedBlock(ctx, theme, {
      rect: b.left,
      direction: 'v',
      depth,
      topFace: false,
      sideFace: false,
    });
    drawLaminatedBlock(ctx, theme, { rect: b.right, direction: 'v', depth, topFace: false });
    drawLaminatedBlock(ctx, theme, { rect: b.bottom, direction: 'h', depth, topFace: false });
    drawLaminatedBlock(ctx, theme, { rect: b.top, direction: 'h', depth });
  };
  if (opts.highlight) withGlow(ctx, theme.flux, draw);
  else draw();
  const half = core.limb / 2;
  const o = core.outer;
  return [
    { x: o.x + half, y: o.y + half },
    { x: o.x + o.w - half, y: o.y + half },
    { x: o.x + o.w - half, y: o.y + o.h - half },
    { x: o.x + half, y: o.y + o.h - half },
  ];
}

export interface WindingOptions {
  /** Centre x of the limb the coil wraps, and the coil's vertical extent. */
  readonly cx: number;
  readonly top: number;
  readonly bottom: number;
  /** Coil outer width, px (wider than the limb). */
  readonly width: number;
  /** Turns drawn (capped for legibility; label the real N separately). */
  readonly turns: number;
  readonly highlight?: boolean;
  /**
   * Instantaneous winding current as a signed fraction of its rated peak:
   * green arrows on the front show its direction and size. Omit for none.
   */
  readonly current?: number;
}

/**
 * A cylindrical copper coil around a vertical limb, seen from the front:
 * shaded like a cylinder, with the turns as a fine helix and dark end rims.
 */
export function drawWinding(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  opts: WindingOptions
): Rect {
  const { cx, top, bottom, width, turns } = opts;
  const x = cx - width / 2;
  const h = bottom - top;
  const rim = Math.min(7, width * 0.12);
  const body: Rect = { x, y: top, w: width, h };
  const hi = shade(theme.copper, 0.45);
  const draw = (): void => {
    ctx.save();
    // Body with cylindrical shading: bright stripe left of centre.
    const g = ctx.createLinearGradient(x, 0, x + width, 0);
    g.addColorStop(0, theme.copperDark);
    g.addColorStop(0.28, hi);
    g.addColorStop(0.55, theme.copper);
    g.addColorStop(1, theme.copperDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, top, width, h, 4);
    ctx.fill();
    // Turns: a helix, slanted one pitch per turn.
    const n = Math.max(3, Math.min(40, Math.round(turns)));
    const pitch = h / n;
    ctx.strokeStyle = withAlpha(
      theme.copperDark.startsWith('#') ? theme.copperDark : '#7f4a17',
      0.75
    );
    ctx.lineWidth = Math.max(0.7, Math.min(1.4, pitch * 0.25));
    for (let k = 1; k < n; k++) {
      const y = top + k * pitch;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + pitch * 0.25);
      ctx.lineTo(x + width - 1, y - pitch * 0.25);
      ctx.stroke();
    }
    // Specular highlight along the cylinder.
    ctx.strokeStyle = withAlpha('#ffffff', 0.35);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + width * 0.3, top + 4);
    ctx.lineTo(x + width * 0.3, bottom - 4);
    ctx.stroke();
    // End rims.
    ctx.fillStyle = theme.copperDark;
    ctx.fillRect(x, top, width, rim * 0.6);
    ctx.fillRect(x, bottom - rim * 0.6, width, rim * 0.6);
    ctx.strokeStyle = theme.copperDark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 0.5, top + 0.5, width - 1, h - 1, 4);
    ctx.stroke();
    ctx.restore();
  };
  if (opts.highlight) withGlow(ctx, hi, draw);
  else draw();

  if (opts.current !== undefined && Math.abs(opts.current) > 0.02) {
    // Current direction on the front of the coil: arrows sized by |i|.
    const mag = Math.min(1, Math.abs(opts.current));
    const dir = Math.sign(opts.current);
    const len = 8 + 10 * mag;
    for (const fy of [0.3, 0.7]) {
      const y = top + h * fy;
      const from = { x: cx - (dir * len) / 2, y: y + dir * 2 };
      const to = { x: cx + (dir * len) / 2, y: y - dir * 2 };
      drawArrow(ctx, from, to, theme.output, 2 + mag, 0.5 + 0.5 * mag);
    }
  }
  return body;
}

/** A straight arrow with a filled head. */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  width = 2,
  alpha = 1
): void {
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const head = 5 + width * 1.5;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x - head * 0.6 * Math.cos(ang), to.y - head * 0.6 * Math.sin(ang));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - head * Math.cos(ang - 0.45), to.y - head * Math.sin(ang - 0.45));
  ctx.lineTo(to.x - head * Math.cos(ang + 0.45), to.y - head * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Flux arrows along a closed path. `value` is the instantaneous flux as a
 * signed fraction of rated peak: its sign sets the arrows' direction and
 * its size their size and strength, so an AC core visibly breathes and
 * reverses, and steady DC holds still.
 */
export function drawFluxLoop(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  path: readonly Point[],
  value: number,
  opts: { readonly spacing?: number; readonly highlight?: boolean; readonly maxScale?: number } = {}
): void {
  const spacing = opts.spacing ?? 46;
  const mag = Math.min(opts.maxScale ?? 2, Math.abs(value));
  if (mag < 0.03 || path.length < 2) return;
  const dir = value >= 0 ? 1 : -1;
  const segs = path.map((p, i) => [p, path[(i + 1) % path.length]] as const);
  const total = segs.reduce((s, [a, b]) => s + Math.hypot(b.x - a.x, b.y - a.y), 0);
  ctx.save();
  // The centre line itself, faint, so the closed magnetic path is visible.
  ctx.strokeStyle = withAlpha(theme.flux, 0.18 + 0.22 * Math.min(1, mag));
  ctx.lineWidth = opts.highlight ? 3 : 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  for (const p of path.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  const count = Math.max(4, Math.round(total / spacing));
  const size = 5 + 6 * Math.min(1.5, mag);
  for (let k = 0; k < count; k++) {
    let d = ((k + 0.5) / count) * total;
    for (const [a, b] of segs) {
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (d <= len) {
        const t = d / len;
        const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        const ang = Math.atan2(b.y - a.y, b.x - a.x) + (dir < 0 ? Math.PI : 0);
        ctx.fillStyle = theme.flux;
        ctx.globalAlpha = 0.45 + 0.55 * Math.min(1, mag);
        ctx.beginPath();
        ctx.moveTo(p.x + size * Math.cos(ang), p.y + size * Math.sin(ang));
        ctx.lineTo(p.x + size * Math.cos(ang + 2.4), p.y + size * Math.sin(ang + 2.4));
        ctx.lineTo(
          p.x + size * 0.35 * Math.cos(ang + Math.PI),
          p.y + size * 0.35 * Math.sin(ang + Math.PI)
        );
        ctx.lineTo(p.x + size * Math.cos(ang - 2.4), p.y + size * Math.sin(ang - 2.4));
        ctx.closePath();
        ctx.fill();
        break;
      }
      d -= len;
    }
  }
  ctx.restore();
}

/** A shaft seen from the side: a shaded cylinder between two points. */
export function drawShaft(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  from: Point,
  to: Point,
  radius: number
): void {
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, -radius, 0, radius);
  g.addColorStop(0, shade(theme.steel, 0.5));
  g.addColorStop(0.4, theme.steel);
  g.addColorStop(1, theme.steelDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(0, -radius, len, radius * 2, radius * 0.4);
  ctx.fill();
  ctx.strokeStyle = theme.steelDark;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** A ball bearing seen end-on: outer and inner race with balls between. */
export function drawBearing(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  at: Point,
  radius: number,
  angle = 0
): void {
  ctx.save();
  ctx.strokeStyle = theme.steelDark;
  ctx.fillStyle = shade(theme.steel, 0.15);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
  ctx.arc(at.x, at.y, radius * 0.78, 0, Math.PI * 2, true);
  ctx.fill('evenodd');
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius * 0.5, 0, Math.PI * 2);
  ctx.arc(at.x, at.y, radius * 0.32, 0, Math.PI * 2, true);
  ctx.fill('evenodd');
  ctx.stroke();
  const balls = 8;
  for (let k = 0; k < balls; k++) {
    const a = angle + (k / balls) * Math.PI * 2;
    const r = radius * 0.64;
    const g = ctx.createRadialGradient(
      at.x + r * Math.cos(a) - 1,
      at.y + r * Math.sin(a) - 1,
      0,
      at.x + r * Math.cos(a),
      at.y + r * Math.sin(a),
      radius * 0.13
    );
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, theme.steelDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(at.x + r * Math.cos(a), at.y + r * Math.sin(a), radius * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * A curved torque arrow round a centre, sweeping from `start` (radians,
 * canvas convention) by `sweep`; its width shows the torque's size.
 */
export function drawTorqueArrow(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  center: Point,
  radius: number,
  start: number,
  sweep: number,
  magnitude = 1
): void {
  if (Math.abs(sweep) < 0.05) return;
  const w = 2 + 3 * Math.min(1, Math.abs(magnitude));
  const end = start + sweep;
  ctx.save();
  ctx.strokeStyle = theme.active;
  ctx.fillStyle = theme.active;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, start, end - Math.sign(sweep) * 0.12, sweep < 0);
  ctx.stroke();
  const tip = { x: center.x + radius * Math.cos(end), y: center.y + radius * Math.sin(end) };
  const tan = end + (Math.sign(sweep) * Math.PI) / 2;
  const head = 6 + w * 1.4;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(tip.x - head * Math.cos(tan - 0.5), tip.y - head * Math.sin(tan - 0.5));
  ctx.lineTo(tip.x - head * Math.cos(tan + 0.5), tip.y - head * Math.sin(tan + 0.5));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** An AC (sine) or DC (bar) source symbol. */
export function drawSource(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  at: Point,
  radius: number,
  kind: 'ac' | 'dc'
): void {
  ctx.save();
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = theme.input;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  if (kind === 'ac') {
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const x = at.x - radius * 0.6 + t * radius * 1.2;
      const y = at.y - radius * 0.35 * Math.sin(t * Math.PI * 2);
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  } else {
    ctx.moveTo(at.x - radius * 0.55, at.y - radius * 0.15);
    ctx.lineTo(at.x + radius * 0.55, at.y - radius * 0.15);
    ctx.moveTo(at.x - radius * 0.55, at.y + radius * 0.2);
    ctx.lineTo(at.x - radius * 0.2, at.y + radius * 0.2);
    ctx.moveTo(at.x + radius * 0.05, at.y + radius * 0.2);
    ctx.lineTo(at.x + radius * 0.4, at.y + radius * 0.2);
  }
  ctx.stroke();
  ctx.restore();
}

/** A round panel instrument: letter in the dial, reading underneath. */
export function drawMeter(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  at: Point,
  radius: number,
  letter: string,
  reading: string,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = theme.surface;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = machineFont(13, 'bold');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, at.x, at.y + 0.5);
  ctx.restore();
  machineLabel(
    ctx,
    theme,
    reading,
    { x: at.x, y: at.y + radius + 11 },
    { align: 'center', color, bold: true }
  );
}

/** Text in the machine font with a surface-coloured halo so it reads over parts. */
export function machineLabel(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  text: string,
  at: Point,
  opts: {
    readonly align?: CanvasTextAlign;
    readonly color?: string;
    readonly bold?: boolean;
    readonly px?: number;
    /** Keep the whole label inside [min, max] horizontally by sliding it. */
    readonly within?: { readonly min: number; readonly max: number };
  } = {}
): number {
  ctx.save();
  ctx.font = machineFont(opts.px ?? MACHINE_FONT_PX, opts.bold ? 'bold' : 'normal');
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = 'middle';
  if (opts.within) {
    const tw = ctx.measureText(text).width;
    const align = opts.align ?? 'left';
    const left = align === 'center' ? at.x - tw / 2 : align === 'right' ? at.x - tw : at.x;
    const shift =
      left < opts.within.min
        ? opts.within.min - left
        : left + tw > opts.within.max
          ? opts.within.max - (left + tw)
          : 0;
    at = { x: at.x + shift, y: at.y };
  }
  ctx.lineJoin = 'round';
  ctx.strokeStyle = theme.surface;
  ctx.lineWidth = 3.5;
  ctx.strokeText(text, at.x, at.y);
  ctx.fillStyle = opts.color ?? theme.text;
  ctx.fillText(text, at.x, at.y);
  const width = ctx.measureText(text).width;
  ctx.restore();
  return width;
}

export interface Callout {
  readonly id: string;
  /** The point on the part the leader line touches. */
  readonly anchor: Point;
  readonly text: string;
  readonly side: 'left' | 'right';
}

export interface PlacedCallout extends Callout {
  readonly at: Point;
}

/**
 * Stack callout labels in a column on each side, in anchor order, pushing
 * them apart so no two overlap and none leave [top, bottom].
 */
export function layoutCallouts(
  items: readonly Callout[],
  columns: { readonly left: number; readonly right: number },
  bounds: { readonly top: number; readonly bottom: number },
  gap = 18
): PlacedCallout[] {
  const placed: PlacedCallout[] = [];
  for (const side of ['left', 'right'] as const) {
    const group = items.filter((c) => c.side === side).sort((a, b) => a.anchor.y - b.anchor.y);
    const ys = group.map((c) => Math.min(bounds.bottom, Math.max(bounds.top, c.anchor.y)));
    for (let k = 1; k < ys.length; k++) ys[k] = Math.max(ys[k], ys[k - 1] + gap);
    const overflow = ys.length ? ys[ys.length - 1] - bounds.bottom : 0;
    if (overflow > 0) {
      ys[ys.length - 1] -= overflow;
      for (let k = ys.length - 2; k >= 0; k--) ys[k] = Math.min(ys[k], ys[k + 1] - gap);
    }
    group.forEach((c, k) =>
      placed.push({ ...c, at: { x: side === 'left' ? columns.left : columns.right, y: ys[k] } })
    );
  }
  return placed;
}

/** Draw placed callouts: dot on the part, elbow leader, label; the focused one bold. */
export function drawCallouts(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  placed: readonly PlacedCallout[],
  focus: string | null
): void {
  for (const c of placed) {
    const active = focus === c.id;
    const color = active
      ? theme.text
      : withAlpha(theme.text.startsWith('#') ? theme.text : '#1b1f33', 0.82);
    ctx.save();
    ctx.strokeStyle = active ? theme.text : theme.structure;
    ctx.lineWidth = active ? 1.6 : 1;
    const elbowX = c.side === 'left' ? c.at.x + 8 : c.at.x - 8;
    ctx.beginPath();
    ctx.moveTo(c.anchor.x, c.anchor.y);
    ctx.lineTo(elbowX, c.at.y);
    ctx.lineTo(c.side === 'left' ? c.at.x + 2 : c.at.x - 2, c.at.y);
    ctx.stroke();
    ctx.fillStyle = active ? theme.text : theme.structure;
    ctx.beginPath();
    ctx.arc(c.anchor.x, c.anchor.y, active ? 3.5 : 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    machineLabel(
      ctx,
      theme,
      c.text,
      { x: c.at.x, y: c.at.y },
      {
        align: c.side === 'left' ? 'right' : 'left',
        color,
        bold: active,
      }
    );
  }
}

/** A numbered badge, for narrow canvases where the labels live in a list below. */
export function drawBadge(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  at: Point,
  label: string,
  active: boolean
): void {
  ctx.save();
  ctx.fillStyle = active ? theme.text : theme.surface;
  ctx.strokeStyle = theme.text;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(at.x, at.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = active ? theme.surface : theme.text;
  ctx.font = machineFont(12, 'bold');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, at.x, at.y + 0.5);
  ctx.restore();
}

/**
 * Charge dots along a polyline, shifted by `offset` px. Feed it the integral
 * of the current: an AC current makes the dots slide back and forth (the
 * swing shows its size), a DC current makes them stream one way.
 */
export function drawDotsAlong(
  ctx: CanvasRenderingContext2D,
  path: readonly Point[],
  offset: number,
  color: string,
  opts: { readonly spacing?: number; readonly radius?: number; readonly alpha?: number } = {}
): void {
  const spacing = opts.spacing ?? 16;
  const segs: { a: Point; b: Point; len: number }[] = [];
  let total = 0;
  for (let i = 0; i + 1 < path.length; i++) {
    const len = Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
    segs.push({ a: path[i], b: path[i + 1], len });
    total += len;
  }
  if (total <= 0) return;
  const start = ((offset % spacing) + spacing) % spacing;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = opts.alpha ?? 0.9;
  for (let d = start; d < total; d += spacing) {
    let rest = d;
    for (const s of segs) {
      if (rest <= s.len) {
        const t = rest / s.len;
        ctx.beginPath();
        ctx.arc(
          s.a.x + (s.b.x - s.a.x) * t,
          s.a.y + (s.b.y - s.a.y) * t,
          opts.radius ?? 2.4,
          0,
          Math.PI * 2
        );
        ctx.fill();
        break;
      }
      rest -= s.len;
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Rotating machines, end view along the shaft. Angles are canvas angles
// (radians, clockwise from 3 o'clock, since y points down).
// ---------------------------------------------------------------------------

/** A cast frame round the stator: shaded ring, cooling fins, and feet. */
export function drawMotorFrame(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  rOuter: number,
  rInner: number,
  opts: { readonly fins?: number; readonly highlight?: boolean } = {}
): void {
  const fins = opts.fins ?? 28;
  const draw = (): void => {
    ctx.save();
    // Feet, behind the frame.
    ctx.fillStyle = theme.steelDark;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(c.x + side * rOuter * 0.45, c.y + rOuter * 0.72);
      ctx.lineTo(c.x + side * rOuter * 0.95, c.y + rOuter * 1.08);
      ctx.lineTo(c.x + side * rOuter * 0.3, c.y + rOuter * 1.08);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(c.x - rOuter * 1.02, c.y + rOuter * 1.06, rOuter * 2.04, 5);
    // Fins.
    ctx.fillStyle = shade(theme.steelDark, 0.15);
    for (let k = 0; k < fins; k++) {
      const a = (k / fins) * Math.PI * 2;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(a);
      ctx.fillRect(rOuter - 2, -2.2, 9, 4.4);
      ctx.restore();
    }
    // Ring, lit from the top left.
    const g = ctx.createLinearGradient(c.x - rOuter, c.y - rOuter, c.x + rOuter, c.y + rOuter);
    g.addColorStop(0, shade(theme.steelDark, 0.35));
    g.addColorStop(1, shade(theme.steelDark, -0.25));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, rOuter, 0, Math.PI * 2);
    ctx.arc(c.x, c.y, rInner, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    ctx.restore();
  };
  if (opts.highlight) withGlow(ctx, theme.accent, draw);
  else draw();
}

/**
 * The stator core seen end-on: the face of the top lamination, with open
 * slots round the bore. Returns the radius of the slot centres.
 */
export function drawStatorCore(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  rOuter: number,
  rBore: number,
  slots: number,
  opts: { readonly highlight?: boolean } = {}
): number {
  const slotDepth = (rOuter - rBore) * 0.46;
  const slotR = rBore + slotDepth * 0.55;
  const slotW = Math.min(((2 * Math.PI * rBore) / slots) * 0.5, slotDepth * 0.7);
  const draw = (): void => {
    ctx.save();
    const g = ctx.createRadialGradient(
      c.x - rOuter * 0.3,
      c.y - rOuter * 0.3,
      rBore * 0.4,
      c.x,
      c.y,
      rOuter
    );
    g.addColorStop(0, shade(theme.steel, 0.35));
    g.addColorStop(1, shade(theme.steel, -0.1));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, rOuter, 0, Math.PI * 2);
    ctx.arc(c.x, c.y, rBore, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    // Lamination edges, as faint rings: the core is a stack of sheets.
    ctx.strokeStyle = withAlpha(
      theme.steelDark.startsWith('#') ? theme.steelDark : '#5d6676',
      0.25
    );
    ctx.lineWidth = 0.6;
    for (let r = rBore + slotDepth + 3; r < rOuter - 1; r += 3) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Slots.
    ctx.fillStyle = theme.surface;
    ctx.strokeStyle = theme.steelDark;
    ctx.lineWidth = 0.8;
    for (let k = 0; k < slots; k++) {
      const a = (k / slots) * Math.PI * 2;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.roundRect(rBore - 1, -slotW / 2, slotDepth + 1, slotW, slotW / 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = theme.steelDark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(c.x, c.y, rOuter, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };
  if (opts.highlight) withGlow(ctx, theme.accent, draw);
  else draw();
  return slotR;
}

/**
 * Current through a conductor seen end-on: ⊙ coming out of the page
 * (dir > 0) or ⊗ going in (dir < 0). Size and strength show how much.
 */
export function drawCurrentSymbol(
  ctx: CanvasRenderingContext2D,
  at: Point,
  r: number,
  current: number,
  color: string,
  surface: string
): void {
  const mag = Math.min(1, Math.abs(current));
  if (mag < 0.06) return;
  const rr = r * (0.55 + 0.45 * mag);
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.65 * mag;
  ctx.fillStyle = surface;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, rr * 0.28);
  ctx.beginPath();
  ctx.arc(at.x, at.y, rr, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (current > 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(at.x, at.y, rr * 0.32, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const d = rr * 0.55;
    ctx.beginPath();
    ctx.moveTo(at.x - d, at.y - d);
    ctx.lineTo(at.x + d, at.y + d);
    ctx.moveTo(at.x + d, at.y - d);
    ctx.lineTo(at.x - d, at.y + d);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A rotor disc turned to `angle`: laminated steel face, a ring of
 * conductor bars near the rim (a squirrel cage) and a keyed shaft. Returns
 * the bar positions so their currents can be drawn on top.
 */
export function drawCageRotor(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  rOuter: number,
  rShaft: number,
  bars: number,
  angle: number,
  opts: {
    readonly highlightCore?: boolean;
    readonly highlightBars?: boolean;
    readonly highlightShaft?: boolean;
  } = {}
): readonly Point[] {
  const barR = rOuter * 0.84;
  const barSize = Math.min(rOuter * 0.075, ((2 * Math.PI * barR) / bars) * 0.32);
  const core = (): void => {
    ctx.save();
    const g = ctx.createRadialGradient(
      c.x - rOuter * 0.35,
      c.y - rOuter * 0.35,
      2,
      c.x,
      c.y,
      rOuter
    );
    g.addColorStop(0, shade(theme.steel, 0.4));
    g.addColorStop(1, shade(theme.steel, -0.15));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, rOuter, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = theme.steelDark;
    ctx.lineWidth = 1;
    ctx.stroke();
    // A painted index mark, so the rotor's turning (and slipping) shows.
    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(angle) * rShaft * 1.6, c.y + Math.sin(angle) * rShaft * 1.6);
    ctx.lineTo(c.x + Math.cos(angle) * rOuter * 0.62, c.y + Math.sin(angle) * rOuter * 0.62);
    ctx.stroke();
    ctx.restore();
  };
  if (opts.highlightCore) withGlow(ctx, theme.accent, core);
  else core();

  const points: Point[] = [];
  const barFill = shade(theme.steel, 0.55);
  const barsDraw = (): void => {
    ctx.save();
    // End ring, seen as a thin band at the bar radius.
    ctx.strokeStyle = withAlpha(barFill.startsWith('#') ? barFill : '#d4d8de', 0.6);
    ctx.lineWidth = barSize * 0.5;
    ctx.beginPath();
    ctx.arc(c.x, c.y, barR, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < bars; k++) {
      const a = angle + (k / bars) * Math.PI * 2;
      const p = { x: c.x + Math.cos(a) * barR, y: c.y + Math.sin(a) * barR };
      points.push(p);
      ctx.fillStyle = barFill;
      ctx.strokeStyle = theme.steelDark;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, barSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };
  if (opts.highlightBars) withGlow(ctx, theme.accent, barsDraw);
  else barsDraw();

  const shaft = (): void => {
    ctx.save();
    const g = ctx.createRadialGradient(c.x - rShaft * 0.4, c.y - rShaft * 0.4, 0, c.x, c.y, rShaft);
    g.addColorStop(0, shade(theme.steel, 0.7));
    g.addColorStop(1, theme.steelDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, rShaft, 0, Math.PI * 2);
    ctx.fill();
    // Keyway, turning with the shaft.
    ctx.translate(c.x, c.y);
    ctx.rotate(angle);
    ctx.fillStyle = theme.steelDark;
    ctx.fillRect(rShaft * 0.55, -rShaft * 0.18, rShaft * 0.45, rShaft * 0.36);
    ctx.restore();
  };
  if (opts.highlightShaft) withGlow(ctx, theme.accent, shaft);
  else shaft();
  return points;
}

/**
 * The rotating field in the air gap: alternating N and S regions round the
 * bore, centred on `angle` (the N pole), for `poles` poles. Strength 0–1
 * sets how strongly they are drawn; each region is labelled N or S.
 */
export function drawFieldBand(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  rInner: number,
  rOuter: number,
  poles: number,
  angle: number,
  strength: number,
  opts: { readonly highlight?: boolean; readonly labels?: boolean } = {}
): void {
  const pitch = (2 * Math.PI) / poles;
  ctx.save();
  for (let k = 0; k < poles; k++) {
    const mid = angle + k * pitch;
    const north = k % 2 === 0;
    const color = north ? theme.north : theme.south;
    const g = ctx.createConicGradient(mid - pitch / 2, c.x, c.y);
    const a = withAlpha(
      color.startsWith('#') ? color : north ? '#cf3f35' : '#4d6b9a',
      0.08 + 0.55 * strength
    );
    const z = withAlpha(color.startsWith('#') ? color : north ? '#cf3f35' : '#4d6b9a', 0);
    g.addColorStop(0, z);
    g.addColorStop(0.5 / poles, a);
    g.addColorStop(1 / poles, z);
    g.addColorStop(1, z);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, rOuter, mid - pitch / 2, mid + pitch / 2);
    ctx.arc(c.x, c.y, rInner, mid + pitch / 2, mid - pitch / 2, true);
    ctx.closePath();
    ctx.fill();
  }
  if (opts.highlight) {
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    for (const r of [rInner, rOuter]) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();
  if (opts.labels !== false && strength > 0.05) {
    const rl = (rInner + rOuter) / 2;
    for (let k = 0; k < poles; k++) {
      const mid = angle + k * pitch;
      const north = k % 2 === 0;
      ctx.save();
      ctx.fillStyle = north ? theme.north : theme.south;
      ctx.beginPath();
      ctx.arc(c.x + Math.cos(mid) * rl, c.y + Math.sin(mid) * rl, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = machineFont(12, 'bold');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(north ? 'N' : 'S', c.x + Math.cos(mid) * rl, c.y + Math.sin(mid) * rl + 0.5);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// DC machines: salient field poles, a slotted armature, commutator, brushes.
// ---------------------------------------------------------------------------

/**
 * A salient field pole pointing at the centre from the yoke: a laminated
 * body from rBase in to rShoe, then a curved shoe whose face (at rFace)
 * spans ±faceHalf radians. The face is tinted by its polarity, and the
 * pole letter is printed on it.
 */
export function drawFieldPole(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  angle: number,
  geo: {
    readonly rBase: number;
    readonly rShoe: number;
    readonly rFace: number;
    readonly bodyHalf: number;
    readonly faceHalf: number;
  },
  polarity: 'N' | 'S' | null,
  opts: { readonly highlight?: boolean; readonly strength?: number } = {}
): void {
  const { rBase, rShoe, rFace, bodyHalf, faceHalf } = geo;
  const draw = (): void => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(angle);
    // Body: from the yoke (x = rBase) inward to the shoe (x = rShoe), in local coordinates.
    const g = ctx.createLinearGradient(0, -bodyHalf, 0, bodyHalf);
    g.addColorStop(0, shade(theme.steel, 0.35));
    g.addColorStop(1, shade(theme.steel, -0.15));
    ctx.fillStyle = g;
    ctx.strokeStyle = theme.steelDark;
    ctx.lineWidth = 1;
    // Body from the yoke in to the back of the shoe, then the shoe: a curved band between
    // rShoe and the face at rFace, tapering slightly at its tips.
    const bodyAt = Math.asin(Math.min(0.99, bodyHalf / rShoe));
    const tipBack = Math.max(bodyAt + 0.02, faceHalf - 0.08);
    ctx.beginPath();
    ctx.moveTo(rBase + 4, -bodyHalf);
    ctx.lineTo(Math.sqrt(rShoe * rShoe - bodyHalf * bodyHalf), -bodyHalf);
    ctx.arc(0, 0, rShoe, -bodyAt, -tipBack, true);
    ctx.lineTo(rFace * Math.cos(faceHalf), -rFace * Math.sin(faceHalf));
    ctx.arc(0, 0, rFace, -faceHalf, faceHalf);
    ctx.lineTo(rShoe * Math.cos(tipBack), rShoe * Math.sin(tipBack));
    ctx.arc(0, 0, rShoe, tipBack, bodyAt, true);
    ctx.lineTo(rBase + 4, bodyHalf);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Laminations: faint lines along the pole.
    ctx.strokeStyle = withAlpha('#5d6676', 0.22);
    ctx.lineWidth = 0.6;
    for (let y = -bodyHalf + 3; y < bodyHalf; y += 3) {
      ctx.beginPath();
      ctx.moveTo(rShoe + 1, y);
      ctx.lineTo(rBase + 3, y);
      ctx.stroke();
    }
    // Face tint by polarity.
    if (polarity) {
      const col = polarity === 'N' ? theme.north : theme.south;
      ctx.strokeStyle = withAlpha(
        col.startsWith('#') ? col : '#cf3f35',
        0.35 + 0.6 * (opts.strength ?? 1)
      );
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, rFace + 2.5, -faceHalf + 0.02, faceHalf - 0.02);
      ctx.stroke();
    }
    ctx.restore();
    if (polarity && (opts.strength ?? 1) > 0.03) {
      const at = {
        x: c.x + Math.cos(angle) * (rShoe + 14),
        y: c.y + Math.sin(angle) * (rShoe + 14),
      };
      ctx.save();
      ctx.fillStyle = polarity === 'N' ? theme.north : theme.south;
      ctx.beginPath();
      ctx.arc(at.x, at.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = machineFont(12, 'bold');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(polarity, at.x, at.y + 0.5);
      ctx.restore();
    }
  };
  if (opts.highlight) withGlow(ctx, theme.accent, draw);
  else draw();
}

/**
 * The field coil round a pole body, cut through: a copper block on each
 * side of the body, between r0 and r1, with the current symbol on each
 * (out on one side, in on the other). `current` is signed, 0–1.
 */
export function drawPoleWinding(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  angle: number,
  geo: {
    readonly r0: number;
    readonly r1: number;
    readonly bodyHalf: number;
    readonly depth: number;
  },
  current: number,
  opts: { readonly highlight?: boolean } = {}
): void {
  const { r0, r1, bodyHalf, depth } = geo;
  const draw = (): void => {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(angle);
      const y0 = side < 0 ? -bodyHalf - depth : bodyHalf;
      const g = ctx.createLinearGradient(r0, 0, r1, 0);
      g.addColorStop(0, shade(theme.copper, 0.2));
      g.addColorStop(1, theme.copperDark);
      ctx.fillStyle = g;
      ctx.strokeStyle = theme.copperDark;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(r0, y0, r1 - r0, depth, 3);
      ctx.fill();
      ctx.stroke();
      // Turns, as fine lines across the block.
      ctx.strokeStyle = withAlpha('#5a3412', 0.35);
      ctx.lineWidth = 0.6;
      for (let x = r0 + 3; x < r1 - 1; x += 3) {
        ctx.beginPath();
        ctx.moveTo(x, y0 + 1);
        ctx.lineTo(x, y0 + depth - 1);
        ctx.stroke();
      }
      ctx.restore();
      const mid = (r0 + r1) / 2;
      const off = side * (bodyHalf + depth / 2);
      const at = {
        x: c.x + Math.cos(angle) * mid - Math.sin(angle) * off,
        y: c.y + Math.sin(angle) * mid + Math.cos(angle) * off,
      };
      drawCurrentSymbol(
        ctx,
        at,
        Math.min(depth * 0.42, 8),
        side * current,
        theme.output,
        theme.surface
      );
    }
  };
  if (opts.highlight) withGlow(ctx, theme.accent, draw);
  else draw();
}

/**
 * A slotted armature turned to `angle`: laminated core with `slots` open
 * slots round its rim and a conductor in each. `currentAt(a)` gives the
 * signed current (−1…1) of the conductor now at canvas angle a, so the
 * pattern can stay fixed in space while the iron turns. Returns nothing;
 * the conductors are drawn on top of the core.
 */
export function drawArmature(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  r: number,
  slots: number,
  angle: number,
  currentAt: (canvasAngle: number) => number,
  opts: { readonly highlightCore?: boolean; readonly highlightConductors?: boolean } = {}
): void {
  const slotDepth = r * 0.2;
  const slotW = Math.min(((2 * Math.PI * r) / slots) * 0.45, slotDepth * 0.9);
  const core = (): void => {
    ctx.save();
    const g = ctx.createRadialGradient(c.x - r * 0.35, c.y - r * 0.35, 2, c.x, c.y, r);
    g.addColorStop(0, shade(theme.steel, 0.4));
    g.addColorStop(1, shade(theme.steel, -0.15));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = theme.steelDark;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = withAlpha('#5d6676', 0.2);
    ctx.lineWidth = 0.6;
    for (let rr = r - slotDepth - 3; rr > r * 0.25; rr -= 3.2) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Slots, opening outward.
    ctx.fillStyle = theme.surface;
    ctx.strokeStyle = theme.steelDark;
    ctx.lineWidth = 0.8;
    for (let k = 0; k < slots; k++) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(angle + (k / slots) * Math.PI * 2);
      ctx.beginPath();
      ctx.roundRect(r - slotDepth, -slotW / 2, slotDepth + 1, slotW, slotW / 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  if (opts.highlightCore) withGlow(ctx, theme.accent, core);
  else core();
  const conductors = (): void => {
    for (let k = 0; k < slots; k++) {
      const a = angle + (k / slots) * Math.PI * 2;
      const at = {
        x: c.x + Math.cos(a) * (r - slotDepth / 2),
        y: c.y + Math.sin(a) * (r - slotDepth / 2),
      };
      ctx.save();
      ctx.fillStyle = theme.copper;
      ctx.beginPath();
      ctx.arc(at.x, at.y, slotW * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawCurrentSymbol(ctx, at, slotW * 0.4, currentAt(a), '#ffffff', theme.copperDark);
    }
  };
  if (opts.highlightConductors) withGlow(ctx, theme.accent, conductors);
  else conductors();
}

/**
 * The commutator seen end-on: copper segments separated by mica, turned
 * to `angle`, round the shaft.
 */
export function drawCommutator(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  r: number,
  segments: number,
  angle: number,
  opts: { readonly highlight?: boolean; readonly shaft?: number } = {}
): void {
  const draw = (): void => {
    ctx.save();
    for (let k = 0; k < segments; k++) {
      const a0 = angle + (k / segments) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / segments;
      ctx.fillStyle = k % 2 ? theme.copper : shade(theme.copper, 0.12);
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.arc(c.x, c.y, r, a0, a1);
      ctx.closePath();
      ctx.fill();
      // Mica insulation between segments.
      ctx.strokeStyle = '#3a2a1c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(c.x + Math.cos(a0) * r * 0.45, c.y + Math.sin(a0) * r * 0.45);
      ctx.lineTo(c.x + Math.cos(a0) * r, c.y + Math.sin(a0) * r);
      ctx.stroke();
    }
    ctx.strokeStyle = theme.copperDark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.stroke();
    // Shaft through the middle.
    const rs = opts.shaft ?? r * 0.42;
    const g = ctx.createRadialGradient(c.x - rs * 0.4, c.y - rs * 0.4, 0, c.x, c.y, rs);
    g.addColorStop(0, shade(theme.steel, 0.7));
    g.addColorStop(1, theme.steelDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, rs, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  if (opts.highlight) withGlow(ctx, theme.accent, draw);
  else draw();
}

/** A carbon brush in its holder, pressed radially onto a commutator at canvas angle `angle`. */
export function drawBrush(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  rContact: number,
  angle: number,
  size: { readonly length: number; readonly width: number },
  opts: { readonly highlight?: boolean } = {}
): Point {
  const outer = {
    x: c.x + Math.cos(angle) * (rContact + size.length),
    y: c.y + Math.sin(angle) * (rContact + size.length),
  };
  const draw = (): void => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(angle);
    // Holder.
    ctx.fillStyle = shade(theme.steelDark, 0.25);
    ctx.fillRect(
      rContact + size.length * 0.45,
      -size.width / 2 - 3,
      size.length * 0.6,
      size.width + 6
    );
    // Carbon block.
    ctx.fillStyle = '#2b2d33';
    ctx.strokeStyle = '#101114';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(rContact - 1, -size.width / 2, size.length, size.width);
    ctx.fill();
    ctx.stroke();
    // Spring.
    ctx.strokeStyle = theme.structure;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const x = rContact + size.length * (1.05 + k * 0.05);
      const y = (k % 2 ? 1 : -1) * size.width * 0.3;
      if (k === 0) ctx.moveTo(x, 0);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };
  if (opts.highlight) withGlow(ctx, theme.accent, draw);
  else draw();
  return outer;
}

// ---------------------------------------------------------------------------
// Synchronous machines: a DC-excited rotor (salient poles or a round,
// slotted cylinder) and the slip rings that feed it.
// ---------------------------------------------------------------------------

/**
 * A salient-pole rotor turned to `angle` (the first N pole): a steel hub
 * with `poles` poles pointing outwards, each with its field coil, alternate
 * poles N and S. `current` (0–1) is the DC field current.
 */
export function drawSalientRotor(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  rHub: number,
  rFace: number,
  poles: number,
  angle: number,
  current: number,
  opts: { readonly highlightCore?: boolean; readonly highlightWinding?: boolean } = {}
): void {
  const pitch = (2 * Math.PI) / poles;
  const faceHalf = pitch * 0.34;
  const shoe = Math.max(5, rFace * 0.11);
  const rShoe = rFace - shoe;
  const bodyHalf = rShoe * Math.sin(pitch * 0.15);
  const depth = Math.min(rShoe * Math.sin(pitch * 0.33) - bodyHalf - 2, rFace * 0.14);
  const core = (): void => {
    ctx.save();
    ctx.translate(c.x, c.y);
    for (let k = 0; k < poles; k++) {
      ctx.save();
      ctx.rotate(angle + k * pitch);
      const g = ctx.createLinearGradient(0, -bodyHalf, 0, bodyHalf);
      g.addColorStop(0, shade(theme.steel, 0.35));
      g.addColorStop(1, shade(theme.steel, -0.15));
      ctx.fillStyle = g;
      ctx.strokeStyle = theme.steelDark;
      ctx.lineWidth = 1;
      const tip = Math.asin(Math.min(0.99, bodyHalf / rShoe));
      ctx.beginPath();
      ctx.moveTo(rHub - 4, -bodyHalf);
      ctx.lineTo(rShoe * Math.cos(tip), -bodyHalf);
      ctx.arc(0, 0, rShoe, -tip, -faceHalf + 0.06, true);
      ctx.lineTo(rFace * Math.cos(faceHalf), -rFace * Math.sin(faceHalf));
      ctx.arc(0, 0, rFace, -faceHalf, faceHalf);
      ctx.lineTo(rShoe * Math.cos(faceHalf - 0.06), rShoe * Math.sin(faceHalf - 0.06));
      ctx.arc(0, 0, rShoe, faceHalf - 0.06, tip, true);
      ctx.lineTo(rHub - 4, bodyHalf);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Polarity on the face.
      const north = k % 2 === 0;
      const col = north ? theme.north : theme.south;
      ctx.strokeStyle = withAlpha(col.startsWith('#') ? col : '#cf3f35', 0.35 + 0.6 * current);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, rFace - 2.5, -faceHalf + 0.03, faceHalf - 0.03);
      ctx.stroke();
      ctx.restore();
    }
    // Hub.
    const hub = ctx.createRadialGradient(-rHub * 0.3, -rHub * 0.3, 1, 0, 0, rHub);
    hub.addColorStop(0, shade(theme.steel, 0.4));
    hub.addColorStop(1, shade(theme.steel, -0.15));
    ctx.fillStyle = hub;
    ctx.strokeStyle = theme.steelDark;
    ctx.beginPath();
    ctx.arc(0, 0, rHub, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  if (opts.highlightCore) withGlow(ctx, theme.accent, core);
  else core();
  const coils = (): void => {
    for (let k = 0; k < poles; k++) {
      drawPoleWinding(
        ctx,
        theme,
        c,
        angle + k * pitch,
        { r0: rHub + 2, r1: rShoe - 2, bodyHalf, depth },
        (k % 2 === 0 ? 1 : -1) * current
      );
    }
  };
  if (opts.highlightWinding) withGlow(ctx, theme.accent, coils);
  else coils();
  // Pole letters, on the body.
  for (let k = 0; k < poles; k++) {
    const a = angle + k * pitch;
    const north = k % 2 === 0;
    const at = { x: c.x + Math.cos(a) * (rShoe - 2), y: c.y + Math.sin(a) * (rShoe - 2) };
    ctx.save();
    ctx.fillStyle = north ? theme.north : theme.south;
    ctx.beginPath();
    ctx.arc(at.x, at.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = machineFont(12, 'bold');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(north ? 'N' : 'S', at.x, at.y + 0.5);
    ctx.restore();
  }
}

/**
 * A round (cylindrical) rotor turned to `angle` (the first N pole axis):
 * a steel cylinder with field-winding slots between the poles and smooth,
 * unslotted pole faces. Conductors either side of a pole carry the DC
 * field current in opposite directions.
 */
export function drawRoundRotor(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  c: Point,
  r: number,
  poles: number,
  angle: number,
  current: number,
  opts: { readonly highlightCore?: boolean; readonly highlightWinding?: boolean } = {}
): void {
  const pitch = (2 * Math.PI) / poles;
  const perSide = poles <= 2 ? 5 : 3;
  const slotDepth = r * 0.16;
  const slotW = Math.min(((2 * Math.PI * r) / (poles * 2 * perSide)) * 0.45, slotDepth * 0.75);
  const core = (): void => {
    ctx.save();
    const g = ctx.createRadialGradient(c.x - r * 0.3, c.y - r * 0.3, r * 0.1, c.x, c.y, r);
    g.addColorStop(0, shade(theme.steel, 0.4));
    g.addColorStop(1, shade(theme.steel, -0.12));
    ctx.fillStyle = g;
    ctx.strokeStyle = theme.steelDark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pole faces, tinted by polarity.
    for (let k = 0; k < poles; k++) {
      const mid = angle + k * pitch;
      const col = k % 2 === 0 ? theme.north : theme.south;
      ctx.strokeStyle = withAlpha(col.startsWith('#') ? col : '#cf3f35', 0.35 + 0.6 * current);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r - 2.5, mid - pitch * 0.17, mid + pitch * 0.17);
      ctx.stroke();
    }
    ctx.restore();
  };
  if (opts.highlightCore) withGlow(ctx, theme.accent, core);
  else core();
  const winding = (): void => {
    for (let k = 0; k < poles; k++) {
      const mid = angle + k * pitch;
      const pol = k % 2 === 0 ? 1 : -1;
      for (const side of [-1, 1]) {
        for (let j = 0; j < perSide; j++) {
          const a = mid + side * pitch * (0.23 + (0.25 * j) / Math.max(1, perSide - 1));
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(a);
          ctx.fillStyle = theme.copper;
          ctx.strokeStyle = theme.copperDark;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.roundRect(r - slotDepth, -slotW / 2, slotDepth - 1, slotW, slotW / 3);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          const rc = r - slotDepth * 0.5;
          drawCurrentSymbol(
            ctx,
            { x: c.x + Math.cos(a) * rc, y: c.y + Math.sin(a) * rc },
            slotW * 0.5,
            pol * side * current,
            theme.output,
            theme.surface
          );
        }
      }
    }
  };
  if (opts.highlightWinding) withGlow(ctx, theme.accent, winding);
  else winding();
  for (let k = 0; k < poles; k++) {
    const a = angle + k * pitch;
    const north = k % 2 === 0;
    const at = { x: c.x + Math.cos(a) * r * 0.6, y: c.y + Math.sin(a) * r * 0.6 };
    ctx.save();
    ctx.fillStyle = north ? theme.north : theme.south;
    ctx.beginPath();
    ctx.arc(at.x, at.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = machineFont(12, 'bold');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(north ? 'N' : 'S', at.x, at.y + 0.5);
    ctx.restore();
  }
}

/**
 * Slip rings seen from the side, as a small inset: the end of the shaft
 * with two continuous copper rings (no segments, unlike a commutator) and
 * a brush on each, + and −, fed from a DC supply. Returns the box it used.
 */
export function drawSlipRingInset(
  ctx: CanvasRenderingContext2D,
  theme: PlotTheme,
  box: Rect,
  labels: { readonly title: string; readonly dc: string },
  opts: { readonly highlight?: boolean } = {}
): void {
  const { x, y, w, h } = box;
  const draw = (): void => {
    ctx.save();
    ctx.strokeStyle = theme.structure;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    const sy = y + h * 0.68;
    const sh = Math.max(8, h * 0.13);
    // Shaft.
    const g = ctx.createLinearGradient(0, sy - sh / 2, 0, sy + sh / 2);
    g.addColorStop(0, shade(theme.steel, 0.45));
    g.addColorStop(1, shade(theme.steel, -0.2));
    ctx.fillStyle = g;
    ctx.fillRect(x + 8, sy - sh / 2, w - 16, sh);
    // Two rings.
    const rh = sh * 2.4;
    const rw = Math.max(9, w * 0.11);
    const ringX = [x + w * 0.36, x + w * 0.62];
    for (const rx of ringX) {
      const cg = ctx.createLinearGradient(0, sy - rh / 2, 0, sy + rh / 2);
      cg.addColorStop(0, shade(theme.copper, 0.3));
      cg.addColorStop(1, theme.copperDark);
      ctx.fillStyle = cg;
      ctx.strokeStyle = theme.copperDark;
      ctx.beginPath();
      ctx.roundRect(rx - rw / 2, sy - rh / 2, rw, rh, 2);
      ctx.fill();
      ctx.stroke();
    }
    // Brushes and leads.
    ringX.forEach((rx, k) => {
      const top = sy - rh / 2;
      ctx.fillStyle = '#2b2d33';
      ctx.fillRect(rx - rw * 0.35, top - 12, rw * 0.7, 12);
      ctx.strokeStyle = k === 0 ? theme.danger : theme.text;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx, top - 12);
      ctx.lineTo(rx, y + 30);
      ctx.stroke();
      ctx.fillStyle = k === 0 ? theme.danger : theme.text;
      ctx.font = machineFont(12, 'bold');
      ctx.textAlign = 'center';
      ctx.fillText(k === 0 ? '+' : '−', rx + 9, y + 38);
    });
    ctx.restore();
    machineLabel(ctx, theme, labels.title, { x: x + 8, y: y + 12 }, { bold: true });
    machineLabel(
      ctx,
      theme,
      labels.dc,
      { x: (ringX[0] + ringX[1]) / 2, y: y + 26 },
      { align: 'center', color: theme.input }
    );
  };
  if (opts.highlight) withGlow(ctx, theme.accent, draw);
  else draw();
}
