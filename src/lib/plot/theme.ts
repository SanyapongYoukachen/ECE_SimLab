/**
 * Canvas cannot read CSS custom properties directly, so we resolve the same
 * tokens the chrome uses (defined in globals.css) once per draw pass. This
 * keeps a single source of truth for colour meaning: input / active / output
 * / structure, fixed across all three modules, light and dark.
 */
export interface PlotTheme {
  readonly input: string;
  readonly active: string;
  readonly output: string;
  readonly structure: string;
  readonly structureFaint: string;
  readonly background: string;
  /** The app's opaque card/page surface (`--surface`) — for painting over wires behind a schematic symbol, unlike `background` which is transparent. */
  readonly surface: string;
  readonly text: string;
  readonly danger: string;
  /** Machines: magnetic flux, magnet poles and the two materials. */
  readonly flux: string;
  readonly north: string;
  readonly south: string;
  readonly steel: string;
  readonly steelDark: string;
  readonly copper: string;
  readonly copperDark: string;
  /** The UI accent: marks whatever part the student is pointing at. */
  readonly accent: string;
}

const FALLBACK: PlotTheme = {
  input: '#5b7db1',
  active: '#d99a3d',
  output: '#3f9c81',
  structure: '#8a93a3',
  structureFaint: '#8a93a333',
  background: '#ffffff',
  surface: '#ffffff',
  text: '#1b1f27',
  danger: '#c0553f',
  flux: '#7c3aed',
  north: '#cf3f35',
  south: '#4d6b9a',
  steel: '#a3abb9',
  steelDark: '#5d6676',
  copper: '#c07a33',
  copperDark: '#7f4a17',
  accent: '#087d72',
};

function cssVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const v = styles.getPropertyValue(name).trim();
  return v.length > 0 ? v : fallback;
}

/** Reads the current plot colour tokens from :root. Safe to call every frame. */
export function readPlotTheme(): PlotTheme {
  if (typeof window === 'undefined') return FALLBACK;
  const styles = getComputedStyle(document.documentElement);
  return {
    input: cssVar(styles, '--plot-input', FALLBACK.input),
    active: cssVar(styles, '--plot-active', FALLBACK.active),
    output: cssVar(styles, '--plot-output', FALLBACK.output),
    structure: cssVar(styles, '--plot-structure', FALLBACK.structure),
    structureFaint: cssVar(styles, '--plot-structure-faint', FALLBACK.structureFaint),
    background: cssVar(styles, '--plot-background', FALLBACK.background),
    surface: cssVar(styles, '--surface', FALLBACK.surface),
    text: cssVar(styles, '--plot-text', FALLBACK.text),
    danger: cssVar(styles, '--plot-danger', FALLBACK.danger),
    flux: cssVar(styles, '--plot-flux', FALLBACK.flux),
    north: cssVar(styles, '--pole-north', FALLBACK.north),
    south: cssVar(styles, '--pole-south', FALLBACK.south),
    steel: cssVar(styles, '--machine-steel', FALLBACK.steel),
    steelDark: cssVar(styles, '--machine-steel-dark', FALLBACK.steelDark),
    copper: cssVar(styles, '--machine-copper', FALLBACK.copper),
    copperDark: cssVar(styles, '--machine-copper-dark', FALLBACK.copperDark),
    accent: cssVar(styles, '--accent', FALLBACK.accent),
  };
}
