'use client';

import { useState, type ReactNode } from 'react';
import type { MachineStep } from '@/lib/state/schemas';
import { useMessages } from '@/lib/i18n';

/**
 * The building blocks every machine chapter shares: the stage (machine
 * beside its controls), the four-stop learning path, "Try this" steps,
 * the part list that links to the drawings, and key-number tiles.
 */

export function MachineStage({
  hero,
  controls,
}: {
  readonly hero: ReactNode;
  readonly controls: ReactNode;
}): React.JSX.Element {
  return (
    <div className="machine-stage" id="machine-stage">
      <div className="machine-hero" id="machine-hero">
        {hero}
      </div>
      <div className="machine-controls">{controls}</div>
    </div>
  );
}

const STEPS: readonly MachineStep[] = ['see', 'why', 'model', 'use'];

/** See it → Why it works → Model it → Use it, as tabs whose choice lives in the URL. */
export function LearningPath({
  step,
  onStep,
  children,
}: {
  readonly step: MachineStep;
  readonly onStep: (step: MachineStep) => void;
  readonly children: ReactNode;
}): React.JSX.Element {
  const t = useMessages().machines.path;
  const index = STEPS.indexOf(step);
  return (
    <section className="machine-path" aria-label={t.label}>
      <div role="tablist" aria-label={t.label} className="machine-path-tabs">
        {STEPS.map((s, i) => (
          <button
            key={s}
            type="button"
            role="tab"
            id={`path-tab-${s}`}
            aria-selected={s === step}
            aria-controls="path-panel"
            tabIndex={s === step ? 0 : -1}
            onClick={() => onStep(s)}
            onKeyDown={(e) => {
              const delta =
                e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? -9 : 0;
              if (e.key === 'End' || delta !== 0) {
                e.preventDefault();
                const next =
                  e.key === 'End' ? 3 : Math.min(3, Math.max(0, delta === -9 ? 0 : i + delta));
                onStep(STEPS[next]);
                document.getElementById(`path-tab-${STEPS[next]}`)?.focus();
              }
            }}
          >
            <span className="machine-path-num" aria-hidden="true">
              {i + 1}
            </span>
            {t.steps[s]}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="path-panel"
        aria-labelledby={`path-tab-${step}`}
        className="machine-path-panel"
      >
        {children}
        <div className="machine-path-nav">
          {index > 0 && (
            <button
              type="button"
              className="button-secondary"
              onClick={() => onStep(STEPS[index - 1])}
            >
              ← {t.steps[STEPS[index - 1]]}
            </button>
          )}
          {index < 3 && (
            <button
              type="button"
              className="button-primary"
              onClick={() => onStep(STEPS[index + 1])}
            >
              {t.next(t.steps[STEPS[index + 1]])} →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export interface TryStep {
  readonly id: string;
  readonly title: string;
  readonly look: string;
  readonly why: string;
  readonly apply: () => void;
}

/**
 * Guided experiments: each sets the controls, then says where to look and
 * explains what happened. Pressing one brings the machine into view, and
 * the explanation appears beside it (TryCallout), so the student reads it
 * while watching the change.
 */
export function TryThis({
  steps,
  active,
  onActivate,
}: {
  readonly steps: readonly TryStep[];
  readonly active: string | null;
  readonly onActivate: (id: string) => void;
}): React.JSX.Element {
  const t = useMessages().machines.tryThis;
  return (
    <section className="machine-try" aria-labelledby="try-title">
      <h2 id="try-title">{t.title}</h2>
      <p className="muted">{t.intro}</p>
      <ol>
        {steps.map((s, i) => {
          const open = active === s.id;
          return (
            <li key={s.id} className={open ? 'is-open' : undefined}>
              <div className="machine-try-head">
                <span className="machine-path-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="machine-try-title">{s.title}</span>
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => {
                    s.apply();
                    onActivate(s.id);
                    // Scroll to the stage, not the hero: the hero is pinned on phones,
                    // and scrolling to a pinned element leaves the controls under it.
                    const stage = document.getElementById('machine-stage');
                    if (stage && stage.getBoundingClientRect().top < 0) {
                      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                >
                  {open ? t.again : t.button}
                </button>
              </div>
              {open && (
                <div className="machine-try-body">
                  <p>
                    <strong>{t.look}</strong> {s.look}
                  </p>
                  <p>
                    <strong>{t.why}</strong> {s.why}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The active Try this step, shown next to the machine while it changes. */
export function TryCallout({
  step,
  index,
  onClose,
}: {
  readonly step: TryStep;
  readonly index: number;
  readonly onClose: () => void;
}): React.JSX.Element {
  const t = useMessages().machines.tryThis;
  return (
    <div className="machine-try-callout" role="status">
      <div className="machine-try-head">
        <span className="machine-path-num" aria-hidden="true">
          {index + 1}
        </span>
        <strong className="machine-try-title">{step.title}</strong>
        <button type="button" className="machine-btn" aria-label={t.close} onClick={onClose}>
          ✕
        </button>
      </div>
      <p>
        <strong>{t.look}</strong> {step.look}
      </p>
      <p>
        <strong>{t.why}</strong> {step.why}
      </p>
    </div>
  );
}

export interface PartInfo<P extends string> {
  readonly id: P;
  readonly name: string;
  readonly body: string;
}

/** The machine's parts as a numbered list; hovering, focusing or tapping one highlights it everywhere. */
export function PartList<P extends string>({
  parts,
  focus,
  onFocus,
}: {
  readonly parts: readonly PartInfo<P>[];
  readonly focus: P | null;
  readonly onFocus: (part: P | null) => void;
}): React.JSX.Element {
  return (
    <ol className="machine-parts">
      {parts.map((p, i) => (
        <li key={p.id}>
          <button
            type="button"
            aria-pressed={focus === p.id}
            onMouseEnter={() => onFocus(p.id)}
            onMouseLeave={() => onFocus(null)}
            onFocus={() => onFocus(p.id)}
            onBlur={() => onFocus(null)}
            onClick={() => onFocus(focus === p.id ? null : p.id)}
          >
            <span className="machine-part-num" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <strong>{p.name}</strong>
              <span>{p.body}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** A symbol in an equation that highlights the part it stands for. */
export function Sym<P extends string>({
  part,
  onFocus,
  focus,
  children,
}: {
  readonly part: P;
  readonly focus: P | null;
  readonly onFocus: (part: P | null) => void;
  readonly children: ReactNode;
}): React.JSX.Element {
  return (
    <button
      type="button"
      className="machine-sym"
      aria-pressed={focus === part}
      onMouseEnter={() => onFocus(part)}
      onMouseLeave={() => onFocus(null)}
      onFocus={() => onFocus(part)}
      onBlur={() => onFocus(null)}
    >
      {children}
    </button>
  );
}

export function KeyNumber({
  label,
  value,
  color,
  warn = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly color?: string;
  readonly warn?: boolean;
}): React.JSX.Element {
  return (
    <div className={warn ? 'machine-number is-warn' : 'machine-number'}>
      <span>{label}</span>
      <strong className="font-mono tabular-nums" style={color ? { color } : undefined}>
        {value}
      </strong>
    </div>
  );
}

/** "Show calculations": the full working, behind one button. */
export function Calculations({ lines }: { readonly lines: readonly string[] }): React.JSX.Element {
  const t = useMessages().machines;
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className="button-secondary self-start"
        aria-expanded={open}
        aria-controls="machine-calc"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? t.hideCalc : t.showCalc}
      </button>
      {open && (
        <pre id="machine-calc" className="machine-calc">
          {lines.join('\n')}
        </pre>
      )}
    </div>
  );
}

/**
 * A part's name as a drawing callout: without the English term in brackets
 * that the Thai text gives at first use ("ขดลวดสนาม (field winding)"), which
 * belongs in the text, not crowding the picture. Brackets holding symbols,
 * such as "(N, S)" or "(+, −)", stay.
 */
export const calloutName = (name: string): string =>
  name.replace(/\s*\([a-z][a-z -]*\)/g, '').trim();
