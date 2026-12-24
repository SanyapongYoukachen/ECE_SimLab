'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Real time for one displayed electrical cycle, s. A 50 Hz cycle shown this slowly is 100× slow motion. */
export const CYCLE_SECONDS = 2;

/** How many times slower than real life the animation runs at frequency f. */
export function slowMotionFactor(f: number): number {
  return f * CYCLE_SECONDS;
}

/** The still frame for reduced motion: a moment where voltage, flux and EMF are all non-zero. */
const STILL_ANGLE = (55 * Math.PI) / 180;

export interface MachineClock {
  /** Electrical angle θ (radians, unbounded) right now. */
  readonly angle: () => number;
  readonly playing: boolean;
  readonly toggle: () => void;
  readonly step: (delta: number) => void;
  /** Bumps on manual moves, so still frames know to redraw. */
  readonly version: number;
}

/**
 * One clock shared by every canvas in a chapter, so the machine, its
 * waveforms and its curves always show the same instant. A pure function of
 * time while playing (angle = base + ω·(now − t0)), so readers never drift.
 */
export function useMachineClock(reducedMotion: boolean): MachineClock {
  const state = useRef({ base: STILL_ANGLE, t0: 0, running: false });
  const [playing, setPlaying] = useState(true);
  const [version, setVersion] = useState(0);
  const rate = (2 * Math.PI) / CYCLE_SECONDS;
  const running = playing && !reducedMotion;

  const angle = useCallback((): number => {
    const s = state.current;
    return s.running ? s.base + ((performance.now() - s.t0) / 1000) * rate : s.base;
  }, [rate]);

  useEffect(() => {
    const s = state.current;
    s.base = angle();
    s.t0 = performance.now();
    s.running = running;
  }, [running, angle]);

  const toggle = useCallback((): void => setPlaying((p) => !p), []);

  const step = useCallback(
    (delta: number): void => {
      const s = state.current;
      s.base = angle() + delta;
      s.t0 = performance.now();
      s.running = false;
      setPlaying(false);
      setVersion((v) => v + 1);
    },
    [angle]
  );

  return { angle, playing, toggle, step, version };
}
