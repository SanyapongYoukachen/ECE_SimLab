import { describe, it, expect } from 'vitest';
import {
  B_RATED,
  circuitFor,
  DESIGN,
  efficiency,
  eddyLossRelative,
  hysteresisLoop,
  I1_RATED,
  instant,
  maxEfficiencyLoad,
  OC_TEST,
  openCircuitTest,
  RATED,
  regulation,
  SC_TEST,
  shortCircuitTest,
  solveTransformer,
  type TransformerInput,
} from './transformer';

const rated = circuitFor(RATED.n1, RATED.n2, RATED.f);
const base: TransformerInput = {
  n1: 500,
  n2: 50,
  f: 50,
  source: 'ac',
  bench: 'load',
  load: 1,
  pf: 0.8,
  kind: 'lag',
};

describe('the 10 kVA, 2200/220 V reference transformer', () => {
  it('open-circuit test on LV gives Rc = 484 Ω and Xm = 153.9 Ω', () => {
    const shunt = openCircuitTest(OC_TEST.v, OC_TEST.i, OC_TEST.p);
    expect(shunt.rc).toBeCloseTo(484, 1);
    expect(shunt.xm).toBeCloseTo(153.9, 1);
  });

  it('short-circuit test on HV gives Req = 8.712 Ω and Xeq = 22.58 Ω', () => {
    const series = shortCircuitTest(SC_TEST.v, I1_RATED, SC_TEST.p);
    expect(I1_RATED).toBeCloseTo(4.545, 3);
    expect(series.req).toBeCloseTo(8.712, 3);
    expect(series.xeq).toBeCloseTo(22.58, 2);
  });

  it('refers the shunt branch to HV with a² and keeps the tests’ series branch', () => {
    expect(rated.a).toBe(10);
    expect(rated.rc).toBeCloseTo(48_400, 0);
    expect(rated.xm / 100).toBeCloseTo(153.9, 1);
    expect(rated.req).toBeCloseTo(8.712, 3);
    expect(rated.xeq).toBeCloseTo(22.58, 2);
    expect(rated.r1 + rated.r2Ref).toBeCloseTo(rated.req, 9);
    expect(rated.r2Ref).toBeCloseTo(rated.r2 * 100, 9);
  });

  it('full-load regulation: +4.27 % at 0.8 lag, +1.91 % at unity, −1.24 % at 0.8 lead', () => {
    expect(regulation(rated, 1, 0.8, 'lag') * 100).toBeCloseTo(4.27, 2);
    expect(regulation(rated, 1, 1, 'lag') * 100).toBeCloseTo(1.91, 2);
    expect(regulation(rated, 1, 0.8, 'lead') * 100).toBeCloseTo(-1.24, 2);
  });

  it('efficiency is 96.62 % at full load, 0.8 PF, and peaks at 74.5 % load', () => {
    expect(efficiency(rated, 1, 0.8).eta * 100).toBeCloseTo(96.62, 2);
    expect(maxEfficiencyLoad(rated)).toBeCloseTo(0.745, 3);
    const peak = efficiency(rated, maxEfficiencyLoad(rated), 0.8);
    expect(peak.pCopper).toBeCloseTo(peak.pCore, 6);
    for (const x of [0.5, 0.7, 0.8, 1]) {
      expect(efficiency(rated, x, 0.8).eta).toBeLessThanOrEqual(peak.eta + 1e-12);
    }
  });
});

describe('solveTransformer', () => {
  it('reproduces the two tests on the bench', () => {
    const oc = solveTransformer({ ...base, bench: 'oc' });
    expect(oc.meter?.side).toBe('lv');
    expect(oc.meter?.v).toBeCloseTo(220, 6);
    expect(oc.meter?.i).toBeCloseTo(1.5, 6);
    expect(oc.meter?.p).toBeCloseTo(100, 0);
    expect(oc.meter!.ignored).toBeLessThan(0.2);

    const sc = solveTransformer({ ...base, bench: 'sc' });
    expect(sc.meter?.side).toBe('hv');
    expect(sc.meter?.v).toBeCloseTo(110, 6);
    expect(sc.meter?.i).toBeCloseTo(4.545, 3);
    expect(sc.meter?.p).toBeCloseTo(180, 0);
    expect(sc.meter!.ignored).toBeLessThan(0.3);
    // Rated current through only a few per cent of rated voltage: tiny flux.
    expect(sc.bMax / B_RATED).toBeCloseTo(0.05, 3);
  });

  it('E = 4.44·f·N·Φmax with V1/V2 = N1/N2, and rated flux density at rated volts', () => {
    const r = solveTransformer({ ...base, load: 0 });
    expect(r.e1).toBeCloseTo(2200, 6);
    expect(r.e2).toBeCloseTo(220, 6);
    expect(r.e1 / r.e2).toBeCloseTo(RATED.n1 / RATED.n2, 9);
    expect(r.bMax).toBeCloseTo(B_RATED, 9);
    expect(r.v2).toBeCloseTo(220, 6);
    expect(r.saturated).toBe(false);
  });

  it('ideal current ratio: I2/I1 = N1/N2 for the load current', () => {
    const r = solveTransformer(base);
    expect(r.i2).toBeCloseTo(45.45, 2);
    // The primary also carries the small no-load current.
    expect(r.i1).toBeGreaterThan(r.i2 / 10);
    expect(r.i1).toBeLessThan(r.i2 / 10 + 0.2);
  });

  it('with the supply held at rated, the loaded secondary sags for lagging and rises for leading loads', () => {
    expect(solveTransformer(base).v2).toBeLessThan(220);
    expect(solveTransformer({ ...base, kind: 'lead' }).v2).toBeGreaterThan(220);
  });

  it('halving the primary turns doubles the flux and the output voltage, and saturates the core', () => {
    const half = solveTransformer({ ...base, n1: 250, load: 0 });
    expect(half.bMax).toBeCloseTo(2 * B_RATED, 9);
    expect(half.e2).toBeCloseTo(440, 6);
    expect(half.saturated).toBe(true);
  });

  it('a lower frequency at the same voltage means more flux', () => {
    const low = solveTransformer({ ...base, f: 25, load: 0 });
    expect(low.bMax).toBeCloseTo(2 * B_RATED, 9);
  });

  it('DC: no changing flux, no output voltage, and only the winding resistance limits the current', () => {
    const dc = solveTransformer({ ...base, source: 'dc' });
    expect(dc.v2).toBe(0);
    expect(dc.e2).toBe(0);
    expect(dc.dcCurrent).toBeCloseTo(2200 / rated.r1, 6);
    expect(dc.dcCurrent / I1_RATED).toBeGreaterThan(100);
  });
});

describe('core', () => {
  it('flux lags the applied voltage by a quarter cycle; steady DC induces nothing', () => {
    const a = instant(Math.PI / 2, 'ac');
    expect(a.v).toBeCloseTo(1, 9);
    expect(a.phi).toBeCloseTo(0, 9);
    expect(a.e2).toBeCloseTo(1, 9);
    expect(instant(0, 'ac').phi).toBeCloseTo(-1, 9);
    expect(instant(1.2, 'dc')).toEqual({ v: 1, phi: 1, e2: 0 });
  });

  it('eddy loss grows with lamination thickness squared', () => {
    expect(eddyLossRelative(0.7, 0.35)).toBeCloseTo(4, 9);
    expect(eddyLossRelative(0.35, 0.35)).toBe(1);
  });

  it('a wider hysteresis loop encloses more area, so loses more each cycle', () => {
    const silicon = hysteresisLoop(40, 1.6, 120, 1000);
    const hard = hysteresisLoop(400, 1.6, 120, 1000);
    expect(hard.area).toBeGreaterThan(5 * silicon.area);
    expect(silicon.area).toBeGreaterThan(0);
  });

  it('design core area puts 1.5 T in the core at rated volts', () => {
    expect(DESIGN.coreArea).toBeCloseTo(2200 / (4.44 * 50 * 500) / 1.5, 12);
  });
});
