import type {ConversationState,ConversationBucket,ConversationRecord} from '../contracts/storage.js';
'use strict';
const {randomUUID}: typeof import('node:crypto') = require('node:crypto');
const field = 'conversationObjectKeys';
const idFor = (paperId:string) => 'research-chat:' + paperId;
const empty = (paperId:string) => ({id:idFor(paperId),paperId,messages:[],contextPaperId:paperId});
const pointers = (state:ConversationState) => state[field] || {};
const keyFor = (state:ConversationState, id:string) => pointers(state)[id] || 'chats/' + encodeURIComponent(id);

function preservePointers(previous:ConversationState, next:ConversationState) {
  if (previous[field]) next[field] = structuredClone(previous[field]);
  else delete next[field];
}

function validateConversations(chats:unknown, state:ConversationState, paperId?:string): asserts chats is ConversationRecord[] | undefined {
  if (chats === undefined) return;
  const ids = new Set<string>();
  if (!Array.isArray(chats) || chats.some(chat => {
    if (!chat || typeof chat.paperId !== 'string' || chat.id !== idFor(chat.paperId) ||
        ids.has(chat.id) || !Array.isArray(chat.messages) ||
        (paperId !== undefined && chat.paperId !== paperId) ||
        (chat.paperId && !state.papers.some(paper => paper.id === chat.paperId))) return true;
    ids.add(chat.id);
    return false;
  })) throw Error('שיחה בגיבוי אינה תקינה או אינה שייכת למחקר.');
}

async function readConversation(bucket:ConversationBucket, state:ConversationState, paperId:string):Promise<ConversationRecord> {
  const id = idFor(paperId), object = await bucket.get(keyFor(state, id));
  if (!object && pointers(state)[id]) throw Error('השיחה השמורה אינה זמינה באחסון.');
  return object ? object.json() : empty(paperId);
}

async function readConversations(bucket:ConversationBucket, state:ConversationState) {
  const chats = [];
  for (const paperId of ['', ...state.papers.map(paper => paper.id)]) {
    const id = idFor(paperId), object = await bucket.get(keyFor(state, id));
    if (!object && pointers(state)[id]) throw Error('השיחה השמורה אינה זמינה באחסון.');
    if (object) chats.push(await object.json());
  }
  return chats;
}

async function stageConversation(bucket:ConversationBucket, next:ConversationState, chat:ConversationRecord, generation:string = randomUUID()) {
  // Immutable objects stay in the document namespace used by both R2 and the
  // Supabase adapter. Only state.json publishes their visibility.
  const key = 'chats/generations/' + generation + '/' + encodeURIComponent(chat.id);
  const written = await bucket.put(key, JSON.stringify(chat), {onlyIf:{etagDoesNotMatch:'*'}});
  if (!written) throw Error('שמירת השיחה נכשלה.');
  next[field] = {...pointers(next), [chat.id]:key};
}

async function stageRestore(bucket:ConversationBucket, previous:ConversationState, next:ConversationState, chats:unknown, paperId?:string) {
  preservePointers(previous, next); // Backup object keys are never authoritative.
  if (chats === undefined) return; // Legacy backups leave existing chats intact.
  validateConversations(chats, next, paperId);
  const ids = paperId === undefined
    ? new Set(['', ...previous.papers.map(paper => paper.id), ...next.papers.map(paper => paper.id)])
    : new Set([paperId]);
  const generation = randomUUID();
  for (const id of ids) {
    await stageConversation(bucket, next, chats.find(chat => chat.paperId === id) || empty(id), generation);
  }
}

export = {field, preservePointers, validateConversations, readConversation,
  readConversations, stageConversation, stageRestore};
