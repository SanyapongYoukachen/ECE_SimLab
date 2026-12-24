'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MESSAGES, useMessages, type Messages } from '@/lib/i18n';
import { LabIcon, type LabIconName } from './LabIcon';

type Category = 'all' | 'circuits' | 'signals' | 'devices' | 'power';
type ModuleKey = keyof Messages['landing']['modules'];
const MODULES: readonly {
  key: ModuleKey;
  category: Exclude<Category, 'all'>;
  icon: LabIconName;
  tags: string;
}[] = [
  { key: 'circuits', category: 'circuits', icon: 'circuit', tags: 'V = IR · DC' },
  { key: 'ac', category: 'circuits', icon: 'wave', tags: 'RMS · RLC · 3φ' },
  { key: 'electronics', category: 'devices', icon: 'chip', tags: 'P/N · BJT' },
  { key: 'convolution', category: 'signals', icon: 'wave', tags: 'x[n] ∗ h[n]' },
  { key: 'fourier', category: 'signals', icon: 'wave', tags: 'FFT · DSP' },
  { key: 'sensors', category: 'devices', icon: 'sensor', tags: 'LDR · NTC · ADC' },
  { key: 'simulator', category: 'circuits', icon: 'circuit', tags: 'R₁R₄ = R₂R₃' },
  { key: 'actuators', category: 'devices', icon: 'motor', tags: 'Relay · NO/NC' },
  {
    key: 'machines',
    category: 'power',
    icon: 'machine',
    tags: 'Transformer · Induction · DC · Stepper · Synchronous',
  },
];
const CATEGORIES: readonly Category[] = ['all', 'circuits', 'signals', 'devices', 'power'];

export function LabLibrary() {
  const m = useMessages();
  const t = m.learning;
  const [category, setCategory] = useState<Category>('all');
  const [query, setQuery] = useState('');
  const needle = query.trim().toLocaleLowerCase();
  const modules = MODULES.filter((module) => {
    const text = [
      m.landing.modules[module.key].title,
      m.landing.modules[module.key].description,
      MESSAGES.en.landing.modules[module.key].title,
      module.tags,
    ]
      .join(' ')
      .toLocaleLowerCase();
    return (category === 'all' || module.category === category) && text.includes(needle);
  });

  return (
    <section id="labs" className="lab-library" aria-labelledby="library-title">
      <div className="library-heading">
        <div>
          <p className="eyebrow">{t.libraryKicker}</p>
          <h2 id="library-title">{t.libraryTitle}</h2>
          <p className="muted">{t.libraryIntro}</p>
        </div>
        <span className="library-count">{t.labCount(MODULES.length)}</span>
      </div>
      <div className="library-toolbar">
        <div className="library-filters" role="group" aria-label={t.filterLabel}>
          {CATEGORIES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              {t.categories[value]}
            </button>
          ))}
        </div>
        <label className="library-search">
          <LabIcon name="search" />
          <span className="sr-only">{t.search}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
          />
        </label>
      </div>
      <p className="sr-only" role="status">
        {t.labCount(modules.length)}
      </p>
      <nav className="lab-cards" aria-label={t.library}>
        {modules.map((module) => (
          <Link
            key={module.key}
            href={`/${module.key}`}
            className={`lab-card lab-card-${module.category}`}
            aria-label={m.landing.modules[module.key].title}
          >
            <div className="card-top">
              <span className="lab-icon">
                <LabIcon name={module.icon} />
              </span>
              <span className="card-category">{t.categories[module.category]}</span>
              <LabIcon name="arrow" className="card-arrow" />
            </div>
            <h3>{m.landing.modules[module.key].title}</h3>
            <p>{m.landing.modules[module.key].description}</p>
            <div className="card-bottom">
              <span className="font-mono">{module.tags}</span>
              <span>
                {t.openLab} <span aria-hidden="true">↗</span>
              </span>
            </div>
          </Link>
        ))}
      </nav>
      {modules.length === 0 && (
        <div className="library-empty">
          <LabIcon name="search" />
          <h3>{t.noResults}</h3>
          <p>{t.noResultsHint}</p>
          <button
            className="button-secondary"
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
          >
            {t.resetFilters}
          </button>
        </div>
      )}
    </section>
  );
}
