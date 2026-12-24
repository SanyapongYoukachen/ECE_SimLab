'use client';

import type { MachineChapter } from '@/lib/state/schemas';
import { useMessages } from '@/lib/i18n';
import { TopicNav } from '@/components/ui';
import { MACHINE_TOPICS, topicPath } from '@/lib/topics';
import { TransformerChapter } from './transformer/TransformerChapter';
import { InductionChapter } from './induction/InductionChapter';
import { DcChapter } from './dc/DcChapter';
import { StepperChapter } from './stepper/StepperChapter';
import { SynchronousChapter } from './synchronous/SynchronousChapter';

/** The chapter comes from the page's URL (/machines/<chapter>); each keeps its own URL state. */
export function MachinesModule({
  chapter,
}: {
  readonly chapter: MachineChapter;
}): React.JSX.Element {
  const m = useMessages().machines;
  return (
    <div className="flex flex-col gap-4">
      {MACHINE_TOPICS.length > 1 && (
        <TopicNav
          label={m.chapters}
          items={MACHINE_TOPICS.map((tp) => ({
            href: topicPath(tp),
            label: m.chapterNames[tp.mode as MachineChapter],
            current: tp.mode === chapter,
          }))}
        />
      )}
      {chapter === 'transformer' && <TransformerChapter />}
      {chapter === 'induction' && <InductionChapter />}
      {chapter === 'dc' && <DcChapter />}
      {chapter === 'stepper' && <StepperChapter />}
      {chapter === 'synchronous' && <SynchronousChapter />}
    </div>
  );
}
