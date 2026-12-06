import Link from 'next/link';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/ui';
import { SiteHeader } from '@/components/ui/SiteHeader';
import { LabIcon } from '@/components/ui/LabIcon';
import { LabPreview } from '@/components/ui/LabPreview';
import { LabLibrary } from '@/components/ui/LabLibrary';
import { pageMetadata, siteJsonLd } from '@/lib/seo';
import { Localized } from '@/lib/i18n';

export const metadata: Metadata = pageMetadata('home');

export default function LandingPage(): React.JSX.Element {
  return (
    <>
      <JsonLd data={siteJsonLd()} />
      <a href="#main-content" className="skip-link">
        <Localized pick={(m) => m.learning.skip} />
      </a>
      <SiteHeader />
      <main id="main-content" className="landing-main">
        <section className="learning-hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="hero-dot" />
              <Localized pick={(m) => m.learning.heroKicker} />
            </p>
            <h1 id="hero-title">
              <Localized pick={(m) => m.landing.title} />
            </h1>
            <p className="hero-intro">
              <Localized pick={(m) => m.learning.heroIntro} />
            </p>
            <div className="hero-actions">
              <Link href="/circuits/ohms-law" className="button-primary">
                <Localized pick={(m) => m.learning.start} />
                <LabIcon name="arrow" />
              </Link>
              <Link href="#labs" className="button-secondary">
                <Localized pick={(m) => m.learning.browse} />
                <span aria-hidden="true">↓</span>
              </Link>
            </div>
            <ul className="hero-benefits">
              {(['noSetup', 'ownPace', 'twoLanguages'] as const).map((key) => (
                <li key={key}>
                  <LabIcon name="check" />
                  <Localized pick={(m) => m.learning[key]} />
                </li>
              ))}
            </ul>
          </div>
          <LabPreview />
        </section>
        <LabLibrary />
        <section className="student-start">
          <span className="start-icon">
            <LabIcon name="book" />
          </span>
          <div>
            <h2>
              <Localized pick={(m) => m.learning.studentTip} />
            </h2>
            <p>
              <Localized pick={(m) => m.learning.studentTipBody} />
            </p>
          </div>
          <Link href="/circuits/ohms-law" className="button-secondary">
            <Localized pick={(m) => m.learning.firstLab} />
            <LabIcon name="arrow" />
          </Link>
        </section>
        <section id="how-it-works" className="learning-guide" aria-labelledby="guide-title">
          <p className="eyebrow">
            <Localized pick={(m) => m.learning.guideKicker} />
          </p>
          <h2 id="guide-title">
            <Localized pick={(m) => m.learning.guideTitle} />
          </h2>
          <ol className="learning-steps">
            {[0, 1, 2].map((index) => (
              <li key={index}>
                <span className="step-number">0{index + 1}</span>
                <h3>
                  <Localized pick={(m) => m.learning.steps[index].title} />
                </h3>
                <p>
                  <Localized pick={(m) => m.learning.steps[index].body} />
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer className="site-footer">
        <div>
          <span className="font-semibold">ECE Labsim</span>
          <p>
            <Localized pick={(m) => m.learning.footer} />
          </p>
        </div>
        <p>
          <Localized pick={(m) => m.learning.shareTip} />
        </p>
      </footer>
    </>
  );
}
