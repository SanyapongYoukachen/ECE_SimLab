import type { Metadata } from 'next';
import { JsonLd, ModuleShell } from '@/components/ui';
import { TopicHub } from '@/components/topics/TopicHub';
import { moduleJsonLd, pageMetadata } from '@/lib/seo';
import { MACHINE_TOPICS } from '@/lib/topics';

export const metadata: Metadata = pageMetadata('machines');

/** The module's hub: one card per chapter; each chapter opens its machine. */
export default function Page(): React.JSX.Element {
  return (
    <ModuleShell page="machines" tools={false}>
      {moduleJsonLd('machines').map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <TopicHub topics={MACHINE_TOPICS} />
    </ModuleShell>
  );
}
