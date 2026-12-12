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

type WorkspaceLanguage = 'he' | 'ar' | 'en';
type WorkspaceTheme = 'light' | 'dark';
interface Window {
  MerhavModuleLocales?: WorkspaceCatalog;
  MerhavUI: {
    readonly language: WorkspaceLanguage;
    readonly theme: WorkspaceTheme;
    t(source: string): string;
    setLanguage(value: WorkspaceLanguage, persist?: boolean): void;
    setTheme(value: WorkspaceTheme | null, persist?: boolean): void;
  };
}


declare function openStatisticsFromAnalysisPlan(plan?:WorkspaceAnalysis | string):boolean;
declare function setDataAnalysisStudy(id?:string):void;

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
interface NavigationOptions {statisticsPlanId?:string; interviews?:InterviewRoute | null}
interface HostedStatistics {
 studyId():string;
 render():void;
 setStudy(id:string):void;
 updateChrome(active:boolean):void;
}
declare function statisticsPlan(): WorkspaceAnalysis | undefined;
declare function renderStatistics():void;
declare function changeDataAnalysisStage(stage:string):void;
declare function renderDataAnalysisSurface(markup:string,options:{phase:string; studyId?:string; onStage:typeof changeDataAnalysisStage; busy:boolean}):void;
declare function setStatisticsWorkspacePlan(plan:string, study:string):void;
declare let qualitativeInterviewRoute: InterviewRoute | null;
declare function statisticsWorkspaceHash():string;
declare function openDataAnalysisPlan(plan?:WorkspaceAnalysis | null,studyId?:string):void;
type QDraft = import('../qualitative.js').SetupDraft & {approvedAt?:string};
type QItem = import('../qualitative.js').SetupItem;
type InterviewResult = import('../qualitative.js').InterviewResult;
type InterviewSummary = import('../qualitative.js').InterviewSummary;
type Transcript = import('../qualitative.js').Transcript;
type TranscriptDraft = Pick<Transcript,'memo' | 'segments'>;
type InterviewSegment = import('../qualitative.js').Segment;
declare const QualitativeSetup:typeof import('../../app/qualitative-setup.cjs');
declare const statisticsDraft:{paperId?:string};
declare function mountQualitativeInterviews(root:HTMLElement,paper:DashboardPaper,route:InterviewRoute):Promise<void>;
