import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TopicPage } from '@/components/topics/TopicPage';
import MachinesModule from '@/components/modules/machines/MachinesModuleClient';
import { topicMetadata } from '@/lib/seo';
import { MACHINE_TOPICS, findTopic } from '@/lib/topics';
import type { MachineChapter } from '@/lib/state/schemas';

interface Props {
  readonly params: Promise<{ topic: string }>;
}

// Only the known chapters exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams(): { topic: string }[] {
  return MACHINE_TOPICS.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = findTopic('machines', (await params).topic);
  return topic ? topicMetadata(topic) : {};
}

export default async function Page({ params }: Props): Promise<React.JSX.Element> {
  const topic = findTopic('machines', (await params).topic);
  if (!topic) notFound();
  return (
    <TopicPage topic={topic}>
      <MachinesModule chapter={topic.mode as MachineChapter} />
    </TopicPage>
  );
}
