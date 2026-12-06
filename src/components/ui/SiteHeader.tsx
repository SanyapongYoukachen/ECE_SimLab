import Link from 'next/link';
import { Localized } from '@/lib/i18n';
import { LabIcon } from './LabIcon';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-brand" aria-label="ECE Labsim">
          <span className="brand-mark">
            <LabIcon name="wave" />
          </span>
          <span>
            ECE <span className="font-normal">Labsim</span>
            <small>
              <Localized pick={(m) => m.learning.brandCaption} />
            </small>
          </span>
        </Link>
        <nav className="site-nav">
          <Link href="/#labs">
            <Localized pick={(m) => m.learning.library} />
          </Link>
          <Link href="/#how-it-works">
            <Localized pick={(m) => m.learning.howItWorks} />
          </Link>
        </nav>
        <div className="site-preferences">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
