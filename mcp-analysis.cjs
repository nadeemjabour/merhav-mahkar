'use strict';

const scales = ['interval', 'ratio', 'ordinal', 'nominal'];
// Names and decision rules mirror the method selector in app/analysis-planner-page.js.
const methods = {
  descriptive: ['סטטיסטיקה תיאורית', 'העמודות יופיעו במיפוי המשתנים לצורך סיכום תיאורי.'],
  welch: ['Welch t לשתי קבוצות', 'לשתי קבוצות עצמאיות. בחרו את שתי הקבוצות במסך הניתוח.'],
  mannwhitney: ['Mann–Whitney U לשתי קבוצות', 'לשתי קבוצות עצמאיות. בחרו את שתי הקבוצות במסך הניתוח.'],
  anova: ['ANOVA חד־כיוונית', 'להשוואת ממוצעים בין שלוש קבוצות עצמאיות או יותר.'],
  pearson: ['מתאם Pearson', 'לבחינת קשר ליניארי בין שני משתנים מספריים.'],
  spearman: ['מתאם Spearman', 'לבחינת קשר מונוטוני בין שני משתנים מספריים או סדריים.']
};
const textField = maxLength => ({type:'string', minLength:1, maxLength});
const choice = values => ({type:'string', enum:values});
function analysisTools({object, projectId, idempotencyKey, annotations, createAnnotations}) {
  const plan = {
    research_project_id:projectId, title:textField(300), question:textField(3000),
    outcome:textField(300), predictor:textField(300), outcome_scale:choice(scales),
    predictor_scale:choice(scales), method:choice(Object.keys(methods)), idempotency_key:idempotencyKey
  };
  return [
    {
      name:'get_research_analysis',
      description:'Read the selected study’s saved analysis plans, active dataset metadata, or saved statistical results. The results are previously computed aggregates. No participant rows are returned. Use record_id for an exact record within the chosen section.',
      inputSchema:object({research_project_id:projectId, section:choice(['plans','datasets','results']),
        record_id:textField(300), offset:{type:'integer', minimum:0, maximum:100000},
        limit:{type:'integer', minimum:1, maximum:25}}, ['research_project_id','section']),
      annotations
    },
    {
      name:'create_research_analysis_plan',
      description:'Save a quantitative analysis plan to the selected study with its question, outcome, predictor, measurement scales, and planned method. This creates a plan visible in Data and Analysis. No test is run. Use this when the researcher asks to save a plan. Retry uncertain writes with the same idempotency_key.',
      inputSchema:object(plan, Object.keys(plan)), annotations:createAnnotations
    }
  ];
}

function methodSupportsScales(method, outcome, predictor) {
  const numeric = scale => scale === 'ratio' || scale === 'interval';
  const ranked = scale => numeric(scale) || scale === 'ordinal';
  const grouping = predictor === 'nominal' || predictor === 'ordinal';
  switch (method) {
    case 'descriptive': return true;
    case 'pearson': return numeric(outcome) && numeric(predictor);
    case 'spearman': return ranked(outcome) && ranked(predictor);
    case 'welch':
    case 'anova': return numeric(outcome) && grouping;
    case 'mannwhitney': return ranked(outcome) && grouping;
    default: return false;
  }
}

function analysisPlanFields(args, McpError) {
  const outcome = args.outcome.trim(), predictor = args.predictor.trim();
  if (!methodSupportsScales(args.method, args.outcome_scale, args.predictor_scale))
    throw new McpError('VALIDATION_ERROR','The method is incompatible with the selected variables’ measurement scales.');
  const [method, assumptions] = methods[args.method];
  return {paperId:args.research_project_id.trim(), type:'analysis_plan', title:args.title.trim(),
    questionText:args.question.trim(), approach:'quant', variables:[outcome, predictor].join(' · '),
    outcome, predictor, outcomeScale:args.outcome_scale, predictorScale:args.predictor_scale,
    statisticsTest:args.method === 'descriptive' ? '' : args.method, method, assumptions};
}

const plain = (value, limit=300) => typeof value === 'string' ? value.slice(0,limit) : null;
const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
function analysisPlanRecord(row) {
  return {id:row.id, research_project_id:row.paperId, title:plain(row.title), question:plain(row.questionText,3000),
    outcome:plain(row.outcome), predictor:plain(row.predictor), outcome_scale:plain(row.outcomeScale),
    predictor_scale:plain(row.predictorScale), method:plain(row.statisticsTest) || (row.type === 'analysis_plan' ? 'descriptive' : null),
    method_label:plain(row.method), assumptions:plain(row.assumptions,1500), updated_at:row.updated || null};
}

function datasetRecord(row, file) {
  return {id:row.id, research_project_id:row.paperId, file_id:file.id, file_name:plain(file.name),
    title:plain(row.title), type:row.type, rows:count(row.rowCount), columns:count(row.columnCount),
    blank_cells:count(row.blankCells), duplicate_rows:count(row.duplicateRows), updated_at:plain(row.updated)};
}

// Only known aggregate fields may leave the workspace; imported records can contain raw rows
// or arbitrary nested properties. Filtering the keys also bounds the size of each result.
const aggregateKeys = ['n','N','n1','n2','k','completePairs','r','rho','t','df','df1','df2',
  'dfBetween','dfWithin','F','p','U','U1','U2','z','difference','etaSquared','hedgesG','rankBiserial',
  'slope','intercept','R2','statistic','mean1','mean2','sd1','sd2','ssBetween','ssWithin','msBetween','msWithin',
  'se','cohensD','auc','cliffsDelta','pApprox'];
function resultRecord(row, file) {
  if (row.type === 'analysis_workbench_state') {
    // The desktop workbench stores participant scores beside each aggregate.
    // Keep its descriptive and inferential display summaries separate from those raw arrays.
    const measures=Array.isArray(row.results) ? row.results : [];
    const numericFields=['valid','missing','mean','median','sd','variance','min','max','range','q1','q3'];
    const aggregateMeasures=measures.slice(0,50).map(measure=>({
      name:plain(measure.name),statistics:Object.fromEntries(numericFields.filter(key=>Number.isFinite(measure[key])).map(key=>[key,measure[key]]))
    }));
    const latest=row.inferentialResult;
    // Saved workbench tests use display pairs (some numeric expressions are formatted as strings).
    const statPairs=values=>Array.isArray(values) ? values.slice(0,20).filter(pair=>Array.isArray(pair) &&
      typeof pair[0]==='string' && (Number.isFinite(pair[1]) || typeof pair[1]==='string'))
      .map(([label,value])=>({label:plain(label,100),value:Number.isFinite(value)?value:plain(value,120)})) : [];
    return {id:row.id,type:row.type,research_project_id:row.paperId,file_id:file.id,file_name:plain(file.name),
      total_measures:measures.length,measures:aggregateMeasures,latest_inference:latest?.title ? {
        title:plain(latest.title),calculated_at:plain(latest.createdAt),statistics:statPairs(latest.stats),
        outcomes:Array.isArray(latest.outcomes) ? latest.outcomes.slice(0,50).map(item=>({name:plain(item.name),
          statistics:statPairs(item.stats),error:plain(item.error)})) : []
      } : null,updated_at:plain(row.updated)};
  }
  const result = row.result || {};
  const stats = Object.fromEntries(aggregateKeys.filter(key=>Number.isFinite(result[key])).map(key=>[key,result[key]]));
  if (Array.isArray(result.ci) && result.ci.length === 2 && result.ci.every(Number.isFinite)) stats.ci=result.ci.slice();
  const variables = Object.fromEntries(['x','y','group'].map(key=>[key,plain(row.variables?.[key])]));
  return {id:row.id,research_project_id:row.paperId,file_id:file.id,file_name:plain(file.name),
    question:plain(row.question,3000),method:plain(row.method),method_label:plain(row.methodLabel),variables,
    complete_cases:count(row.completeCases),excluded_for_missing:count(row.excludedForMissing),
    statistics:stats,p_value_method:plain(result.pMethod,500),assumptions_validated:row.assumptionsValidated === true,
    calculated_at:plain(row.calculatedAt),updated_at:plain(row.updated)};
}

function readAnalysis(state, args, McpError) {
  const studyId = args.research_project_id.trim();
  if (!(state.papers || []).some(p=>p.id===studyId))
    throw new McpError('PROJECT_NOT_FOUND','Research project not found.');
  const files = new Map((state.files || []).filter(file=>file.paperId===studyId && !file.sensitive &&
    !file.archivedAt && !file.trashedAt && !file.deletedAt).map(file=>[file.id,file]));
  const records=(state.analyses || []).filter(row=>row.paperId===studyId && !row.sensitive && !row.archivedAt && !row.deletedAt && !row.trashedAt);
  const hiddenFiles = new Set((state.analyses || []).filter(row=>row.paperId===studyId && (row.archivedAt || row.sensitive || row.deletedAt || row.trashedAt) &&
    ['statistics_dataset','statistics_attachment'].includes(row.type)).map(row=>row.fileId));
  const inSection = row => {
    if (row.fileId && (!files.has(row.fileId) || hiddenFiles.has(row.fileId))) return false;
    if (args.section==='plans') return row.type==='analysis_plan' || (!row.type && Boolean(row.method || row.questionText));
    if (!row.fileId) return false;
    if(args.section==='datasets') return ['statistics_dataset','statistics_attachment'].includes(row.type);
    return row.type==='statistics_result' || (row.type==='analysis_workbench_state' &&
      (Array.isArray(row.results) && row.results.length>0 || Boolean(row.inferentialResult?.title)));
  };
  const id = args.record_id?.trim();
  const rows = records.filter(row=>inSection(row) && (!id || row.id===id))
    .sort((a,b)=>String(b.updated||'').localeCompare(String(a.updated||'')) || String(a.id).localeCompare(String(b.id)));
  if (id && !rows.length) throw new McpError('ANALYSIS_NOT_FOUND','Analysis record not found in this project and section.');
  const offset=args.offset ?? 0, limit=args.limit ?? 10;
  const shape = {plans:analysisPlanRecord,datasets:datasetRecord,results:resultRecord}[args.section];
  return {research_project_id:studyId,section:args.section,total:rows.length,offset,limit,
    next_offset:offset+limit<rows.length ? offset+limit : null,
    [args.section]:rows.slice(offset,offset+limit).map(row=>shape(row,files.get(row.fileId)))};
}

module.exports={analysisTools, readAnalysis, analysisPlanFields, analysisPlanRecord};
