import { add, complex, magnitude as abs, mul, type Complex } from '@/lib/dsp/complex';

/**
 * A single-phase transformer: the 10 kVA, 2200/220 V, 50 Hz unit used
 * throughout the chapter, rebuilt from its open-circuit and short-circuit
 * tests, so every number the student sees traces back to two measurements.
 *
 * The circuit is the usual approximate equivalent circuit referred to the
 * HV side: the shunt branch (Rc ∥ jXm) sits at the primary terminals, and
 * the windings collapse into one series Req + jXeq. That is the textbook
 * form for regulation and efficiency; the exact circuit splits the series
 * branch into R1 + jX1 and R2' + jX2', shown here as equal halves.
 */

export interface Rating {
  /** Apparent power, VA. */
  readonly s: number;
  /** HV (primary) voltage, V rms. */
  readonly v1: number;
  /** LV (secondary) voltage, V rms. */
  readonly v2: number;
  /** Primary and secondary turns that give that ratio. */
  readonly n1: number;
  readonly n2: number;
  /** Supply frequency, Hz. */
  readonly f: number;
}

export const RATED: Rating = { s: 10_000, v1: 2200, v2: 220, n1: 500, n2: 50, f: 50 };

/** Open-circuit test: rated voltage on the LV side, HV open. */
export const OC_TEST = { v: 220, i: 1.5, p: 100 } as const;
/** Short-circuit test: LV shorted, voltage raised on the HV side until rated current flows. */
export const SC_TEST = { v: 110, p: 180 } as const;

/** Peak flux density at rated voltage, T. Grain-oriented silicon steel saturates near 1.8 T. */
export const B_RATED = 1.5;
/** Above this the core is past the knee of its B-H curve. */
export const B_SATURATION = 1.8;

export interface ShuntBranch {
  /** Core-loss resistance, Ω. */
  readonly rc: number;
  /** Magnetising reactance, Ω. */
  readonly xm: number;
  /** Core-loss and magnetising components of the no-load current, A. */
  readonly ic: number;
  readonly im: number;
  /** No-load power factor. */
  readonly pf: number;
}

/**
 * Open-circuit test → shunt branch, on the side the test was made. With the
 * other winding open the only current is the small no-load current, so the
 * copper loss is negligible and the wattmeter reads core loss.
 */
export function openCircuitTest(v: number, i: number, p: number): ShuntBranch {
  const pf = p / (v * i);
  const ic = i * pf;
  const im = i * Math.sqrt(Math.max(0, 1 - pf * pf));
  return { rc: v / ic, xm: v / im, ic, im, pf };
}

export interface SeriesBranch {
  /** Equivalent winding resistance and leakage reactance, Ω. */
  readonly req: number;
  readonly xeq: number;
  readonly zeq: number;
}

/**
 * Short-circuit test → series branch, on the side the test was made. The
 * applied voltage is only a few per cent of rated, so the flux, and with
 * it the core loss, is tiny: the wattmeter reads copper loss.
 */
export function shortCircuitTest(v: number, i: number, p: number): SeriesBranch {
  const zeq = v / i;
  const req = p / (i * i);
  return { req, xeq: Math.sqrt(Math.max(0, zeq * zeq - req * req)), zeq };
}

/** Rated HV current, A. */
export const I1_RATED = RATED.s / RATED.v1;

const A0 = RATED.n1 / RATED.n2;
const SHUNT_LV = openCircuitTest(OC_TEST.v, OC_TEST.i, OC_TEST.p);
const SERIES_HV = shortCircuitTest(SC_TEST.v, I1_RATED, SC_TEST.p);

/** The rated unit's circuit, HV side, at its design turns and 50 Hz. */
export const DESIGN = {
  rcHv: SHUNT_LV.rc * A0 * A0,
  xmHv: SHUNT_LV.xm * A0 * A0,
  reqHv: SERIES_HV.req,
  xeqHv: SERIES_HV.xeq,
  /** Core cross-section that puts rated flux at B_RATED, m². */
  coreArea: RATED.v1 / (4.44 * RATED.f * RATED.n1) / B_RATED,
} as const;

export interface Circuit {
  /** Turns ratio N1/N2. */
  readonly a: number;
  /** Rated LV voltage for these turns: V1/a. */
  readonly v2Rated: number;
  readonly i1Rated: number;
  readonly i2Rated: number;
  /** Shunt branch, HV side. */
  readonly rc: number;
  readonly xm: number;
  /** Series branch, HV side, and its split into the two windings. */
  readonly req: number;
  readonly xeq: number;
  /** Primary winding, actual. */
  readonly r1: number;
  readonly x1: number;
  /** Secondary winding, actual (LV side) and referred to HV (×a²). */
  readonly r2: number;
  readonly x2: number;
  readonly r2Ref: number;
  readonly x2Ref: number;
}

/**
 * The circuit for any turns and frequency, scaled from the rated design.
 * Winding a coil with more turns into the same window means longer, thinner
 * wire and more flux linkage, so its resistance and both reactances grow
 * with N²; reactances also grow with f. Core loss follows B², and B ∝ V/N,
 * so Rc grows with N1² too. At the design turns and 50 Hz this is exactly
 * the circuit the two tests give.
 */
export function circuitFor(n1: number, n2: number, f: number): Circuit {
  const a = n1 / n2;
  const k1 = (n1 / RATED.n1) ** 2;
  const k2 = (n2 / RATED.n2) ** 2;
  const kf = f / RATED.f;
  const r1 = (DESIGN.reqHv / 2) * k1;
  const x1 = (DESIGN.xeqHv / 2) * k1 * kf;
  const r2 = (DESIGN.reqHv / 2 / (A0 * A0)) * k2;
  const x2 = (DESIGN.xeqHv / 2 / (A0 * A0)) * k2 * kf;
  const v2Rated = RATED.v1 / a;
  return {
    a,
    v2Rated,
    i1Rated: RATED.s / RATED.v1,
    i2Rated: RATED.s / v2Rated,
    rc: DESIGN.rcHv * k1,
    xm: DESIGN.xmHv * k1 * kf,
    req: r1 + a * a * r2,
    xeq: x1 + a * a * x2,
    r1,
    x1,
    r2,
    x2,
    r2Ref: a * a * r2,
    x2Ref: a * a * x2,
  };
}

/** Load power factor: lagging (inductive), leading (capacitive), or 1. */
export type PfKind = 'lag' | 'lead';

/** Load current phasor relative to the secondary voltage: lagging is −θ. */
function loadCurrent(magnitude: number, pf: number, kind: PfKind): Complex {
  const sin = Math.sqrt(Math.max(0, 1 - pf * pf));
  return complex(magnitude * pf, kind === 'lag' ? -magnitude * sin : magnitude * sin);
}

/** I·(Req + jXeq) on the HV side for a load drawing `fraction` of rated current. */
function seriesDrop(c: Circuit, fraction: number, pf: number, kind: PfKind): Complex {
  return mul(loadCurrent(fraction * c.i1Rated, pf, kind), complex(c.req, c.xeq));
}

/**
 * Voltage regulation: how far the secondary voltage rises when the load is
 * removed, as a fraction of its loaded value, with the loaded voltage held
 * at rated. Referred to the HV side: (|V2' + I·Zeq| − V2') / V2'. A leading
 * load can make it negative: the capacitive current through the leakage
 * reactance raises the voltage instead of dropping it.
 */
export function regulation(c: Circuit, fraction: number, pf: number, kind: PfKind): number {
  const v1 = abs(add(complex(RATED.v1), seriesDrop(c, fraction, pf, kind)));
  return (v1 - RATED.v1) / RATED.v1;
}

/**
 * The secondary voltage you would measure with the supply held at rated:
 * solve |V2' + I·Zeq| = V1 for V2'.
 */
export function loadedSecondaryVoltage(
  c: Circuit,
  fraction: number,
  pf: number,
  kind: PfKind
): number {
  const drop = seriesDrop(c, fraction, pf, kind);
  const v2Ref = -drop.re + Math.sqrt(Math.max(0, RATED.v1 ** 2 - drop.im ** 2));
  return v2Ref / c.a;
}

export interface Efficiency {
  /** Output power at rated voltage, W. */
  readonly pOut: number;
  readonly pCopper: number;
  readonly pCore: number;
  readonly eta: number;
}

/**
 * Efficiency at a fraction of rated load, quoted (as is standard) at rated
 * voltage: output = x·S·pf, copper loss = x²·Pcu,rated, core loss fixed.
 */
export function efficiency(c: Circuit, fraction: number, pf: number): Efficiency {
  const pOut = fraction * RATED.s * pf;
  const pCopper = (fraction * c.i1Rated) ** 2 * c.req;
  const pCore = RATED.v1 ** 2 / c.rc;
  const total = pOut + pCopper + pCore;
  return { pOut, pCopper, pCore, eta: total > 0 ? pOut / total : 0 };
}

/** The load fraction where copper loss equals core loss, the efficiency peak. */
export function maxEfficiencyLoad(c: Circuit): number {
  const pCore = RATED.v1 ** 2 / c.rc;
  const pCopperRated = c.i1Rated ** 2 * c.req;
  return Math.sqrt(pCore / pCopperRated);
}

/** What the transformer is connected to. */
export type Bench = 'load' | 'oc' | 'sc';
export type Source = 'ac' | 'dc';

export interface TransformerInput {
  readonly n1: number;
  readonly n2: number;
  readonly f: number;
  readonly source: Source;
  readonly bench: Bench;
  /** Load current as a fraction of rated (0–1.25). */
  readonly load: number;
  /** Load power factor magnitude (0.5–1); 1 is unity whatever `kind` says. */
  readonly pf: number;
  readonly kind: PfKind;
}

/** Instrument readings for the two tests. */
export interface MeterReading {
  /** Which winding the instruments and supply are on. */
  readonly side: 'hv' | 'lv';
  readonly v: number;
  readonly i: number;
  readonly p: number;
  /** The loss the wattmeter is NOT measuring, to show why it can be ignored. */
  readonly ignored: number;
}

export interface TransformerResult {
  readonly circuit: Circuit;
  readonly input: TransformerInput;
  /** Supply voltage actually applied, and on which side. */
  readonly vSupply: number;
  readonly supplySide: 'hv' | 'lv';
  /** Peak core flux (Wb) and flux density (T); 0 for steady DC. */
  readonly phiMax: number;
  readonly bMax: number;
  readonly saturated: boolean;
  /** E = 4.44·f·N·Φmax for each winding, V rms. */
  readonly e1: number;
  readonly e2: number;
  /** Secondary terminal voltage, V rms. */
  readonly v2: number;
  /** Winding currents, A rms. */
  readonly i1: number;
  readonly i2: number;
  /** Primary power factor (lagging positive). */
  readonly pf1: number;
  readonly regulation: number;
  readonly efficiency: Efficiency;
  readonly etaMaxLoad: number;
  /** Losses actually occurring in this connection, W. */
  readonly pCore: number;
  readonly pCopper: number;
  readonly meter: MeterReading | null;
  /** Steady DC: the current only the winding resistance limits. */
  readonly dcCurrent: number;
}

/**
 * Solve the transformer for one connection: loaded from the HV side, the
 * open-circuit test (supply on LV, HV open), or the short-circuit test
 * (supply on HV at reduced voltage, LV shorted, rated current).
 */
export function solveTransformer(input: TransformerInput): TransformerResult {
  const { n1, n2, f, bench, load, kind } = input;
  const pf = Math.min(1, Math.max(0, input.pf));
  const c = circuitFor(n1, n2, f);
  const zSeries = Math.hypot(c.req, c.xeq);
  const shuntLv = { rc: c.rc / c.a ** 2, xm: c.xm / c.a ** 2 };

  let vSupply: number = RATED.v1;
  let supplySide: 'hv' | 'lv' = 'hv';
  let meter: MeterReading | null = null;
  let v2 = 0;
  let i1 = 0;
  let i2 = 0;
  let pf1 = 0;
  let pCore = 0;
  let pCopper = 0;

  if (bench === 'oc') {
    // Rated LV voltage on the LV winding; HV open so no load current flows.
    supplySide = 'lv';
    vSupply = c.v2Rated;
    const ic = vSupply / shuntLv.rc;
    const im = vSupply / shuntLv.xm;
    const i0 = Math.hypot(ic, im);
    pCore = vSupply * ic;
    pCopper = i0 * i0 * c.r2;
    meter = { side: 'lv', v: vSupply, i: i0, p: pCore + pCopper, ignored: pCopper };
    i2 = i0;
    i1 = 0;
    v2 = vSupply;
    pf1 = i0 > 0 ? ic / i0 : 0;
  } else if (bench === 'sc') {
    // Raise the HV voltage until rated current flows through the shorted LV.
    i1 = c.i1Rated;
    vSupply = i1 * zSeries;
    pCopper = i1 * i1 * c.req;
    pCore = vSupply ** 2 / c.rc;
    meter = { side: 'hv', v: vSupply, i: i1, p: pCopper + pCore, ignored: pCore };
    i2 = i1 * c.a;
    v2 = 0;
    pf1 = zSeries > 0 ? c.req / zSeries : 0;
  } else {
    const fraction = Math.max(0, load);
    const iLoadRef = loadCurrent(fraction * c.i1Rated, pf, kind);
    const i0 = complex(RATED.v1 / c.rc, -RATED.v1 / c.xm);
    const iIn = add(iLoadRef, i0);
    i1 = abs(iIn);
    i2 = fraction * c.i2Rated;
    v2 = loadedSecondaryVoltage(c, fraction, pf, kind);
    pf1 = i1 > 0 ? iIn.re / i1 : 0;
    pCore = RATED.v1 ** 2 / c.rc;
    pCopper = (fraction * c.i1Rated) ** 2 * c.req;
  }

  // Flux follows the applied volts per turn: V = 4.44·f·N·Φmax.
  const turnsOnSupply = supplySide === 'hv' ? n1 : n2;
  const isDc = input.source === 'dc';
  const phiMax = isDc ? 0 : vSupply / (4.44 * f * turnsOnSupply);
  const bMax = phiMax / DESIGN.coreArea;
  // On DC only the winding resistance limits the current.
  const rSupplyWinding = supplySide === 'hv' ? c.r1 : c.r2;
  const dcCurrent = isDc ? vSupply / rSupplyWinding : 0;

  if (isDc) {
    return {
      circuit: c,
      input,
      vSupply,
      supplySide,
      phiMax: 0,
      bMax: 0,
      saturated: true,
      e1: 0,
      e2: 0,
      v2: 0,
      i1: supplySide === 'hv' ? dcCurrent : 0,
      i2: supplySide === 'lv' ? dcCurrent : 0,
      pf1: 1,
      regulation: 0,
      efficiency: { pOut: 0, pCopper: dcCurrent ** 2 * rSupplyWinding, pCore: 0, eta: 0 },
      etaMaxLoad: maxEfficiencyLoad(c),
      pCore: 0,
      pCopper: dcCurrent ** 2 * rSupplyWinding,
      meter: null,
      dcCurrent,
    };
  }

  return {
    circuit: c,
    input,
    vSupply,
    supplySide,
    phiMax,
    bMax,
    saturated: bMax > B_SATURATION,
    e1: 4.44 * f * n1 * phiMax,
    e2: 4.44 * f * n2 * phiMax,
    v2,
    i1,
    i2,
    pf1,
    regulation: regulation(c, Math.max(0, load), pf, kind),
    efficiency: efficiency(c, Math.max(0, load), pf),
    etaMaxLoad: maxEfficiencyLoad(c),
    pCore,
    pCopper,
    meter,
    dcCurrent: 0,
  };
}

export interface Instant {
  /** Supply voltage, core flux and secondary EMF, each as a fraction of its own peak. */
  readonly v: number;
  readonly phi: number;
  readonly e2: number;
}

/**
 * One moment of the cycle at electrical angle θ. v = N·dΦ/dt, so the flux
 * lags the applied voltage by a quarter cycle and the secondary EMF is in
 * step with the supply. On steady DC nothing changes: full flux, no EMF.
 */
export function instant(theta: number, source: Source): Instant {
  if (source === 'dc') return { v: 1, phi: 1, e2: 0 };
  return { v: Math.sin(theta), phi: -Math.cos(theta), e2: Math.sin(theta) };
}

/**
 * Eddy-current loss in a thin lamination grows with the square of its
 * thickness (for sheets thinner than the skin depth, ~1 mm in steel at
 * 50 Hz): Pe ∝ t²·f²·B². Relative to a reference thickness.
 */
export function eddyLossRelative(thickness: number, reference: number): number {
  return (thickness / reference) ** 2;
}

export interface HysteresisLoop {
  /** Upper (falling H) and lower (rising H) branches as [H, B] points. */
  readonly upper: readonly (readonly [number, number])[];
  readonly lower: readonly (readonly [number, number])[];
  /** Loop area, J/m³ per cycle: the hysteresis loss each cycle. */
  readonly area: number;
}

/**
 * A B–H loop from the common tanh model, B = Bs·tanh((H ± Hc)/H0), swept to
 * ±hMax. Coercivity Hc sets the width: small for silicon steel, large for a
 * hard steel. Area by the trapezoid rule.
 */
export function hysteresisLoop(
  hc: number,
  bs: number,
  h0: number,
  hMax: number,
  points = 121
): HysteresisLoop {
  const upper: [number, number][] = [];
  const lower: [number, number][] = [];
  for (let k = 0; k < points; k++) {
    const h = -hMax + (2 * hMax * k) / (points - 1);
    upper.push([h, bs * Math.tanh((h + hc) / h0)]);
    lower.push([h, bs * Math.tanh((h - hc) / h0)]);
  }
  let area = 0;
  for (let k = 1; k < points; k++) {
    const dh = upper[k][0] - upper[k - 1][0];
    const gapA = upper[k][1] - lower[k][1];
    const gapB = upper[k - 1][1] - lower[k - 1][1];
    area += ((gapA + gapB) / 2) * dh;
  }
  return { upper, lower, area };
}
