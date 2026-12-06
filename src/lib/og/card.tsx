import { ImageResponse } from 'next/og';
import { SITE_URL } from '@/lib/seo';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

/** Shared preview styling; page-specific copy comes from its search metadata. */
export function ogCard({
  kicker,
  title,
  subtitle,
}: {
  readonly kicker: string;
  readonly title: string;
  readonly subtitle: string;
}): ImageResponse {
  const host = new URL(SITE_URL).host;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '48px 64px',
        background: '#f6f8fa',
        color: '#1c2d3b',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 58,
            height: 58,
            borderRadius: 16,
            background: '#087d72',
          }}
        >
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M2 12c4-14 6 14 10 0s6 14 10 0" />
          </svg>
        </div>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{kicker}</div>
        <div
          style={{
            display: 'flex',
            marginLeft: 'auto',
            padding: '12px 18px',
            borderRadius: 24,
            background: '#e3f0ed',
            color: '#087d72',
            fontSize: 18,
          }}
        >
          LEARN BY DOING
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1 }}>
        <div style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.12, letterSpacing: -2 }}>
          {title}
        </div>
        <div style={{ fontSize: 27, color: '#526471', marginTop: 24, lineHeight: 1.45 }}>
          {subtitle}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid #dce4e9',
          paddingTop: 24,
          fontSize: 19,
          color: '#526471',
        }}
      >
        <span>Interactive learning · English & Thai · No installation</span>
        <span>{host}</span>
      </div>
    </div>,
    OG_SIZE
  );
}
