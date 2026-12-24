'use client';

import { useMemo, useState } from 'react';
import { DcStateSchema, type DcState } from '@/lib/state/schemas';
import { decodeDcState, encodeDcState } from '@/lib/state/urlState';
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
  DC_REF,
  KPHI_RATED,
  solveDc,
  startingCurrent,
  starterFor,
  type DcConnection,
} from '@/lib/machines/dc';
import { useMachineClock } from '../useMachineClock';
import {
  Calculations,
  calloutName,
  KeyNumber,
  LearningPath,
  MachineStage,
  PartList,
  Sym,
  TryCallout,
  TryThis,
  type TryStep,
} from '../ChapterParts';
import { DC_PARTS, DC_SLOW, DcScene, type DcPart } from './DcScene';
import { CommutatorBuilder } from './CommutatorBuilder';
import { DcCircuit } from './DcCircuit';
import { DcSpeedCurve } from './DcSpeedCurve';
import { ArmatureReaction } from './ArmatureReaction';
import { PwmStrip } from './PwmStrip';

const DEFAULT_STATE = DcStateSchema.parse({});
const CONNECTIONS: readonly DcConnection[] = ['separate', 'shunt', 'series', 'compound'];
/** Shaft torques that give the reference line current of 50 A, as a motor and as a generator. */
const MOTOR_TL = 88.84;
const GENERATOR_TL = -98.33;

/** Fixed decimals, with a true minus sign and no "−0.00". */
const fix = (x: number, d: number): string =>
  (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const canGenerate = (c: DcConnection): boolean => c === 'separate' || c === 'shunt';

/**
 * Chapter 3: the DC machine. A two-pole machine with field poles,
 * interpoles, a slotted armature, commutator and brushes, followed along
 * the same path as every chapter: see it, see why a current in a field
 * makes torque and how the commutator keeps it one way, model it as Ea
 * and Ra with the field connected four ways, and use its speed–torque
 * curve, starting and speed control.
 */
export function DcChapter(): React.JSX.Element {
  const m = useMessages().machines;
  const t = m.dc;
  const reducedMotion = usePrefersReducedMotion();
  const clock = useMachineClock(reducedMotion);
  const [state, setState] = useUrlSyncedState(decodeDcState, encodeDcState, DEFAULT_STATE);
  const [focus, setFocus] = useState<DcPart | null>(null);
  const [tryActive, setTryActive] = useState<string | null>(null);

  const conn = state.conn;
  const gen = canGenerate(conn);
  const tl = gen ? state.tl : Math.max(0, state.tl);
  const hasShunt = conn !== 'series';
  const fieldOpen = hasShunt && state.field === 'open';
  const duty = conn === 'separate' ? state.duty / 100 : 1;
  const input = useMemo(
    () => ({ connection: conn, rf: state.rf, fieldOpen, duty }),
    [conn, state.rf, fieldOpen, duty]
  );
  const ghost = useMemo(
    () =>
      (hasShunt && state.rf !== DC_REF.rf) || fieldOpen || duty < 1 ? { connection: conn } : null,
    [conn, hasShunt, state.rf, fieldOpen, duty]
  );
  const p = useMemo(() => solveDc({ ...input, loadTorque: tl }), [input, tl]);
  const start = useMemo(
    () => startingCurrent(conn, state.rst, state.rf),
    [conn, state.rst, state.rf]
  );
  const twiceRated = useMemo(() => starterFor(conn, 2), [conn]);
  const connName = t.connNames[conn];
  const iaNorm = p.ia / DC_REF.iaRated;

  function set(patch: Partial<DcState>): void {
    setState((prev) => ({ ...prev, ...patch }));
  }
  function setConn(next: DcConnection): void {
    set({ conn: next, ...(canGenerate(next) || state.tl >= 0 ? {} : { tl: MOTOR_TL }) });
  }

  const liveText = useThrottledValue(
    p.stalled
      ? t.live.stalled(p.ia.toFixed(0))
      : t.live.running(
          p.rpm.toFixed(0),
          fix(p.ia, 1),
          p.ea.toFixed(0),
          p.generating ? t.controls.mode.generator : t.controls.mode.motor
        )
  );

  const parts = DC_PARTS.map((id) => ({ id, name: t.parts[id].name, body: t.parts[id].body }));
  const sceneLabels = useMemo(
    () => ({
      parts: Object.fromEntries(
        DC_PARTS.map((id) => [id, calloutName(t.parts[id].name)])
      ) as Record<DcPart, string>,
      stalled: t.stalledShort,
      runaway: t.runawayShort,
      sparks: t.sparksShort,
    }),
    [t]
  );
  const curveLabels = useMemo(() => ({ ...t.curve, connNames: t.connNames }), [t]);

  const numbers = p.stalled ? (
    <>
      <KeyNumber label={t.numbers.speed} value="0 rpm" />
      <KeyNumber
        label={t.numbers.ia}
        value={`${p.ia.toFixed(0)} A`}
        color="var(--plot-output)"
        warn
      />
      <KeyNumber label={t.numbers.ea} value="0 V" color="var(--plot-input)" />
      <KeyNumber
        label={t.numbers.torque}
        value={`${p.torque.toFixed(1)} N·m`}
        color="var(--plot-active)"
      />
    </>
  ) : (
    <>
      <KeyNumber label={t.numbers.speed} value={`${p.rpm.toFixed(0)} rpm`} warn={p.overspeed} />
      <KeyNumber label={t.numbers.ia} value={`${fix(p.ia, 1)} A`} color="var(--plot-output)" />
      <KeyNumber
        label={p.generating ? t.numbers.eaGen : t.numbers.ea}
        value={`${p.ea.toFixed(1)} V`}
        color="var(--plot-input)"
      />
      {p.generating ? (
        <KeyNumber
          label={t.numbers.delivered}
          value={`${fix(-p.iLine, 1)} A`}
          color="var(--plot-output)"
        />
      ) : (
        <KeyNumber
          label={t.numbers.torque}
          value={`${fix(p.torque, 1)} N·m`}
          color="var(--plot-active)"
        />
      )}
    </>
  );

  const sign = p.generating ? '+' : '−';
  const calc = [
    `${t.calc.connection(connName)}: VT = ${DC_REF.vt} V, Va = ${p.va.toFixed(0)} V, Ra = ${DC_REF.ra} Ω${hasShunt ? `, Rf = ${state.rf} Ω, If = ${p.iField.toFixed(3)} A` : `, Rse = ${DC_REF.rse} Ω`}`,
    `kΦ = ${p.kPhi.toFixed(4)} V·s/rad (${((p.kPhi / KPHI_RATED) * 100).toFixed(0)} % of rated)`,
    `T = TL + Tfriction = ${fix(tl, 2)} + ${DC_REF.friction} = ${fix(p.torque, 2)} N·m,  Ia = T/kΦ = ${fix(p.ia, 2)} A`,
    p.stalled
      ? `ω = 0, Ea = 0, Ia = Va/R = ${p.ia.toFixed(1)} A`
      : `Ea = Va ${sign} |Ia|·R = ${p.va.toFixed(0)} ${sign} ${Math.abs(p.ia).toFixed(2)}·${(p.pArmCu / (p.ia * p.ia || 1)).toFixed(2)} = ${p.ea.toFixed(2)} V`,
    `ω = Ea/kΦ = ${p.omega.toFixed(2)} rad/s,  n = 60ω/2π = ${p.rpm.toFixed(1)} rpm`,
    `IL = ${fix(p.iLine, 2)} A${conn === 'shunt' || conn === 'compound' ? (p.generating ? ' (Ia = IL + If)' : ' (IL = Ia + If)') : ''},  Pin = Va·IL = ${fix(p.pIn / 1000, 2)} kW`,
    `Pshaft = TL·ω = ${fix(p.pShaft / 1000, 2)} kW,  Pcu,a = ${(p.pArmCu / 1000).toFixed(2)} kW,  Pcu,f = ${(p.pFieldCu / 1000).toFixed(2)} kW`,
  ];

  const tryValues: Readonly<Record<string, Partial<DcState>>> = {
    loadUp: { conn: 'shunt', tl: 150, rf: 110, field: 'on', step: 'see' },
    generate: { conn: 'shunt', tl: GENERATOR_TL, rf: 110, field: 'on', step: 'model' },
    weakField: { conn: 'shunt', tl: MOTOR_TL, rf: 165, field: 'on', step: 'use' },
    seriesLight: { conn: 'series', tl: 5, step: 'use' },
    start: { conn: 'shunt', tl: MOTOR_TL, rf: 110, field: 'on', rst: 0, step: 'use' },
  };
  const trySteps: TryStep[] = (
    ['loadUp', 'generate', 'weakField', 'seriesLight', 'start'] as const
  ).map((id) => ({
    id,
    title: t.try[id].title,
    look: t.try[id].look,
    why: t.try[id].why,
    apply: () => {
      logEvent('machines', 'try_this', { chapter: 'dc', id });
      setState((prev) => ({ ...prev, ...tryValues[id] }));
    },
  }));
  const activeIndex = trySteps.findIndex((s) => s.id === tryActive);

  const hero = (
    <div className="flex flex-col gap-2">
      <div className="machine-hero-head">
        <h2>{t.machineTitle(connName)}</h2>
        <span className="font-mono">
          {reducedMotion ? m.stillFrame : m.slowMotion(String(DC_SLOW))}
        </span>
      </div>
      <DcScene
        point={p}
        interpoles={state.ip === 'on'}
        focus={focus}
        onFocus={setFocus}
        clock={clock}
        labels={sceneLabels}
        ariaLabel={t.aria.scene(
          connName,
          p.rpm.toFixed(0),
          fix(p.ia, 1),
          p.ea.toFixed(0),
          p.generating ? t.controls.mode.generator : t.controls.mode.motor
        )}
      />
      <div className="machine-hero-foot">
        <PlayPauseButton
          playing={clock.playing && !reducedMotion}
          onToggle={clock.toggle}
          disabled={reducedMotion}
        />
        {gen ? (
          <SegmentedControl
            label={t.controls.mode.label}
            value={p.generating ? 'generator' : 'motor'}
            onChange={(mode) =>
              set({
                tl:
                  mode === 'generator'
                    ? state.tl < 0
                      ? state.tl
                      : GENERATOR_TL
                    : state.tl >= 0
                      ? state.tl
                      : MOTOR_TL,
              })
            }
            options={[
              { value: 'motor', label: t.controls.mode.motor },
              { value: 'generator', label: t.controls.mode.generator },
            ]}
          />
        ) : (
          <p className="muted text-sm">{t.controls.mode.motorOnly}</p>
        )}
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
      {p.stalled && <p className="machine-warn">{t.warn.stalled(p.ia.toFixed(0))}</p>}
      {!p.stalled && p.overspeed && (
        <p className="machine-warn">
          {fieldOpen ? t.warn.fieldOpen : conn === 'series' ? t.warn.series : t.warn.overspeed}
        </p>
      )}
      {p.stalled && fieldOpen && <p className="machine-warn">{t.warn.fieldOpenStall}</p>}
      <SegmentedControl
        label={t.controls.conn}
        value={conn}
        onChange={setConn}
        options={CONNECTIONS.map((c) => ({ value: c, label: t.connShort[c] }))}
      />
      <Slider
        id="dc-tl"
        label={gen ? t.controls.load : t.controls.loadMotor}
        value={tl}
        min={gen ? -150 : 0}
        max={200}
        step={0.5}
        formatValue={(x) => `${fix(x, 1)} N·m`}
        onChange={(v) => set({ tl: v })}
      />
      {hasShunt && (
        <Slider
          id="dc-rf"
          label={t.controls.rf}
          value={state.rf}
          min={110}
          max={330}
          step={5}
          formatValue={(x) => `${x} Ω`}
          onChange={(rf) => set({ rf })}
        />
      )}
      {conn === 'separate' && (
        <Slider
          id="dc-duty"
          label={t.controls.duty}
          value={state.duty}
          min={5}
          max={100}
          step={1}
          formatValue={(x) => `${x} % · ${((x / 100) * DC_REF.vt).toFixed(0)} V`}
          onChange={(d) => set({ duty: d })}
        />
      )}
      {hasShunt && (
        <button
          type="button"
          className="machine-btn button-secondary self-start"
          aria-pressed={fieldOpen}
          onClick={() => set({ field: fieldOpen ? 'on' : 'open' })}
        >
          {fieldOpen ? t.controls.fieldReconnect : t.controls.fieldBreak}
        </button>
      )}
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
          logEvent('machines', 'path_step', { chapter: 'dc', step: s });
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
            <p>{t.why.force}</p>
            <div className="machine-formula">
              <p className="machine-eq">F = B · I · L</p>
              <dl>
                {(['F', 'B', 'I', 'L'] as const).map((k) => (
                  <div key={k}>
                    <dt>{t.why.forceDefs[k][0]}</dt>
                    <dd>{t.why.forceDefs[k][1]}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p>{t.why.commutator}</p>
            <div className="machine-card">
              <div className="flex flex-wrap items-end gap-4">
                <SegmentedControl
                  label={t.why.collect.label}
                  value={state.comm}
                  onChange={(comm) => set({ comm })}
                  options={[
                    { value: 'rings', label: t.why.collect.rings },
                    { value: 'commutator', label: t.why.collect.commutator },
                  ]}
                />
                <SegmentedControl
                  label={t.why.coilsLabel}
                  value={String(state.coils) as '1' | '2' | '4' | '8'}
                  onChange={(v) => set({ coils: Number(v) as 1 | 2 | 4 | 8 })}
                  options={(['1', '2', '4', '8'] as const).map((n) => ({ value: n, label: n }))}
                />
              </div>
              <CommutatorBuilder
                coils={state.coils}
                commutator={state.comm === 'commutator'}
                clock={clock}
                labels={t.builder}
                ariaLabel={t.aria.builder(
                  state.comm === 'commutator' ? t.why.collect.commutator : t.why.collect.rings,
                  state.coils
                )}
              />
              <p className="text-sm">
                {state.comm === 'commutator' ? t.why.withCommutator : t.why.withRings}
              </p>
            </div>
            <p>{t.why.equations}</p>
            <div className="machine-formula">
              <p className="machine-eq">
                <Sym part="armature" focus={focus} onFocus={setFocus}>
                  Ea
                </Sym>{' '}
                = k
                <Sym part="pole" focus={focus} onFocus={setFocus}>
                  Φ
                </Sym>
                <Sym part="shaft" focus={focus} onFocus={setFocus}>
                  ω
                </Sym>
                ,&nbsp;&nbsp; T = k
                <Sym part="pole" focus={focus} onFocus={setFocus}>
                  Φ
                </Sym>
                <Sym part="conductors" focus={focus} onFocus={setFocus}>
                  Ia
                </Sym>
              </p>
              <dl>
                {(['Ea', 'k', 'Phi', 'omega', 'Ia', 'T'] as const).map((k) => (
                  <div key={k}>
                    <dt>{t.why.defs[k][0]}</dt>
                    <dd>{t.why.defs[k][1]}</dd>
                  </div>
                ))}
              </dl>
              <p className="font-mono text-sm">
                {t.why.now(
                  p.kPhi.toFixed(3),
                  p.omega.toFixed(1),
                  p.ea.toFixed(1),
                  fix(p.ia, 1),
                  fix(p.torque, 1)
                )}
              </p>
            </div>
            <p>{t.why.noIa}</p>
          </div>
        )}
        {step === 'model' && (
          <div className="machine-panel">
            <h2>{t.model.title}</h2>
            <p>{t.model.intro}</p>
            <SegmentedControl
              label={t.controls.conn}
              value={conn}
              onChange={setConn}
              options={CONNECTIONS.map((c) => ({ value: c, label: t.connShort[c] }))}
            />
            <div className="machine-split">
              <div className="machine-card">
                <DcCircuit
                  point={p}
                  rf={state.rf}
                  focus={focus}
                  onFocus={setFocus}
                  labels={t.circuit}
                  ariaLabel={t.aria.circuit(connName, fix(p.ia, 1), p.ea.toFixed(0))}
                />
              </div>
              <div className="machine-card">
                <DcSpeedCurve
                  input={input}
                  ghost={null}
                  others={CONNECTIONS.filter((c) => c !== conn)}
                  point={p}
                  loadTorque={tl}
                  tMin={gen ? -150 : 0}
                  labels={curveLabels}
                  height={270}
                  ariaLabel={t.aria.curve(connName, p.rpm.toFixed(0), fix(tl, 1))}
                />
              </div>
            </div>
            <p>{t.model.conns[conn]}</p>
            <div className="machine-formula">
              <p className="machine-eq">
                {p.generating ? 'Ea = VT + Ia·Ra' : 'Ea = VT − Ia·Ra'}
                {conn === 'shunt' || conn === 'compound'
                  ? p.generating
                    ? ',  Ia = IL + If'
                    : ',  IL = Ia + If'
                  : ''}
              </p>
              <p className="font-mono text-sm">
                {conn === 'shunt' || conn === 'compound'
                  ? p.generating
                    ? t.model.kclGen((-p.ia).toFixed(1), (-p.iLine).toFixed(1), p.iField.toFixed(1))
                    : t.model.kclMotor(p.iLine.toFixed(1), p.ia.toFixed(1), p.iField.toFixed(1))
                  : t.model.kclNone(fix(p.ia, 1))}
              </p>
            </div>
            <p>{t.model.mode}</p>
            <ul className="machine-elements">
              {(['armature', 'conductors', 'fieldWinding', 'brush'] as const).map((k) => (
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
          </div>
        )}
        {step === 'use' && (
          <div className="machine-panel">
            <h2>{t.use.title}</h2>
            <p>{t.use.curve}</p>
            <div className="machine-card">
              <DcSpeedCurve
                input={input}
                ghost={ghost}
                point={p}
                loadTorque={tl}
                tMin={gen ? -150 : 0}
                onLoad={(v) => set({ tl: v })}
                labels={curveLabels}
                ariaLabel={t.aria.curve(connName, p.rpm.toFixed(0), fix(tl, 1))}
              />
            </div>
            <h3>{t.use.weakTitle}</h3>
            <p>{t.use.weak}</p>
            <div className="machine-formula">
              <p className="machine-eq">ω = (Va − Ia·Ra) / kΦ</p>
            </div>
            <h3>{t.use.dangerTitle}</h3>
            <p>{t.use.fieldLoss}</p>
            <p>{t.use.seriesLight}</p>
            <h3>{t.use.startTitle}</h3>
            <p>{t.use.start}</p>
            <div className="machine-card">
              <Slider
                id="dc-rst"
                label={t.starter.label}
                value={state.rst}
                min={0}
                max={5}
                step={0.05}
                formatValue={(x) => `${x.toFixed(2)} Ω`}
                onChange={(rst) => set({ rst: Math.round(rst * 100) / 100 })}
              />
              <div className="machine-numbers">
                <KeyNumber
                  label={t.starter.current}
                  value={`${start.ia.toFixed(0)} A`}
                  color="var(--plot-output)"
                  warn={start.times > 2.5}
                />
                <KeyNumber label={t.starter.times} value={`${start.times.toFixed(1)} ×`} />
                <KeyNumber
                  label={t.starter.torque}
                  value={`${start.torque.toFixed(0)} N·m`}
                  color="var(--plot-active)"
                />
              </div>
              <span
                className="machine-bar"
                role="img"
                aria-label={t.starter.barLabel(start.times.toFixed(1))}
                style={{
                  width: `${Math.min(100, (start.times / 10) * 100)}%`,
                  background: start.times > 2.5 ? 'var(--plot-danger)' : 'var(--plot-output)',
                }}
              />
              <p className="text-sm">{t.starter.note(twiceRated.toFixed(2))}</p>
            </div>
            <h3>{t.use.pwmTitle}</h3>
            <p>{t.use.pwm}</p>
            {conn === 'separate' ? (
              <div className="machine-card">
                <PwmStrip
                  duty={duty}
                  bus={DC_REF.vt}
                  labels={t.pwm}
                  ariaLabel={t.aria.pwm(state.duty, (duty * DC_REF.vt).toFixed(0))}
                />
                <p className="text-sm">
                  {t.use.pwmNow(state.duty, (duty * DC_REF.vt).toFixed(0), p.rpm.toFixed(0))}
                </p>
              </div>
            ) : (
              <p>
                <button
                  type="button"
                  className="machine-btn button-secondary"
                  onClick={() => setConn('separate')}
                >
                  {t.use.pwmSwitch}
                </button>
              </p>
            )}
            <h3>{t.use.reactionTitle}</h3>
            <p>{t.use.reaction}</p>
            <div className="machine-card">
              <SegmentedControl
                label={t.controls.interpoles.label}
                value={state.ip}
                onChange={(ip) => set({ ip })}
                options={[
                  { value: 'on', label: t.controls.interpoles.on },
                  { value: 'off', label: t.controls.interpoles.off },
                ]}
              />
              <ArmatureReaction
                ia={iaNorm}
                flux={p.kPhi / KPHI_RATED}
                interpoles={state.ip === 'on'}
                labels={t.reaction}
                ariaLabel={t.aria.reaction(state.ip === 'on', fix(p.ia, 0))}
              />
            </div>
            <p>{t.use.pm}</p>
          </div>
        )}
      </LearningPath>
      <TryThis steps={trySteps} active={tryActive} onActivate={setTryActive} />
      <LiveRegion text={liveText} />
    </div>
  );
}
