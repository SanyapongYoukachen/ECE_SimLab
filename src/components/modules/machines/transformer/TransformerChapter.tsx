'use client';

import { useMemo, useState } from 'react';
import { TransformerStateSchema, type TransformerState } from '@/lib/state/schemas';
import { decodeTransformerState, encodeTransformerState } from '@/lib/state/urlState';
import { useUrlSyncedState } from '@/lib/state/useUrlState';
import { logEvent } from '@/lib/state/telemetry';
import { useMessages } from '@/lib/i18n';
import {
  LiveRegion,
  PlayPauseButton,
  SegmentedControl,
  Slider,
  usePrefersReducedMotion,
  useThrottledValue,
} from '@/components/ui';
import {
  B_SATURATION,
  OC_TEST,
  openCircuitTest,
  RATED,
  SC_TEST,
  shortCircuitTest,
  solveTransformer,
} from '@/lib/machines/transformer';
import { slowMotionFactor, useMachineClock } from '../useMachineClock';
import {
  Calculations,
  KeyNumber,
  LearningPath,
  MachineStage,
  PartList,
  Sym,
  TryCallout,
  TryThis,
  type TryStep,
} from '../ChapterParts';
import { TRANSFORMER_PARTS, TransformerScene, type TransformerPart } from './TransformerScene';
import { WaveformPanel } from './WaveformPanel';
import { CoreLossPanel } from './CoreLossPanel';
import { EquivalentCircuit } from './EquivalentCircuit';
import { PerformanceCurves } from './PerformanceCurves';

const DEFAULT_STATE = TransformerStateSchema.parse({});

const v = (x: number, d = 0): string => `${x.toFixed(d)} V`;
const a = (x: number, d = 2): string => `${x.toFixed(d)} A`;
const w = (x: number, d = 0): string => `${x.toFixed(d)} W`;
const ohm = (x: number, d = 1): string => `${x.toFixed(d)} Ω`;
const pct = (x: number, d = 2): string => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(d)} %`;

/**
 * Chapter 1: the transformer. One machine on the bench, followed along the
 * learning path: see its parts, see why a changing flux carries energy
 * across, model it as a circuit, and use that circuit to predict
 * regulation and efficiency. Everything reads one state and one clock.
 */
export function TransformerChapter(): React.JSX.Element {
  const m = useMessages().machines;
  const t = m.transformer;
  const reducedMotion = usePrefersReducedMotion();
  const clock = useMachineClock(reducedMotion);
  const [state, setState] = useUrlSyncedState(
    decodeTransformerState,
    encodeTransformerState,
    DEFAULT_STATE
  );
  const [focus, setFocus] = useState<TransformerPart | null>(null);
  const [tryActive, setTryActive] = useState<string | null>(null);

  const result = useMemo(
    () =>
      solveTransformer({
        n1: state.n1,
        n2: state.n2,
        f: state.f,
        source: state.source,
        bench: state.bench,
        load: state.load / 100,
        pf: state.pf,
        kind: state.kind,
      }),
    [state.n1, state.n2, state.f, state.source, state.bench, state.load, state.pf, state.kind]
  );
  const c = result.circuit;
  const dc = state.source === 'dc';
  const unity = state.pf >= 0.995;

  function set(patch: Partial<TransformerState>): void {
    setState((prev) => ({ ...prev, ...patch }));
  }

  const oc = openCircuitTest(OC_TEST.v, OC_TEST.i, OC_TEST.p);
  const sc = shortCircuitTest(SC_TEST.v, RATED.s / RATED.v1, SC_TEST.p);

  const sceneLabels = useMemo(
    () => ({
      core: t.scene.core,
      primary: t.scene.primary,
      secondary: t.scene.secondary,
      turns: t.scene.turns,
      supply: dc
        ? t.scene.supplyDc(v(result.vSupply))
        : t.scene.supply(v(result.vSupply), state.f.toFixed(0)),
      load: t.scene.load,
      loadDetail: t.scene.loadDetail(
        state.load.toFixed(0),
        unity ? '1' : state.pf.toFixed(2),
        unity ? '' : t.controls.kindShort[state.kind]
      ),
      open: t.scene.open(v(result.vSupply * c.a)),
      short: t.scene.short,
      saturated: t.scene.saturated(result.bMax.toFixed(2)),
      dcWarning: t.scene.dcWarning(a(result.dcCurrent, 0)),
      flux: t.scene.flux,
    }),
    [t, dc, result, state.f, state.load, state.pf, state.kind, unity, c.a]
  );

  const liveText = useThrottledValue(
    dc
      ? t.live.dc(a(result.dcCurrent, 0))
      : t.live.ac(v(result.v2, 1), result.bMax.toFixed(2), (result.efficiency.eta * 100).toFixed(2))
  );

  const parts = TRANSFORMER_PARTS.map((id) => ({
    id,
    name: t.parts[id].name,
    body: t.parts[id].body,
  }));

  // --- Key numbers for this connection ---
  const numbers = (() => {
    if (dc) {
      return (
        <>
          <KeyNumber label={t.numbers.v2} value={v(0)} color="var(--plot-input)" />
          <KeyNumber label={t.numbers.dcCurrent} value={a(result.dcCurrent, 0)} warn />
          <KeyNumber label={t.numbers.flux} value={t.numbers.steady} color="var(--plot-flux)" />
          <KeyNumber label={t.numbers.eta} value="—" />
        </>
      );
    }
    if (result.meter) {
      const mt = result.meter;
      return (
        <>
          <KeyNumber label={t.numbers.meterV} value={v(mt.v, 0)} color="var(--plot-input)" />
          <KeyNumber label={t.numbers.meterA} value={a(mt.i, 2)} color="var(--plot-output)" />
          <KeyNumber label={t.numbers.meterW} value={w(mt.p)} color="var(--plot-active)" />
          <KeyNumber
            label={state.bench === 'oc' ? t.numbers.ignoredCu : t.numbers.ignoredCore}
            value={w(mt.ignored, 2)}
          />
        </>
      );
    }
    return (
      <>
        <KeyNumber label={t.numbers.v2} value={v(result.v2, 1)} color="var(--plot-input)" />
        <KeyNumber
          label={t.numbers.b}
          value={`${result.bMax.toFixed(2)} T`}
          color="var(--plot-flux)"
          warn={result.bMax > B_SATURATION}
        />
        <KeyNumber
          label={t.numbers.eta}
          value={`${(result.efficiency.eta * 100).toFixed(2)} %`}
          color="var(--plot-output)"
        />
        <KeyNumber label={t.numbers.reg} value={pct(result.regulation * 100)} />
      </>
    );
  })();

  // --- Full working ---
  const calc: string[] = [
    `a = N1/N2 = ${state.n1}/${state.n2} = ${c.a.toFixed(2)}`,
    `Φmax = V/(4.44·f·N) = ${result.vSupply.toFixed(1)}/(4.44·${state.f}·${result.supplySide === 'hv' ? state.n1 : state.n2}) = ${(result.phiMax * 1000).toFixed(2)} mWb`,
    `Bmax = Φmax/A = ${result.bMax.toFixed(2)} T   (saturation ≈ ${B_SATURATION} T)`,
    `E1 = 4.44·f·N1·Φmax = ${v(result.e1, 1)},  E2 = 4.44·f·N2·Φmax = ${v(result.e2, 1)}`,
    `HV side: Rc = ${ohm(c.rc, 0)}, Xm = ${ohm(c.xm, 0)}, Req = ${ohm(c.req, 3)}, Xeq = ${ohm(c.xeq, 2)}`,
    `R2' = a²·R2 = ${(c.a ** 2).toFixed(1)}·${c.r2.toFixed(4)} = ${ohm(c.r2Ref, 3)}`,
  ];
  if (dc) {
    calc.push(
      `DC: dΦ/dt = 0 → E2 = 0;  I = V/R = ${result.vSupply.toFixed(0)}/${(result.supplySide === 'hv' ? c.r1 : c.r2).toFixed(3)} = ${a(result.dcCurrent, 0)}`
    );
  } else if (state.bench === 'oc') {
    calc.push(
      `OC (LV): Ic = P/V = ${(result.pCore / result.vSupply).toFixed(3)} A, Im = √(I² − Ic²) = ${Math.sqrt(result.meter!.i ** 2 - (result.pCore / result.vSupply) ** 2).toFixed(3)} A`,
      `Rc = V/Ic = ${ohm(result.vSupply / (result.pCore / result.vSupply))},  copper loss I²·R2 = ${w(result.pCopper, 3)} (ignored)`
    );
  } else if (state.bench === 'sc') {
    calc.push(
      `SC (HV): Zeq = V/I = ${result.meter!.v.toFixed(1)}/${result.meter!.i.toFixed(3)} = ${ohm(result.meter!.v / result.meter!.i, 2)}`,
      `Req = P/I² = ${ohm(c.req, 3)},  core loss V²/Rc = ${w(result.pCore, 3)} (ignored)`
    );
  } else {
    calc.push(
      `I2 = ${state.load}% · ${a(c.i2Rated, 2)} = ${a(result.i2, 2)},  I2' = I2/a = ${a(result.i2 / c.a, 3)}`,
      `VR = (|V2' + I2'(Req + jXeq)| − V2')/V2' = ${pct(result.regulation * 100)}`,
      `V2 at rated supply = ${v(result.v2, 1)}`,
      `Pout = x·S·pf = ${w(result.efficiency.pOut)},  Pcu = x²·Pcu,rated = ${w(result.efficiency.pCopper, 1)},  Pcore = ${w(result.efficiency.pCore, 1)}`,
      `η = Pout/(Pout + Pcu + Pcore) = ${(result.efficiency.eta * 100).toFixed(2)} %`,
      `ηmax at x = √(Pcore/Pcu,rated) = ${(result.etaMaxLoad * 100).toFixed(1)} % load`
    );
  }

  const tryValues = useMemo(() => {
    const base = { n1: 500, n2: 50, f: 50, source: 'ac' as const, core: 'laminated' as const };
    return {
      dc: { ...base, source: 'dc' as const, bench: 'load' as const, step: 'why' as const },
      turns: { ...base, n1: 250, bench: 'load' as const, load: 0, step: 'why' as const },
      oc: { ...base, bench: 'oc' as const, step: 'model' as const },
      sc: { ...base, bench: 'sc' as const, step: 'model' as const },
      lead: {
        ...base,
        bench: 'load' as const,
        load: 100,
        pf: 0.8,
        kind: 'lead' as const,
        step: 'use' as const,
      },
    };
  }, []);
  const trySteps: TryStep[] = (['dc', 'turns', 'oc', 'sc', 'lead'] as const).map((id) => ({
    id,
    title: t.try[id].title,
    look: t.try[id].look,
    why: t.try[id].why,
    apply: () => {
      logEvent('machines', 'try_this', { chapter: 'transformer', id });
      setState((prev) => ({ ...prev, ...tryValues[id] }));
    },
  }));

  const slow = slowMotionFactor(state.f);

  const hero = (
    <div className="flex flex-col gap-2">
      <div className="machine-hero-head">
        <h2>{t.machineTitle}</h2>
        <span className="font-mono">
          {reducedMotion ? m.stillFrame : dc ? m.dcHold : m.slowMotion(slow.toFixed(0))}
        </span>
      </div>
      <TransformerScene
        result={result}
        focus={focus}
        onFocus={setFocus}
        onTurns={(winding, n) =>
          set(
            winding === 'n1'
              ? { n1: Math.min(1000, Math.max(200, n)) }
              : { n2: Math.min(200, Math.max(10, n)) }
          )
        }
        clock={clock}
        labels={sceneLabels}
        ariaLabel={t.aria.scene(
          state.n1,
          state.n2,
          t.controls.bench[state.bench],
          dc ? t.controls.source.dc : t.controls.source.ac,
          v(result.v2, 0)
        )}
      />
      <div className="machine-hero-foot">
        <PlayPauseButton
          playing={clock.playing && !reducedMotion}
          onToggle={clock.toggle}
          disabled={reducedMotion}
        />
        <button type="button" className="button-secondary" onClick={() => clock.step(-Math.PI / 6)}>
          {m.stepBack}
        </button>
        <button type="button" className="button-secondary" onClick={() => clock.step(Math.PI / 6)}>
          {m.stepForward}
        </button>
        <span className="muted text-xs">{t.controls.drag}</span>
      </div>
    </div>
  );

  const activeIndex = trySteps.findIndex((s) => s.id === tryActive);

  const controls = (
    <>
      {activeIndex >= 0 && (
        <TryCallout
          step={trySteps[activeIndex]}
          index={activeIndex}
          onClose={() => setTryActive(null)}
        />
      )}
      <SegmentedControl
        label={t.controls.bench.label}
        value={state.bench}
        onChange={(bench) => {
          logEvent('machines', 'bench', { bench });
          set({ bench });
        }}
        options={(['load', 'oc', 'sc'] as const).map((value) => ({
          value,
          label: t.controls.bench[value],
        }))}
      />
      <SegmentedControl
        label={t.controls.source.label}
        value={state.source}
        onChange={(source) => set({ source })}
        options={[
          { value: 'ac', label: t.controls.source.ac },
          { value: 'dc', label: t.controls.source.dc },
        ]}
      />
      <div className="machine-numbers">{numbers}</div>
      {result.saturated && !dc && <p className="machine-warn">{t.warnSaturated}</p>}
      {dc && <p className="machine-warn">{t.warnDc}</p>}
      <Slider
        id="tx-n1"
        label={t.controls.n1}
        value={state.n1}
        min={200}
        max={1000}
        step={10}
        onChange={(n1) => set({ n1 })}
      />
      <Slider
        id="tx-n2"
        label={t.controls.n2}
        value={state.n2}
        min={10}
        max={200}
        step={1}
        onChange={(n2) => set({ n2 })}
      />
      {state.bench === 'load' && (
        <>
          <Slider
            id="tx-load"
            label={t.controls.load}
            value={state.load}
            min={0}
            max={125}
            step={1}
            formatValue={(x) => `${x} %`}
            onChange={(load) => set({ load })}
          />
          <Slider
            id="tx-pf"
            label={t.controls.pf}
            value={state.pf}
            min={0.5}
            max={1}
            step={0.01}
            formatValue={(x) => x.toFixed(2)}
            onChange={(pf) => set({ pf })}
          />
          {!unity && (
            <SegmentedControl
              label={t.controls.kind.label}
              value={state.kind}
              onChange={(kind) => set({ kind })}
              options={[
                { value: 'lag', label: t.controls.kind.lag },
                { value: 'lead', label: t.controls.kind.lead },
              ]}
            />
          )}
        </>
      )}
      <Calculations lines={calc} />
    </>
  );

  const step = state.step;
  const sym = (part: TransformerPart, text: string): React.JSX.Element => (
    <Sym part={part} focus={focus} onFocus={setFocus}>
      {text}
    </Sym>
  );

  return (
    <div className="machine-chapter">
      <MachineStage hero={hero} controls={controls} />

      <LearningPath
        step={step}
        onStep={(s) => {
          logEvent('machines', 'path_step', { chapter: 'transformer', step: s });
          set({ step: s });
        }}
      >
        {step === 'see' && (
          <div className="machine-panel">
            <h2>{t.see.title}</h2>
            <p>{t.see.intro}</p>
            <PartList parts={parts} focus={focus} onFocus={setFocus} />
            <p className="muted">{t.see.watch}</p>
          </div>
        )}
        {step === 'why' && (
          <div className="machine-panel">
            <h2>{t.why.title}</h2>
            {t.why.plain.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="machine-formula">
              <p className="machine-eq">
                {sym('secondary', 'E')} = 4.44 · {sym('supply', 'f')} · {sym('secondary', 'N')} ·{' '}
                {sym('flux', 'Φmax')}
              </p>
              <dl>
                {(['E', 'f', 'N', 'phi'] as const).map((k) => (
                  <div key={k}>
                    <dt>{t.why.defs[k][0]}</dt>
                    <dd>{t.why.defs[k][1]}</dd>
                  </div>
                ))}
              </dl>
              <p className="muted">{t.why.why444}</p>
            </div>
            <div className="machine-formula">
              <p className="machine-eq">
                {sym('primary', 'V₁')} / {sym('secondary', 'V₂')} = {sym('primary', 'N₁')} /{' '}
                {sym('secondary', 'N₂')} = I₂ / I₁
              </p>
              <p>{t.why.ratio}</p>
              <p className="font-mono text-sm">
                {t.why.now(state.n1, state.n2, c.a.toFixed(2), v(dc ? 0 : result.e2, 0))}
              </p>
            </div>
            <div className="machine-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3>{t.why.waveTitle}</h3>
                <SegmentedControl
                  label={t.controls.source.label}
                  value={state.source}
                  onChange={(source) => set({ source })}
                  options={[
                    { value: 'ac', label: t.controls.source.ac },
                    { value: 'dc', label: t.controls.source.dc },
                  ]}
                />
              </div>
              <WaveformPanel
                source={state.source}
                clock={clock}
                labels={t.wave}
                ariaLabel={dc ? t.aria.waveDc : t.aria.wave}
              />
              <Slider
                id="tx-f"
                label={t.controls.f}
                value={state.f}
                min={25}
                max={60}
                step={1}
                formatValue={(x) => `${x} Hz`}
                onChange={(f) => set({ f })}
              />
            </div>
            <h3>{t.why.lossTitle}</h3>
            {t.why.loss.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="machine-card">
              <SegmentedControl
                label={t.controls.core.label}
                value={state.core}
                onChange={(core) => set({ core })}
                options={[
                  { value: 'laminated', label: t.controls.core.laminated },
                  { value: 'solid', label: t.controls.core.solid },
                ]}
              />
              <CoreLossPanel
                core={state.core}
                clock={clock}
                labels={t.coreLoss}
                ariaLabel={t.aria.coreLoss(t.controls.core[state.core])}
              />
            </div>
          </div>
        )}
        {step === 'model' && (
          <div className="machine-panel">
            <h2>{t.model.title}</h2>
            <p>{t.model.intro}</p>
            <div className="machine-card">
              <EquivalentCircuit
                circuit={c}
                focus={focus}
                onFocus={setFocus}
                caption={t.model.caption}
                ariaLabel={t.aria.circuit}
              />
            </div>
            <ul className="machine-elements">
              {(['Rc', 'Xm', 'P', 'S'] as const).map((k) => (
                <li key={k}>
                  <button
                    type="button"
                    onMouseEnter={() => setFocus(t.model.elements[k].part as TransformerPart)}
                    onMouseLeave={() => setFocus(null)}
                    onFocus={() => setFocus(t.model.elements[k].part as TransformerPart)}
                    onBlur={() => setFocus(null)}
                  >
                    <strong>{t.model.elements[k].name}</strong> {t.model.elements[k].body}
                    <span className="font-mono text-xs">
                      {' '}
                      {k === 'Rc'
                        ? ohm(c.rc, 0)
                        : k === 'Xm'
                          ? ohm(c.xm, 0)
                          : k === 'P'
                            ? `R₁ = ${ohm(c.r1, 2)}, X₁ = ${ohm(c.x1, 2)}`
                            : `R₂′ = ${ohm(c.r2Ref, 2)}, X₂′ = ${ohm(c.x2Ref, 2)}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <h3>{t.model.referTitle}</h3>
            <p>
              {t.model.refer(
                c.a.toFixed(0),
                (c.a ** 2).toFixed(0),
                c.r2.toFixed(4),
                c.r2Ref.toFixed(2)
              )}
            </p>
            <h3>{t.model.testsTitle}</h3>
            <p>{t.model.testsIntro}</p>
            <SegmentedControl
              label={t.controls.bench.label}
              value={state.bench}
              onChange={(bench) => set({ bench })}
              options={(['load', 'oc', 'sc'] as const).map((value) => ({
                value,
                label: t.controls.bench[value],
              }))}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <div className={state.bench === 'oc' ? 'machine-card is-active' : 'machine-card'}>
                <h4>{t.controls.bench.oc}</h4>
                <p>{t.model.oc}</p>
                <p className="font-mono text-sm">
                  {`${v(OC_TEST.v)}, ${a(OC_TEST.i)}, ${w(OC_TEST.p)} → Rc = V²/P = ${ohm(oc.rc, 0)}, Xm = V/Im = ${ohm(oc.xm, 1)}`}
                </p>
              </div>
              <div className={state.bench === 'sc' ? 'machine-card is-active' : 'machine-card'}>
                <h4>{t.controls.bench.sc}</h4>
                <p>{t.model.sc}</p>
                <p className="font-mono text-sm">
                  {`${v(SC_TEST.v)}, ${a(RATED.s / RATED.v1)}, ${w(SC_TEST.p)} → Req = P/I² = ${ohm(sc.req, 2)}, Xeq = √(Z² − R²) = ${ohm(sc.xeq, 2)}`}
                </p>
              </div>
            </div>
          </div>
        )}
        {step === 'use' && (
          <div className="machine-panel">
            <h2>{t.use.title}</h2>
            <p>{t.use.regPlain}</p>
            <div className="machine-formula">
              <p className="machine-eq">VR = (V₂,nl − V₂,fl) / V₂,fl × 100 %</p>
              <p>{t.use.regPf}</p>
            </div>
            <p>{t.use.etaPlain}</p>
            <div className="machine-formula">
              <p className="machine-eq">η = Pout / (Pout + Pcore + Pcu)</p>
              <p className="muted">{t.use.etaMax}</p>
            </div>
            <PerformanceCurves
              circuit={c}
              load={state.load}
              pf={state.pf}
              kind={state.kind}
              onLoad={(load) => set({ load, bench: 'load' })}
              onPf={(pf, kind) => set({ pf, kind, bench: 'load' })}
              labels={t.curves}
              etaAria={t.aria.eta((result.efficiency.eta * 100).toFixed(2), state.load.toFixed(0))}
              regAria={t.aria.reg(pct(result.regulation * 100))}
            />
            <p className="muted">{t.use.more}</p>
          </div>
        )}
      </LearningPath>

      <TryThis steps={trySteps} active={tryActive} onActivate={setTryActive} />
      <LiveRegion text={liveText} />
    </div>
  );
}
