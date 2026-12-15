// build-vercel writes this entry point after type checking.
declare module '*/dist/server/workspace.mjs' {
  const worker: {fetch(request:Request,env:{
    BUCKET:import('../server/supabase-bucket.mjs').SupabaseBucket;
    OPENAI_API_KEY?:string;
    Q0_ACCOUNT_REF?:string;
    INITIAL_WORKSPACE_STATE?:import('./runtime.js').WorkspaceStateSnapshot;
  }):Promise<Response>};
  export default worker;
}
