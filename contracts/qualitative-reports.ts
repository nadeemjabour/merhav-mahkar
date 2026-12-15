import type {Theme,ThemeSource,ThemeState} from './qualitative-themes.js';
import type {SetupItem} from './qualitative.js';
import type {CodingStatus,CodingVersion} from './qualitative-coding.js';
import type {DocumentLanguage} from './documents.js';
import type {StoredRecord,StudyReference} from './storage.js';

export interface Citation {sourceId:string; citation:string}
export interface ReportSource extends ThemeSource {
  themeVersionId:string; themeNumber:number; themes:Theme[]; allItems:SetupItem[];
  corpusReview:string; refinement:string; library:Citation[];
  interviewsReviewed:{interviewId:string; summary:string; memo:string; language:string}[];
  translations:{assignmentId:string; text:string; language:string}[];
}
export type Coverage='pending'|'supported'|'partial'|'insufficient';
export interface Answer {
  itemId:string; coverage:Coverage; themeIds:string[]; questionIds:string[];
  finding:string; interpretation:string; gap:string; conclusion:string; recommendation:string;
}
export interface Reference extends Citation {
  verified:boolean; release:boolean; verification:string; discussion:string; themeIds:string[];
}
export type Narrative=Record<'title'|'scope'|'summary'|'problem'|'procedures'|'sampling'|'collection'|'profiles'|
  'discussion'|'literatureLimits'|'contribution'|'limitations'|'reflexivity'|'quality'|'ethics'|'ai'|'appendix'|'proposals',string>;
export type Publication=Record<'title'|'scope'|'summary'|'problem'|'procedures'|'profiles'|'interviews'|'coding'|
  'themes'|'findings'|'objectives'|'discussion'|'conclusions'|'rigor',string>;
export interface ReportDraft {
  themeVersionId:string; answers:Answer[]; references:Reference[]; narrative:Narrative;
  appendixAuthorized:boolean; publication:Publication|null;
}
export interface ReportVersion extends ReportDraft {
  id:string; number:number; status:CodingStatus; updatedAt:string; submittedAt?:string;
  decision?:(NonNullable<CodingVersion['decision']> & {publicationReviewed:boolean});
}
export interface ReportRegister {
  id:string; paperId:string; revision:number; current:ReportVersion; history:ReportVersion[];
}
export interface ReportState extends ThemeState {
  sources?:StoredRecord[]; chapters?:StudyReference[]; qualitativeReports?:ReportRegister[];
}
export interface ReportResult {
  revision:number; versions:Pick<ReportVersion,'id'|'number'|'status'>[];
  source?:ReportSource; replacement?:ReportSource; selected?:ReportVersion;
  stale:boolean; pendingInterviews:number; approved:boolean;
}
type RequestBase={paperId:string;expectedRevision:number};
export type ReportSave=RequestBase & (
  {action:'draft'|'submit';draft:ReportDraft;replaces?:string} |
  {action:'approve'|'reject';versionId:string;reviewedByHuman:boolean;researcherName?:string;note:string;publicationReviewed:boolean}
);
export type ReportExport=RequestBase & {action:'export';versionId:string;language:DocumentLanguage;
  audience:'confidential'|'publication';confirmed:boolean};
