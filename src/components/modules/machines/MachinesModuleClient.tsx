'use client';

import dynamic from 'next/dynamic';
import { ModuleLoadingFallback } from '@/components/ui';

/**
 * Client-only, like every module: the machine canvases read
 * devicePixelRatio and animate from performance.now().
 */
export default dynamic(() => import('./MachinesModule').then((m) => m.MachinesModule), {
  ssr: false,
  loading: () => <ModuleLoadingFallback />,
});
