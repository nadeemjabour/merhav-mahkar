import type {Theme,ThemeDraft,ThemeState} from '../../contracts/qualitative-themes.js';
import Themes = require('../../app/qualitative-themes.cjs');
import Categories = require('../../app/qualitative-categories.cjs');
import {query} from './qualitative.cjs';
import {scenario} from './categories.cjs';

export function study(method='framework') {
  const prior=scenario(method,['P01','P02']);
  const state:ThemeState=prior.state;
  Categories.save(state,prior.submit,'submit');
  Categories.save(state,prior.decision(),'approved');
  const read=()=>Themes.read(state,query);
  const source=read().source!;
  const category=source.categories[0];
  const theme:Theme={id:crypto.randomUUID(),title:'Returning · عودة',kind:'theme',parentId:'',parentReason:'',
    concept:'Continuity',meaning:'Returning carries earlier experience',inclusion:'Explicit return',exclusion:'Departure',
    categoryIds:[category.id],evidence:category.evidence.map(e=>({...e,categoryId:category.id,reason:''})),
    itemIds:[...category.itemIds],emergent:false,relevance:'Explores continuity',coherence:'Shared experience',
    distinction:'Different from leaving',countercases:'P02 describes a break',alternatives:'Familiarity',limitations:'Few accounts'};
  const draft:ThemeDraft={categoryVersionId:source.categoryVersionId,themes:[theme],
    reviewedInterviewIds:source.interviews.map(s=>s.interviewId),corpusReview:'Reviewed context',refinement:'Narrowed boundaries'};
  const submit={...query,action:'submit' as const,expectedRevision:0,draft};
  const decision=()=>({...query,action:'approve' as const,expectedRevision:read().revision,versionId:read().selected!.id,
    reviewedByHuman:true,note:'Checked themes',researcherName:'Reviewer'});
  return {state,prior,read,source,theme,draft,submit,decision};
}
