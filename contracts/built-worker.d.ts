// build-vercel writes this entry point after type checking.
declare module '*/dist/server/workspace.mjs' {
  const worker: {fetch(request:Request,env:{
    BUCKET:import('../server/supabase-bucket.mjs').SupabaseBucket;
    OPENAI_API_KEY?:string;
  }):Promise<Response>};
  export default worker;
}
