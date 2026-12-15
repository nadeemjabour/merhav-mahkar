import type {Category,CategorySource,CategoryState,UnplacedCode} from './qualitative-categories.js';
import type {CodingStatus,CodingVersion} from './qualitative-coding.js';

export interface ThemeSource extends CategorySource {
  categoryVersionId:string; categoryNumber:number; adaptation:string;
  categories:Category[]; unplaced:UnplacedCode[];
}
export interface ThemeEvidence {
  categoryId:string; assignmentId:string; role:'support'|'contradiction'|'set-aside'; reason:string;
}
export interface Theme {
  id:string; title:string; kind:'theme'|'finding'; parentId:string; parentReason:string;
  concept:string; meaning:string; inclusion:string; exclusion:string;
  categoryIds:string[]; evidence:ThemeEvidence[]; itemIds:string[]; emergent:boolean;
  relevance:string; coherence:string; distinction:string; countercases:string; alternatives:string; limitations:string;
}
export interface ThemeDraft {
  categoryVersionId:string; themes:Theme[]; reviewedInterviewIds:string[]; corpusReview:string; refinement:string;
}
export interface ThemeVersion extends ThemeDraft {
  id:string; number:number; status:CodingStatus; updatedAt:string; submittedAt?:string;
  decision?:CodingVersion['decision'];
}
export interface ThemeRegister {
  id:string; paperId:string; revision:number; current:ThemeVersion; history:ThemeVersion[];
}
export interface ThemeState extends CategoryState {qualitativeThemes?:ThemeRegister[]}
export interface ThemeResult {
  revision:number; versions:Pick<ThemeVersion,'id'|'number'|'status'>[];
  source?:ThemeSource; replacement?:ThemeSource; selected?:ThemeVersion;
  stale:boolean; pendingInterviews:number; readyForInterpretation:boolean;
}
export type ThemeSave={paperId:string; expectedRevision:number} & (
  {action:'draft'|'submit';draft:ThemeDraft;replaces?:string} |
  {action:'approve'|'reject';versionId:string;reviewedByHuman:boolean;researcherName?:string;note:string}
);
