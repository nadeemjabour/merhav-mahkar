// Shared globals loaded by the workspace's classic script tags.
type TranslationPair = readonly [english: string, arabic: string];
type WorkspaceCatalog = Record<string,TranslationPair>;
declare var MerhavCoreLocales: WorkspaceCatalog;
declare var MerhavMessages: WorkspaceCatalog;

interface DashboardPaper {
  qualitativeSetup?:import("../qualitative.js").SetupHistory;
  questions?: string;
  questionnaireSelections?: {question:string; toolIds:string[]; rationales?: Record<string,string>}[];
  readonly id: string;
  readonly title?: string;
  readonly status?: string;
  readonly work?: string;
  readonly priority?: string;
  readonly topic?: string;
  readonly partners?: string | readonly string[];
  readonly updated?: string;
  readonly date?: string;
  readonly due?: string;
  readonly language?: string;
  readonly [field: string]: unknown;
}

// Dashboard dependencies are still provided by earlier runtime slots.

type WorkspaceLanguage = import('../language.js').WorkspaceLanguage;
type WorkspaceTheme = 'light' | 'dark';
interface Window {
  MerhavModuleLocales?: WorkspaceCatalog;
  MerhavUI: {
    readonly language: WorkspaceLanguage;
    readonly theme: WorkspaceTheme;
    t(source: string, targetLanguage?: WorkspaceLanguage): string;
    setLanguage(value: WorkspaceLanguage, persist?: boolean): void;
    setTheme(value: WorkspaceTheme | null, persist?: boolean): void;
  };
}



interface Window {
  SpeechRecognition?: new () => ResearchRecognition;
  webkitSpeechRecognition?: new () => ResearchRecognition;
  webkitAudioContext?: typeof AudioContext;
}
interface ResearchRecognition {
  lang:string;
  continuous:boolean;
  interimResults:boolean;
  onresult: null | ((event:{resultIndex:number;results:SpeechRecognitionResultList})=>void);
  onerror: null | ((event:{error:string})=>void);
  onspeechend: null | (()=>void);
  onend: null | (()=>void);
  start():void;
  stop():void;
  abort():void;
}
interface InterviewRoute {interviewId?:string; versionId?:string; segmentId?:string}
interface NavigationOptions {reports?:boolean; themes?:boolean; categories?:boolean; coding?:boolean; statisticsPlanId?:string; interviews?:InterviewRoute | null}
interface HostedStatistics {
 selectStage(target:string):void;
 studyId():string;
 render():void;
 setStudy(id:string):void;
 updateChrome(active:boolean):void;
}
declare function statisticsWorkspaceHash():string;
type QDraft = import('../qualitative.js').SetupDraft & {approvedAt?:string};
type QItem = import('../qualitative.js').SetupItem;
type InterviewResult = import('../qualitative.js').InterviewResult;
type InterviewSummary = import('../qualitative.js').InterviewSummary;
type Transcript = import('../qualitative.js').Transcript;
type TranscriptDraft = Pick<Transcript,'memo' | 'segments'> & {
  summary:string; researcherName:string; reviewedAll:boolean;
};
type InterviewSegment = import('../qualitative.js').Segment;
declare const CategoryMatrix:typeof import('../../app/category-matrix.cjs');
declare const ThemeReview:typeof import('../../app/theme-evidence.cjs');
declare const ReportModel:typeof import('../../app/report-model.cjs');
declare const TranscriptReview:typeof import('../../app/transcript-review.cjs');
declare const QualitativeSetup:typeof import('../../app/qualitative-setup.cjs');
