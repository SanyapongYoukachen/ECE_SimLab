import { describe, it, expect } from 'vitest';
import {
  solveStepper,
  effectiveStepsPerRev,
  sequenceFor,
  FULL_STEP_SEQUENCE,
  HALF_STEP_SEQUENCE,
  fieldAngleDeg,
  polePairs,
} from './stepper';

describe('effectiveStepsPerRev / sequenceFor', () => {
  it('half-stepping doubles the resolution of full-stepping', () => {
    expect(effectiveStepsPerRev(24, 'full')).toBe(24);
    expect(effectiveStepsPerRev(24, 'half')).toBe(48);
  });

  it('picks the right sequence table', () => {
    expect(sequenceFor('full')).toBe(FULL_STEP_SEQUENCE);
    expect(sequenceFor('half')).toBe(HALF_STEP_SEQUENCE);
  });
});

describe('solveStepper', () => {
  it('sits at step 0 at t=0', () => {
    const r = solveStepper(0, 4, 'cw', 24, 'full');
    expect(r.stepIndex).toBe(0);
    expect(r.positionSteps).toBe(0);
    expect(r.angleDeg).toBe(0);
    expect(r.activeCoils).toEqual(FULL_STEP_SEQUENCE[0]);
  });

  it('advances one step per 1/stepRate seconds', () => {
    const stepRate = 5;
    const r = solveStepper(1 / stepRate + 1e-6, stepRate, 'cw', 24, 'full');
    expect(r.stepIndex).toBe(1);
  });

  it('runs backwards under ccw', () => {
    const stepRate = 5;
    const r = solveStepper(1 / stepRate + 1e-6, stepRate, 'ccw', 24, 'full');
    expect(r.stepIndex).toBe(-1);
  });

  it('wraps position into one revolution', () => {
    const r = solveStepper(10, 4, 'cw', 24, 'full'); // 40 steps elapsed, 24 steps/rev
    expect(r.stepIndex).toBe(40);
    expect(r.positionSteps).toBe(40 % 24);
    expect(r.positionSteps).toBeGreaterThanOrEqual(0);
    expect(r.positionSteps).toBeLessThan(24);
  });

  it('wraps a negative position into [0, effectiveStepsPerRev) too', () => {
    const r = solveStepper(10, 4, 'ccw', 24, 'full');
    expect(r.positionSteps).toBeGreaterThanOrEqual(0);
    expect(r.positionSteps).toBeLessThan(24);
  });

  it('cycles through the active-coil sequence in order', () => {
    const stepRate = 1;
    for (let i = 0; i < FULL_STEP_SEQUENCE.length; i++) {
      const r = solveStepper(i / stepRate + 1e-6, stepRate, 'cw', 24, 'full');
      expect(r.activeCoils).toEqual(FULL_STEP_SEQUENCE[i % FULL_STEP_SEQUENCE.length]);
    }
  });

  it('rpm matches stepRate * 60 / effectiveStepsPerRev', () => {
    const r = solveStepper(0, 10, 'cw', 48, 'half');
    expect(r.rpm).toBeCloseTo((10 * 60) / effectiveStepsPerRev(48, 'half'), 9);
  });
});

describe('magnetic picture: stator field and rotor pole pairs', () => {
  it('one energized pole pulls the rotor straight at it; two pull it halfway between', () => {
    expect(fieldAngleDeg(['A'])).toBeCloseTo(270, 9);
    expect(fieldAngleDeg(['B'])).toBeCloseTo(0, 9);
    expect(fieldAngleDeg(['A', 'B'])).toBeCloseTo(315, 9);
    expect(fieldAngleDeg(['D', 'A'])).toBeCloseTo(225, 9);
  });

  it('the field turns 90° per full step and 45° per half step, clockwise', () => {
    const full0 = solveStepper(0, 1, 'cw', 24, 'full').electricalAngleDeg;
    const full1 = solveStepper(1, 1, 'cw', 24, 'full').electricalAngleDeg;
    expect((full1 - full0 + 360) % 360).toBeCloseTo(90, 9);
    const half0 = solveStepper(0, 1, 'cw', 24, 'half').electricalAngleDeg;
    const half1 = solveStepper(1, 1, 'cw', 24, 'half').electricalAngleDeg;
    expect((half1 - half0 + 360) % 360).toBeCloseTo(45, 9);
  });

  it('reverses with direction', () => {
    const a = solveStepper(0, 1, 'ccw', 24, 'full').electricalAngleDeg;
    const b = solveStepper(1, 1, 'ccw', 24, 'full').electricalAngleDeg;
    expect((b - a + 360) % 360).toBeCloseTo(270, 9);
  });

  it('the shaft turns 1/polePairs of the electrical angle', () => {
    expect(polePairs(24)).toBe(6);
    expect(polePairs(200)).toBe(50);
    for (const mode of ['full', 'half'] as const) {
      const a = solveStepper(0, 1, 'cw', 24, mode);
      const b = solveStepper(1, 1, 'cw', 24, mode);
      const electrical = (b.electricalAngleDeg - a.electricalAngleDeg + 360) % 360;
      expect(b.angleDeg - a.angleDeg).toBeCloseTo(electrical / polePairs(24), 9);
    }
  });
});

import {
  currentFraction,
  holdingTorque,
  I_RATED,
  loadLagDeg,
  phaseCurrentTrace,
  pullOutTorque,
  staticTorque,
  stepAngleDeg,
  STEPPER_REF,
  TAU,
  WAVE_SEQUENCE,
} from './stepper';

describe('step angle and drive sequences', () => {
  it('24 steps per revolution is 15°, and half step halves it', () => {
    expect(stepAngleDeg(24, 'full')).toBe(15);
    expect(stepAngleDeg(24, 'wave')).toBe(15);
    expect(stepAngleDeg(24, 'half')).toBe(7.5);
  });

  it('wave drive energises one phase at a time, pointing straight at each pole', () => {
    expect(WAVE_SEQUENCE.map((s) => s.length)).toEqual([1, 1, 1, 1]);
    expect(fieldAngleDeg(['A'])).toBeCloseTo(270, 9);
  });
});

describe('holding torque and load', () => {
  it('two phases on give √2 times the torque of one', () => {
    expect(holdingTorque('full')).toBe(STEPPER_REF.holding);
    expect(holdingTorque('full') / holdingTorque('wave')).toBeCloseTo(Math.SQRT2, 9);
    expect(holdingTorque('half')).toBe(holdingTorque('wave'));
  });

  it('the restoring torque is a sine of the error, strongest one full step away', () => {
    const pairs = polePairs(24);
    expect(staticTorque(0, 0.06, pairs)).toBeCloseTo(0, 12);
    expect(staticTorque(15, 0.06, pairs)).toBeCloseTo(-0.06, 9);
    expect(staticTorque(-15, 0.06, pairs)).toBeCloseTo(0.06, 9);
  });

  it('a load drags the rotor behind its detent, by up to one full step before it slips', () => {
    const pairs = polePairs(24);
    expect(loadLagDeg(0, 0.06, pairs)).toBe(0);
    expect(loadLagDeg(0.03, 0.06, pairs)).toBeCloseTo(5, 9);
    expect(loadLagDeg(0.06, 0.06, pairs)).toBeCloseTo(15, 9);
    expect(loadLagDeg(0.061, 0.06, pairs)).toBeNull();
  });
});

describe('the winding is R and L: torque falls with step rate', () => {
  it('τ = L/R = 2 ms and the rated current is 1.2 A', () => {
    expect(TAU).toBeCloseTo(0.002, 12);
    expect(I_RATED).toBeCloseTo(1.2, 12);
  });

  it('slow stepping reaches full current, fast stepping does not', () => {
    expect(currentFraction(1, 'full')).toBeGreaterThan(0.99);
    // At 500 steps/s a full-step phase is on for 4 ms = 2τ.
    expect(currentFraction(500, 'full')).toBeCloseTo(1 - (1 - Math.exp(-2)) / 2, 9);
    expect(currentFraction(2000, 'full')).toBeLessThan(0.25);
  });

  it('the pull-out torque falls monotonically with step rate', () => {
    let last = Infinity;
    for (const rate of [1, 10, 100, 300, 1000, 3000]) {
      const t = pullOutTorque(rate, 'full');
      expect(t).toBeLessThan(last);
      last = t;
    }
  });

  it('the phase current trace rises towards I while on and decays while off', () => {
    const slow = phaseCurrentTrace(20, 'full');
    expect(Math.max(...slow.map((p) => p.i))).toBeGreaterThan(0.99 * I_RATED);
    const fast = phaseCurrentTrace(2000, 'full');
    expect(Math.max(...fast.map((p) => p.i))).toBeLessThan(0.6 * I_RATED);
    expect(fast.some((p) => !p.on)).toBe(true);
  });
});

import { poleFaces, rotorDetentDeg, STEPPER_SPR } from './stepper';

describe('the rotor lines up with the energised poles', () => {
  const wrap = (d: number): number => ((d % 360) + 360) % 360;
  const near = (a: number, b: number): boolean => Math.min(wrap(a - b), wrap(b - a)) < 1e-6;

  it('in wave drive a rotor N pole sits under the energised pole and an S pole opposite', () => {
    for (const spr of STEPPER_SPR) {
      const pairs = polePairs(spr);
      for (let k = -8; k <= 8; k++) {
        const rho = rotorDetentDeg(k, 'wave', spr);
        const active = sequenceFor('wave')[((k % 4) + 4) % 4][0];
        const pole = COIL_ANGLES[active];
        const nPoles = Array.from({ length: pairs }, (_, j) => rho + (j * 360) / pairs);
        const sPoles = nPoles.map((a) => a + 180 / pairs);
        expect(nPoles.some((a) => near(a, pole))).toBe(true);
        expect(sPoles.some((a) => near(a, pole + 180))).toBe(true);
      }
    }
  });

  it('every step turns the rotor by one step angle, in the direction of the field', () => {
    for (const spr of STEPPER_SPR) {
      for (const mode of ['wave', 'full', 'half'] as const) {
        expect(rotorDetentDeg(1, mode, spr) - rotorDetentDeg(0, mode, spr)).toBeCloseTo(
          stepAngleDeg(spr, mode),
          9
        );
      }
    }
  });

  it('an energised pole is an S face and the one across the bore an N face', () => {
    expect(poleFaces(['A', 'B'])).toEqual({ A: 'S', B: 'S', C: 'N', D: 'N' });
    expect(poleFaces(['C'])).toEqual({ A: 'N', B: null, C: 'S', D: null });
  });
});

const COIL_ANGLES: Readonly<Record<string, number>> = { A: -90, B: 0, C: 90, D: 180 };
