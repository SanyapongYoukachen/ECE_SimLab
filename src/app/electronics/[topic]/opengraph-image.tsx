import { notFound } from 'next/navigation';
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '@/lib/og/card';
import { findTopic } from '@/lib/topics';

export const alt = 'Electronics topic — ECE Labsim';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  readonly params: Promise<{ topic: string }>;
}): Promise<ReturnType<typeof ogCard>> {
  const topic = findTopic('electronics', (await params).topic);
  if (!topic) notFound();
  return ogCard({
    kicker: 'ECE Labsim · Electronics',
    title: topic.seo.title,
    subtitle: topic.seo.description,
  });
}
