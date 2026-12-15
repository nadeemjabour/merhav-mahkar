import type {Category,CategoryDraft,CategoryState} from '../../contracts/qualitative-categories.js';
import Categories = require('../../app/qualitative-categories.cjs');
import Coding = require('../../app/qualitative-coding.cjs');
import Interviews = require('../../app/qualitative-interviews.cjs');
import {fixture,query} from './qualitative.cjs';

export function scenario(method='framework',others:string[]=[]) {
  const base=fixture(method);
  const state:CategoryState=base.state;
  const term={...base.draft.codes[0],id:crypto.randomUUID(),name:'Repeated'};
  base.draft.codes.push(term,{...term,id:crypto.randomUUID(),name:'Questionable'});
  const repeat={...base.row,id:crypto.randomUUID(),codeId:term.id,rationale:'Another perspective'};
  base.draft.assignments.push(repeat);
  const evidence:Category['evidence']=[{assignmentId:base.row.id,role:'support'},{assignmentId:repeat.id,role:'support'}];
  for (const participantCode of others) {
    const interviewId=crypto.randomUUID();
    Interviews.save(state,{...base.intake,interviewId,participantCode},'import');
    const tr=Interviews.read(state,{...query,interviewId}).interview!.selected;
    const segments=base.segments.map((s,i)=>({...s,id:tr.segments[i].id}));
    Interviews.save(state,{...base.approval,interviewId,segments},'reviewed');
    const ref={interviewId,versionId:tr.id};
    base.draft.sources.push(ref);
    const id=crypto.randomUUID();
    base.draft.assignments.push({...base.row,...ref,participantCode,segmentId:segments[1].id,id,observation:'contradiction'});
    base.draft.skipped.push({...base.draft.skipped[0],...ref,segmentId:segments[2].id});
    if (participantCode!=='P03') evidence.push({assignmentId:id,role:'contradiction'});
  }
  Coding.save(state,base.submit,'submit');
  Coding.save(state,base.decision(),'approved');
  const codingVersionId=base.read().selected!.id;
  const category:Category={id:crypto.randomUUID(),name:'חזרה · عودة',definition:'Coming back',rationale:'Contrasting accounts',
    inclusion:'Explicit return',exclusion:'Departure',codeIds:[base.row.codeId,term.id],itemIds:[...base.row.itemIds],
    emergent:false,evidence,gaps:[]};
  const draft:CategoryDraft={codingVersionId,adaptation:'Compare across cases while keeping each context',
    categories:[category],unplaced:[{codeId:base.draft.codes[2].id,status:'ambiguous',reason:'Needs context'}]};
  const submit={...query,action:'submit' as const,expectedRevision:0,draft};
  const read=()=>Categories.read(state,query);
  const decision=()=>({...query,action:'approve' as const,expectedRevision:read().revision,versionId:read().selected!.id,
    reviewedByHuman:true,note:'Checked cases',researcherName:'Reviewer'});
  return {base,state,read,category,submit,decision,draft};
}
