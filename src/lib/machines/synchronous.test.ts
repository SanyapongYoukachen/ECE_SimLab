import { describe, it, expect } from 'vitest';
import {
  checkSync,
  deltaForPower,
  emfForCurrent,
  eStabilityLimit,
  eUnity,
  lampVoltages,
  operate,
  operateSalient,
  solveSalientAt,
  stabilityLimitFor,
  vCurveFor,
  vCurveLandmarks,
  powerAngle,
  pullOut,
  solveAt,
  syncSpeed,
  SYNC_REF,
  vCurve,
} from './synchronous';

describe('synchronous generator: reference values (V = 1, Xs = 1.2, Ra = 0, I = 1 pu)', () => {
  it('0.8 lagging: E = 1.970 pu at δ = 29.2°', () => {
    const r = emfForCurrent(1, (Math.acos(0.8) * 180) / Math.PI);
    expect(r.e).toBeCloseTo(1.97, 3);
    expect(r.deltaDeg).toBeCloseTo(29.2, 1);
  });

  it('unity power factor: E = 1.562 pu at δ = 50.2°', () => {
    const r = emfForCurrent(1, 0);
    expect(r.e).toBeCloseTo(1.562, 3);
    expect(r.deltaDeg).toBeCloseTo(50.2, 1);
  });

  it('with E = 1.5 pu the most power it can deliver is 1.25 pu, at 90°', () => {
    const r = pullOut({ e: 1.5 });
    expect(r.pMax).toBeCloseTo(1.25, 6);
    expect(r.deltaDeg).toBeCloseTo(90, 1);
  });

  it('0.8 leading needs only E = 1.0 pu: under-excited', () => {
    const r = emfForCurrent(1, -(Math.acos(0.8) * 180) / Math.PI);
    expect(r.e).toBeCloseTo(1.0, 3);
    expect(r.deltaDeg).toBeCloseTo(73.7, 1);
  });
});

describe('the operating point', () => {
  it('solving back from E and δ gives the same current, power factor and power', () => {
    const { e, deltaDeg } = emfForCurrent(1, (Math.acos(0.8) * 180) / Math.PI);
    const p = solveAt(e, deltaDeg);
    expect(p.i).toBeCloseTo(1, 6);
    expect(p.pf).toBeCloseTo(0.8, 6);
    expect(p.pfType).toBe('lag');
    expect(p.excitation).toBe('over');
    expect(p.p).toBeCloseTo(0.8, 6);
    expect(p.q).toBeCloseTo(0.6, 6);
    // P = E·V/Xs·sin δ.
    expect(p.p).toBeCloseTo(powerAngle(deltaDeg, { e }), 9);
  });

  it('a heavier load needs a bigger load angle, and past the peak synchronism is lost', () => {
    const a = operate({ p: 0.5, e: 1.5 });
    const b = operate({ p: 1.0, e: 1.5 });
    expect(a.synchronous && b.synchronous).toBe(true);
    if (a.synchronous && b.synchronous) expect(b.deltaDeg).toBeGreaterThan(a.deltaDeg);
    if (b.synchronous) expect(b.deltaDeg).toBeCloseTo(53.13, 2);
    expect(operate({ p: 1.3, e: 1.5 }).synchronous).toBe(false);
  });

  it('motoring is the same machine with δ negative', () => {
    const m = operate({ p: -0.8, e: 1.5 });
    expect(m.synchronous).toBe(true);
    if (m.synchronous) {
      expect(m.deltaDeg).toBeLessThan(0);
      expect(m.p).toBeCloseTo(-0.8, 6);
    }
  });

  it('excitation decides reactive power: under, normal and over', () => {
    const p = 0.8;
    const unity = eUnity(p);
    expect(unity).toBeCloseTo(Math.hypot(1, 0.96), 9);
    const at = (e: number) => operate({ p, e });
    const u = at(unity - 0.2);
    const n = at(unity);
    const o = at(unity + 0.3);
    if (!u.synchronous || !n.synchronous || !o.synchronous) throw new Error('lost sync');
    expect(u.excitation).toBe('under');
    expect(u.q).toBeLessThan(0);
    expect(n.excitation).toBe('normal');
    expect(n.pf).toBeCloseTo(1, 6);
    expect(o.excitation).toBe('over');
    expect(o.q).toBeGreaterThan(0);
    // The real power does not change with excitation.
    expect(u.p).toBeCloseTo(p, 6);
    expect(o.p).toBeCloseTo(p, 6);
  });

  it('the V-curve is lowest at unity power factor and ends at the stability limit', () => {
    const p = 0.8;
    const curve = vCurve(p, 0.5, 2.5, 400);
    const lowest = curve.reduce((a, b) => (b.i < a.i ? b : a));
    expect(lowest.e).toBeCloseTo(eUnity(p), 1);
    expect(lowest.i).toBeCloseTo(p, 2);
    expect(curve[0].e).toBeGreaterThanOrEqual(eStabilityLimit(p) - 1e-9);
    expect(eStabilityLimit(p)).toBeCloseTo(0.96, 9);
  });
});

describe('salient poles', () => {
  it('add a reluctance term that peaks at 45° and makes power even with no field', () => {
    const o = { e: 0, xd: SYNC_REF.xd, xq: SYNC_REF.xq };
    expect(powerAngle(45, o)).toBeCloseTo((1 / 2) * (1 / 0.8 - 1 / 1.2), 9);
    expect(powerAngle(90, o)).toBeCloseTo(0, 9);
  });

  it('move the peak below 90° and raise it', () => {
    const round = pullOut({ e: 1.5 });
    const salient = pullOut({ e: 1.5, xd: 1.2, xq: 0.8 });
    expect(salient.deltaDeg).toBeLessThan(90);
    expect(salient.pMax).toBeGreaterThan(round.pMax);
  });

  it('a round rotor finds the stable angle on the rising side', () => {
    expect(deltaForPower(1.25 * Math.sin(Math.PI / 6), { e: 1.5 })).toBeCloseTo(30, 6);
  });
});

describe('synchronising to the grid', () => {
  const matched = { v: 220, f: 50, phaseDeg: 0, sequence: 'abc' as const };

  it('4 poles at 50 Hz turn at 1500 rpm', () => {
    expect(syncSpeed(50, 4)).toBe(1500);
  });

  it('in step, all three lamps are dark and the breaker may close', () => {
    for (const v of lampVoltages(matched, 0)) expect(v).toBeCloseTo(0, 9);
    const c = checkSync(matched, 0);
    expect(c.ok).toBe(true);
    expect(c.surgePu).toBeCloseTo(0, 9);
  });

  it('a frequency difference makes the lamps flicker at the slip frequency', () => {
    const g = { ...matched, f: 50.5 };
    // Half a slip period later the two systems are 180° apart: lamps at their brightest, 2V.
    for (const v of lampVoltages(g, 1)) expect(v).toBeCloseTo(440, 6);
    for (const v of lampVoltages(g, 2)) expect(v).toBeCloseTo(0, 6);
    expect(checkSync(g, 2).faults).toEqual(['frequency']);
  });

  it('closing out of phase gives a large surge', () => {
    const c = checkSync({ ...matched, phaseDeg: 60 }, 0);
    expect(c.faults).toEqual(['phase']);
    // ΔV = 220 V = 1 pu across X''d = 0.2 pu: five times rated current.
    expect(c.surgePu).toBeCloseTo(5, 6);
  });

  it('with the phase sequence reversed, the lamps are never dark together', () => {
    const g = { ...matched, sequence: 'acb' as const };
    const [a, b, c] = lampVoltages(g, 0);
    expect(a).toBeCloseTo(0, 9);
    expect(b).toBeCloseTo(220 * Math.sqrt(3), 6);
    expect(c).toBeCloseTo(220 * Math.sqrt(3), 6);
    expect(checkSync(g, 0).faults).toContain('sequence');
  });

  it('a voltage mismatch over 5 % is a fault', () => {
    expect(checkSync({ ...matched, v: 235 }, 0).faults).toEqual(['voltage']);
    expect(checkSync({ ...matched, v: 228 }, 0).ok).toBe(true);
  });
});

describe('salient-pole operating point', () => {
  it('reduces to the round rotor when Xd = Xq', () => {
    const a = solveSalientAt(1.5, 40, { v: 1, xd: 1.2, xq: 1.2 });
    const b = solveAt(1.5, 40);
    expect(a.p).toBeCloseTo(b.p, 9);
    expect(a.q).toBeCloseTo(b.q, 9);
    expect(a.i).toBeCloseTo(b.i, 9);
    expect(a.I.re).toBeCloseTo(b.I.re, 9);
    expect(a.I.im).toBeCloseTo(b.I.im, 9);
  });

  it('agrees with the two-reaction phasor equation E = V + jXd·Id + jXq·Iq', () => {
    const e = 1.6;
    const delta = 35;
    const s = solveSalientAt(e, delta);
    // Split I along E (q axis) and at 90° behind it (d axis).
    const d = (delta * Math.PI) / 180;
    const qAxis = { re: Math.cos(d), im: Math.sin(d) };
    const iq = s.I.re * qAxis.re + s.I.im * qAxis.im;
    const dAxis = { re: Math.sin(d), im: -Math.cos(d) };
    const id = s.I.re * dAxis.re + s.I.im * dAxis.im;
    // jX·(component along an axis) rotates it by 90°.
    const re = 1 + -(1.2 * id * dAxis.im) - 0.8 * iq * qAxis.im;
    const im = 1.2 * id * dAxis.re + 0.8 * iq * qAxis.re;
    expect(re).toBeCloseTo(s.E.re, 9);
    expect(im).toBeCloseTo(s.E.im, 9);
  });

  it('finds the load angle from the salient power curve', () => {
    // A round rotor carries 0.625 pu at 30°; the reluctance term lets a salient one do it at
    // 22.47°: 1.25·sin 22.47° + 0.5·(1/0.8 − 1/1.2)·sin 44.95° = 0.4778 + 0.1472 = 0.625.
    const op = operateSalient({ p: 0.625, e: 1.5 });
    expect(op.synchronous).toBe(true);
    if (op.synchronous) {
      expect(op.deltaDeg).toBeCloseTo(22.47, 2);
      expect(op.p).toBeCloseTo(0.625, 9);
    }
    expect(operateSalient({ p: 1.6, e: 1.5 }).synchronous).toBe(false);
  });
});

describe('V-curve landmarks found on the curve', () => {
  it('match the round-rotor formulas', () => {
    const lm = vCurveLandmarks(vCurveFor(0.8, 'round', 0.3, 2.5, 440));
    expect(lm).not.toBeNull();
    expect(lm!.unity.e).toBeCloseTo(eUnity(0.8), 2);
    expect(lm!.unity.i).toBeCloseTo(0.8, 3);
    expect(lm!.limit.e).toBeGreaterThanOrEqual(eStabilityLimit(0.8));
    expect(lm!.limit.e - eStabilityLimit(0.8)).toBeLessThan(0.006);
  });

  it('let a salient rotor hold the same power on a weaker field', () => {
    const round = vCurveLandmarks(vCurveFor(0.8, 'round', 0.3, 2.5, 440))!;
    const salient = vCurveLandmarks(vCurveFor(0.8, 'salient', 0.3, 2.5, 440))!;
    expect(salient.limit.e).toBeLessThan(round.limit.e);
    // At unity power factor the current is P / V whatever the rotor.
    expect(salient.unity.i).toBeCloseTo(0.8, 2);
  });
});

describe('stability limit for either rotor', () => {
  it('is E = P·Xs/V for a round rotor, with δ = 90° there', () => {
    const lim = stabilityLimitFor(0.8, 'round')!;
    expect(lim.e).toBeCloseTo(eStabilityLimit(0.8), 3);
    expect(lim.i).toBeCloseTo(Math.hypot(1, 0.96) / 1.2, 2);
  });

  it('is lower for a salient rotor, which needs no field to carry some power', () => {
    expect(stabilityLimitFor(0.8, 'salient')!.e).toBeLessThan(0.96);
    // The reluctance pull alone carries up to V²/2·(1/Xq − 1/Xd) = 0.208 pu at 45°.
    expect(stabilityLimitFor(0.2, 'salient')!.e).toBeLessThan(0.01);
  });
});
