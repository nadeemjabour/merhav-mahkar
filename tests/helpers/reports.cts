import type {ReportState} from '../../contracts/storage.js';
import type {ReportSource,ReportExport} from '../../contracts/qualitative-reports.js';
import Model = require('../../app/report-model.cjs');
import Reports = require('../../app/qualitative-reports.cjs');
import Themes = require('../../app/qualitative-themes.cjs');
import {study} from './themes.cjs';
import {query} from './qualitative.cjs';

export function example(source:ReportSource) {
  const draft=Model.blank(source);
  for (const k of Model.narrativeKeys) draft.narrative[k]='Private sample '+k;
  draft.narrative.title='Synthetic study · מחקר לדוגמה · دراسة تجريبية';
  draft.appendixAuthorized=true;
  draft.publication=Model.empty(Model.publicationKeys);
  for (const k of Model.publicationKeys) draft.publication[k]='Anonymous example '+k;
  for (const a of draft.answers) {
    a.themeIds=Model.availableThemes(source,a.itemId).map(t=>t.id);
    if (!a.themeIds.length) {
      a.coverage='insufficient';
      a.gap='Not addressed';
    } else {
      a.coverage='partial';
      for (const k of Model.answerKeys) a[k]='Private assessment '+k;
    }
  }
  return draft;
}
export function reportStudy() {
  const q4=study();
  const state:ReportState=q4.state;
  Themes.save(state,q4.submit,'submit');
  Themes.save(state,q4.decision(),'approved');
  state.sources=[{id:'source-one',paperIds:['p1'],title:'Synthetic reference',year:'2026'},
    {id:'source-two',paperId:'p1',title:'Unverified work'},{id:'other',paperId:'p2',title:'Different project'}];
  const read=()=>Reports.read(state,query);
  const source=read().source!;
  const draft=example(source);
  draft.answers[0].questionIds=[draft.answers[1].itemId];
  draft.references=source.library.map((r,i)=>({...r,verified:i===0,verification:'Private verification',
    discussion:'Reviewed for relevance',release:false,themeIds:[source.themes[0].id]}));
  const submit={...query,action:'submit' as const,expectedRevision:0,draft};
  const decision=()=>({...query,action:'approve' as const,expectedRevision:read().revision,versionId:read().selected!.id,
    reviewedByHuman:true,publicationReviewed:true,note:'Private feedback',researcherName:'Private researcher'});
  const download=(audience:ReportExport['audience']='confidential',language:ReportExport['language']='en'):ReportExport=>
    ({...query,action:'export',versionId:read().selected!.id,expectedRevision:read().revision,audience,language,confirmed:true});
  return {state,q4,read,draft,submit,decision,download,source};
}
