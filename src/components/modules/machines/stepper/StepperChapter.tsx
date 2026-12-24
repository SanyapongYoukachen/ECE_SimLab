'use client';

import { useMemo, useState } from 'react';
import { StepperStateSchema, type StepperState } from '@/lib/state/schemas';
import { decodeStepperState, encodeStepperState } from '@/lib/state/urlState';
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
  currentFraction,
  effectiveStepsPerRev,
  holdingTorque,
  I_RATED,
  loadLagDeg,
  polePairs,
  pullOutTorque,
  sequenceFor,
  stepAngleDeg,
  STEPPER_REF,
  STEPPER_SPR,
  TAU,
  type StepperMode,
} from '@/lib/machines/stepper';
import { CYCLE_SECONDS, useMachineClock } from '../useMachineClock';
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
import { STEPPER_PARTS, StepperScene, shownRate, type StepperPart } from './StepperScene';
import { TorqueAngle } from './TorqueAngle';
import { PhaseCurrent } from './PhaseCurrent';
import { PullOutCurve, tidyRate } from './PullOutCurve';

const DEFAULT_STATE = StepperStateSchema.parse({});
const MODES: readonly StepperMode[] = ['wave', 'full', 'half'];
/** How the drive sequence's coils are named on screen: phase and current direction. */
const COIL_NAME: Readonly<Record<string, string>> = { A: 'A+', B: 'B+', C: 'A−', D: 'B−' };
const mnm = (t: number): string => (t * 1000).toFixed(1);

/**
 * Chapter 4: the stepping motor. A two-phase permanent-magnet motor
 * stepping through its drive sequence, followed along the same path as
 * every chapter: see it step, see why the rotor locks to the energised
 * poles (the torque–angle curve), model a phase as R and L, and use the
 * pull-out curve to find how fast it can step under load.
 */
export function StepperChapter(): React.JSX.Element {
  const m = useMessages().machines;
  const t = m.stepper;
  const reducedMotion = usePrefersReducedMotion();
  const clock = useMachineClock(reducedMotion);
  const [state, setState] = useUrlSyncedState(
    decodeStepperState,
    encodeStepperState,
    DEFAULT_STATE
  );
  const [focus, setFocus] = useState<StepperPart | null>(null);
  const [tryActive, setTryActive] = useState<string | null>(null);
  const [nudge, setNudge] = useState(0);

  const { mode, rate, spr, load } = state;
  const pairs = polePairs(spr);
  const angle = stepAngleDeg(spr, mode);
  const positions = effectiveStepsPerRev(spr, mode);
  const holding = holdingTorque(mode);
  const pullOut = pullOutTorque(rate, mode);
  const lag = useMemo(() => loadLagDeg(load, pullOut, pairs), [load, pullOut, pairs]);
  const losing = lag === null;
  const rpm = (rate * 60) / positions;
  const fraction = currentFraction(rate, mode);
  const slow = rate / shownRate(rate);

  function set(patch: Partial<StepperState>): void {
    setState((prev) => ({ ...prev, ...patch }));
  }

  const liveText = useThrottledValue(
    losing
      ? t.live.losing(mnm(load), mnm(pullOut))
      : t.live.running(String(rate), angle.toFixed(1), rpm.toFixed(1), (lag ?? 0).toFixed(1))
  );

  const parts = STEPPER_PARTS.map((id) => ({ id, name: t.parts[id].name, body: t.parts[id].body }));
  const sceneLabels = useMemo(
    () => ({
      parts: Object.fromEntries(
        STEPPER_PARTS.map((id) => [id, calloutName(t.parts[id].name)])
      ) as Record<StepperPart, string>,
      losing: t.losingShort,
      phaseA: 'A',
      phaseB: 'B',
    }),
    [t]
  );

  const numbers = (
    <>
      <KeyNumber label={t.numbers.stepAngle} value={`${angle.toFixed(1)}°`} />
      <KeyNumber label={t.numbers.speed} value={`${rpm.toFixed(rpm < 10 ? 1 : 0)} rpm`} />
      <KeyNumber
        label={t.numbers.pullOut}
        value={`${mnm(pullOut)} mN·m`}
        color="var(--plot-active)"
      />
      <KeyNumber
        label={t.numbers.lag}
        value={losing ? t.numbers.slipping : `${(lag ?? 0).toFixed(1)}°`}
        warn={losing}
      />
    </>
  );

  const seq = sequenceFor(mode);
  const calc = [
    `${t.calc.rotor(pairs)}: ${t.calc.steps} = 4·Nr = ${spr}${mode === 'half' ? ` (×2 = ${positions})` : ''},  θstep = 360°/${positions} = ${angle.toFixed(2)}°`,
    `${t.calc.sequence}: ${seq.map((s) => s.map((c) => COIL_NAME[c]).join(' ')).join(' → ')}`,
    `n = 60·f_step/${positions} = 60·${rate}/${positions} = ${rpm.toFixed(2)} rpm`,
    `R = ${STEPPER_REF.r} Ω, L = ${STEPPER_REF.l * 1000} mH → τ = L/R = ${(TAU * 1000).toFixed(1)} ms, I = V/R = ${I_RATED.toFixed(1)} A`,
    `t_on = ${mode === 'wave' ? 1 : mode === 'full' ? 2 : 3}/f_step = ${((1000 * (mode === 'wave' ? 1 : mode === 'full' ? 2 : 3)) / rate).toFixed(2)} ms → i_mean/I = ${fraction.toFixed(3)}`,
    `Th = ${mnm(holding)} mN·m,  T_pull-out = Th·i_mean/I = ${mnm(pullOut)} mN·m,  load = ${mnm(load)} mN·m`,
    losing
      ? t.calc.losing
      : `lag = asin(TL/T_pull-out)/Nr = asin(${(load / pullOut).toFixed(3)})/${pairs} = ${(lag ?? 0).toFixed(2)}°`,
  ];

  const tryValues: Readonly<Record<string, Partial<StepperState>>> = {
    oneStep: { rate: 1, mode: 'full', spr: 20, load: 0, dir: 'cw', step: 'see' },
    halfStep: { rate: 1, mode: 'half', spr: 20, load: 0, dir: 'cw', step: 'see' },
    loadLag: { rate: 1, mode: 'full', spr: 20, load: 0.03, dir: 'cw', step: 'why' },
    speedUp: { rate: 1000, mode: 'full', spr: 20, load: 0.03, step: 'use' },
    wave: { rate: 200, mode: 'wave', spr: 20, load: 0.03, step: 'use' },
  };
  const trySteps: TryStep[] = (['oneStep', 'halfStep', 'loadLag', 'speedUp', 'wave'] as const).map(
    (id) => ({
      id,
      title: t.try[id].title,
      look: t.try[id].look,
      why: t.try[id].why,
      apply: () => {
        logEvent('machines', 'try_this', { chapter: 'stepper', id });
        setState((prev) => ({ ...prev, ...tryValues[id] }));
      },
    })
  );
  const activeIndex = trySteps.findIndex((s) => s.id === tryActive);
  // One step at the rate it is drawn, as a clock angle.
  const oneStep = (2 * Math.PI) / CYCLE_SECONDS / shownRate(rate);

  const hero = (
    <div className="flex flex-col gap-2">
      <div className="machine-hero-head">
        <h2>{t.machineTitle(spr, 2 * pairs)}</h2>
        <span className="font-mono">
          {reducedMotion ? m.stillFrame : slow > 1.01 ? m.slowMotion(slow.toFixed(0)) : t.realTime}
        </span>
      </div>
      <StepperScene
        mode={mode}
        rate={rate}
        stepsPerRev={spr}
        dir={state.dir}
        lagDeg={lag}
        current={fraction}
        nudgeDeg={nudge}
        focus={focus}
        onFocus={setFocus}
        clock={clock}
        labels={sceneLabels}
        ariaLabel={t.aria.scene(spr, t.modes[mode], String(rate), angle.toFixed(1), losing)}
      />
      <div className="machine-hero-foot">
        <PlayPauseButton
          playing={clock.playing && !reducedMotion}
          onToggle={clock.toggle}
          disabled={reducedMotion}
        />
        <button
          type="button"
          className="machine-btn button-secondary"
          onClick={() => clock.step(-oneStep)}
        >
          {t.controls.stepBack}
        </button>
        <button
          type="button"
          className="machine-btn button-secondary"
          onClick={() => clock.step(oneStep)}
        >
          {t.controls.stepForward}
        </button>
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
      {losing && (
        <p className="machine-warn">
          {load > holding
            ? t.warn.overHolding(mnm(holding))
            : t.warn.losing(mnm(pullOut), String(rate))}
        </p>
      )}
      <SegmentedControl
        label={t.controls.mode}
        value={mode}
        onChange={(v) => set({ mode: v })}
        options={MODES.map((v) => ({ value: v, label: t.modes[v] }))}
      />
      <Slider
        id="st-rate"
        label={t.controls.rate}
        value={Math.log10(rate)}
        min={0}
        max={Math.log10(2000)}
        step={0.01}
        formatValue={() => `${rate} /s`}
        onChange={(v) => set({ rate: tidyRate(10 ** v) })}
      />
      <Slider
        id="st-load"
        label={t.controls.load}
        value={Math.round(load * 1000)}
        min={0}
        max={80}
        step={1}
        formatValue={(x) => `${x} mN·m`}
        onChange={(x) => set({ load: x / 1000 })}
      />
      <SegmentedControl
        label={t.controls.dir}
        value={state.dir}
        onChange={(dir) => set({ dir })}
        options={[
          { value: 'cw', label: t.controls.cw },
          { value: 'ccw', label: t.controls.ccw },
        ]}
      />
      <SegmentedControl
        label={t.controls.spr}
        value={String(spr) as '4' | '20' | '36'}
        onChange={(v) => set({ spr: Number(v) as 4 | 20 | 36 })}
        options={STEPPER_SPR.map((n) => ({
          value: String(n) as '4' | '20' | '36',
          label: t.controls.sprOption(n, (360 / n).toFixed(0)),
        }))}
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
          logEvent('machines', 'path_step', { chapter: 'stepper', step: s });
          set({ step: s });
        }}
      >
        {step === 'see' && (
          <div className="machine-panel">
            <h2>{t.see.title}</h2>
            <p>{t.see.intro}</p>
            <PartList parts={parts} focus={focus} onFocus={setFocus} />
            <p className="muted">{t.see.watch}</p>
            <h3>{t.see.sequenceTitle}</h3>
            <p>{t.see.sequence}</p>
            <ol className="machine-sequence" aria-label={t.see.sequenceTitle}>
              {seq.map((s, k) => (
                <li key={k}>
                  <span className="font-mono">{s.map((c) => COIL_NAME[c]).join(' ')}</span>
                </li>
              ))}
            </ol>
            <p className="muted text-sm">{t.see.sequenceNote(t.modes[mode], angle.toFixed(1))}</p>
          </div>
        )}
        {step === 'why' && (
          <div className="machine-panel">
            <h2>{t.why.title}</h2>
            <p>{t.why.attract}</p>
            <p>{t.why.curve}</p>
            <div className="machine-card">
              <TorqueAngle
                holding={pullOut}
                pairs={pairs}
                load={load}
                restDeg={lag === null ? null : -lag}
                nudgeDeg={nudge}
                onNudge={setNudge}
                labels={t.torqueAngle}
                ariaLabel={t.aria.torqueAngle(mnm(pullOut), mnm(load))}
              />
            </div>
            <div className="machine-formula">
              <p className="machine-eq">T = −Th · sin(Nr · θe)</p>
              <dl>
                {(['T', 'Th', 'Nr', 'theta'] as const).map((k) => (
                  <div key={k}>
                    <dt>{t.why.defs[k][0]}</dt>
                    <dd>{t.why.defs[k][1]}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p>{t.why.step}</p>
            <div className="machine-formula">
              <p className="machine-eq">θstep = 360° / (4 · Nr)</p>
              <p className="font-mono text-sm">{t.why.now(pairs, spr, angle.toFixed(1))}</p>
            </div>
          </div>
        )}
        {step === 'model' && (
          <div className="machine-panel">
            <h2>{t.model.title}</h2>
            <p>{t.model.intro}</p>
            <div className="machine-card">
              <PhaseCurrent
                rate={rate}
                mode={mode}
                labels={t.phase}
                ariaLabel={t.aria.phase(String(rate), (fraction * 100).toFixed(0))}
              />
            </div>
            <div className="machine-formula">
              <p className="machine-eq">i(t) = (V/R) · (1 − e^(−t/τ)), τ = L/R</p>
              <p className="font-mono text-sm">
                {t.model.now(String(rate), (fraction * 100).toFixed(0))}
              </p>
            </div>
            <p>{t.model.torque}</p>
            <p>{t.model.driver}</p>
          </div>
        )}
        {step === 'use' && (
          <div className="machine-panel">
            <h2>{t.use.title}</h2>
            <p>{t.use.curve}</p>
            <div className="machine-card">
              <PullOutCurve
                mode={mode}
                rate={rate}
                load={load}
                onChange={(r, l) => set({ rate: r, load: l })}
                labels={{ ...t.pullOut, modes: t.modes }}
                ariaLabel={t.aria.pullOut(String(rate), mnm(load), mnm(pullOut))}
              />
            </div>
            <h3>{t.use.modesTitle}</h3>
            <p>{t.use.modes}</p>
            <h3>{t.use.openLoopTitle}</h3>
            <p>{t.use.openLoop}</p>
            <p>{t.use.compare}</p>
          </div>
        )}
      </LearningPath>
      <TryThis steps={trySteps} active={tryActive} onActivate={setTryActive} />
      <LiveRegion text={liveText} />
    </div>
  );
}
