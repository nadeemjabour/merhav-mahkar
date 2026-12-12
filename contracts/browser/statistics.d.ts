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
  quality:ReturnType<typeof parseResearchCsv>['quality']|null; analysis:ColumnProfile|null; parseError:string;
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
type InferenceResult = {error:string};
declare function initializeStatisticsMapping():void;
declare const statisticsScaleOptions:string[][];
declare function statisticsMappingStage():string;
declare function statisticsAnalysisStage():string;
declare function statisticsResultsStage():string;
declare function saveResearchCsv():Promise<void>;
