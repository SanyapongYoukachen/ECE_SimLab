import type { z } from 'zod';
import {
  CircuitStateSchema,
  ConvolutionStateSchema,
  FourierPresetSchema,
  PredictFlagSchema,
  RelayStateSchema,
  SimulatorStateSchema,
  AcStateSchema,
  SensorsStateSchema,
  ElectronicsStateSchema,
  WheatstoneStateSchema,
  ModuleViewStateSchema,
  type ModuleViewState,
  type CircuitState,
  type ConvolutionState,
  type FourierState,
  type RelayState,
  type SimulatorState,
  type AcState,
  type SensorsState,
  type ElectronicsState,
  TransformerStateSchema,
  type TransformerState,
  InductionStateSchema,
  DcStateSchema,
  StepperStateSchema,
  SynchronousStateSchema,
  type InductionState,
  type DcState,
  type StepperState,
  type SynchronousState,
  type WheatstoneState,
} from './schemas';

function num(params: URLSearchParams, key: string): number | undefined {
  const v = params.get(key);
  if (v === null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function numArray(params: URLSearchParams, key: string): number[] | undefined {
  const v = params.get(key);
  if (v === null || v.length === 0) return undefined;
  const parts = v.split(',').map(Number);
  return parts.every((p) => Number.isFinite(p)) ? parts : undefined;
}

/**
 * Every incoming URL is untrusted input: malformed, truncated, or hand-edited
 * values fall back to schema defaults via Zod rather than throwing or
 * producing a broken UI state.
 */
export function decodeConvolutionState(params: URLSearchParams): ConvolutionState {
  const raw = {
    kernel: params.get('kernel') ?? undefined,
    x: numArray(params, 'x'),
    n: num(params, 'n'),
  };
  const result = ConvolutionStateSchema.safeParse(raw);
  return result.success ? result.data : ConvolutionStateSchema.parse({});
}

export function encodeConvolutionState(state: ConvolutionState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('kernel', state.kernel);
  params.set('x', state.x.map((v) => Number(v.toFixed(3))).join(','));
  params.set('n', String(state.n));
  return params;
}

export function decodeFourierState(params: URLSearchParams): FourierState {
  const raw = {
    amp1: num(params, 'amp1'),
    amp2: num(params, 'amp2'),
    amp3: num(params, 'amp3'),
    freq3: num(params, 'freq3'),
    window: params.get('window') ?? undefined,
  };
  const result = FourierPresetSchema.safeParse(raw);
  return result.success ? result.data : FourierPresetSchema.parse({});
}

export function encodeFourierState(state: FourierState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('amp1', state.amp1.toFixed(2));
  params.set('amp2', state.amp2.toFixed(2));
  params.set('amp3', state.amp3.toFixed(2));
  params.set('freq3', state.freq3.toFixed(2));
  params.set('window', state.window);
  return params;
}

export function decodeAcState(params: URLSearchParams): AcState {
  const raw = {
    mode: params.get('mode') ?? undefined,
    shape: params.get('shape') ?? undefined,
    peak: num(params, 'peak'),
    phase: num(params, 'phase'),
    freq: num(params, 'freq'),
    load: params.get('load') ?? undefined,
    vrms: num(params, 'vrms'),
    r: num(params, 'r'),
    l: num(params, 'l'),
    c: num(params, 'c'),
    turns: num(params, 'turns'),
    flux: num(params, 'flux'),
    area: num(params, 'area'),
    rpm: num(params, 'rpm'),
    poles: num(params, 'poles'),
    rload: num(params, 'rload'),
    ra: num(params, 'ra'),
    vph: num(params, 'vph'),
    conn: params.get('conn') ?? undefined,
    rph: num(params, 'rph'),
    xph: num(params, 'xph'),
    unb: num(params, 'unb'),
  };
  const result = AcStateSchema.safeParse(raw);
  return result.success ? result.data : AcStateSchema.parse({});
}

export function encodeAcState(state: AcState): URLSearchParams {
  const params = new URLSearchParams();
  // No `mode`: the section is the page's path (/ac/<topic>, /circuits/<topic>).
  params.set('shape', state.shape);
  params.set('peak', String(state.peak));
  params.set('phase', String(state.phase));
  params.set('freq', String(state.freq));
  params.set('load', state.load);
  params.set('vrms', String(state.vrms));
  params.set('r', String(state.r));
  params.set('l', String(state.l));
  params.set('c', String(state.c));
  for (const key of [
    'turns',
    'flux',
    'area',
    'rpm',
    'poles',
    'rload',
    'ra',
    'vph',
    'rph',
    'xph',
    'unb',
  ] as const) {
    params.set(key, String(state[key]));
  }
  params.set('conn', state.conn);
  return params;
}

export function decodeSensorsState(params: URLSearchParams): SensorsState {
  const raw = {
    sensor: params.get('sensor') ?? undefined,
    lux: num(params, 'lux'),
    color: params.get('color') ?? undefined,
    temp: num(params, 'temp'),
    flow: params.get('flow') ?? undefined,
  };
  const result = SensorsStateSchema.safeParse(raw);
  return result.success ? result.data : SensorsStateSchema.parse({});
}

export function encodeSensorsState(state: SensorsState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('sensor', state.sensor);
  // Lux moves on a log slider, so keep enough digits to survive a reload unchanged.
  params.set('lux', String(Number(state.lux.toPrecision(6))));
  params.set('color', state.color);
  params.set('temp', String(state.temp));
  params.set('flow', state.flow);
  return params;
}

const ELECTRONICS_NUMBERS = [
  'na',
  'nd',
  'va',
  'vs',
  'rd',
  'vbb',
  'rb',
  'vcc',
  'rc',
  'beta',
  'r1',
  'r2',
  'rca',
  're',
  'rl',
  'vin',
] as const;

export function decodeElectronicsState(params: URLSearchParams): ElectronicsState {
  const raw: Record<string, unknown> = {
    kind: params.get('kind') ?? undefined,
    approx: params.get('approx') ?? undefined,
    byp: params.get('byp') ?? undefined,
  };
  for (const key of ELECTRONICS_NUMBERS) raw[key] = num(params, key);
  const result = ElectronicsStateSchema.safeParse(raw);
  return result.success ? result.data : ElectronicsStateSchema.parse({});
}

export function encodeElectronicsState(state: ElectronicsState): URLSearchParams {
  // No `mode`: the section is the page's path (/electronics/<topic>).
  const params = new URLSearchParams();
  for (const key of ELECTRONICS_NUMBERS) {
    // Log sliders (doping, resistances) need enough digits to survive a reload.
    params.set(key, String(Number(state[key].toPrecision(6))));
  }
  params.set('kind', state.kind);
  params.set('approx', state.approx);
  params.set('byp', state.byp);
  return params;
}

export function decodeCircuitState(params: URLSearchParams): CircuitState {
  const raw = {
    mode: params.get('mode') ?? undefined,
    voltage: num(params, 'voltage'),
    r1: num(params, 'r1'),
    r2: num(params, 'r2'),
    topology: params.get('topology') ?? undefined,
    r3: num(params, 'r3'),
    rl: num(params, 'rl'),
    v2: num(params, 'v2'),
    equiv: params.get('equiv') ?? undefined,
    method: params.get('method') ?? undefined,
  };
  const result = CircuitStateSchema.safeParse(raw);
  return result.success ? result.data : CircuitStateSchema.parse({});
}

export function encodeCircuitState(state: CircuitState): URLSearchParams {
  const params = new URLSearchParams();
  // No `mode`: the section is the page's path (/ac/<topic>, /circuits/<topic>).
  params.set('voltage', state.voltage.toFixed(2));
  params.set('r1', state.r1.toFixed(1));
  params.set('r2', state.r2.toFixed(1));
  params.set('topology', state.topology);
  params.set('r3', state.r3.toFixed(1));
  params.set('rl', state.rl.toFixed(1));
  params.set('v2', state.v2.toFixed(2));
  params.set('equiv', state.equiv);
  params.set('method', state.method);
  return params;
}

export function decodeSimulatorState(params: URLSearchParams): SimulatorState {
  const raw = { tab: params.get('tab') ?? undefined };
  const result = SimulatorStateSchema.safeParse(raw);
  return result.success ? result.data : SimulatorStateSchema.parse({});
}

export function encodeSimulatorState(state: SimulatorState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('tab', state.tab);
  return params;
}

export function decodeWheatstoneState(params: URLSearchParams): WheatstoneState {
  const raw = {
    voltage: num(params, 'voltage'),
    r1: num(params, 'r1'),
    r2: num(params, 'r2'),
    r3: num(params, 'r3'),
    r4: num(params, 'r4'),
    rg: num(params, 'rg'),
    mode: params.get('mode') ?? undefined,
    sensor: params.get('sensor') ?? undefined,
    arm: params.get('arm') ?? undefined,
    lux: num(params, 'lux'),
    ntc: num(params, 'ntc'),
    rtd: num(params, 'rtd'),
    strain: num(params, 'strain'),
    pot: num(params, 'pot'),
    config: params.get('config') ?? undefined,
  };
  const result = WheatstoneStateSchema.safeParse(raw);
  return result.success ? result.data : WheatstoneStateSchema.parse({});
}

/**
 * Up to 6 decimals, trailing zeros trimmed. A fixed 1-decimal encoding would
 * round a solved balance point (e.g. R4 = 100·100/300 = 33.33 Ω) far enough
 * off R1·R4 = R2·R3 that the bridge reads unbalanced after one URL round trip.
 */
function precise(n: number): string {
  return String(Number(n.toFixed(6)));
}

export function encodeWheatstoneState(state: WheatstoneState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('voltage', precise(state.voltage));
  params.set('r1', precise(state.r1));
  params.set('r2', precise(state.r2));
  params.set('r3', precise(state.r3));
  params.set('r4', precise(state.r4));
  params.set('rg', precise(state.rg));
  params.set('mode', state.mode);
  params.set('sensor', state.sensor);
  params.set('arm', state.arm);
  params.set('lux', precise(state.lux));
  params.set('ntc', precise(state.ntc));
  params.set('rtd', precise(state.rtd));
  params.set('strain', precise(state.strain));
  params.set('pot', precise(state.pot));
  params.set('config', state.config);
  return params;
}

export function decodePredictFlag(params: URLSearchParams): boolean {
  const raw = params.get('predict') ?? undefined;
  const result = PredictFlagSchema.safeParse(raw);
  return result.success ? result.data : true;
}

export function decodeModuleViewState(params: URLSearchParams): ModuleViewState {
  const result = ModuleViewStateSchema.safeParse({ view: params.get('view') ?? undefined });
  return result.success ? result.data : ModuleViewStateSchema.parse({});
}

export function encodeModuleViewState(state: ModuleViewState): URLSearchParams {
  return new URLSearchParams({ view: state.view });
}

export function decodeRelayState(params: URLSearchParams): RelayState {
  const raw = {
    coilVoltage: num(params, 'cv'),
    coilResistance: num(params, 'cr'),
    pullInCurrent: num(params, 'pi'),
    loadVoltage: num(params, 'lv'),
    loadResistance: num(params, 'lr'),
  };
  const result = RelayStateSchema.safeParse(raw);
  return result.success ? result.data : RelayStateSchema.parse({});
}

export function encodeRelayState(state: RelayState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('cv', state.coilVoltage.toFixed(2));
  params.set('cr', state.coilResistance.toFixed(1));
  params.set('pi', state.pullInCurrent.toFixed(1));
  params.set('lv', state.loadVoltage.toFixed(2));
  params.set('lr', state.loadResistance.toFixed(1));
  return params;
}

export function decodeTransformerState(params: URLSearchParams): TransformerState {
  const raw = {
    step: params.get('step') ?? undefined,
    bench: params.get('bench') ?? undefined,
    source: params.get('src') ?? undefined,
    n1: num(params, 'n1'),
    n2: num(params, 'n2'),
    f: num(params, 'f'),
    load: num(params, 'load'),
    pf: num(params, 'pf'),
    kind: params.get('pfk') ?? undefined,
    core: params.get('core') ?? undefined,
  };
  return decodeFieldwise(TransformerStateSchema, raw);
}

export function encodeTransformerState(state: TransformerState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('step', state.step);
  params.set('bench', state.bench);
  params.set('src', state.source);
  params.set('n1', String(state.n1));
  params.set('n2', String(state.n2));
  params.set('f', String(state.f));
  params.set('load', String(state.load));
  params.set('pf', state.pf.toFixed(2));
  params.set('pfk', state.kind);
  params.set('core', state.core);
  return params;
}

/**
 * Parse a machine chapter's state, keeping every valid field: a bad value
 * falls back to its own default without resetting the rest of the link.
 */
function decodeFieldwise<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
  raw: Record<string, unknown>
): z.infer<z.ZodObject<T>> {
  const whole = schema.safeParse(raw);
  if (whole.success) return whole.data;
  const merged: Record<string, unknown> = { ...schema.parse({}) };
  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined || !(key in schema.shape)) continue;
    const field = (schema.shape[key] as unknown as z.ZodType).safeParse(value);
    if (field.success) merged[key] = field.data;
  }
  return schema.parse(merged);
}

export function decodeInductionState(params: URLSearchParams): InductionState {
  return decodeFieldwise(InductionStateSchema, {
    step: params.get('step') ?? undefined,
    view: params.get('view') ?? undefined,
    tl: num(params, 'tl'),
    f: num(params, 'f'),
    drive: params.get('drive') ?? undefined,
    v: num(params, 'v'),
    poles: num(params, 'p'),
    r2: num(params, 'r2'),
    start: params.get('start') ?? undefined,
    soft: num(params, 'soft'),
    phases: params.get('ph') ?? undefined,
  });
}

export function encodeInductionState(state: InductionState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('step', state.step);
  params.set('view', state.view);
  params.set('tl', String(state.tl));
  params.set('f', String(state.f));
  params.set('drive', state.drive);
  params.set('v', String(state.v));
  params.set('p', String(state.poles));
  params.set('r2', state.r2.toFixed(2));
  params.set('start', state.start);
  params.set('soft', String(state.soft));
  params.set('ph', state.phases);
  return params;
}

export function decodeDcState(params: URLSearchParams): DcState {
  return decodeFieldwise(DcStateSchema, {
    step: params.get('step') ?? undefined,
    conn: params.get('conn') ?? undefined,
    tl: num(params, 'tl'),
    rf: num(params, 'rf'),
    field: params.get('field') ?? undefined,
    duty: num(params, 'duty'),
    rst: num(params, 'rst'),
    coils: num(params, 'coils'),
    comm: params.get('comm') ?? undefined,
    ip: params.get('ip') ?? undefined,
  });
}

export function encodeDcState(state: DcState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('step', state.step);
  params.set('conn', state.conn);
  params.set('tl', String(state.tl));
  params.set('rf', String(state.rf));
  params.set('field', state.field);
  params.set('duty', String(state.duty));
  params.set('rst', String(state.rst));
  params.set('coils', String(state.coils));
  params.set('comm', state.comm);
  params.set('ip', state.ip);
  return params;
}

/**
 * The stepping motor used to live at /actuators/stepper-motor, where `step=full|half`
 * was the drive mode. Old links still carry it, so a drive mode found in `step`
 * becomes `mode` and the learning path starts at the beginning.
 */
export function decodeStepperState(params: URLSearchParams): StepperState {
  const step = params.get('step') ?? undefined;
  const legacyMode = step === 'full' || step === 'half' ? step : undefined;
  return decodeFieldwise(StepperStateSchema, {
    step: legacyMode ? undefined : step,
    mode: params.get('mode') ?? legacyMode,
    rate: num(params, 'rate'),
    spr: num(params, 'spr'),
    dir: params.get('dir') ?? undefined,
    load: num(params, 'load'),
  });
}

export function encodeStepperState(state: StepperState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('step', state.step);
  params.set('mode', state.mode);
  params.set('rate', String(state.rate));
  params.set('spr', String(state.spr));
  params.set('dir', state.dir);
  params.set('load', String(state.load));
  return params;
}

export function decodeSynchronousState(params: URLSearchParams): SynchronousState {
  return decodeFieldwise(SynchronousStateSchema, {
    step: params.get('step') ?? undefined,
    p: num(params, 'p'),
    e: num(params, 'e'),
    rotor: params.get('rotor') ?? undefined,
    gv: num(params, 'gv'),
    gf: num(params, 'gf'),
    seq: params.get('seq') ?? undefined,
  });
}

export function encodeSynchronousState(state: SynchronousState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('step', state.step);
  params.set('p', state.p.toFixed(2));
  params.set('e', state.e.toFixed(2));
  params.set('rotor', state.rotor);
  params.set('gv', String(state.gv));
  params.set('gf', state.gf.toFixed(2));
  params.set('seq', state.seq);
  return params;
}
