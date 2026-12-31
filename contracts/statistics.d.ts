type AnalysisReportLanguage = import('./language.js').WorkspaceLanguage;

interface WorkDescription {
  n: number;
  mean: number | null;
  sd: number | null;
  min: number | null;
  max: number | null;
}
/** The settings a saved calculation used, for telling whether it is still up to date. */
interface CalculationBasis {
  basis?: string;
  /** Variables used. Calculated measures are numbered after the file's own columns. */
  inputs?: number[];
  /** Written on save for readers that cannot compare the settings. */
  outdated?: boolean;
}
interface MeasureResult extends Omit<WorkDescription, 'n'>, Omit<CalculationBasis, 'inputs'> {
  name: string;
  items: string[];
  reverse: string[];
  /** Column positions of the items above. Absent in results saved before they were recorded. */
  itemColumns?: number[];
  reverseColumns?: number[];
  /** Scale limits used per reversed item. Absent in results saved under the fixed 1–5 formula. */
  reverseRanges?: [number, number][];
  rule: string;
  missingRule: string;
  valid: number;
  missing: number;
  median: number | null;
  variance: number | null;
  range: number | null;
  q1: number | null;
  q3: number | null;
  scores: (number | null)[];
}
interface WorkReliability {
  name: string;
  itemCount: number;
  reverse: string[];
  /** Scale limits used per reversed item. Absent in results saved under the fixed 1–5 formula. */
  reverseRanges?: [number, number][];
  error?: string;
  validN?: number;
  alpha?: number;
  interpretation?: string;
  note?: string;
  items?: {
    name: string;
    correctedItemTotal: number | null;
    alphaIfDeleted: number | null;
    alphaChange: number | null;
    review: boolean;
    reverse: boolean;
  }[];
}
interface WorkInference extends CalculationBasis {
  title?: string;
  error?: string;
  note?: string;
  createdAt?: string;
  groupName?: string;
  stats?: (number | string)[][];
  variables?: { x?: string; y?: string; group?: string; outcomes?: string[] };
  groups?: { name: string; n: number; mean: number; sd?: number | null }[];
  outcomes?: {
    name: string;
    error?: string;
    stats?: (number | string)[][];
    groups?: { name: string; n: number; mean: number; sd?: number | null }[];
  }[];
}
interface WorkOutput {
  error?: string;
  group?:
    | CalculationBasis & { error: string; groupName?: never; variableName?: never; rows?: never; total?: never }
    | CalculationBasis & {
        error?: undefined;
        groupName: string;
        variableName: string;
        rows: (WorkDescription & { name: string })[];
        total: WorkDescription;
      }
    | null;
  correlation?:
    | CalculationBasis & { error: string; xName?: never; yName?: never; n?: never; rho?: never; p?: never; pMethod?: never }
    | CalculationBasis & {
        error?: undefined;
        xName: string;
        yName: string;
        n: number;
        rho: number;
        p: number | null;
        pMethod: string;
      }
    | null;
}
