// build-vercel writes these entry points after type checking.
declare module '*/dist/server/startup.mjs' {
  export const html: string;
  export const agendaStyle: string;
}
declare module '*/dist/server/workspace.mjs' {
  const worker: {fetch(request:Request,env:{
    BUCKET:import('../server/supabase-bucket.mjs').SupabaseBucket;
    OPENAI_API_KEY?:string;
    Q0_ACCOUNT_REF?:string;
    INITIAL_WORKSPACE_STATE?:import('./runtime.js').WorkspaceStateSnapshot;
    INCLUDE_INTERVIEW_COUNTS?:boolean;
  }):Promise<Response>};
  export default worker;
}
