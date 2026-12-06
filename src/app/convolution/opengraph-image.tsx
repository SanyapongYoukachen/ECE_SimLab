import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '@/lib/og/card';
import { SEO, SITE_NAME } from '@/lib/seo';

export const alt = `${SEO.convolution.title} — ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image(): ReturnType<typeof ogCard> {
  return ogCard({
    kicker: SITE_NAME,
    title: SEO.convolution.title,
    subtitle: SEO.convolution.description,
  });
}
