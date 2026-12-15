import type {StudyReference,StudyCollection,StudyLinks} from '../contracts/storage.js';
'use strict';

// These are the three study associations already accepted by the source UI.
function linkedPaperIds(record: StudyReference, state: Pick<StudyLinks,"chapters">) {
  const ids = new Set<string>(Array.isArray(record.paperIds) ? record.paperIds : []);
  if (record.paperId) ids.add(record.paperId);
  const chapter = state.chapters?.find(item => item.id === record.chapterId);
  if (chapter && (!ids.size || ids.has(chapter.paperId!))) ids.add(chapter.paperId!);
  return [...ids];
}

const collections:StudyCollection[] = ['chapters','tasks','notes','files','deletedFiles','tools','sources',
  'opportunities','submissions','requirements','analyses','qualitativeInterviews','qualitativeCoding','qualitativeCategories','qualitativeThemes','qualitativeReports'];

function validateStudyLinks<T extends StudyLinks>(next:T, previous:StudyLinks = {papers:[]}) {
  const papers = new Set(next.papers.map(item => item.id));
  const oldPapers = new Set(previous.papers.map(item => item.id));
  for (const key of collections) {
    for (const row of next[key] || []) {
      const old = row.id && previous[key]?.find(item => item.id === row.id);
      const legacyLink = (field:'paperId'|'paperIds', id:string) => old && !oldPapers.has(id) &&
        (field === 'paperId' ? old.paperId === id : Array.isArray(old.paperIds) && old.paperIds.includes(id));
      if (row.paperId && !papers.has(row.paperId) && !legacyLink('paperId', row.paperId)) {
        throw Error('הרשומה מקושרת למחקר שאינו קיים: ' + key);
      }
      if (row.paperIds !== undefined && !Array.isArray(row.paperIds)) {
        if (!old || JSON.stringify(old.paperIds) !== JSON.stringify(row.paperIds)) {
          throw Error('קישורי המחקרים אינם תקינים: ' + key);
        }
      } else if (row.paperIds?.some(id => !papers.has(id) && !legacyLink('paperIds', id))) {
        throw Error('הרשומה מקושרת למחקר שאינו קיים: ' + key);
      }
    }
  }
  return next;
}

export = {linkedPaperIds, validateStudyLinks};
