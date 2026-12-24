import { describe, it, expect } from 'vitest';
import { solveWheatstoneBridge } from '@/lib/circuits/wheatstone';
import {
  decodeDcState,
  decodeStepperState,
  decodeSynchronousState,
  decodeWheatstoneState,
  encodeDcState,
  encodeStepperState,
  encodeSynchronousState,
  encodeWheatstoneState,
} from './urlState';
import {
  DcStateSchema,
  StepperStateSchema,
  SynchronousStateSchema,
  WheatstoneStateSchema,
} from './schemas';

describe('Wheatstone URL codec', () => {
  it('round-trips a solved balance point without breaking balance', () => {
    const state = { ...WheatstoneStateSchema.parse({}), r1: 300, r2: 100, r3: 100 };
    const balanced = { ...state, r4: (state.r2 * state.r3) / state.r1 };
    const decoded = decodeWheatstoneState(encodeWheatstoneState(balanced));
    const r = solveWheatstoneBridge(
      decoded.voltage,
      decoded.r1,
      decoded.r2,
      decoded.r3,
      decoded.r4,
      decoded.rg
    );
    expect(r.balanced).toBe(true);
  });

  it('keeps whole-ohm values short in the URL', () => {
    const params = encodeWheatstoneState(WheatstoneStateSchema.parse({}));
    expect(params.get('r1')).toBe('100');
    expect(params.get('voltage')).toBe('9');
  });
});

describe('DC machine URL codec', () => {
  it('round-trips a configured machine', () => {
    const state = {
      ...DcStateSchema.parse({}),
      conn: 'series' as const,
      tl: 5,
      rf: 165,
      field: 'open' as const,
      coils: 4 as const,
      comm: 'rings' as const,
    };
    expect(decodeDcState(encodeDcState(state))).toEqual(state);
  });

  it('falls back field by field on bad values', () => {
    const s = decodeDcState(new URLSearchParams('conn=nope&tl=abc&rf=-5&duty=50'));
    const d = DcStateSchema.parse({});
    expect(s.conn).toBe(d.conn);
    expect(s.tl).toBe(d.tl);
    expect(s.rf).toBe(d.rf);
    expect(s.duty).toBe(50);
  });
});

describe('stepping motor URL codec', () => {
  it('round-trips a configured motor', () => {
    const state = {
      ...StepperStateSchema.parse({}),
      mode: 'wave' as const,
      rate: 200,
      spr: 36 as const,
      dir: 'ccw' as const,
      load: 0.03,
    };
    expect(decodeStepperState(encodeStepperState(state))).toEqual(state);
  });

  it('reads the old actuator link, where step meant the drive mode', () => {
    expect(decodeStepperState(new URLSearchParams('step=half')).mode).toBe('half');
    expect(decodeStepperState(new URLSearchParams('step=full')).mode).toBe('full');
    expect(decodeStepperState(new URLSearchParams('step=use')).step).toBe('use');
  });

  it('rejects a rotor this geometry cannot have', () => {
    expect(decodeStepperState(new URLSearchParams('spr=24')).spr).toBe(20);
  });
});

describe('synchronous machine URL codec', () => {
  it('round-trips a configured machine and synchronising panel', () => {
    const state = {
      ...SynchronousStateSchema.parse({}),
      step: 'use' as const,
      p: -0.5,
      e: 1.25,
      rotor: 'salient' as const,
      gv: 222,
      gf: 50.05,
      seq: 'abc' as const,
    };
    expect(decodeSynchronousState(encodeSynchronousState(state))).toEqual(state);
  });

  it('keeps the good fields of a link with a bad one', () => {
    const s = decodeSynchronousState(new URLSearchParams('p=9&e=1.5&seq=bca'));
    expect(s.p).toBe(0.8);
    expect(s.e).toBe(1.5);
    expect(s.seq).toBe('acb');
  });
});
