import { describe, it, expect } from 'vitest';
import {
  breakdown,
  operatingPoint,
  paramsFor,
  REFERENCE,
  slipOf,
  solveAt,
  starting,
  statorField,
  synchronousSpeed,
  vfVoltage,
} from './induction';

const ref = paramsFor({ vLine: 380, f: 50, poles: 4, r2: 0.4 });

describe('the reference motor: 380 V, Y, 4 poles, 50 Hz', () => {
  it('at s = 0.04: 1440 rpm, I1 = 21.36 A, PF 0.903, 12.01 kW air-gap power, 76.5 N·m', () => {
    const p = solveAt(ref, 0.04);
    expect(p.n).toBeCloseTo(1440, 9);
    expect(p.i1).toBeCloseTo(21.36, 2);
    expect(p.pf).toBeCloseTo(0.903, 3);
    expect(p.pAg / 1000).toBeCloseTo(12.01, 2);
    expect(p.torque).toBeCloseTo(76.5, 1);
  });

  it('at standstill: I1 = 101.4 A and 74.3 N·m', () => {
    const p = solveAt(ref, 1);
    expect(p.i1).toBeCloseTo(101.4, 1);
    expect(p.torque).toBeCloseTo(74.3, 1);
  });

  it('breaks down at 173.3 N·m, at s = 0.197', () => {
    const bd = breakdown(ref);
    expect(bd.torque).toBeCloseTo(173.3, 1);
    expect(bd.s).toBeCloseTo(0.197, 3);
    // The Thévenin peak is the real peak of the curve.
    for (const s of [0.15, 0.18, 0.21, 0.25])
      expect(solveAt(ref, s).torque).toBeLessThan(bd.torque);
  });

  it('at s = −0.04 it generates −14.41 kW across the air gap yet still absorbs 7.24 kvar', () => {
    const p = solveAt(ref, -0.04);
    expect(p.pAg / 1000).toBeCloseTo(-14.41, 2);
    expect(p.qIn / 1000).toBeCloseTo(7.24, 2);
    expect(p.n).toBeCloseTo(1560, 9);
  });
});

describe('speed and slip', () => {
  it('ns = 120 f / P and s = (ns − n)/ns', () => {
    expect(synchronousSpeed(50, 4)).toBe(1500);
    expect(synchronousSpeed(50, 2)).toBe(3000);
    expect(synchronousSpeed(60, 6)).toBe(1200);
    expect(slipOf(1500, 1440)).toBeCloseTo(0.04, 12);
  });

  it('rotor current frequency is s·f', () => {
    expect(solveAt(ref, 0.04).rotorFreq).toBeCloseTo(2, 12);
    expect(solveAt(ref, 1).rotorFreq).toBeCloseTo(50, 12);
  });

  it('no slip: no rotor current and no torque', () => {
    const p = solveAt(ref, 0);
    expect(p.i2).toBe(0);
    expect(p.torque).toBe(0);
    expect(p.i1).toBeGreaterThan(0); // still magnetising the machine
  });
});

describe('power flow', () => {
  it('splits the air-gap power 1 : s : (1 − s) and keeps the books balanced', () => {
    for (const s of [0.02, 0.04, 0.2, 1]) {
      const p = solveAt(ref, s);
      expect(p.pRcu / p.pAg).toBeCloseTo(s, 9);
      expect(p.pConv / p.pAg).toBeCloseTo(1 - s, 9);
      expect(p.pIn).toBeCloseTo(p.pScu + p.pAg, 6);
    }
  });
});

describe('the torque–speed curve', () => {
  it('more rotor resistance moves the peak to higher slip but not its height', () => {
    const hi = breakdown(paramsFor({ vLine: 380, f: 50, poles: 4, r2: 1.2 }));
    const lo = breakdown(ref);
    expect(hi.s).toBeCloseTo(3 * lo.s, 9);
    expect(hi.torque).toBeCloseTo(lo.torque, 9);
  });

  it('torque goes with the square of the voltage', () => {
    const half = paramsFor({ vLine: 190, f: 50, poles: 4, r2: 0.4 });
    expect(solveAt(half, 0.04).torque).toBeCloseTo(solveAt(ref, 0.04).torque / 4, 9);
    expect(breakdown(half).torque).toBeCloseTo(breakdown(ref).torque / 4, 9);
  });

  it('runs where its torque meets the load, on the stable side of breakdown', () => {
    const op = operatingPoint(ref, 76.48);
    expect(op.stalled).toBe(false);
    expect(op.point.s).toBeCloseTo(0.04, 3);
    expect(op.point.n).toBeCloseTo(1440, 0);
  });

  it('stalls when the load needs more than the breakdown torque', () => {
    const op = operatingPoint(ref, 180);
    expect(op.stalled).toBe(true);
    expect(op.point.s).toBe(1);
  });

  it('a driven shaft (negative load torque) pushes it above ns into generating', () => {
    const op = operatingPoint(ref, -91.75);
    expect(op.point.s).toBeCloseTo(-0.04, 3);
    expect(op.point.pAg).toBeLessThan(0);
    expect(op.point.qIn).toBeGreaterThan(0);
  });

  it('plugging (s > 1): torque still pushes forward while the rotor turns backwards', () => {
    const p = solveAt(ref, 1.5);
    expect(p.n).toBeLessThan(0);
    expect(p.torque).toBeGreaterThan(0);
    expect(p.pConv).toBeLessThan(0); // the shaft is driven: the motor brakes it
  });
});

describe('starting', () => {
  it('direct on line draws about 4.7 times the running current', () => {
    const st = starting(ref, 0.6);
    expect(st.dol.iLine / operatingPoint(ref, 76.48).point.i1).toBeCloseTo(4.75, 1);
  });

  it('star-delta gives 1/3 of the current and torque; a soft starter k and k²', () => {
    const st = starting(ref, 0.6);
    expect(st.starDelta.iLine).toBeCloseTo(st.dol.iLine / 3, 9);
    expect(st.starDelta.torque).toBeCloseTo(st.dol.torque / 3, 9);
    expect(st.soft.iLine).toBeCloseTo(st.dol.iLine * 0.6, 9);
    expect(st.soft.torque).toBeCloseTo(st.dol.torque * 0.36, 9);
    // The physics agrees: a star start is the motor at 1/√3 of the voltage.
    const star = paramsFor({ vLine: 380 / Math.sqrt(3), f: 50, poles: 4, r2: 0.4 });
    expect(solveAt(star, 1).torque).toBeCloseTo(st.starDelta.torque, 6);
  });
});

describe('V/f speed control', () => {
  it('keeps V/f constant up to base speed, then voltage stops rising', () => {
    expect(vfVoltage(25)).toBeCloseTo(190, 9);
    expect(vfVoltage(50)).toBe(REFERENCE.vLine);
    expect(vfVoltage(75)).toBe(REFERENCE.vLine);
  });

  it('below base speed the peak torque holds up; above it, it falls', () => {
    const at = (f: number): number =>
      breakdown(paramsFor({ vLine: vfVoltage(f), f, poles: 4, r2: 0.4 })).torque;
    expect(at(40) / at(50)).toBeGreaterThan(0.9);
    expect(at(75) / at(50)).toBeLessThan(0.5);
  });
});

describe('the rotating field', () => {
  it('three phases 120° apart make one field of constant size 1.5 that turns', () => {
    const on = [true, true, true] as const;
    for (const th of [0, 0.7, 2, 4.1]) {
      const b = statorField(th, on);
      expect(Math.hypot(b.x, b.y)).toBeCloseTo(1.5, 9);
      expect(Math.atan2(b.y, b.x)).toBeCloseTo(Math.atan2(Math.sin(th), Math.cos(th)), 9);
    }
  });

  it('one phase alone only pulses back and forth along its axis', () => {
    const a = statorField(Math.PI / 3, [true, false, false]);
    expect(a.y).toBeCloseTo(0, 9);
    expect(statorField(Math.PI / 2, [true, false, false]).x).toBeCloseTo(0, 9);
  });
});
