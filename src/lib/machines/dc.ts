/**
 * A DC machine on a stiff DC bus, in steady state. One armature (Ra) and
 * one of four field connections:
 *
 *   separate  the field has its own supply (220 V), so it stays full however
 *             the armature voltage is set: armature-voltage (PWM) control works
 *   shunt     the field sits across the same supply as the armature
 *   series    the field carries the armature current: flux grows with load
 *   compound  a shunt field plus a small series field (long shunt, cumulative)
 *
 * Flux is linear in field current up to rated field and saturates above
 * it; a small residual flux is left in the poles with no field current. The two
 * machine equations are
 *
 *   Ea = kΦ·ω   (the EMF is made by turning in the field, not by the current)
 *   T  = kΦ·Ia  (the torque is made by the current in the field)
 *
 * and the armature loop is Ea = Va − Ia·Ra (motor) or Ea = Va + |Ia|·Ra
 * (generator: Ia reverses). Rotational loss is a constant friction torque.
 */

export type DcConnection = 'separate' | 'shunt' | 'series' | 'compound';

/** The reference machine: 220 V shunt, Ra 0.5 Ω, Rf 110 Ω; 1000 rpm at 50 A in. */
export const DC_REF = {
  /** Bus (terminal) voltage, V. */
  vt: 220,
  /** Armature resistance, Ω. */
  ra: 0.5,
  /** Shunt field circuit resistance, Ω. */
  rf: 110,
  /** Series field resistance, Ω (series machine). */
  rse: 0.1,
  /** Series field resistance in the compound machine, Ω. */
  rseCompound: 0.05,
  /** Rated motor speed, rpm, with IL = 50 A in (Ia = 48 A, Ea = 196 V). */
  nRated: 1000,
  /** Rated armature current, A. */
  iaRated: 48,
  /** Rotational (friction and windage) loss, as a constant torque, N·m. */
  friction: 1,
} as const;

const W_RATED = (DC_REF.nRated * 2 * Math.PI) / 60;
/** kΦ at rated field: 196 V at 1000 rpm, V·s/rad (= N·m/A). */
export const KPHI_RATED = (DC_REF.vt - DC_REF.iaRated * DC_REF.ra) / W_RATED;
/** kΦ per ampere of shunt field current. */
export const K_FIELD = KPHI_RATED / (DC_REF.vt / DC_REF.rf);
/** kΦ per ampere of armature current in the series field (rated flux at rated current). */
export const K_SERIES = KPHI_RATED / DC_REF.iaRated;
/** In the compound machine the shunt field gives 85 % of rated flux and the series field 15 % at rated current. */
export const COMPOUND_SHUNT_SHARE = 0.85;
/** Flux left in the poles with no field current, as kΦ. */
export const KPHI_RESIDUAL = 0.04 * KPHI_RATED;
/** Above this the armature is in danger of flying apart. */
export const SAFE_RPM = 2500;

export interface DcInput {
  readonly connection: DcConnection;
  /** Shaft load torque, N·m: positive opposes the rotation (motor), negative drives it (generator). */
  readonly loadTorque: number;
  /** Shunt field circuit resistance, Ω (field rheostat included). */
  readonly rf?: number;
  /** The field circuit is broken: only residual flux is left. */
  readonly fieldOpen?: boolean;
  /** Armature voltage as a fraction of the bus (chopper / PWM duty), 0–1. */
  readonly duty?: number;
  /** Extra resistance in the armature circuit (a starter), Ω. */
  readonly rStart?: number;
}

export interface DcPoint {
  readonly connection: DcConnection;
  /** True when the machine turns mechanical power into electrical. */
  readonly generating: boolean;
  /** Armature voltage the machine sees, V (duty × bus). */
  readonly va: number;
  /** Field current, A (series: the armature current). */
  readonly iField: number;
  /** Armature current, A: positive into the machine (motor), negative out (generator). */
  readonly ia: number;
  /** Line current from the bus, A: positive into the machine. */
  readonly iLine: number;
  readonly kPhi: number;
  /** Generated (back) EMF, V. */
  readonly ea: number;
  /** Electromagnetic torque on the armature, N·m (opposes rotation when negative). */
  readonly torque: number;
  readonly omega: number;
  readonly rpm: number;
  /** Electrical power at the terminals, W (positive in). */
  readonly pIn: number;
  /** Mechanical power at the shaft, W (positive out). */
  readonly pShaft: number;
  /** Copper loss in the armature (and series field) and in the shunt field, W. */
  readonly pArmCu: number;
  readonly pFieldCu: number;
  /** The load needs more torque than the machine gives at standstill. */
  readonly stalled: boolean;
  /** The speed is beyond SAFE_RPM. */
  readonly overspeed: boolean;
}

/** Resistance in series with the armature: Ra, any series field, any starter. */
function armatureLoopR(connection: DcConnection, rStart: number): number {
  const rse =
    connection === 'series' ? DC_REF.rse : connection === 'compound' ? DC_REF.rseCompound : 0;
  return DC_REF.ra + rse + rStart;
}

/** Shunt (or separate) field current for this connection and armature voltage. */
function fieldCurrent(connection: DcConnection, va: number, rf: number, open: boolean): number {
  if (open || connection === 'series') return 0;
  // A separate field keeps its own 220 V supply; shunt and compound fields share the armature's.
  const vf = connection === 'separate' ? DC_REF.vt : va;
  return vf / rf;
}

/**
 * The iron saturates. Flux is linear in the field's MMF up to rated MMF
 * (F = 1), so every value at or below rated field is exactly linear, then
 * bends over smoothly (same slope at F = 1) towards 1.5 × rated flux.
 */
export function saturation(f: number): number {
  return f <= 1 ? f : 1 + 0.5 * (1 - Math.exp(-2 * (f - 1)));
}

/**
 * kΦ as a function of armature current magnitude for this connection.
 * Shunt and separate fields do not depend on Ia; series fields grow with it.
 */
function fluxLaw(connection: DcConnection, iField: number, open: boolean): (ia: number) => number {
  const ifRated = DC_REF.vt / DC_REF.rf;
  const shunt = open ? 0 : iField / ifRated;
  switch (connection) {
    case 'series':
      return (ia) =>
        open
          ? KPHI_RESIDUAL
          : Math.max(KPHI_RESIDUAL, KPHI_RATED * saturation(ia / DC_REF.iaRated));
    case 'compound':
      return (ia) =>
        Math.max(
          KPHI_RESIDUAL,
          KPHI_RATED *
            saturation(
              COMPOUND_SHUNT_SHARE * shunt + (1 - COMPOUND_SHUNT_SHARE) * (ia / DC_REF.iaRated)
            )
        );
    default:
      return () => Math.max(KPHI_RESIDUAL, KPHI_RATED * saturation(shunt));
  }
}

/** Armature current that makes electromagnetic torque te: kΦ(|I|)·I = te (kΦ·I rises with I). */
function currentForTorque(te: number, flux: (ia: number) => number): number {
  const t = Math.abs(te);
  let lo = 0;
  let hi = 1;
  while (flux(hi) * hi < t && hi < 1e7) hi *= 2;
  for (let k = 0; k < 100; k++) {
    const mid = (lo + hi) / 2;
    if (flux(mid) * mid < t) lo = mid;
    else hi = mid;
  }
  return Math.sign(te) * ((lo + hi) / 2);
}

/**
 * Steady state on the bus. The electromagnetic torque must carry the load
 * plus friction; that sets the armature current through T = kΦ·Ia, the loop
 * gives Ea, and Ea = kΦ·ω gives the speed. If even standstill cannot give
 * enough torque, the machine stalls and draws its full locked current.
 */
export function solveDc(input: DcInput): DcPoint {
  const { connection, loadTorque } = input;
  const rf = input.rf ?? DC_REF.rf;
  const open = input.fieldOpen ?? false;
  const duty = Math.min(1, Math.max(0, input.duty ?? 1));
  const rStart = input.rStart ?? 0;
  const va = DC_REF.vt * duty;
  const rLoop = armatureLoopR(connection, rStart);
  const iField = fieldCurrent(connection, va, rf, open);
  const flux = fluxLaw(connection, iField, open);

  const te = loadTorque + DC_REF.friction;
  let ia = currentForTorque(te, flux);
  let ea = va - ia * rLoop;
  let kPhi = flux(Math.abs(ia));
  let omega = ea / kPhi;
  let stalled = false;
  if (omega < 0 || va <= 0) {
    // Not enough torque even at standstill: Ea = 0, so the loop resistance alone limits Ia.
    stalled = true;
    ia = va / rLoop;
    kPhi = flux(Math.abs(ia));
    ea = 0;
    omega = 0;
  }
  const torque = kPhi * ia;
  const iSeriesField = connection === 'series' ? ia : 0;
  const rpm = (omega * 60) / (2 * Math.PI);
  const iLine = ia + (connection === 'shunt' || connection === 'compound' ? iField : 0);
  const pFieldCu = connection === 'series' ? 0 : iField * iField * rf;
  return {
    connection,
    generating: ia < 0,
    va,
    iField: connection === 'series' ? iSeriesField : iField,
    ia,
    iLine,
    kPhi,
    ea,
    torque,
    omega,
    rpm,
    pIn: va * iLine,
    pShaft: loadTorque * omega,
    pArmCu: ia * ia * rLoop,
    pFieldCu,
    stalled,
    overspeed: rpm > SAFE_RPM,
  };
}

/**
 * Speed against shaft load torque for one connection, as {torque, rpm}
 * pairs from tMin to tMax (stalled points are left out).
 */
export function speedTorqueCurve(
  input: Omit<DcInput, 'loadTorque'>,
  tMin: number,
  tMax: number,
  points = 120
): readonly { readonly torque: number; readonly rpm: number }[] {
  const out: { torque: number; rpm: number }[] = [];
  for (let k = 0; k <= points; k++) {
    const tl = tMin + ((tMax - tMin) * k) / points;
    const p = solveDc({ ...input, loadTorque: tl });
    if (!p.stalled) out.push({ torque: tl, rpm: p.rpm });
  }
  return out;
}

export interface DcStart {
  /** Armature current at the instant of switching on (Ea = 0), A. */
  readonly ia: number;
  /** As a multiple of rated armature current. */
  readonly times: number;
  /** Starting torque, N·m. */
  readonly torque: number;
}

/** At standstill there is no back-EMF, so only the loop resistance limits the current. */
export function startingCurrent(
  connection: DcConnection,
  rStart: number,
  rf: number = DC_REF.rf
): DcStart {
  const p = solveDc({ connection, loadTorque: 1e9, rStart, rf });
  return { ia: p.ia, times: p.ia / DC_REF.iaRated, torque: p.torque };
}

/** The starter resistance that limits the starting current to `times` × rated. */
export function starterFor(connection: DcConnection, times: number): number {
  return DC_REF.vt / (times * DC_REF.iaRated) - armatureLoopR(connection, 0);
}

/**
 * One coil turning between two poles, its sides at angle φ from the pole
 * axis: the sides cut the field fastest when they pass the pole faces, so
 * its EMF is AC, e = cos φ (peak 1). Slip rings pass it on unchanged; a
 * commutator swaps the coil's connection every half turn, so the brushes
 * see |cos φ|. With `coils` coils spaced evenly, the brush voltage is the
 * mean of their rectified EMFs, scaled so that its average is 1.
 */
export function coilEmf(phi: number): number {
  return Math.cos(phi);
}

export function brushVoltage(phi: number, coils: number, commutator: boolean): number {
  if (!commutator) return coilEmf(phi);
  let sum = 0;
  for (let k = 0; k < coils; k++) sum += Math.abs(Math.cos(phi + (k * Math.PI) / coils));
  return sum / coils / (2 / Math.PI);
}

/** Peak-to-peak ripple of the commutated voltage, as a fraction of its mean. */
export function brushRipple(coils: number): number {
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k <= 720; k++) {
    const v = brushVoltage((k / 720) * Math.PI, coils, true);
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  return hi - lo;
}
