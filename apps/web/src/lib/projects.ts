import 'server-only';
import { createClient } from './supabase/server';
import { HttpError, uuid } from './validation';
import { cookies } from 'next/headers';

export const projectFields = 'id,owner_id,name,description,genre,status,visibility,created_at,is_demo,game_url';
export async function listProjects(scope: string | null, cursor: string | null) {
  if (scope && scope !== 'mine') throw new HttpError(400, 'SCOPE', '조회 범위를 확인해 주세요.');
  if (cursor && !uuid(cursor)) throw new HttpError(400, 'CURSOR', '조회 위치를 확인해 주세요.');
  const client = await createClient();
  const { data: identity, error: authError } = await client.auth.getUser();
  if (authError && (await cookies()).getAll().some(cookie => cookie.name.startsWith('sb-'))) throw new HttpError(401, 'AUTH', '로그인이 필요합니다.');
  const authenticated = identity.user;
  if (scope === 'mine' && !authenticated) throw new HttpError(401, 'AUTH', '로그인이 필요합니다.');
  let query = client.from('projects').select(projectFields).order('id', { ascending: false }).limit(51);
  if (scope === 'mine') query = query.eq('owner_id', authenticated!.id);
  if (cursor) query = query.lt('id', cursor);
  const { data, error } = await query;
  if (error) throw new HttpError(503, 'DATABASE', '프로젝트를 불러오지 못했습니다. DB 적용 상태와 연결을 확인해 주세요.');
  const projects = (data ?? []).slice(0, 50);
  return { projects, next_cursor: data && data.length > 50 ? projects[49].id as string : null };
}
export async function getProject(id: string) {
  if (!uuid(id)) throw new HttpError(404, 'NOT_FOUND', '프로젝트를 찾을 수 없습니다.');
  const client = await createClient();
  const { data: identity, error: authError } = await client.auth.getUser();
  if (authError && (await cookies()).getAll().some(cookie => cookie.name.startsWith('sb-'))) throw new HttpError(401, 'AUTH', '로그인이 필요합니다.');
  const { data, error } = await client.from('projects').select(projectFields).eq('id', id).maybeSingle();
  if (error) throw new HttpError(503, 'DATABASE', '프로젝트를 불러오지 못했습니다. 다시 시도해 주세요.');
  if (!data) throw new HttpError(404, 'NOT_FOUND', '프로젝트를 찾을 수 없습니다.');
  return { project: data, isOwner: !authError && identity.user?.id === data.owner_id };
}
