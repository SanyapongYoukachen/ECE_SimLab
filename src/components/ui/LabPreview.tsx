import { Localized } from '@/lib/i18n';

/** A decorative circuit sketch, not an interactive simulation. */
export function LabPreview() {
  return (
    <div className="lab-preview" aria-hidden="true">
      <div className="preview-topline">
        <span className="preview-dots">
          <i />
          <i />
          <i />
        </span>
        <span>
          <Localized pick={(m) => m.learning.previewLabel} />
        </span>
        <span className="preview-status" />
      </div>
      <div className="preview-grid">
        <span className="preview-equation">V = IR</span>
        <svg viewBox="0 0 400 215" fill="none" className="preview-circuit">
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M70 95V45h100l7-12 12 24 12-24 12 24 12-24 7 12h98v130H70v-50" />
            <circle cx="70" cy="110" r="24" />
            <path d="M63 103h14m-7-7v14m-7 10h14" />
            <path d="M282 175h-70" stroke="#69d5b7" />
            <path d="m223 169-11 6 11 6" stroke="#69d5b7" />
          </g>
          <g fill="currentColor" fontSize="14" fontFamily="monospace">
            <text x="10" y="65">
              12 V
            </text>
            <text x="177" y="84">
              1 kΩ
            </text>
            <text x="154" y="205" fill="#69d5b7">
              I = 12 mA
            </text>
          </g>
          <g fill="#69d5b7">
            <circle cx="115" cy="45" r="4" />
            <circle cx="330" cy="100" r="4" />
            <circle cx="130" cy="175" r="4" />
          </g>
        </svg>
      </div>
      <div className="preview-readouts">
        <div>
          <span>
            <Localized pick={(m) => m.learning.voltage} />
          </span>
          <strong>
            12.0 <small>V</small>
          </strong>
        </div>
        <div>
          <span>
            <Localized pick={(m) => m.learning.resistance} />
          </span>
          <strong>
            1.0 <small>kΩ</small>
          </strong>
        </div>
        <div>
          <span>
            <Localized pick={(m) => m.learning.current} />
          </span>
          <strong className="preview-current">
            12.0 <small>mA</small>
          </strong>
        </div>
      </div>
      <div className="preview-caption">
        <span className="preview-status" />
        <Localized pick={(m) => m.learning.previewCaption} />
      </div>
    </div>
  );
}
