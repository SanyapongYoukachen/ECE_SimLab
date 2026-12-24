'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { InductionStateSchema, type InductionState } from '@/lib/state/schemas';
import { decodeInductionState, encodeInductionState } from '@/lib/state/urlState';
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
  F_BASE,
  operatingPoint,
  paramsFor,
  REFERENCE,
  starting,
  vfVoltage,
} from '@/lib/machines/induction';
import { slowMotionFactor, useMachineClock } from '../useMachineClock';
import {
  Calculations,
  calloutName,
  KeyNumber,
  LearningPath,
  MachineStage,
  PartList,
  TryCallout,
  TryThis,
  type TryStep,
} from '../ChapterParts';
import { INDUCTION_PARTS, InductionScene, RIDE_SLOW, type InductionPart } from './InductionScene';
import { FieldBuilder } from './FieldBuilder';
import { InductionCircuit } from './InductionCircuit';
import { PowerFlow } from './PowerFlow';
import { TorqueSpeedCurve } from './TorqueSpeedCurve';
import { StartingPanel } from './StartingPanel';

const DEFAULT_STATE = InductionStateSchema.parse({});
const POLES = [2, 4, 6, 8] as const;
const RATED_TORQUE = 76.48;

/** Fixed decimals, with a true minus sign and no "−0.00". */
const fix = (x: number, d: number): string =>
  (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const kw = (w: number): string => `${fix(w / 1000, 2)} kW`;

/**
 * Chapter 2: the induction motor. A squirrel-cage motor on the bench,
 * followed along the same path as every chapter: see it, see why a
 * rotating field drags the rotor round, model it as a transformer with a
 * turning secondary, and use the torque–speed curve.
 */
export function InductionChapter(): React.JSX.Element {
  const m = useMessages().machines;
  const t = m.induction;
  const reducedMotion = usePrefersReducedMotion();
  const clock = useMachineClock(reducedMotion);
  const [state, setState] = useUrlSyncedState(
    decodeInductionState,
    encodeInductionState,
    DEFAULT_STATE
  );
  const [focus, setFocus] = useState<InductionPart | null>(null);
  const [tryActive, setTryActive] = useState<string | null>(null);

  const vLine = state.drive === 'vf' ? vfVoltage(state.f) : state.v;
  const params = useMemo(
    () => paramsFor({ vLine, f: state.f, poles: state.poles, r2: state.r2 }),
    [vLine, state.f, state.poles, state.r2]
  );
  const ghost = useMemo(
    () =>
      Math.abs(state.r2 - REFERENCE.r2) > 1e-9
        ? paramsFor({ vLine, f: state.f, poles: state.poles, r2: REFERENCE.r2 })
        : null,
    [vLine, state.f, state.poles, state.r2]
  );
  const op = useMemo(() => operatingPoint(params, state.tl), [params, state.tl]);
  const p = op.point;
  const starts = useMemo(() => starting(params, state.soft / 100), [params, state.soft]);
  // Full load: the torque that gives the reference 4 % slip.
  const rated = useMemo(() => operatingPoint(params, RATED_TORQUE).point, [params]);
  const generating = p.pAg < 0;
  const psi = Math.atan2(p.s * params.x2, params.r2);
  const phasesOn: readonly [boolean, boolean, boolean] = [
    state.phases.includes('a'),
    state.phases.includes('b'),
    state.phases.includes('c'),
  ];

  function set(patch: Partial<InductionState>): void {
    setState((prev) => ({ ...prev, ...patch }));
  }

  const liveText = useThrottledValue(
    op.stalled
      ? t.live.stalled(p.i1.toFixed(1))
      : t.live.running(p.n.toFixed(0), fix(p.s * 100, 1), p.i1.toFixed(1), p.torque.toFixed(1))
  );

  const parts = INDUCTION_PARTS.map((id) => ({
    id,
    name: t.parts[id].name,
    body: t.parts[id].body,
  }));
  const sceneLabels = useMemo(
    () => ({
      parts: Object.fromEntries(
        INDUCTION_PARTS.map((id) => [id, calloutName(t.parts[id].name)])
      ) as Record<InductionPart, string>,
      rideNote: t.rideNote,
      stalled: t.stalledShort,
    }),
    [t]
  );

  const numbers = op.stalled ? (
    <>
      <KeyNumber label={t.numbers.speed} value="0 rpm" />
      <KeyNumber label={t.numbers.slip} value="100 %" />
      <KeyNumber
        label={t.numbers.current}
        value={`${p.i1.toFixed(1)} A`}
        color="var(--plot-output)"
        warn
      />
      <KeyNumber
        label={t.numbers.torque}
        value={`${p.torque.toFixed(1)} N·m`}
        color="var(--plot-active)"
      />
    </>
  ) : generating ? (
    <>
      <KeyNumber label={t.numbers.speed} value={`${p.n.toFixed(0)} rpm`} />
      <KeyNumber label={t.numbers.slip} value={`${fix(p.s * 100, 2)} %`} />
      <KeyNumber label={t.numbers.airGap} value={kw(p.pAg)} color="var(--plot-flux)" />
      <KeyNumber
        label={t.numbers.reactive}
        value={`${fix(p.qIn / 1000, 2)} kvar`}
        color="var(--plot-input)"
      />
    </>
  ) : (
    <>
      <KeyNumber label={t.numbers.speed} value={`${p.n.toFixed(0)} rpm`} />
      <KeyNumber label={t.numbers.slip} value={`${fix(p.s * 100, 2)} %`} />
      <KeyNumber
        label={t.numbers.current}
        value={`${p.i1.toFixed(2)} A`}
        color="var(--plot-output)"
      />
      <KeyNumber
        label={t.numbers.torque}
        value={`${fix(p.torque, 1)} N·m`}
        color="var(--plot-active)"
      />
    </>
  );

  const calc = [
    `ns = 120·f/P = 120·${state.f}/${state.poles} = ${p.nSync.toFixed(0)} rpm,  V = ${vLine.toFixed(0)} V line (${(vLine / Math.sqrt(3)).toFixed(1)} V phase)`,
    `X1 = ${params.x1.toFixed(3)} Ω, X2' = ${params.x2.toFixed(3)} Ω, Xm = ${params.xm.toFixed(2)} Ω  (reactances ∝ f)`,
    `s = ${fix(p.s, 5)},  n = ns·(1 − s) = ${p.n.toFixed(1)} rpm,  fr = s·f = ${fix(p.rotorFreq, 2)} Hz`,
    `I1 = ${p.i1.toFixed(2)} A,  I2' = ${p.i2.toFixed(2)} A,  pf = ${p.pf.toFixed(3)}`,
    `Pin = ${kw(p.pIn)},  Q = ${fix(p.qIn / 1000, 2)} kvar,  Pscu = 3·I1²·R1 = ${kw(p.pScu)}`,
    `Pag = 3·I2'²·R2'/s = ${kw(p.pAg)},  Prcu = s·Pag = ${kw(p.pRcu)},  Pconv = (1 − s)·Pag = ${kw(p.pConv)}`,
    `T = Pag/ωs = ${fix(p.torque, 2)} N·m,  η = Pconv/Pin = ${p.pIn > 0 && p.pConv > 0 ? ((p.pConv / p.pIn) * 100).toFixed(1) : '—'} %`,
    `breakdown: s = ${op.breakdown.s.toFixed(3)}, T = ${op.breakdown.torque.toFixed(1)} N·m;  start: ${starts.dol.iLine.toFixed(1)} A, ${starts.dol.torque.toFixed(1)} N·m`,
  ];

  const tryValues: Readonly<Record<string, Partial<InductionState>>> = {
    noLoad: { tl: 0, view: 'field', step: 'why', f: 50, drive: 'vf', poles: 4, r2: 0.4 },
    loadUp: { tl: 150, view: 'stator', step: 'see', f: 50, drive: 'vf', poles: 4, r2: 0.4 },
    rotorR: { tl: 76.48, r2: 0.8, step: 'use', f: 50, drive: 'vf', poles: 4 },
    starDelta: {
      tl: 76.48,
      r2: 0.4,
      start: 'stardelta',
      step: 'use',
      f: 50,
      drive: 'vf',
      poles: 4,
    },
    generate: { tl: -91.75, r2: 0.4, step: 'model', f: 50, drive: 'vf', poles: 4, view: 'stator' },
  };
  const trySteps: TryStep[] = (
    ['noLoad', 'loadUp', 'rotorR', 'starDelta', 'generate'] as const
  ).map((id) => ({
    id,
    title: t.try[id].title,
    look: t.try[id].look,
    why: t.try[id].why,
    apply: () => {
      logEvent('machines', 'try_this', { chapter: 'induction', id });
      setState((prev) => ({ ...prev, ...tryValues[id] }));
    },
  }));
  const activeIndex = trySteps.findIndex((s) => s.id === tryActive);

  const ride = state.view === 'field';
  const hero = (
    <div className="flex flex-col gap-2">
      <div className="machine-hero-head">
        <h2>{t.machineTitle(state.poles)}</h2>
        <span className="font-mono">
          {reducedMotion
            ? m.stillFrame
            : ride
              ? t.rideSlow(String(RIDE_SLOW))
              : m.slowMotion(slowMotionFactor(state.f).toFixed(0))}
        </span>
      </div>
      <InductionScene
        op={op}
        poles={state.poles}
        f={state.f}
        view={state.view}
        psi={psi}
        focus={focus}
        onFocus={setFocus}
        clock={clock}
        labels={sceneLabels}
        ariaLabel={t.aria.scene(
          state.poles,
          p.n.toFixed(0),
          fix(p.s * 100, 1),
          p.i1.toFixed(1),
          fix(p.torque, 1)
        )}
      />
      <div className="machine-hero-foot">
        <PlayPauseButton
          playing={clock.playing && !reducedMotion}
          onToggle={clock.toggle}
          disabled={reducedMotion}
        />
        <SegmentedControl
          label={t.controls.view.label}
          value={state.view}
          onChange={(view) => set({ view })}
          options={[
            { value: 'stator', label: t.controls.view.stator },
            { value: 'field', label: t.controls.view.field },
          ]}
        />
      </div>
    </div>
  );

  const controls = (
    <>
      {activeIndex >= 0 && (
        <TryCallout
          step={trySteps[activeIndex]}
          index={activeIndex}
          onClose={() => setTryActive(null)}
        />
      )}
      <div className="machine-numbers">{numbers}</div>
      {op.stalled && (
        <p className="machine-warn">{t.warnStalled(op.breakdown.torque.toFixed(1))}</p>
      )}
      {op.overspeed && <p className="machine-warn">{t.warnOverspeed}</p>}
      {state.drive === 'vf' && state.f > F_BASE && (
        <p className="machine-warn">{t.warnFieldWeak}</p>
      )}
      <Slider
        id="im-tl"
        label={t.controls.load}
        value={state.tl}
        min={-150}
        max={200}
        step={0.5}
        formatValue={(x) => `${x.toFixed(1)} N·m`}
        onChange={(tl) => set({ tl })}
      />
      <Slider
        id="im-f"
        label={t.controls.f}
        value={state.f}
        min={10}
        max={75}
        step={1}
        formatValue={(x) => `${x} Hz`}
        onChange={(f) => set({ f })}
      />
      <SegmentedControl
        label={t.controls.drive.label}
        value={state.drive}
        onChange={(drive) => set({ drive })}
        options={[
          { value: 'vf', label: t.controls.drive.vf },
          { value: 'fixed', label: t.controls.drive.fixed },
        ]}
      />
      {state.drive === 'fixed' ? (
        <Slider
          id="im-v"
          label={t.controls.v}
          value={state.v}
          min={100}
          max={415}
          step={5}
          formatValue={(x) => `${x} V`}
          onChange={(v) => set({ v })}
        />
      ) : (
        <p className="muted text-sm">{t.controls.vfNote(vLine.toFixed(0))}</p>
      )}
      <SegmentedControl
        label={t.controls.poles}
        value={String(state.poles) as '2' | '4' | '6' | '8'}
        onChange={(v) => set({ poles: Number(v) as 2 | 4 | 6 | 8 })}
        options={POLES.map((n) => ({
          value: String(n) as '2' | '4' | '6' | '8',
          label: t.controls.polesOption(n),
        }))}
      />
      <Slider
        id="im-r2"
        label={t.controls.r2}
        value={state.r2}
        min={0.1}
        max={2}
        step={0.05}
        formatValue={(x) => `${x.toFixed(2)} Ω`}
        onChange={(r2) => set({ r2: Math.round(r2 * 100) / 100 })}
      />
      <Calculations lines={calc} />
    </>
  );

  const step = state.step;
  return (
    <div className="machine-chapter">
      <MachineStage hero={hero} controls={controls} />
      <LearningPath
        step={step}
        onStep={(s) => {
          logEvent('machines', 'path_step', { chapter: 'induction', step: s });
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
            <p>{t.why.field}</p>
            <div className="machine-card">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label={t.why.phasesLabel}
              >
                {(['a', 'b', 'c'] as const).map((ph, k) => (
                  <button
                    key={ph}
                    type="button"
                    className="machine-btn button-secondary"
                    aria-pressed={phasesOn[k]}
                    onClick={() => {
                      const next = phasesOn.map((v, j) => (j === k ? !v : v));
                      set({
                        phases: (['a', 'b', 'c'] as const).filter((_, j) => next[j]).join(''),
                      });
                    }}
                  >
                    {t.why.phase(ph.toUpperCase(), phasesOn[k])}
                  </button>
                ))}
              </div>
              <FieldBuilder
                on={phasesOn}
                clock={clock}
                labels={t.builder}
                ariaLabel={t.aria.builder(state.phases.toUpperCase().split('').join(', ') || '—')}
              />
              <p className="text-sm">
                {phasesOn.filter(Boolean).length === 3 ? t.why.three : t.why.fewer}
              </p>
            </div>
            <div className="machine-formula">
              <p className="machine-eq">ns = 120 · f / P</p>
              <dl>
                {(['ns', 'f', 'P'] as const).map((k) => (
                  <div key={k}>
                    <dt>{t.why.defs[k][0]}</dt>
                    <dd>{t.why.defs[k][1]}</dd>
                  </div>
                ))}
              </dl>
              <p className="font-mono text-sm">
                {t.why.nowNs(state.f, state.poles, p.nSync.toFixed(0))}
              </p>
            </div>
            <p>{t.why.slip}</p>
            <div className="machine-formula">
              <p className="machine-eq">s = (ns − n) / ns, fr = s · f</p>
              <p className="font-mono text-sm">
                {t.why.nowSlip(
                  p.nSync.toFixed(0),
                  p.n.toFixed(0),
                  fix(p.s * 100, 2),
                  fix(p.rotorFreq, 2)
                )}
              </p>
            </div>
            <p>{t.why.noSlip}</p>
          </div>
        )}
        {step === 'model' && (
          <div className="machine-panel">
            <h2>{t.model.title}</h2>
            <p>
              {t.model.intro}{' '}
              <Link href="/machines/transformer" className="underline">
                {t.model.transformerLink}
              </Link>
            </p>
            <p>{t.model.split}</p>
            <div className="machine-card">
              <InductionCircuit
                params={params}
                s={op.stalled ? 1 : p.s}
                focus={focus}
                onFocus={setFocus}
                caption={t.model.caption}
                ariaLabel={t.aria.circuit(fix(p.s, 3))}
              />
            </div>
            <ul className="machine-elements">
              {(['winding', 'field', 'cage', 'shaft'] as const).map((k) => (
                <li key={k}>
                  <button
                    type="button"
                    onMouseEnter={() => setFocus(k)}
                    onMouseLeave={() => setFocus(null)}
                    onFocus={() => setFocus(k)}
                    onBlur={() => setFocus(null)}
                  >
                    <strong>{t.model.elements[k].name}</strong> {t.model.elements[k].body}
                  </button>
                </li>
              ))}
            </ul>
            <h3>{t.model.flowTitle}</h3>
            <p>{t.model.flow}</p>
            <div className="machine-card">
              <PowerFlow
                point={p}
                clock={clock}
                labels={t.flow}
                ariaLabel={t.aria.flow(kw(p.pIn), kw(p.pAg), kw(p.pConv))}
              />
            </div>
            <div className="machine-formula">
              <p className="machine-eq">Pag : Prcu : Pconv = 1 : s : (1 − s)</p>
              <p className="font-mono text-sm">Pag = 3·I₂′²·R₂′/s, T = Pag / ωs</p>
            </div>
          </div>
        )}
        {step === 'use' && (
          <div className="machine-panel">
            <h2>{t.use.title}</h2>
            <p>{t.use.curve}</p>
            <div className="machine-card">
              <TorqueSpeedCurve
                params={params}
                ghost={ghost}
                op={op}
                loadTorque={state.tl}
                onLoad={(tl) => set({ tl })}
                labels={t.curve}
                ariaLabel={t.aria.curve(
                  p.n.toFixed(0),
                  fix(p.torque, 1),
                  op.breakdown.torque.toFixed(1)
                )}
              />
            </div>
            <p>{t.use.rotorR}</p>
            <h3>{t.use.startTitle}</h3>
            <p>{t.use.start}</p>
            <div className="machine-card">
              <StartingPanel
                method={state.start}
                soft={state.soft}
                onMethod={(start) => set({ start })}
                onSoft={(soft) => set({ soft })}
                starts={starts}
                runningCurrent={rated.i1}
                loadTorque={state.tl}
                labels={t.starting}
              />
            </div>
            <h3>{t.use.vfTitle}</h3>
            <p>{t.use.vf}</p>
            <div className="machine-formula">
              <p className="machine-eq">
                V / f = {(REFERENCE.vLine / F_BASE).toFixed(1)} V/Hz (f ≤ 50 Hz)
              </p>
            </div>
            <h3>{t.use.regionsTitle}</h3>
            <p>{t.use.regions}</p>
          </div>
        )}
      </LearningPath>
      <TryThis steps={trySteps} active={tryActive} onActivate={setTryActive} />
      <LiveRegion text={liveText} />
    </div>
  );
}
