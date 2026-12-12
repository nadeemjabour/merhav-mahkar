interface ColumnSelection {
  name: string;
  index: number;
  scale: string;
  selected: boolean;
  coding: string;
  codingStatus: string;
  treat99Missing: boolean;
}
interface WorkColumn extends ColumnSelection {
  idLike: boolean;
  textLike: boolean;
  likert: boolean;
  reverse: boolean;
  missing: number;
  examples: string[];
  range: string;
  observedNums: number[];
  values: string[];
}
interface WorkMeasure {
  name: string;
  items: number[];
  reverse: number[];
  rule: string;
  missing: string;
  minimum: number;
  stats: string[];
}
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
interface WorkSettings {
  sourceKey: string;
  measures: WorkMeasure[];
  results: MeasureResult[] | null;
  outputConfig: Record<string, string>;
  outputTables: WorkOutput | null;
  inferentialConfig: { method?: string; x?: string; y?: string; ys?: string[] };
  inferentialResult: WorkInference | null;
  inferentialHistory: WorkInference[];
  reliabilityResults: WorkReliability[];
  paragraphs: Record<string, string>;
  resultView: string;
}
interface Workbench extends WorkSettings {
  file: Uint8Array | null;
  name: string;
  text: string;
  savedFileId: string;
  recordId: string;
  persistTimer: number;
  restorePending: boolean;
  existingFilesOpen: boolean;
  rows: string[][];
  headers: string[];
  delimiter: string;
  encoding: string;
  duplicates: string[];
  issues: string[];
  mapping: WorkColumn[];
  showLikertOnly: boolean;
  paperId: string;
  showDataConsolidation: boolean;
  error: string;
  saveStatus: string;
  distributionViews?: Record<number, string>;
}
interface WorkspaceAnalysis extends Partial<WorkSettings> {
  fileId?: string;
}
interface Window {
  analysisWorkbench: Workbench;
  analysisClearVariableSelection(): void;
  analysisContinue(): void;
  analysisAddMeasure(): void;
  analysisSelectMeasureItems(mi: number, mode: string): void;
  analysisCalculate(): Promise<void>;
  analysisSetResultView(v: string): void;
  analysisSetOutputChoice(key: string, value: string): void;
  analysisBuildSpssTables(): void;
  analysisShowDistribution(index: number, type: string): void;
  analysisRunCronbach(): void;
  analysisRunInferential(): void;
  analysisToggleDataConsolidation(): void;
  analysisPrintConsolidation(): void;
  analysisDownloadConsolidationExcel(): void;
  analysisDownloadReport(): void;
  analysisDownloadWordReport(): Promise<void>;
  analysisRestoreSaved(): Promise<void>;
  analysisRestoreLatest(): Promise<void>;
  analysisRestoreRecord(recordId: string): Promise<void>;
  analysisDownload(): void;
  analysisJumpTo(id: string): void;
}
