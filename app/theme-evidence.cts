import type {Theme,ThemeSource} from '../contracts/qualitative-themes.js';

// Category and assignment form the evidence reference. A single extract can serve several groups.
function key(categoryId:string,assignmentId:string) {
  return categoryId+'/'+assignmentId;
}
function index(source:ThemeSource) {
  const categories=new Map(source.categories.map(c=>[c.id,c]));
  const assignments=new Map(source.assignments.map(a=>[a.id,a]));
  const codes=new Map(source.codes.map(c=>[c.id,c]));
  const links=new Map<string,ThemeSource['categories'][number]['evidence'][number]>();
  for (const c of source.categories) for (const link of c.evidence) links.set(key(c.id,link.assignmentId),link);
  return {categories,assignments,codes,links};
}
type SourceIndex=ReturnType<typeof index>;

function requiresReview(source:SourceIndex,categoryId:string,assignmentId:string) {
  return source.links.get(key(categoryId,assignmentId))?.role==='contradiction' ||
    source.assignments.get(assignmentId)?.observation!=='ordinary';
}

function trace(theme:Theme,source:SourceIndex) {
  const participants=new Set<string>(), passages=new Set<string>(), codes=new Set<string>();
  const seen=new Set<string>(), represented=new Set<string>();
  let support=0,contradictions=0,pending=0;
  let firstPending:{categoryId:string;assignmentId:string;field:'role'|'reason'}|undefined;
  function needsDecision(categoryId:string,assignmentId:string,field:'role'|'reason') {
    pending++;
    firstPending??={categoryId,assignmentId,field};
  }
  for (const choice of theme.evidence) {
    const k=key(choice.categoryId,choice.assignmentId);
    const prior=source.links.get(k)!;
    const assignment=source.assignments.get(choice.assignmentId)!;
    seen.add(k);
    if (choice.role!==prior.role && !choice.reason.trim()) needsDecision(choice.categoryId,choice.assignmentId,'reason');
    if (choice.role==='set-aside') continue;
    if (choice.role==='support') support++;
    else contradictions++;
    represented.add(choice.categoryId);
    codes.add(assignment.codeId);
    participants.add(assignment.participantCode);
    passages.add([assignment.interviewId,assignment.versionId,assignment.segmentId,assignment.start,assignment.end].join('/'));
  }
  for (const id of theme.categoryIds) {
    for (const {assignmentId} of source.categories.get(id)!.evidence) {
      if (!seen.has(key(id,assignmentId)) && requiresReview(source,id,assignmentId)) needsDecision(id,assignmentId,'role');
    }
  }
  return {participants:[...participants],passages:passages.size,codes:[...codes],represented,
    support,contradictions,pending,firstPending};
}

// Stable depth-first order, with an iterative walk to handle long chains in imported data.
function order(themes:Theme[]) {
  const children=new Map<string,Theme[]>();
  for (const theme of themes) {
    if (!children.has(theme.parentId)) children.set(theme.parentId,[]);
    children.get(theme.parentId)!.push(theme);
  }
  const stack=(children.get('') || []).map(theme=>({theme,depth:0})).reverse();
  const result:typeof stack=[];
  while (stack.length) {
    const node=stack.pop()!;
    result.push(node);
    const nested=children.get(node.theme.id) || [];
    for (let i=nested.length-1;i>=0;i--) stack.push({theme:nested[i],depth:node.depth+1});
  }
  return result;
}
export = {index,key,requiresReview,trace,order};
