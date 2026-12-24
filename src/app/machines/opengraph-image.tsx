import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '@/lib/og/card';

export const alt = 'Electrical machines simulator — ECE Labsim';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image(): ReturnType<typeof ogCard> {
  return ogCard({
    kicker: 'ECE Labsim · Module 9',
    title: 'Electrical machines simulator',
    subtitle: 'Open each machine up, see why it works, model it and put it to work.',
  });
}
