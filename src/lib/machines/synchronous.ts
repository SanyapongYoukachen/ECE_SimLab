/**
 * Synchronous machine, per phase and in per unit, generator convention:
 * the armature current I flows out of the machine, and
 *
 *   E = V + I · (Ra + j·Xs)
 *
 * with V the terminal voltage (the reference phasor, at 0°), E the EMF the
 * DC-excited rotor induces (at the load angle δ), and Xs the synchronous
 * reactance. P > 0 is generating, P < 0 motoring (δ < 0). Q > 0 means the
 * machine supplies reactive power (over-excited, lagging current); Q < 0
 * means it absorbs it (under-excited, leading current).
 *
 * The phasor diagram is the round-rotor one. The power–angle curve can also
 * include the salient-pole reluctance term, V²/2·(1/Xq − 1/Xd)·sin 2δ.
 * Pure functions, no React or DOM.
 */

export interface Complex {
  readonly re: number;
  readonly im: number;
}

const cx = (re: number, im: number): Complex => ({ re, im });
const add = (a: Complex, b: Complex): Complex => cx(a.re + b.re, a.im + b.im);
const sub = (a: Complex, b: Complex): Complex => cx(a.re - b.re, a.im - b.im);
const mul = (a: Complex, b: Complex): Complex =>
  cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const div = (a: Complex, b: Complex): Complex => {
  const d = b.re * b.re + b.im * b.im;
  return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
export const mag = (a: Complex): number => Math.hypot(a.re, a.im);
export const argDeg = (a: Complex): number => (Math.atan2(a.im, a.re) * 180) / Math.PI;
export const polar = (r: number, deg: number): Complex =>
  cx(r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180));

/** The reference machine: a 380 V, 50 Hz, 4-pole round-rotor generator, in per unit. */
export const SYNC_REF = {
  v: 1,
  xs: 1.2,
  ra: 0,
  /** Salient-pole reactances, for the reluctance term. */
  xd: 1.2,
  xq: 0.8,
  /** Subtransient reactance: what limits the surge when the breaker closes out of step. */
  xdpp: 0.2,
  vPhase: 220,
  vLine: 380,
  f: 50,
  poles: 4,
} as const;

/** Synchronous speed, rpm. */
export const syncSpeed = (f: number, poles: number): number => (120 * f) / poles;

export interface Machine {
  readonly v: number;
  readonly xs: number;
  readonly ra: number;
}
const REF_MACHINE: Machine = { v: SYNC_REF.v, xs: SYNC_REF.xs, ra: SYNC_REF.ra };

/** E for a given output current I and power factor (positive angle = lagging). */
export function emfForCurrent(
  i: number,
  pfAngleDeg: number,
  m: Machine = REF_MACHINE
): { e: number; deltaDeg: number; phasor: Complex } {
  const I = polar(i, -pfAngleDeg);
  const E = add(cx(m.v, 0), mul(I, cx(m.ra, m.xs)));
  return { e: mag(E), deltaDeg: argDeg(E), phasor: E };
}

export type Excitation = 'under' | 'normal' | 'over';

export interface SyncPoint {
  readonly e: number;
  readonly deltaDeg: number;
  readonly E: Complex;
  readonly V: Complex;
  /** Armature current phasor, out of the machine. */
  readonly I: Complex;
  readonly i: number;
  /** jXs·I (+ Ra·I): the drop from E to V. */
  readonly drop: Complex;
  readonly p: number;
  readonly q: number;
  /** Power factor, 0–1. */
  readonly pf: number;
  readonly pfType: 'lag' | 'lead' | 'unity';
  readonly excitation: Excitation;
}

const UNITY_TOL = 0.01;

/** Everything about the machine at a given E and load angle δ. */
export function solveAt(e: number, deltaDeg: number, m: Machine = REF_MACHINE): SyncPoint {
  const E = polar(e, deltaDeg);
  const V = cx(m.v, 0);
  const drop = sub(E, V);
  const I = div(drop, cx(m.ra, m.xs));
  // S = V·I*, the power delivered to the terminals.
  const S = mul(V, cx(I.re, -I.im));
  const i = mag(I);
  const p = S.re;
  const q = S.im;
  const sMag = Math.hypot(p, q);
  const pf = sMag < 1e-9 ? 1 : Math.abs(p) / sMag;
  const pfType = Math.abs(q) <= UNITY_TOL * Math.max(1, sMag) ? 'unity' : q > 0 ? 'lag' : 'lead';
  const excitation: Excitation = pfType === 'unity' ? 'normal' : q > 0 ? 'over' : 'under';
  return { e, deltaDeg, E, V, I, i, drop, p, q, pf, pfType, excitation };
}

export interface PowerAngleOptions {
  readonly e: number;
  readonly v?: number;
  readonly xd?: number;
  /** Set for a salient-pole rotor; equal to xd (the default) for a round rotor. */
  readonly xq?: number;
}

/** Electrical power out of the machine at load angle δ: EV/Xd·sin δ (+ the reluctance term). */
export function powerAngle(deltaDeg: number, o: PowerAngleOptions): number {
  const v = o.v ?? SYNC_REF.v;
  const xd = o.xd ?? SYNC_REF.xs;
  const xq = o.xq ?? xd;
  const d = (deltaDeg * Math.PI) / 180;
  return ((o.e * v) / xd) * Math.sin(d) + ((v * v) / 2) * (1 / xq - 1 / xd) * Math.sin(2 * d);
}

/** The reluctance term alone (zero for a round rotor). */
export function reluctancePower(deltaDeg: number, o: PowerAngleOptions): number {
  const v = o.v ?? SYNC_REF.v;
  const xd = o.xd ?? SYNC_REF.xs;
  const xq = o.xq ?? xd;
  return ((v * v) / 2) * (1 / xq - 1 / xd) * Math.sin((2 * deltaDeg * Math.PI) / 180);
}

/** The peak of the power–angle curve and the angle where it occurs (generating side). */
export function pullOut(o: PowerAngleOptions): { pMax: number; deltaDeg: number } {
  let best = { pMax: -Infinity, deltaDeg: 90 };
  for (let k = 0; k <= 1800; k++) {
    const d = k / 10;
    const p = powerAngle(d, o);
    if (p > best.pMax) best = { pMax: p, deltaDeg: d };
  }
  return best;
}

/**
 * The load angle at which the machine carries power p, on the stable side
 * of the curve (|δ| below the peak). Null if |p| is beyond the peak: the
 * machine cannot hold synchronism.
 */
export function deltaForPower(p: number, o: PowerAngleOptions): number | null {
  const { pMax, deltaDeg: peak } = pullOut(o);
  if (Math.abs(p) > pMax + 1e-12) return null;
  const sign = p < 0 ? -1 : 1;
  const target = Math.abs(p);
  let lo = 0;
  let hi = peak;
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (powerAngle(mid, o) < target) lo = mid;
    else hi = mid;
  }
  return (sign * (lo + hi)) / 2;
}

export interface OperatingInput {
  /** Real power out, pu (negative: motoring). */
  readonly p: number;
  /** Excitation EMF, pu (proportional to field current). */
  readonly e: number;
}

export type Operating =
  | ({ readonly synchronous: true } & SyncPoint)
  | { readonly synchronous: false; readonly e: number; readonly p: number; readonly pMax: number };

/** The round-rotor operating point for a shaft power and an excitation. */
export function operate({ p, e }: OperatingInput, m: Machine = REF_MACHINE): Operating {
  const delta = deltaForPower(p, { e, v: m.v, xd: m.xs });
  if (delta === null || e <= 0) return { synchronous: false, e, p, pMax: (e * m.v) / m.xs };
  return { synchronous: true, ...solveAt(e, delta, m) };
}

/** The smallest E that can carry power p at all (δ = 90°, round rotor, Ra = 0). */
export const eStabilityLimit = (p: number, m: Machine = REF_MACHINE): number =>
  (Math.abs(p) * m.xs) / m.v;

/** The E that gives unity power factor at power p: the bottom of the V-curve (Ra = 0). */
export const eUnity = (p: number, m: Machine = REF_MACHINE): number =>
  Math.hypot(m.v, (p * m.xs) / m.v);

/** One V-curve: armature current against E at constant power p. */
export function vCurve(
  p: number,
  eMin: number,
  eMax: number,
  points = 120,
  m: Machine = REF_MACHINE
): { e: number; i: number; pf: number }[] {
  const out: { e: number; i: number; pf: number }[] = [];
  for (let k = 0; k <= points; k++) {
    const e = eMin + ((eMax - eMin) * k) / points;
    const op = operate({ p, e }, m);
    if (op.synchronous) out.push({ e, i: op.i, pf: op.pf });
  }
  return out;
}

// ---------------------------------------------------------------- grid synchronising

export type Sequence = 'abc' | 'acb';

export interface Incoming {
  /** Generator phase voltage, V rms. */
  readonly v: number;
  /** Generator frequency, Hz. */
  readonly f: number;
  /** Phase of generator phase a relative to grid phase a at t = 0, degrees. */
  readonly phaseDeg: number;
  readonly sequence: Sequence;
}

export const GRID = { v: SYNC_REF.vPhase, f: SYNC_REF.f } as const;

/** Synchronising limits: voltage within 5 %, frequency within 0.2 Hz, phase within 10°. */
export const SYNC_LIMITS = { dvFrac: 0.05, df: 0.2, dPhaseDeg: 10 } as const;

const wrapDeg = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180;

/** Phase of generator phase a ahead of grid phase a at time t, degrees in (−180, 180]. */
export const phaseDiffAt = (g: Incoming, t: number): number =>
  wrapDeg(g.phaseDeg + 360 * (g.f - GRID.f) * t);

/**
 * Voltage across each of the three lamps, V rms, in the dark-lamp
 * connection: lamp k sits between generator phase k and grid phase k. In
 * step, all three are dark together. With the phase sequence reversed they
 * never are: at best one is dark while the other two glow.
 */
export function lampVoltages(g: Incoming, t: number): [number, number, number] {
  const d = phaseDiffAt(g, t);
  const step = g.sequence === 'abc' ? -120 : 120;
  return [0, 1, 2].map((k) => {
    const gen = polar(g.v, d + k * step);
    const grid = polar(GRID.v, -120 * k);
    return mag(sub(gen, grid));
  }) as [number, number, number];
}

export type SyncFault = 'voltage' | 'frequency' | 'phase' | 'sequence';

export interface SyncCheck {
  readonly ok: boolean;
  readonly faults: readonly SyncFault[];
  readonly dv: number;
  readonly df: number;
  readonly dPhaseDeg: number;
  /** Peak surge current if the breaker closes now, pu (ΔV across X''d). */
  readonly surgePu: number;
}

/** Whether it is safe to close the breaker at time t, and what happens if you do. */
export function checkSync(g: Incoming, t: number): SyncCheck {
  const dPhaseDeg = phaseDiffAt(g, t);
  const dv = g.v - GRID.v;
  const df = g.f - GRID.f;
  const faults: SyncFault[] = [];
  if (g.sequence !== 'abc') faults.push('sequence');
  if (Math.abs(dv) > SYNC_LIMITS.dvFrac * GRID.v) faults.push('voltage');
  if (Math.abs(df) > SYNC_LIMITS.df) faults.push('frequency');
  if (Math.abs(dPhaseDeg) > SYNC_LIMITS.dPhaseDeg) faults.push('phase');
  const worstLamp = Math.max(...lampVoltages(g, t));
  return {
    ok: faults.length === 0,
    faults,
    dv,
    df,
    dPhaseDeg,
    surgePu: worstLamp / GRID.v / SYNC_REF.xdpp,
  };
}

// ---------------------------------------------------------------------------
// Salient poles: two-reaction theory. The air gap is narrow under a pole (the
// d axis) and wide between poles (the q axis), so the current's two parts
// meet different reactances, Xd and Xq.
// ---------------------------------------------------------------------------

export interface SalientMachine {
  readonly v: number;
  readonly xd: number;
  readonly xq: number;
}

export const SALIENT_REF: SalientMachine = { v: SYNC_REF.v, xd: SYNC_REF.xd, xq: SYNC_REF.xq };

/**
 * The salient-pole operating point with E at δ ahead of V (Ra = 0). In the
 * rotor's frame Id = (E − V cos δ)/Xd and Iq = V sin δ / Xq, which give
 * P = EV/Xd sin δ + V²/2 (1/Xq − 1/Xd) sin 2δ (as powerAngle) and
 * Q = EV/Xd cos δ − V² (cos²δ/Xd + sin²δ/Xq). The current phasor follows
 * from S = V·I*, so I = (P − jQ)/V with V on the reference.
 */
export function solveSalientAt(
  e: number,
  deltaDeg: number,
  m: SalientMachine = SALIENT_REF
): SyncPoint {
  const d = (deltaDeg * Math.PI) / 180;
  const p = powerAngle(deltaDeg, { e, v: m.v, xd: m.xd, xq: m.xq });
  const q =
    ((e * m.v) / m.xd) * Math.cos(d) -
    m.v * m.v * (Math.cos(d) ** 2 / m.xd + Math.sin(d) ** 2 / m.xq);
  const E = polar(e, deltaDeg);
  const V = cx(m.v, 0);
  const I = cx(p / m.v, -q / m.v);
  const i = mag(I);
  const sMag = Math.hypot(p, q);
  const pf = sMag < 1e-9 ? 1 : Math.abs(p) / sMag;
  const pfType = Math.abs(q) <= UNITY_TOL * Math.max(1, sMag) ? 'unity' : q > 0 ? 'lag' : 'lead';
  const excitation: Excitation = pfType === 'unity' ? 'normal' : q > 0 ? 'over' : 'under';
  return { e, deltaDeg, E, V, I, i, drop: sub(E, V), p, q, pf, pfType, excitation };
}

/** Like operate, for a salient-pole rotor. */
export function operateSalient(
  { p, e }: OperatingInput,
  m: SalientMachine = SALIENT_REF
): Operating {
  const o = { e, v: m.v, xd: m.xd, xq: m.xq };
  const delta = deltaForPower(p, o);
  if (delta === null || e <= 0) return { synchronous: false, e, p, pMax: pullOut(o).pMax };
  return { synchronous: true, ...solveSalientAt(e, delta, m) };
}

export type RotorKind = 'round' | 'salient';

/** The operating point for either rotor, with the reference machine of each. */
export function operateRotor(input: OperatingInput, rotor: RotorKind): Operating {
  return rotor === 'salient' ? operateSalient(input) : operate(input);
}

/** Armature current against field (E) at fixed power, for either rotor. */
export function vCurveFor(
  p: number,
  rotor: RotorKind,
  eMin: number,
  eMax: number,
  points = 120
): { e: number; i: number; pf: number }[] {
  const out: { e: number; i: number; pf: number }[] = [];
  for (let k = 0; k <= points; k++) {
    const e = eMin + ((eMax - eMin) * k) / points;
    const op = operateRotor({ p, e }, rotor);
    if (op.synchronous) out.push({ e, i: op.i, pf: op.pf });
  }
  return out;
}

/**
 * The two landmarks of a V-curve, found on the curve itself so they hold
 * for either rotor: its lowest point (unity power factor) and its left end,
 * the weakest field that still holds the machine in step.
 */
export function vCurveLandmarks(
  pts: readonly { e: number; i: number }[]
): { unity: { e: number; i: number }; limit: { e: number; i: number } } | null {
  if (pts.length === 0) return null;
  let unity = pts[0];
  for (const pt of pts) if (pt.i < unity.i) unity = pt;
  return { unity, limit: pts[0] };
}

/**
 * The weakest field (as E) that can still carry power p, for either rotor:
 * the most power, pullOut, grows with E, so bisect for pullOut(E) = p. Also
 * the current there, just inside the limit.
 */
export function stabilityLimitFor(p: number, rotor: RotorKind): { e: number; i: number } | null {
  const target = Math.abs(p);
  if (target < 1e-9) return null;
  const opts = (e: number): PowerAngleOptions =>
    rotor === 'salient'
      ? { e, v: SALIENT_REF.v, xd: SALIENT_REF.xd, xq: SALIENT_REF.xq }
      : { e, v: REF_MACHINE.v, xd: REF_MACHINE.xs };
  let lo = 0;
  let hi = 5;
  for (let k = 0; k < 50; k++) {
    const mid = (lo + hi) / 2;
    if (pullOut(opts(mid)).pMax < target) lo = mid;
    else hi = mid;
  }
  const op = operateRotor({ p, e: hi * (1 + 1e-6) }, rotor);
  return op.synchronous ? { e: hi, i: op.i } : null;
}
