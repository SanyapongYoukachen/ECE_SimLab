import type { SVGProps } from 'react';

export type LabIconName =
  | 'wave'
  | 'circuit'
  | 'chip'
  | 'sensor'
  | 'motor'
  | 'machine'
  | 'arrow'
  | 'search'
  | 'book'
  | 'check';

const paths: Record<LabIconName, string> = {
  wave: 'M2 12c4-14 6 14 10 0s6 14 10 0',
  circuit: 'M3 8h5l2-4 4 8 2-4h5M3 8v12h18V8M8 17h8M12 15v4',
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4m6-4v4M9 17v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4',
  sensor: 'M12 13v8m-3 0h6M8 8a6 6 0 0 0 8 0M5 5a10 10 0 0 0 14 0M12 5v1',
  motor: 'M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M19 12h3M12 9v6M9.5 10.5l5 3M14.5 10.5l-5 3',
  // The transformer symbol: two overlapping windings.
  machine:
    'M2.5 12a5.5 5.5 0 1 0 11 0 5.5 5.5 0 1 0-11 0M10.5 12a5.5 5.5 0 1 0 11 0 5.5 5.5 0 1 0-11 0',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  book: 'M12 5v16M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 1',
  check: 'M5 12l4 4L19 6',
};

export function LabIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: LabIconName }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
