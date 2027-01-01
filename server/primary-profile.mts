import { createHash } from 'node:crypto';
import type { SupabaseBucket } from './supabase-bucket.mjs';

// This release is explicitly scoped to the single existing site. The two
// server-only digests are checked independently of RLS. No first-user claim,
// email-based assignment, auto-enrollment or fallback from a failed RPC.
export const primaryOrigin = 'https://merhav-mahkar-wine.vercel.app';
const project = process.env.RW_PRIMARY_PROJECT_ID || null;
const provider = process.env.RW_PRIMARY_PROVIDER || null;
const workspaceDigest = process.env.RW_PRIMARY_WORKSPACE_SHA256 || null;
const bindingDigest = process.env.RW_PRIMARY_BINDING_SHA256 || null;
// Optional: one additional approved person, as an editor of the same workspace.
const editorDigest = process.env.RW_PRIMARY_EDITOR_SHA256 || null;
const digest = (s: string) => createHash('sha256').update(s).digest('hex');

export function primaryTarget(env: NodeJS.ProcessEnv) {
  return env.APP_URL === primaryOrigin || env.VERCEL_PROJECT_ID === project || env.SUPABASE_URL === provider;
}

export function isPrimary(env: NodeJS.ProcessEnv, origin: string) {
  return (!env.RW_PRIMARY_ACCESS || ['bound','private-assignments'].includes(env.RW_PRIMARY_ACCESS)) &&
    origin === primaryOrigin && env.APP_URL === primaryOrigin && env.SUPABASE_URL === provider &&
    (!env.VERCEL_PROJECT_ID || env.VERCEL_PROJECT_ID === project) &&
    (!env.VERCEL_ENV || env.VERCEL_ENV === 'production') &&
    digest(env.RESEARCH_WORKSPACE_ID || '') === workspaceDigest;
}

// Enable only on a verified private-assignment database. Never fall back to the
// compatibility owner when a private assignment is missing or ambiguous.
export function privateAssignments(env: NodeJS.ProcessEnv) {
  return isPrimary(env, primaryOrigin) && env.RW_PRIMARY_ACCESS === 'private-assignments';
}

// The managed assistant panel needs the SQL in docs/production first. Without
// this setting the primary site keeps the assistant behavior it had before.
export function assistantsReady(env: NodeJS.ProcessEnv) {
  return isPrimary(env, primaryOrigin) && env.RW_PRIMARY_ASSISTANTS === 'v1';
}

export function assigned(env: NodeJS.ProcessEnv, site: string, user: string) {
  return isPrimary(env, primaryOrigin) && site === env.RESEARCH_WORKSPACE_ID &&
    digest('workspace-owner-v1|' + site + '|' + user) === bindingDigest;
}

// Web access only. The assistant connection keeps checking the owner binding.
export function assignedEditor(env: NodeJS.ProcessEnv, site: string, user: string) {
  return editorDigest !== null && isPrimary(env, primaryOrigin) && site === env.RESEARCH_WORKSPACE_ID &&
    digest('workspace-editor-v1|' + site + '|' + user) === editorDigest;
}

export async function primaryMembership(
  client: SupabaseBucket, env: NodeJS.ProcessEnv, site: string,
  actor: {id: string; email_confirmed_at?: string; is_anonymous?: boolean},
) {
  if (!actor.email_confirmed_at || actor.is_anonymous) return [];
  const owner = assigned(env, site, actor.id);
  if (!owner && !assignedEditor(env, site, actor.id)) return [];
  const q = new URLSearchParams({
    user_id: 'eq.' + actor.id, select: 'workspace_id,user_id,role', limit: '2',
  });
  const result = await client.request('/rest/v1/workspace_members?' + q);
  if (!result.ok) throw Error('Access verification unavailable');
  const rows = await result.json();
  if (!Array.isArray(rows) || rows.length !== 1 ||
      rows[0]?.workspace_id !== site || rows[0]?.user_id !== actor.id ||
      !(owner ? ['owner','editor','viewer'] : ['editor','viewer']).includes(rows[0].role)) return [];
  return [{ workspace_id: site, user_id: actor.id, site_id: site, role: rows[0].role }];
}
