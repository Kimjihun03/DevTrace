import { createClient } from '@/lib/supabase/server';
import { AiConnectionControls } from './ai-connection-controls';

export async function AiConnections({ projectId }: { projectId: string }) {
  const { data, error } = await (await createClient()).from('project_connections').select('id,tool,revoked_at')
    .eq('project_id', projectId).in('tool', ['codex', 'claude_code']).order('revoked_at', { ascending: false, nullsFirst: true }).order('created_at', { ascending: false }).limit(25);
  return <section aria-label="AI 개발 도구 연결">
    <h2>AI 개발 도구 연결</h2>
    <p>도구의 응답 종료 활동만 관측합니다. 클라이언트 설정에 따라 기록이 누락되거나 변경될 수 있습니다.</p>
    {error ? <p role="alert">AI 연결을 불러오지 못했습니다.</p> : <AiConnectionControls id={projectId} connections={data} />}
  </section>;
}
