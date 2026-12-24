import { add, complex, div, magnitude, mul, type Complex } from '@/lib/dsp/complex';

/**
 * A three-phase squirrel-cage induction motor, per-phase exact equivalent
 * circuit: stator R1 + jX1 in series with jXm in parallel with the rotor
 * branch R2'/s + jX2'. Core and rotational losses are ignored, so the
 * converted power is the shaft power. Reactances are given at 50 Hz and
 * scale with frequency.
 */

export interface InductionParams {
  /** Line voltage, V rms (the motor is star-connected: phase voltage = line/√3). */
  readonly vLine: number;
  /** Supply frequency, Hz. */
  readonly f: number;
  readonly poles: number;
  /** Per-phase stator and rotor (referred) resistances, Ω. */
  readonly r1: number;
  readonly r2: number;
  /** Per-phase reactances at this frequency, Ω. */
  readonly x1: number;
  readonly x2: number;
  readonly xm: number;
}

/** The reference motor: 380 V, Y, 4 poles, 50 Hz. */
export const REFERENCE = {
  vLine: 380,
  f: 50,
  poles: 4,
  r1: 0.5,
  x1: 1,
  r2: 0.4,
  x2: 1,
  xm: 35,
} as const;

export const F_BASE = 50;

/** The reference motor at another supply, rotor resistance or pole count; reactances follow f. */
export function paramsFor(opts: {
  readonly vLine: number;
  readonly f: number;
  readonly poles: number;
  readonly r2: number;
}): InductionParams {
  const k = opts.f / F_BASE;
  return {
    vLine: opts.vLine,
    f: opts.f,
    poles: opts.poles,
    r1: REFERENCE.r1,
    r2: opts.r2,
    x1: REFERENCE.x1 * k,
    x2: REFERENCE.x2 * k,
    xm: REFERENCE.xm * k,
  };
}

/** Synchronous speed, rpm: the speed of the rotating field. */
export function synchronousSpeed(f: number, poles: number): number {
  return (120 * f) / poles;
}

/** Slip: how far the rotor lags the field, as a fraction of synchronous speed. */
export function slipOf(nSync: number, n: number): number {
  return (nSync - n) / nSync;
}

/** Constant V/f up to base frequency; above it the supply cannot give more than rated voltage. */
export function vfVoltage(f: number, vRated = REFERENCE.vLine, fBase = F_BASE): number {
  return vRated * Math.min(1, f / fBase);
}

export interface InductionPoint {
  readonly s: number;
  /** Rotor speed and synchronous speed, rpm. */
  readonly n: number;
  readonly nSync: number;
  /** Frequency of the currents in the rotor, s·f, Hz. */
  readonly rotorFreq: number;
  /** Stator (line) and referred rotor currents, A rms. */
  readonly i1: number;
  readonly i2: number;
  /** Input power factor; negative when the machine sends real power back. */
  readonly pf: number;
  /** Three-phase input real and reactive power, W and var (Q > 0: absorbed). */
  readonly pIn: number;
  readonly qIn: number;
  /** Stator copper loss, air-gap power, rotor copper loss, converted (shaft) power, W. */
  readonly pScu: number;
  readonly pAg: number;
  readonly pRcu: number;
  readonly pConv: number;
  /** Induced torque, N·m: air-gap power over synchronous angular speed. */
  readonly torque: number;
  /** Air-gap (magnetising) voltage per phase, V. */
  readonly eAg: number;
}

const conj = (a: Complex): Complex => complex(a.re, -a.im);

/** Solve the equivalent circuit at slip s. At s = 0 the rotor branch is open: no rotor current. */
export function solveAt(p: InductionParams, s: number): InductionPoint {
  const vPh = p.vLine / Math.sqrt(3);
  const nSync = synchronousSpeed(p.f, p.poles);
  const omegaSync = (2 * Math.PI * nSync) / 60;
  const zm = complex(0, p.xm);
  const zs = complex(p.r1, p.x1);
  let zp = zm;
  let z2: Complex | null = null;
  if (Math.abs(s) > 1e-12) {
    z2 = complex(p.r2 / s, p.x2);
    zp = div(mul(zm, z2), add(zm, z2));
  }
  const i1 = div(complex(vPh), add(zs, zp));
  const e = mul(i1, zp);
  const i2 = z2 ? magnitude(div(e, z2)) : 0;
  const sIn = mul(complex(3 * vPh), conj(i1));
  const i1m = magnitude(i1);
  const pAg = Math.abs(s) > 1e-12 ? (3 * i2 * i2 * p.r2) / s : 0;
  return {
    s,
    n: nSync * (1 - s),
    nSync,
    rotorFreq: s * p.f,
    i1: i1m,
    i2,
    pf: i1m > 0 ? i1.re / i1m : 0,
    pIn: sIn.re,
    qIn: sIn.im,
    pScu: 3 * i1m * i1m * p.r1,
    pAg,
    pRcu: s * pAg,
    pConv: (1 - s) * pAg,
    torque: pAg / omegaSync,
    eAg: magnitude(e),
  };
}

export interface Breakdown {
  /** Slip and torque of the motoring peak (breakdown, or pull-out, torque). */
  readonly s: number;
  readonly torque: number;
  /** The generating peak: negative slip, negative torque, larger in size. */
  readonly sGen: number;
  readonly torqueGen: number;
}

/**
 * The peaks of the torque–speed curve from the Thévenin equivalent of the
 * stator seen from the rotor: s_max = R2' / √(Rth² + (Xth + X2')²). The
 * height does not depend on R2', only where it occurs.
 */
export function breakdown(p: InductionParams): Breakdown {
  const vPh = p.vLine / Math.sqrt(3);
  const zs = complex(p.r1, p.x1);
  const zm = complex(0, p.xm);
  const zth = div(mul(zm, zs), add(zs, zm));
  const vth = magnitude(mul(complex(vPh), div(zm, add(zs, zm))));
  const root = Math.hypot(zth.re, zth.im + p.x2);
  const omegaSync = (2 * Math.PI * synchronousSpeed(p.f, p.poles)) / 60;
  return {
    s: p.r2 / root,
    torque: (3 * vth * vth) / (2 * omegaSync * (zth.re + root)),
    sGen: -p.r2 / root,
    torqueGen: -(3 * vth * vth) / (2 * omegaSync * (root - zth.re)),
  };
}

export interface OperatingPoint {
  readonly point: InductionPoint;
  /** The load needs more torque than the motor can give: it stalls and draws locked-rotor current. */
  readonly stalled: boolean;
  /** Driven harder than the generating peak: it would run away. */
  readonly overspeed: boolean;
  readonly breakdown: Breakdown;
}

/**
 * Steady running against a constant load torque: the slip on the stable
 * part of the curve (between the two peaks) where the motor's torque
 * equals the load's. A negative load torque means something is driving the
 * shaft, and the machine generates.
 */
export function operatingPoint(p: InductionParams, loadTorque: number): OperatingPoint {
  const bd = breakdown(p);
  if (loadTorque >= bd.torque) {
    return { point: solveAt(p, 1), stalled: true, overspeed: false, breakdown: bd };
  }
  if (loadTorque <= bd.torqueGen) {
    return { point: solveAt(p, bd.sGen), stalled: false, overspeed: true, breakdown: bd };
  }
  let lo = bd.sGen;
  let hi = bd.s;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (solveAt(p, mid).torque < loadTorque) lo = mid;
    else hi = mid;
  }
  return { point: solveAt(p, (lo + hi) / 2), stalled: false, overspeed: false, breakdown: bd };
}

export interface Start {
  /** Line current and torque at standstill, A and N·m. */
  readonly iLine: number;
  readonly torque: number;
}

/**
 * Starting at standstill (s = 1). Direct on line takes the full supply.
 * Star-delta (for a motor whose windings run in delta) starts in star, so
 * each winding sees 1/√3 of its voltage: torque ∝ V² falls to 1/3, and so
 * does the line current. A soft starter lowers the voltage to a fraction k:
 * current falls to k, torque to k².
 */
export function starting(
  p: InductionParams,
  softFraction: number
): {
  readonly dol: Start;
  readonly starDelta: Start;
  readonly soft: Start;
} {
  const locked = solveAt(p, 1);
  const dol = { iLine: locked.i1, torque: locked.torque };
  return {
    dol,
    starDelta: { iLine: dol.iLine / 3, torque: dol.torque / 3 },
    soft: { iLine: dol.iLine * softFraction, torque: dol.torque * softFraction ** 2 },
  };
}

/** The three stator phase currents at electrical angle θ, as fractions of peak, 120° apart. */
export function phaseCurrents(theta: number): readonly [number, number, number] {
  return [
    Math.cos(theta),
    Math.cos(theta - (2 * Math.PI) / 3),
    Math.cos(theta + (2 * Math.PI) / 3),
  ];
}

/**
 * The stator field from the phases that are switched on: each winding's
 * field points along its own axis (0°, 120°, 240°) and pulses with its
 * current. Returned as a vector in units of one phase's peak field. With
 * all three on it has constant length 1.5 and turns at the supply rate.
 */
export function statorField(
  theta: number,
  on: readonly [boolean, boolean, boolean]
): { readonly x: number; readonly y: number } {
  const i = phaseCurrents(theta);
  let x = 0;
  let y = 0;
  for (let k = 0; k < 3; k++) {
    if (!on[k]) continue;
    const axis = (k * 2 * Math.PI) / 3;
    x += i[k] * Math.cos(axis);
    y += i[k] * Math.sin(axis);
  }
  return { x, y };
}
