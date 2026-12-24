'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { SynchronousStateSchema, type SynchronousState } from '@/lib/state/schemas';
import { decodeSynchronousState, encodeSynchronousState } from '@/lib/state/urlState';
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
  operate,
  operateSalient,
  pullOut,
  solveAt,
  solveSalientAt,
  SYNC_REF,
  syncSpeed,
} from '@/lib/machines/synchronous';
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
import { POLES, SYNC_PARTS, SyncScene, type SyncPart } from './SyncScene';
import { curveOptions, PowerAngle } from './PowerAngle';
import { SpringView } from './SpringView';
import { E_RANGE, PhasorDiagram } from './PhasorDiagram';
import { SyncCircuit } from './SyncCircuit';
import { VCurves } from './VCurves';
import { GridSync } from './GridSync';

const DEFAULT_STATE = SynchronousStateSchema.parse({});

/** Fixed decimals, with a true minus sign and no "−0.00". */
const fix = (x: number, d: number): string =>
  (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const signed = (x: number, d: number): string => (x > 0.5 * 10 ** -d ? '+' : '') + fix(x, d);

/**
 * Chapter 4: the synchronous machine. A three-phase stator like the
 * induction motor's, with a DC-excited rotor that locks to the rotating
 * field. Followed along the usual path: see it, see why the two fields
 * hold together like a spring, model it with E = V + jXs·I, and use it:
 * excitation sets reactive power (the V-curves), and a lamp panel to put
 * the machine on the grid.
 */
export function SynchronousChapter(): React.JSX.Element {
  const m = useMessages().machines;
  const t = m.synchronous;
  const reducedMotion = usePrefersReducedMotion();
  const clock = useMachineClock(reducedMotion);
  const [state, setState] = useUrlSyncedState(
    decodeSynchronousState,
    encodeSynchronousState,
    DEFAULT_STATE
  );
  const [focus, setFocus] = useState<SyncPart | null>(null);
  const [tryActive, setTryActive] = useState<string | null>(null);

  const salient = state.rotor === 'salient';
  const op = useMemo(
    () =>
      salient ? operateSalient({ p: state.p, e: state.e }) : operate({ p: state.p, e: state.e }),
    [salient, state.p, state.e]
  );
  const curve = useMemo(() => curveOptions(state.e, state.rotor), [state.e, state.rotor]);
  const peak = useMemo(() => pullOut(curve), [curve]);
  const poles = POLES[state.rotor];
  const rpm = syncSpeed(SYNC_REF.f, poles);
  const motoring = state.p < 0;

  function set(patch: Partial<SynchronousState>): void {
    setState((prev) => ({ ...prev, ...patch }));
  }

  /** From a dragged E tip: keep δ on the stable side, and take P from it. */
  function setFromPhasor(e: number, deltaDeg: number): void {
    const lim = pullOut(curveOptions(e, state.rotor)).deltaDeg - 0.5;
    const d = Math.max(-lim, Math.min(lim, deltaDeg));
    const sp = salient ? solveSalientAt(e, d) : solveAt(e, d);
    set({ e, p: Math.max(-1.5, Math.min(1.5, Math.round(sp.p * 100) / 100)) });
  }

  const pfText = (pf: number, kind: 'lag' | 'lead' | 'unity'): string =>
    kind === 'unity' ? `${pf.toFixed(2)} (${t.pf.unity})` : `${pf.toFixed(2)} ${t.pf[kind]}`;

  const liveText = useThrottledValue(
    op.synchronous
      ? t.live.running(
          fix(op.deltaDeg, 1),
          op.i.toFixed(2),
          pfText(op.pf, op.pfType),
          signed(op.q, 2)
        )
      : t.live.lost(peak.pMax.toFixed(2))
  );

  const parts = SYNC_PARTS.map((id) => ({ id, name: t.parts[id].name, body: t.parts[id].body }));
  const sceneLabels = useMemo(
    () => ({
      parts: Object.fromEntries(
        SYNC_PARTS.map((id) => [id, calloutName(t.parts[id].name)])
      ) as Record<SyncPart, string>,
      statorField: t.scene.statorField,
      rotorField: t.scene.rotorField,
      delta: t.scene.delta,
      losing: t.scene.losing,
      speed: op.synchronous ? t.scene.speed(rpm.toFixed(0)) : t.scene.slipSpeed,
      inset: t.scene.inset,
    }),
    [t, rpm, op.synchronous]
  );

  const numbers = op.synchronous ? (
    <>
      <KeyNumber label={t.numbers.delta} value={`${fix(op.deltaDeg, 1)}°`} />
      <KeyNumber
        label={t.numbers.current}
        value={`${op.i.toFixed(2)} pu`}
        color="var(--plot-output)"
      />
      <KeyNumber label={t.numbers.pf} value={pfText(op.pf, op.pfType)} />
      <KeyNumber
        label={t.numbers.reactive}
        value={`${signed(op.q, 2)} pu`}
        color="var(--plot-input)"
      />
    </>
  ) : (
    <>
      <KeyNumber label={t.numbers.delta} value={t.numbers.slipping} warn />
      <KeyNumber label={t.numbers.shaft} value={`${fix(state.p, 2)} pu`} />
      <KeyNumber label={t.numbers.pMax} value={`${peak.pMax.toFixed(2)} pu`} warn />
      <KeyNumber label={t.numbers.field} value={`${state.e.toFixed(2)} pu`} />
    </>
  );

  const calc = op.synchronous
    ? [
        `ns = 120·f/P = 120·${SYNC_REF.f}/${poles} = ${rpm.toFixed(0)} rpm;  1 pu = ${SYNC_REF.vPhase} V phase (${SYNC_REF.vLine} V line)`,
        salient
          ? `Xd = ${SYNC_REF.xd} pu, Xq = ${SYNC_REF.xq} pu, Ra ≈ 0`
          : `Xs = ${SYNC_REF.xs} pu, Ra ≈ 0`,
        `E = ${op.e.toFixed(3)} ∠ ${fix(op.deltaDeg, 2)}°,  V = 1 ∠ 0°`,
        `I = ${op.i.toFixed(3)} ∠ ${fix((Math.atan2(op.I.im, op.I.re) * 180) / Math.PI, 2)}° pu`,
        salient
          ? `P = EV/Xd·sin δ + V²/2·(1/Xq − 1/Xd)·sin 2δ = ${fix(op.p, 3)} pu`
          : `P = EV/Xs·sin δ = ${op.e.toFixed(2)}·1/${SYNC_REF.xs}·sin ${fix(op.deltaDeg, 1)}° = ${fix(op.p, 3)} pu`,
        `Q = ${fix(op.q, 3)} pu,  pf = ${op.pf.toFixed(3)} ${op.pfType}`,
        `Pmax = ${peak.pMax.toFixed(3)} pu at δ = ${peak.deltaDeg.toFixed(1)}°`,
      ]
    : [
        `P = ${fix(state.p, 2)} pu > Pmax = ${peak.pMax.toFixed(3)} pu (δ = ${peak.deltaDeg.toFixed(1)}°)`,
      ];

  const tryValues: Readonly<Record<string, Partial<SynchronousState>>> = {
    loadUp: { p: 1.0, e: 1.5, rotor: 'round', step: 'why' },
    pullOut: { p: 1.3, e: 1.5, rotor: 'round', step: 'why' },
    overExcite: { p: 0.8, e: 1.97, rotor: 'round', step: 'model' },
    underExcite: { p: 0.8, e: 1.0, rotor: 'round', step: 'use' },
    synchronise: { gv: 220, gf: 50.05, seq: 'abc', step: 'use' },
  };
  const trySteps: TryStep[] = (
    ['loadUp', 'pullOut', 'overExcite', 'underExcite', 'synchronise'] as const
  ).map((id) => ({
    id,
    title: t.try[id].title,
    look: t.try[id].look,
    why: t.try[id].why,
    apply: () => {
      logEvent('machines', 'try_this', { chapter: 'synchronous', id });
      setState((prev) => ({ ...prev, ...tryValues[id] }));
    },
  }));
  const activeIndex = trySteps.findIndex((s) => s.id === tryActive);

  const hero = (
    <div className="flex flex-col gap-2">
      <div className="machine-hero-head">
        <h2>{t.machineTitle(state.rotor, poles, rpm.toFixed(0), motoring)}</h2>
        <span className="font-mono">
          {reducedMotion ? m.stillFrame : m.slowMotion(slowMotionFactor(SYNC_REF.f).toFixed(0))}
        </span>
      </div>
      <SyncScene
        op={op}
        rotor={state.rotor}
        field={state.e / E_RANGE.max}
        focus={focus}
        onFocus={setFocus}
        clock={clock}
        labels={sceneLabels}
        ariaLabel={
          op.synchronous
            ? t.aria.scene(t.rotorNames[state.rotor], rpm.toFixed(0), fix(op.deltaDeg, 1))
            : t.aria.sceneLost
        }
      />
      <div className="machine-hero-foot">
        <PlayPauseButton
          playing={clock.playing && !reducedMotion}
          onToggle={clock.toggle}
          disabled={reducedMotion}
        />
        <SegmentedControl
          label={t.controls.rotor}
          value={state.rotor}
          onChange={(rotor) => set({ rotor })}
          options={[
            { value: 'round', label: t.rotorNames.round },
            { value: 'salient', label: t.rotorNames.salient },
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
      {!op.synchronous && <p className="machine-warn">{t.warnLost(peak.pMax.toFixed(2))}</p>}
      {op.synchronous && Math.abs(op.deltaDeg) > 60 && (
        <p className="machine-warn">{t.warnNearLimit(peak.deltaDeg.toFixed(0))}</p>
      )}
      <Slider
        id="sm-p"
        label={t.controls.p}
        value={state.p}
        min={-1.5}
        max={1.5}
        step={0.01}
        formatValue={(x) => `${fix(x, 2)} pu`}
        onChange={(p) => set({ p: Math.round(p * 100) / 100 })}
      />
      <p className="muted text-sm">{motoring ? t.controls.pMotor : t.controls.pGen}</p>
      <Slider
        id="sm-e"
        label={t.controls.e}
        value={state.e}
        min={E_RANGE.min}
        max={E_RANGE.max}
        step={0.01}
        formatValue={(x) => `${x.toFixed(2)} pu`}
        onChange={(e) => set({ e: Math.round(e * 100) / 100 })}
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
          logEvent('machines', 'path_step', { chapter: 'synchronous', step: s });
          set({ step: s });
        }}
      >
        {step === 'see' && (
          <div className="machine-panel">
            <h2>{t.see.title}</h2>
            <p className="muted">
              {t.see.before}{' '}
              <Link href="/ac/generator" className="underline">
                {t.see.generatorLink}
              </Link>
              {t.see.and}
              <Link href="/ac/three-phase" className="underline">
                {t.see.threePhaseLink}
              </Link>
              .
            </p>
            <p>{t.see.intro}</p>
            <PartList parts={parts} focus={focus} onFocus={setFocus} />
            <p>{t.see.rings}</p>
            <p className="muted">{t.see.watch}</p>
          </div>
        )}
        {step === 'why' && (
          <div className="machine-panel">
            <h2>{t.why.title}</h2>
            <p>{t.why.lock}</p>
            <div className="machine-card">
              <SpringView
                delta={op.synchronous ? op.deltaDeg : null}
                p={state.p}
                pMax={peak.pMax}
                labels={t.spring}
                ariaLabel={t.aria.spring(
                  op.synchronous ? fix(op.deltaDeg, 1) : '—',
                  fix(state.p, 2)
                )}
              />
            </div>
            <div className="machine-formula">
              <p className="machine-eq">P = (E · V / Xs) · sin δ</p>
              <dl>
                {(['P', 'E', 'V', 'Xs', 'δ'] as const).map((k) => (
                  <div key={k}>
                    <dt>{t.why.defs[k][0]}</dt>
                    <dd>{t.why.defs[k][1]}</dd>
                  </div>
                ))}
              </dl>
              <p className="font-mono text-sm">
                {op.synchronous
                  ? t.why.now(state.e.toFixed(2), fix(op.deltaDeg, 1), fix(op.p, 2))
                  : t.why.nowLost(state.e.toFixed(2), peak.pMax.toFixed(2))}
              </p>
            </div>
            <div className="machine-card">
              <PowerAngle
                e={state.e}
                p={state.p}
                rotor={state.rotor}
                delta={op.synchronous ? op.deltaDeg : null}
                onPower={(p) => set({ p })}
                labels={t.curve}
                ariaLabel={t.aria.curve(peak.pMax.toFixed(2), fix(state.p, 2))}
              />
            </div>
            <p>{t.why.past90}</p>
            <h3>{t.why.salientTitle}</h3>
            <p>{t.why.salient}</p>
            <div className="machine-formula">
              <p className="machine-eq">P = (E·V / Xd)·sin δ + (V² / 2)·(1/Xq − 1/Xd)·sin 2δ</p>
              <p className="text-sm">{t.why.salientDefs}</p>
            </div>
            {!salient && (
              <button
                type="button"
                className="machine-btn button-secondary"
                onClick={() => set({ rotor: 'salient' })}
              >
                {t.why.showSalient}
              </button>
            )}
          </div>
        )}
        {step === 'model' && (
          <div className="machine-panel">
            <h2>{t.model.title}</h2>
            <p>{t.model.intro}</p>
            <div className="machine-card">
              <SyncCircuit
                op={op}
                focus={focus}
                onFocus={setFocus}
                labels={t.circuit}
                ariaLabel={t.aria.circuit}
              />
            </div>
            <ul className="machine-elements">
              {(['rotor', 'winding', 'fieldWinding', 'slipRings'] as const).map((k) => (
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
            <div className="machine-formula">
              <p className="machine-eq">E = V + I·(Ra + jXs)</p>
              <p className="text-sm">{t.model.equation}</p>
            </div>
            {op.synchronous ? (
              <div className="machine-card">
                <PhasorDiagram
                  point={op}
                  onChange={setFromPhasor}
                  labels={{
                    ...t.phasor,
                    drop: salient ? t.phasor.dropSalient : t.phasor.drop,
                  }}
                  ariaLabel={t.aria.phasor(
                    op.e.toFixed(2),
                    fix(op.deltaDeg, 1),
                    op.i.toFixed(2),
                    pfText(op.pf, op.pfType)
                  )}
                />
              </div>
            ) : (
              <p className="machine-warn">{t.model.noPhasor}</p>
            )}
            <p>{t.model.read}</p>
            {salient && <p className="muted">{t.model.salientNote}</p>}
          </div>
        )}
        {step === 'use' && (
          <div className="machine-panel">
            <h2>{t.use.title}</h2>
            <p>{t.use.excitation}</p>
            <div className="machine-card">
              <VCurves
                op={op}
                rotor={state.rotor}
                p={state.p}
                e={state.e}
                onE={(e) => set({ e })}
                labels={t.vcurve}
                ariaLabel={t.aria.vcurve(
                  fix(state.p, 2),
                  state.e.toFixed(2),
                  op.synchronous ? op.i.toFixed(2) : '—'
                )}
              />
            </div>
            <ul className="machine-states">
              {(['under', 'normal', 'over'] as const).map((k) => (
                <li
                  key={k}
                  data-current={op.synchronous && op.excitation === k ? 'true' : undefined}
                >
                  <strong>{t.use.states[k].name}</strong> {t.use.states[k].body}
                </li>
              ))}
            </ul>
            <p>{t.use.condenser}</p>
            <h3>{t.use.syncTitle}</h3>
            <p>{t.use.sync}</p>
            <ol className="machine-steps">
              {t.use.conditions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
            <div className="machine-card">
              <GridSync
                v={state.gv}
                f={state.gf}
                sequence={state.seq}
                onChange={(patch) => set(patch)}
                onResult={(r) =>
                  logEvent('machines', 'breaker', { chapter: 'synchronous', ok: r.ok })
                }
                labels={t.grid}
                ariaLabel={t.aria.grid}
              />
            </div>
            <p>{t.use.after}</p>
          </div>
        )}
      </LearningPath>
      <TryThis steps={trySteps} active={tryActive} onActivate={setTryActive} />
      <LiveRegion text={liveText} />
    </div>
  );
}
