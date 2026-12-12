// The adapter consumes this small subset of the existing pg runtime API.
declare module 'pg' {
  class Pool {
    constructor(options:{user:string;password:string;host:string;port:number;database:string;
      ssl:{rejectUnauthorized:boolean;ca?:string};max:number;connectionTimeoutMillis:number;query_timeout:number;allowExitOnIdle:boolean});
    on(event:'error', handler:(error:Error)=>void):this;
    query<Row>(text:string, values:string[]):Promise<{rows:Row[]}>;
  }
  const pg:{Pool:typeof Pool};
  export default pg;
}
