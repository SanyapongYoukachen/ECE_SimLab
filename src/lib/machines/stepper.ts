export type StepperMode = 'wave' | 'full' | 'half';
export type StepperDirection = 'cw' | 'ccw';

/** One coil at a time (wave drive): the simplest sequence, with the least torque. */
export const WAVE_SEQUENCE: readonly (readonly string[])[] = [['A'], ['B'], ['C'], ['D']];

/** Two coils energized at a time — the common full-step bipolar drive sequence. */
export const FULL_STEP_SEQUENCE: readonly (readonly string[])[] = [
  ['A', 'B'],
  ['B', 'C'],
  ['C', 'D'],
  ['D', 'A'],
];

/** Alternates one- and two-coil states, doubling angular resolution over full-step. */
export const HALF_STEP_SEQUENCE: readonly (readonly string[])[] = [
  ['A'],
  ['A', 'B'],
  ['B'],
  ['B', 'C'],
  ['C'],
  ['C', 'D'],
  ['D'],
  ['D', 'A'],
];

/**
 * Where each stator pole sits, in degrees clockwise from 3 o'clock (screen
 * coordinates, y down): A at 12 o'clock, then B, C, D clockwise.
 */
export const COIL_ANGLES_DEG: Readonly<Record<string, number>> = { A: -90, B: 0, C: 90, D: 180 };

/**
 * Rotor pole pairs for a motor with four stator phases: one electrical cycle
 * (A→B→C→D) is four full steps, and the rotor needs one N–S pair per cycle.
 */
export function polePairs(stepsPerRev: number): number {
  return stepsPerRev / 4;
}

/** Direction of the net stator field: the sum of the energized poles' directions. */
export function fieldAngleDeg(activeCoils: readonly string[]): number {
  let x = 0;
  let y = 0;
  for (const coil of activeCoils) {
    const a = (COIL_ANGLES_DEG[coil] * Math.PI) / 180;
    x += Math.cos(a);
    y += Math.sin(a);
  }
  return mod((Math.atan2(y, x) * 180) / Math.PI, 360);
}

export function sequenceFor(mode: StepperMode): readonly (readonly string[])[] {
  return mode === 'half'
    ? HALF_STEP_SEQUENCE
    : mode === 'wave'
      ? WAVE_SEQUENCE
      : FULL_STEP_SEQUENCE;
}

/** Half-stepping visits twice as many rotor positions per revolution as full-stepping. */
export function effectiveStepsPerRev(stepsPerRev: number, mode: StepperMode): number {
  return mode === 'half' ? stepsPerRev * 2 : stepsPerRev;
}

export interface StepperResult {
  /** Signed step count since t=0 — negative once the motor has run CCW. */
  readonly stepIndex: number;
  /** stepIndex wrapped into one revolution, always in [0, effectiveStepsPerRev). */
  readonly positionSteps: number;
  readonly angleDeg: number;
  readonly activeCoils: readonly string[];
  /**
   * Where the rotor magnet's N pole points within one electrical cycle
   * (same convention as COIL_ANGLES_DEG). The shaft turns 1/polePairs as far.
   */
  readonly electricalAngleDeg: number;
  readonly rpm: number;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/**
 * Where a stepper sits at a given moment: purely a function of elapsed time
 * and the step rate, not an integrated/accumulated simulation — so scrubbing
 * the rate or direction never drifts from what the formula says it should be.
 */
export function solveStepper(
  elapsedSec: number,
  stepRate: number,
  direction: StepperDirection,
  stepsPerRev: number,
  mode: StepperMode
): StepperResult {
  const dirSign = direction === 'cw' ? 1 : -1;
  const effSteps = effectiveStepsPerRev(stepsPerRev, mode);
  const stepIndex = Math.floor(elapsedSec * stepRate) * dirSign;
  const positionSteps = mod(stepIndex, effSteps);
  const sequence = sequenceFor(mode);
  const activeCoils = sequence[mod(stepIndex, sequence.length)];

  return {
    stepIndex,
    positionSteps,
    angleDeg: (positionSteps / effSteps) * 360,
    activeCoils,
    electricalAngleDeg: fieldAngleDeg(activeCoils),
    rpm: (stepRate * 60) / effSteps,
  };
}

// ---------------------------------------------------------------------------
// Torque. A small permanent-magnet stepper: 12 V across a 10 Ω, 20 mH phase
// winding (1.2 A, τ = L/R = 2 ms), 0.06 N·m holding torque with two phases on.
// ---------------------------------------------------------------------------

export const STEPPER_REF = {
  /** Drive voltage, V. */
  v: 12,
  /** Phase winding resistance, Ω, and inductance, H. */
  r: 10,
  l: 0.02,
  /** Holding torque with two phases on at full current, N·m. */
  holding: 0.06,
} as const;

/** Winding time constant τ = L/R, s. */
export const TAU = STEPPER_REF.l / STEPPER_REF.r;
/** Rated phase current V/R, A. */
export const I_RATED = STEPPER_REF.v / STEPPER_REF.r;

/**
 * Holding torque for a drive sequence. Two phases on (full step) add their
 * pulls at 90°, giving √2 times one phase alone (wave drive). Half step
 * alternates between the two, so it can only promise the weaker one.
 */
export function holdingTorque(mode: StepperMode): number {
  return mode === 'full' ? STEPPER_REF.holding : STEPPER_REF.holding / Math.SQRT2;
}

/** Step angle, degrees of shaft rotation per step. */
export function stepAngleDeg(stepsPerRev: number, mode: StepperMode): number {
  return 360 / effectiveStepsPerRev(stepsPerRev, mode);
}

/**
 * Torque pulling the rotor back to its detent when it is `errDeg` degrees
 * of shaft angle away from it: −Th·sin(Nr·err). It is strongest a quarter
 * of an electrical cycle (one full step for this motor) away.
 */
export function staticTorque(errDeg: number, holding: number, pairs: number): number {
  return -holding * Math.sin((pairs * errDeg * Math.PI) / 180);
}

/**
 * How far a load torque drags the rotor behind its detent, in degrees of
 * shaft angle, or null when the load exceeds the holding torque and the
 * rotor is pulled out of step.
 */
export function loadLagDeg(load: number, holding: number, pairs: number): number | null {
  if (Math.abs(load) > holding) return null;
  return (Math.asin(load / holding) * 180) / Math.PI / pairs;
}

/** How many consecutive steps of a sequence each phase stays switched on. */
export function onSteps(mode: StepperMode): number {
  return mode === 'wave' ? 1 : mode === 'full' ? 2 : 3;
}

/**
 * The winding is R and L in series, so its current cannot jump: switched
 * on, it rises as I·(1 − e^(−t/τ)). At a high step rate each phase is on
 * for only a short time, the current never reaches I, and the torque (which
 * goes with the current) falls. This is the mean current over the on-time
 * as a fraction of I. The driver is assumed to use fast decay (it clamps
 * the winding to a high reverse voltage at switch-off), so the current
 * starts again from zero each time the phase comes on.
 */
export function currentFraction(stepRate: number, mode: StepperMode): number {
  if (stepRate <= 0) return 1;
  const tOn = onSteps(mode) / stepRate;
  const x = tOn / TAU;
  return 1 - (1 - Math.exp(-x)) / x;
}

/** The most load torque the motor can carry at this step rate without losing steps. */
export function pullOutTorque(stepRate: number, mode: StepperMode): number {
  return holdingTorque(mode) * currentFraction(stepRate, mode);
}

/**
 * One phase's current over `cycles` electrical cycles at this step rate:
 * an exponential rise towards I with τ while on, and a fast decay (τ/8,
 * the driver's clamp) while off. Returns time in seconds and current in amps.
 */
export function phaseCurrentTrace(
  stepRate: number,
  mode: StepperMode,
  cycles = 2,
  samplesPerStep = 24
): readonly { readonly t: number; readonly i: number; readonly on: boolean }[] {
  const seq = sequenceFor(mode);
  const dt = 1 / stepRate / samplesPerStep;
  const kOn = Math.exp(-dt / TAU);
  const kOff = Math.exp(-dt / (TAU / 8));
  let i = 0;
  const out: { t: number; i: number; on: boolean }[] = [];
  const settle = seq.length * 6;
  const total = settle + seq.length * cycles;
  for (let step = 0; step < total; step++) {
    const on = seq[step % seq.length].includes('A');
    for (let n = 0; n < samplesPerStep; n++) {
      if (step >= settle) {
        out.push({ t: ((step - settle) * samplesPerStep + n) * dt, i, on });
      }
      const target = on ? I_RATED : 0;
      i = target + (i - target) * (on ? kOn : kOff);
    }
  }
  return out;
}

/** Rotor pole pairs offered: 1, 5 or 9 (4, 20 or 36 steps per revolution). */
export const STEPPER_SPR = [4, 20, 36] as const;

/** The pole across the bore from each stator pole: A and C are one phase, B and D the other. */
export const OPPOSITE: Readonly<Record<string, string>> = { A: 'C', B: 'D', C: 'A', D: 'B' };

/**
 * Where the stator field points (canvas degrees) after `stepIndex` steps,
 * unwrapped so it keeps counting past a full turn.
 */
export function fieldAfterSteps(stepIndex: number, mode: StepperMode): number {
  const seq = sequenceFor(mode);
  const e0 = fieldAngleDeg(seq[0]);
  const delta = mode === 'half' ? 45 : 90;
  return (e0 > 180 ? e0 - 360 : e0) + stepIndex * delta;
}

/**
 * The rotor's resting angle (canvas degrees of one of its N poles) after
 * `stepIndex` steps. A pole sits under phase A when A alone is on; each
 * step turns the field 90° (45° in half step) and the rotor 1/Nr of that.
 * For Nr = 1, 5, 9 (Nr ≡ 1 mod 4) the rotor turns the same way as the field.
 */
export function rotorDetentDeg(stepIndex: number, mode: StepperMode, stepsPerRev: number): number {
  const pairs = polePairs(stepsPerRev);
  return COIL_ANGLES_DEG.A + (fieldAfterSteps(stepIndex, mode) - COIL_ANGLES_DEG.A) / pairs;
}

/**
 * The face polarity of each stator pole for the coils switched on: an
 * energised pole attracts rotor N poles (an S face), and the pole across
 * the bore, on the same phase, is an N face. Unenergised poles are null.
 */
export function poleFaces(active: readonly string[]): Readonly<Record<string, 'N' | 'S' | null>> {
  const out: Record<string, 'N' | 'S' | null> = { A: null, B: null, C: null, D: null };
  for (const coil of active) {
    out[coil] = 'S';
    out[OPPOSITE[coil]] = 'N';
  }
  return out;
}
