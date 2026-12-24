import Link from 'next/link';
import { SiteHeader } from './SiteHeader';
import { TelemetryExportButton } from './TelemetryExportButton';
import { PracticeModeToggle } from './PracticeModeToggle';
import { ModuleAbout } from './ModuleAbout';
import { Localized } from '@/lib/i18n';
import type { Messages } from '@/lib/i18n';

interface ModuleShellProps {
  /** Which page's title/tagline to show, from the `pages` dictionary section. */
  readonly page: keyof Messages['pages'];
  readonly children: React.ReactNode;
  /** Topic pages: their own heading and lead instead of the module's. */
  readonly heading?: React.ReactNode;
  readonly tagline?: React.ReactNode;
  /** Trail above the heading, e.g. ECE Labsim › AC circuits. Replaces the plain home link. */
  readonly crumbs?: readonly { readonly href: string; readonly label: React.ReactNode }[];
  /** Below the content; defaults to the module's About section. */
  readonly footer?: React.ReactNode;
  /** The practice-tools box; off for modules with no questions to practise. */
  readonly tools?: boolean;
}

export function ModuleShell({
  page,
  children,
  heading,
  tagline,
  crumbs,
  footer,
  tools = true,
}: ModuleShellProps): React.JSX.Element {
  return (
    <>
      <a href="#main-content" className="skip-link">
        <Localized pick={(m) => m.learning.skip} />
      </a>
      <SiteHeader />
      <div className="module-shell">
        <header className="module-heading">
          <div>
            {crumbs ? (
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--foreground)]/60">
                  {crumbs.map((c, i) => (
                    <li key={c.href} className="flex items-center gap-1.5">
                      {i > 0 && <span aria-hidden="true">›</span>}
                      <Link href={c.href} className="hover:text-[var(--foreground)]">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : (
              <Link
                href="/"
                className="text-sm text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
              >
                <Localized pick={(m) => m.common.home} />
              </Link>
            )}
            <p className="eyebrow mt-6">
              <Localized pick={(m) => m.learning.lessonKicker} />
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
              {heading ?? <Localized pick={(m) => m.pages[page].title} />}
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--foreground)]/70">
              {tagline ?? <Localized pick={(m) => m.pages[page].tagline} />}
            </p>
          </div>
          {tools && (
            <div className="module-tools">
              <span className="text-xs font-medium">
                <Localized pick={(m) => m.learning.lessonTools} />
              </span>
              <PracticeModeToggle />
              <TelemetryExportButton />
            </div>
          )}
        </header>
        <main id="main-content" className="flex min-w-0 flex-1 flex-col gap-10">
          <div>{children}</div>
          {footer ?? <ModuleAbout page={page} />}
        </main>
      </div>
    </>
  );
}
