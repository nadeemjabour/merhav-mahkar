/// <reference path="../statistics.d.ts" />
interface ColumnSelection {
  name: string;
  index: number;
  scale: string;
  selected: boolean;
  coding: string;
  codingStatus: string;
  treat99Missing: boolean;
  /** Questionnaire scale limits confirmed by the researcher for reverse scoring. */
  scaleMin?: number | null;
  scaleMax?: number | null;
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
  /** Fingerprint of the results shown when each paragraph was last edited. */
  paragraphBasis: Record<string, string>;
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
  irregularRows: number[];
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
