/** M03 semantic colors. Keep both themes complete without changing stored data. */
export type AuroraColor = `#${string}`;
export interface AuroraTheme {
  readonly ink: AuroraColor;
  readonly muted: AuroraColor;
  readonly canvas: AuroraColor;
  readonly surface: AuroraColor;
  readonly low: AuroraColor;
  readonly high: AuroraColor;
  readonly border: AuroraColor;
  readonly controlBorder: AuroraColor;
  readonly accent: AuroraColor;
  readonly accentDeep: AuroraColor;
  readonly onAccent: AuroraColor;
  readonly tint: AuroraColor;
  readonly success: AuroraColor;
  readonly successSurface: AuroraColor;
  readonly warning: AuroraColor;
  readonly warningSurface: AuroraColor;
  readonly danger: AuroraColor;
  readonly dangerSurface: AuroraColor;
  readonly focus: AuroraColor;
  readonly rail: AuroraColor;
}
export type AuroraThemes = Readonly<Record<'light' | 'dark', AuroraTheme>>;
