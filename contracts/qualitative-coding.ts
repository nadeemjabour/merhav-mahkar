import type {InterviewState,SetupApprover,SetupItem,SetupMethod} from './qualitative.js';

export interface SourceRef {interviewId:string; versionId:string}
export interface SourceChoice extends SourceRef {
  participantCode:string; version:number; participantSegments:string[];
}
export interface SegmentRef extends SourceRef {segmentId:string}
export interface CodeDefinition {
  id:string; name:string; definition:string; inclusion:string; exclusion:string;
}
export interface Assignment extends SegmentRef {
  id:string; codeId:string; participantCode:string; speakerCode?:string; timestamp?:string;
  start:number; end:number; quote:string;
  itemIds:string[]; emergent:boolean; observation:'ordinary'|'minority'|'contradiction';
  context:string; rationale:string; alternatives:string; notes:string;
}
export interface CodingDraft {
  setupVersionId:string; sources:SourceRef[]; codes:CodeDefinition[];
  assignments:Assignment[]; skipped:(SegmentRef & {reason:string})[]; memo:string;
}
export type CodingStatus = 'draft'|'in-review'|'approved'|'rejected';
export interface CodingVersion extends CodingDraft {
  id:string; number:number; status:CodingStatus; updatedAt:string; submittedAt?:string;
  decision?:{actor:SetupApprover; at:string; note:string};
}
export interface CodingRegister {
  id:string; paperId:string; revision:number; current:CodingVersion; history:CodingVersion[];
}
export interface CodingState extends InterviewState {qualitativeCoding?:CodingRegister[]}
export interface CodingQuery {paperId:string; versionId?:string}
export type CodingSave = {paperId:string; expectedRevision:number} & (
  {action:'draft'|'submit'; draft:CodingDraft; replaces?:string} |
  {action:'approve'|'reject'; versionId:string; reviewedByHuman:boolean; researcherName?:string; note:string}
);
export interface CodingScope {
  setupVersionId:string; method:SetupMethod; sources:SourceChoice[];
  items:Pick<SetupItem,'id'|'original'|'kind'|'classification'|'qualitativeComponent'>[];
}
export interface CodingResult {
  revision:number; pendingInterviews:number; active?:CodingScope; scope?:CodingScope; selected?:CodingVersion;
  versions:Pick<CodingVersion,'id'|'number'|'status'>[]; stale:boolean; readyForCategories:boolean;
}
