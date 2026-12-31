declare const StatisticsEngine:typeof import('../../app/statistics-engine.cjs');
interface DataColumn {
  name:string; type:string; n:number; missing:number; unique:number; mode:string[];
  frequencies:[string,number][]; min?:number; max?:number; range?:number; mean?:number;
  median?:number; variance?:number|null; sd?:number|null; q1?:number|null; q3?:number|null; iqr?:number;
}
interface ColumnProfile {
  rows:number; columns:number; missing:number; missingPct:number; duplicateRows:number; variables:DataColumn[];
}
interface VariableMap {
  index:number; name:string; scale:string; role:string; construct:string; dimension:string;
  question:string; items:string; reversed:boolean|null; coding:string; missingRule:string;
}
interface WorkspaceAnalysis {
  approach?:string; question?:string; mappings?:VariableMap[]; fileId?:string; fileName?:string;
  archivedAt?:string; rowCount?:number; columnCount?:number;
}
interface StatisticsDraft {
  paperId:string; approach:string; planId:string; planRevision:string; planColumns:Record<string,string>;
  planMappingApplied:boolean; file:File|null; fileLabel:string; savedFileId:string; rows:string[][]; headers:string[];
  quality:(Omit<ReturnType<typeof parseResearchCsv>['quality'],'irregularRows'>&{irregularRows?:number[]})|null; analysis:ColumnProfile|null; parseError:string;
  attachmentOnly:boolean; loading:boolean; variableMap:VariableMap[]; mappingKey:string; mappingSearch:string;
  method:string; analysisX:string; analysisY:string; groupIndex:string; groupA:string; groupB:string;
  analysisQuestion:string; assumptionsAcknowledged:boolean; inferenceResult:InferenceResult|null;
}
interface WorkspaceControls {
  '#statistics-label':HTMLInputElement;
  '#statistics-attachment-label':HTMLInputElement;
  '.statistics-attachment-save':HTMLButtonElement;
  '[data-statistics-save-csv]':HTMLButtonElement;
}

type Calculation<K extends keyof typeof StatisticsEngine> = ReturnType<typeof StatisticsEngine[K]>;
type GuidedStatistics = Partial<Omit<Calculation<'oneWayAnova'>,'p'> & Calculation<'mannWhitney'>> &
  Partial<Omit<Calculation<'welch'>,'p'|'t'|'ci'> & Omit<Calculation<'pearson'>,'p'|'ci'>> &
  {p?:number|null;ci?:number[]|null;rho?:number;pApproximate?:boolean};
interface GuidedResult {
  method:string; methodLabel:string; question:string;
  xName:string; yName:string; groupName:string; groupA:string; groupB:string;
  missing:number; stats:GuidedStatistics; dataFileName:string;
  fileId:string|null; paperId:string; engineVersion:string; calculatedAt:string; error?:never;
}
type InferenceResult = GuidedResult | {error:string};
declare let statisticsMethodExplanation:(method:string)=>string;
interface Window {
  copyStatisticsDraftParagraph():Promise<void>;
  copyStatisticsDescriptiveParagraph():Promise<void>;
}
