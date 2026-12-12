import type {
  RecordRow,
  ResearchState,
  ToolArgs,
  Factory,
  Failure,
  WriteContext,
  Schema,
  Hints,
  Tool,
} from './contracts/mcp.js';
('use strict');

function buildChapterTool({
  object,
  projectId,
  chapterId,
  title,
  idempotencyKey,
  updateAnnotations,
}: Factory) {
  return {
    name: 'update_research_draft',
    description:
      'Edit an existing chapter in the selected project. Read the chapter via get_research_context first and copy its exact updated_at or null. Send a new title or the complete revised plain-text content. Preserve unrelated text. Use create_research_draft to save a separate version. Retry with the original idempotency key.',
    inputSchema: object(
      {
        research_project_id: projectId,
        chapter_id: chapterId,
        title,
        content: {
          type: 'string',
          minLength: 1,
          maxLength: 24000,
          description: 'Entire revised chapter content, including all portions to keep.',
        },
        expected_updated_at: {
          type: ['string', 'null'],
          minLength: 1,
          maxLength: 100,
          description:
            'The exact updated_at value from the chapter read, including null for unmodified legacy chapters.',
        },
        idempotency_key: idempotencyKey,
      },
      ['research_project_id', 'chapter_id', 'expected_updated_at', 'idempotency_key'],
      { anyOf: [{ required: ['title'] }, { required: ['content'] }] },
    ),
    annotations: updateAnnotations,
  };
}

function pendingContentDraft(state: ResearchState, chapter: RecordRow) {
  const key =
    'chapter-writing:' + encodeURIComponent(chapter.paperId!) + ':' + encodeURIComponent(chapter.id);
  const legacy = 'chapters:' + chapter.id + ':' + chapter.paperId;
  return (state.drafts || []).some((draft) => {
    if (
      typeof draft.key !== 'string' ||
      typeof draft.date !== 'string' ||
      typeof draft.data?.content !== 'string'
    )
      return false;
    if (draft.data.content === (chapter.content ?? '')) return false;
    return (
      draft.key === key ||
      draft.key.startsWith(key + ':') ||
      (draft.key === legacy && draft.date > (chapter.updated || ''))
    );
  });
}

function prepareChapterUpdate(state: ResearchState, args: ToolArgs, { ErrorClass, baseline }: WriteContext) {
  const projectId = args.research_project_id.trim();
  if (!(state.papers || []).some((row) => row.id === projectId))
    throw new ErrorClass('PROJECT_NOT_FOUND', 'Research project not found.');
  const current = (state.chapters || []).find(
    (row) => row.id === args.chapter_id.trim() && row.paperId === projectId && !row.sensitive,
  );
  if (!current) throw new ErrorClass('CHAPTER_NOT_FOUND', 'Chapter not found in the selected project.');
  const conflict = () => {
    throw new ErrorClass(
      'RECORD_CHANGED',
      'The chapter has changed. Read the latest chapter before making another edit.',
    );
  };
  if ((current.updated || null) !== args.expected_updated_at) conflict();
  const patch: Record<string, string> = {};
  if (Object.hasOwn(args, 'title')) patch.title = args.title.trim();
  if (Object.hasOwn(args, 'content')) {
    if (current.content != null && typeof current.content !== 'string') {
      throw new ErrorClass('UNSUPPORTED_CHAPTER_FORMAT', 'This chapter cannot be edited as plain text.');
    }
    patch.content = args.content;
    if (current.content !== patch.content && pendingContentDraft(state, current)) {
      throw new ErrorClass(
        'PENDING_CHAPTER_DRAFT',
        'There is an unpublished edit in this chapter. Save or review it in the chapter editor, or create a separate chapter.',
      );
    }
  }
  if (
    baseline &&
    Object.keys(patch).some((key) => baseline[key] !== current[key] && patch[key] !== current[key])
  )
    conflict();
  const changed = Object.entries(patch).some(([key, value]) => value !== (current[key] ?? ''));
  return { data: { id: current.id, ...patch }, current, changed };
}

export = { buildChapterTool, prepareChapterUpdate };
