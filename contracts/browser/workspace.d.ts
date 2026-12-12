// Shared globals loaded by the workspace's classic script tags.
type TranslationPair = readonly [english: string, arabic: string];
type WorkspaceCatalog = Record<string,TranslationPair>;
declare var MerhavCoreLocales: WorkspaceCatalog;
declare var MerhavMessages: WorkspaceCatalog;

interface DashboardPaper {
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

declare function workspaceFileList(files: readonly WorkspaceFile[]): string;

declare function uploadFile(): void;
declare function files(paperId?: string,options?: {study:string}): string;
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
 render():void;
 setStudy(id:string):void;
 updateChrome(active:boolean):void;
}
declare function backupCenter(): string;
declare function statisticsPlan(): WorkspaceAnalysis | undefined;
declare function renderStatistics():void;
declare function renderQualitativeWorkspace():void;
declare function changeDataAnalysisStage(stage:string):void;
declare function renderDataAnalysisSurface(markup:string,options:{phase:string; studyId?:string; onStage:typeof changeDataAnalysisStage; busy:boolean}):void;
declare function mountFileCabinet(root:HTMLElement, paper:string, options?:{study:string}):void;
declare const fileCabinet:{hideInternal(id:string):void};
declare function setStatisticsWorkspacePlan(plan:string, study:string):void;
declare function setQualitativeStudy(study:string):void;
declare let qualitativeInterviewRoute: InterviewRoute | null;
declare function statisticsWorkspaceHash():string;
declare function qualitativeHash():string;
declare function openDataAnalysisPlan(plan?:WorkspaceAnalysis,studyId?:string):void;
