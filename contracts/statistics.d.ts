type AnalysisReportLanguage = import('./language.js').WorkspaceLanguage;

interface WorkDescription {
  n: number;
  mean: number | null;
  sd: number | null;
  min: number | null;
  max: number | null;
}
interface MeasureResult extends Omit<WorkDescription, 'n'> {
  name: string;
  items: string[];
  reverse: string[];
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
interface WorkInference {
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
    | { error: string; groupName?: never; variableName?: never; rows?: never; total?: never }
    | {
        error?: undefined;
        groupName: string;
        variableName: string;
        rows: (WorkDescription & { name: string })[];
        total: WorkDescription;
      }
    | null;
  correlation?:
    | { error: string; xName?: never; yName?: never; n?: never; rho?: never; p?: never; pMethod?: never }
    | {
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
