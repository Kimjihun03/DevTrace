import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { HttpError } from '@/lib/validation';

export const devlogFields = 'id,title,body,visibility,author_kind,published_at';
export type Devlog = {
  id: string; title: string; body: string; visibility: 'private' | 'public'; author_kind: string; published_at: string | null;
};

export async function listDevlogs(projectId: string): Promise<Devlog[]> {
  const client = await createClient();
  // shortcut: show the latest 50 entries, add a cursor when longer histories need browsing
  const { data, error } = await client.from('devlogs').select(devlogFields).eq('project_id', projectId)
    .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(50);
  if (error) throw new HttpError(503, 'DATABASE', '개발 일지를 불러오지 못했습니다.');
  return data;
}

export async function listSelectableEvents(projectId: string, isDemo = false) {
  const client = await createClient();
  const { data, error } = await client.from(isDemo ? 'demo_events' : 'development_events').select('id,kind,occurred_at')
    .eq('project_id', projectId).eq('source', isDemo ? 'simulation' : 'system_auto')
    .order(isDemo ? 'occurred_at' : 'received_at', { ascending: false }).order('id', { ascending: false }).limit(50);
  if (error) throw new HttpError(503, 'DATABASE', '선택할 개발 기록을 불러오지 못했습니다.');
  return data;
}

export function devlogWriteError(code: string) {
  if (code === 'PT404') return new HttpError(404, 'NOT_FOUND', '프로젝트 또는 개발 일지를 찾을 수 없습니다.');
  if (code === 'PT400') return new HttpError(400, 'INPUT', '일지 내용과 선택한 기록을 확인해 주세요.');
  if (code === 'PT409') return new HttpError(409, 'CONFLICT', '이미 사용한 초안 요청입니다. 초안 목록을 확인해 주세요.');
  if (code === 'PT422') return new HttpError(422, 'CONSENT', '기본 개발 현황 공개에 동의한 공개 프로젝트에서 발행할 수 있습니다.');
  return new HttpError(503, 'DATABASE', '개발 일지 변경을 저장하지 못했습니다.');
}
