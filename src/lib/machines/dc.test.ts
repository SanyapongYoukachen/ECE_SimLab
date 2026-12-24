import { describe, expect, it } from 'vitest';
import {
  brushRipple,
  brushVoltage,
  DC_REF,
  KPHI_RATED,
  saturation,
  SAFE_RPM,
  solveDc,
  speedTorqueCurve,
  startingCurrent,
  starterFor,
} from './dc';

/** The shaft torque that makes the shunt machine carry armature current ia. */
const torqueFor = (ia: number): number => KPHI_RATED * ia - DC_REF.friction;

describe('DC shunt machine, 220 V, Ra = 0.5 Ω, Rf = 110 Ω, line current 50 A', () => {
  it('as a motor: IL = Ia + If, so Ia = 48 A and Ea = VT − Ia·Ra = 196 V', () => {
    const p = solveDc({ connection: 'shunt', loadTorque: torqueFor(48) });
    expect(p.iField).toBeCloseTo(2, 6);
    expect(p.iLine).toBeCloseTo(50, 6);
    expect(p.ia).toBeCloseTo(48, 6);
    expect(p.ea).toBeCloseTo(196, 6);
    expect(p.rpm).toBeCloseTo(1000, 3);
    expect(p.generating).toBe(false);
  });

  it('as a generator: Ia = IL + If = 52 A and Ea = VT + Ia·Ra = 246 V', () => {
    const p = solveDc({ connection: 'shunt', loadTorque: torqueFor(-52) });
    expect(p.generating).toBe(true);
    expect(p.ia).toBeCloseTo(-52, 6);
    // Line current flows out to the bus: IL = Ia − If in the motor sign convention.
    expect(-p.iLine).toBeCloseTo(50, 6);
    expect(p.ea).toBeCloseTo(246, 6);
    // Driven faster than it runs as a motor, in the same direction.
    expect(p.rpm).toBeCloseTo((246 / 196) * 1000, 3);
  });
});

describe('the two machine equations', () => {
  it('Ea = kΦ·ω and T = kΦ·Ia hold at every operating point', () => {
    for (const connection of ['separate', 'shunt', 'series', 'compound'] as const) {
      for (const tl of [0, 30, 80, 150]) {
        const p = solveDc({ connection, loadTorque: tl });
        if (p.stalled) continue;
        expect(p.ea).toBeCloseTo(p.kPhi * p.omega, 6);
        expect(p.torque).toBeCloseTo(p.kPhi * p.ia, 6);
        expect(p.torque).toBeCloseTo(tl + DC_REF.friction, 6);
      }
    }
  });

  it('the EMF does not depend on Ia directly: same speed and flux, same Ea', () => {
    // A heavy load at full voltage, and a light load with the armature voltage turned down
    // until it runs at the same speed. Ia differs several times over; Ea is identical
    // because ω and Φ are.
    const heavy = solveDc({ connection: 'separate', loadTorque: 120, duty: 1 });
    let lo = 0.2;
    let hi = 1;
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (solveDc({ connection: 'separate', loadTorque: 10, duty: mid }).rpm > heavy.rpm) hi = mid;
      else lo = mid;
    }
    const light = solveDc({ connection: 'separate', loadTorque: 10, duty: (lo + hi) / 2 });
    expect(light.rpm).toBeCloseTo(heavy.rpm, 3);
    expect(heavy.ia).toBeGreaterThan(light.ia * 5);
    expect(light.ea).toBeCloseTo(heavy.ea, 3);
  });
});

describe('speed and field', () => {
  it('a weaker field runs faster', () => {
    const full = solveDc({ connection: 'shunt', loadTorque: 40, rf: 110 });
    const weak = solveDc({ connection: 'shunt', loadTorque: 40, rf: 165 });
    expect(weak.iField).toBeCloseTo(220 / 165, 6);
    expect(weak.rpm).toBeGreaterThan(full.rpm * 1.4);
  });

  it('losing the field is dangerous: a light load runs away, a heavy one draws locked current', () => {
    const light = solveDc({ connection: 'shunt', loadTorque: 0, fieldOpen: true });
    expect(light.rpm).toBeGreaterThan(10 * SAFE_RPM);
    expect(light.overspeed).toBe(true);
    const heavy = solveDc({ connection: 'shunt', loadTorque: 88.8, fieldOpen: true });
    expect(heavy.stalled).toBe(true);
    expect(heavy.ia).toBeCloseTo(220 / 0.5, 6);
  });

  it('a series motor runs away unloaded and slows hard under load', () => {
    const unloaded = solveDc({ connection: 'series', loadTorque: 0 });
    expect(unloaded.rpm).toBeGreaterThan(SAFE_RPM * 2);
    const loaded = solveDc({ connection: 'series', loadTorque: 88.84 });
    expect(loaded.rpm).toBeGreaterThan(900);
    expect(loaded.rpm).toBeLessThan(1000);
    // Below saturation the flux grows with the current, so torque goes as Ia²:
    // a quarter of the torque needs half the current.
    const quarter = solveDc({ connection: 'series', loadTorque: (88.84 + 1) / 4 - 1 });
    expect(loaded.ia / quarter.ia).toBeCloseTo(2, 1);
  });

  it('the shunt motor holds its speed, the compound droops more, the series most', () => {
    const drop = (c: 'shunt' | 'compound' | 'series'): number =>
      solveDc({ connection: c, loadTorque: 10 }).rpm /
      solveDc({ connection: c, loadTorque: 88.84 }).rpm;
    expect(drop('shunt')).toBeLessThan(drop('compound'));
    expect(drop('compound')).toBeLessThan(drop('series'));
    expect(drop('shunt')).toBeLessThan(1.15);
  });

  it('armature-voltage (PWM) control needs a separate field', () => {
    const sepFull = solveDc({ connection: 'separate', loadTorque: 40, duty: 1 });
    const sepHalf = solveDc({ connection: 'separate', loadTorque: 40, duty: 0.5 });
    expect(sepHalf.rpm / sepFull.rpm).toBeGreaterThan(0.45);
    expect(sepHalf.rpm / sepFull.rpm).toBeLessThan(0.5);
    // A shunt field falls with the armature voltage, so the flux halves too and the
    // speed falls far less, while the current needed for the same torque doubles.
    const shuntHalf = solveDc({ connection: 'shunt', loadTorque: 40, duty: 0.5 });
    const shuntFull = solveDc({ connection: 'shunt', loadTorque: 40, duty: 1 });
    expect(shuntHalf.rpm / shuntFull.rpm).toBeGreaterThan(0.8);
    expect(shuntHalf.ia / shuntFull.ia).toBeCloseTo(2, 1);
  });

  it('too little voltage for the load stalls rather than reversing', () => {
    const p = solveDc({ connection: 'separate', loadTorque: 88.84, duty: 0.08 });
    expect(p.stalled).toBe(true);
    expect(p.rpm).toBe(0);
  });

  it('the speed-torque curve of a shunt motor is a straight line falling from no-load speed', () => {
    const curve = speedTorqueCurve({ connection: 'shunt' }, 0, 150);
    const slope = (curve[1].rpm - curve[0].rpm) / (curve[1].torque - curve[0].torque);
    const slopeEnd =
      (curve.at(-1)!.rpm - curve.at(-2)!.rpm) / (curve.at(-1)!.torque - curve.at(-2)!.torque);
    expect(slope).toBeLessThan(0);
    expect(slopeEnd).toBeCloseTo(slope, 6);
  });
});

describe('saturation', () => {
  it('is linear up to rated field and levels off towards 1.5 × rated flux', () => {
    expect(saturation(0.5)).toBe(0.5);
    expect(saturation(1)).toBe(1);
    expect(saturation(1.001) - 1).toBeCloseTo(0.001, 5);
    expect(saturation(10)).toBeLessThan(1.5);
    expect(saturation(10)).toBeGreaterThan(1.49);
  });

  it('keeps a series motor’s direct-start torque believable', () => {
    const s = startingCurrent('series', 0);
    expect(s.ia).toBeCloseTo(220 / 0.6, 6);
    expect(s.torque / (KPHI_RATED * 48)).toBeLessThan(12);
  });
});

describe('starting', () => {
  it('at standstill Ea = 0, so a direct start draws VT/Ra = 440 A, over 9 × rated', () => {
    const s = startingCurrent('shunt', 0);
    expect(s.ia).toBeCloseTo(440, 6);
    expect(s.times).toBeCloseTo(440 / 48, 6);
  });

  it('a starter resistance limits it; 1.79 Ω gives twice rated', () => {
    const r = starterFor('shunt', 2);
    expect(r).toBeCloseTo(220 / 96 - 0.5, 9);
    expect(startingCurrent('shunt', r).ia).toBeCloseTo(96, 6);
    // With the shunt field at full strength the start torque is kΦ·Ia.
    expect(startingCurrent('shunt', r).torque).toBeCloseTo(KPHI_RATED * 96, 6);
  });
});

describe('the commutator', () => {
  it('one coil gives AC on slip rings and rectified pulses through a commutator', () => {
    expect(brushVoltage(0, 1, false)).toBeCloseTo(1, 9);
    expect(brushVoltage(Math.PI, 1, false)).toBeCloseTo(-1, 9);
    expect(brushVoltage(Math.PI, 1, true)).toBeGreaterThan(0);
    for (let k = 0; k < 50; k++) expect(brushVoltage(k * 0.13, 1, true)).toBeGreaterThanOrEqual(0);
  });

  it('more coils smooth the brush voltage', () => {
    expect(brushRipple(1)).toBeGreaterThan(1.5);
    expect(brushRipple(2)).toBeLessThan(brushRipple(1));
    expect(brushRipple(8)).toBeLessThan(0.05);
  });
});
