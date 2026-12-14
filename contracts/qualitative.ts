export type Wording = {question:string; objective:string; design?:string; language?:string}
export type SetupChange = 'wording'|'classification'|'evidence'|'method'|'context';
export interface SetupReview {
  previousId:string; previousVersion:number; changes:SetupChange[]; affectedIds:string[]; removedIds:string[];
}
export interface SetupItem {
  id:string; kind:string; original:string; origin:string; classification:string;
  rationale:string; requiredEvidence:string; availableEvidence:string; scope:string;
  qualitativeComponent:string; quantitativeComponent:string;
}
export interface SetupMethod {
  name:string; approach:string; depth:string; justification:string; adaptation:string;
  otherName?:string; approachReason?:string; depthReason?:string;
}
export interface SetupDraft {
  paperId?:string; source:Wording; context:Record<string,string>; items:SetupItem[]; method:SetupMethod;
}
export type SetupApprover = {source:'account';reference:string} | {source:'self';name:string};
export interface AnalysisLink {itemId:string; track:string; method:string|null}
export interface SetupVersion extends SetupDraft {
  analysisLinks?:AnalysisLink[];
  approvedBy?:SetupApprover;
  review?:SetupReview;
  confirmedEvidence?:string[];
  id:string; version:number; status:'approved'|'draft'; updatedAt:string; approvedAt?:string;
}
export interface SetupHistory {revision:number; current:SetupVersion; history:SetupVersion[]}
export interface Study {
  id:string; goal?:unknown; questions?:unknown; method?:unknown; language?:string;
  qualitativeSetup?:SetupHistory;
}
export interface SetupState {
  papers:Study[];
  activity:{id:string;date:string;type:string;paperId:string;message:string}[];
}
export interface SetupSave {
  paperId:string; expectedRevision:number; draft:SetupDraft; approve:boolean;
  confirmedEvidence?:string[]; researcherName?:string; reviewedVersionId?:string;
}
export interface Segment {
  id:string; text:string; review:boolean;
  speaker?:'participant'|'interviewer'|'other'|'unknown'|'';
  speakerCode?:string; timestamp?:string; language?:string;
  translation?:string; translationLanguage?:string; reviewNote?:string;
}
export interface Transcript {
  id:string; number:number; status:'approved'|'draft'; updatedAt:string; approvedAt?:string;
  segments:Segment[]; memo:string; summary?:string;
  approvedBy?:SetupApprover; reviewedAll?:true; setupVersionId?:string;
}
export interface InterviewSource {
  kind:'text'|'txt'|'recording';
  recordingCode?:string; duration?:string; restrictions?:string;
}
export interface Interview {
  source?:InterviewSource;
  id:string; paperId:string; participantCode:string; language:string; date:string;
  revision:number; sourceText:string; consentConfirmedAt:string; current:Transcript; history:Transcript[];
}
export interface InterviewState {papers:Study[];qualitativeInterviews?:Interview[]}
export type InterviewQuery = {paperId:string; interviewId?:string; versionId?:string};
export interface ImportRequest {
  source?:InterviewSource;
  action:'import'; paperId:string; interviewId:string; participantCode:string; consent:boolean;
  language:string; date:string; sourceText:string;
}
export interface VersionRequest {
  action:'save-version'; paperId:string; interviewId:string; expectedRevision:number;
  segments:Segment[]; memo:string; summary?:string; approve:boolean;
  researcherName?:string; reviewedAll?:boolean; setupVersionId?:string;
}
export type VersionSummary = Pick<Transcript,'id'|'number'|'status'|'updatedAt'|'approvedAt'> & {segmentCount:number; reviewCount:number};
export type InterviewSummary = Omit<Interview,'history'|'current'|'sourceText'|'consentConfirmedAt'|'source'> & {
  current:VersionSummary; sourceKind?:InterviewSource['kind']; consentRecorded:boolean; readyForCoding:boolean;
};
export type InterviewDetail = InterviewSummary & {
  source?:InterviewSource;
  sourceText:string; consentConfirmedAt:string; versions:VersionSummary[]; selected:Transcript;
};
export interface InterviewResult {
  setupApproved:boolean; setupVersionId?:string; setupReviewPending?:boolean; interviews:InterviewSummary[]; interview?:InterviewDetail;
}
