import type {Assignment,CodeDefinition,CodingScope,CodingState,CodingStatus,CodingVersion} from './qualitative-coding.js';

export interface CategorySource extends Pick<CodingScope,'setupVersionId'|'method'|'items'> {
  codingVersionId:string; number:number; participants:string[]; codes:CodeDefinition[]; assignments:Assignment[];
  interviews:Omit<CodingScope['sources'][number],'participantSegments'>[];
}
export interface EvidenceLink {assignmentId:string; role:'support'|'contradiction'}
export interface MatrixGap {participantCode:string; status:'absent'|'not-elicited'; reason:string}
export interface Category {
  id:string; name:string; definition:string; inclusion:string; exclusion:string; rationale:string;
  codeIds:string[]; itemIds:string[]; emergent:boolean; evidence:EvidenceLink[]; gaps:MatrixGap[];
}
export interface UnplacedCode {codeId:string; status:'ungrouped'|'ambiguous'; reason:string}
export interface CategoryDraft {
  codingVersionId:string; adaptation:string; categories:Category[]; unplaced:UnplacedCode[];
}
export interface CategoryVersion extends CategoryDraft {
  id:string; number:number; status:CodingStatus; updatedAt:string; submittedAt?:string;
  decision?:CodingVersion['decision'];
}
export interface CategoryRegister {
  id:string; paperId:string; revision:number; current:CategoryVersion; history:CategoryVersion[];
}
export interface CategoryState extends CodingState {qualitativeCategories?:CategoryRegister[]}
export interface CategoryResult {
  revision:number; versions:Pick<CategoryVersion,'id'|'number'|'status'>[];
  source?:CategorySource; replacement?:CategorySource; selected?:CategoryVersion;
  stale:boolean; pendingInterviews:number; readyForThemes:boolean;
}
export type CategorySave={paperId:string; expectedRevision:number} & (
  {action:'draft'|'submit';draft:CategoryDraft;replaces?:string} |
  {action:'approve'|'reject';versionId:string;reviewedByHuman:boolean;researcherName?:string;note:string}
);
