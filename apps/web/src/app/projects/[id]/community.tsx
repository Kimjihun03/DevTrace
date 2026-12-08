import { createClient } from '@/lib/supabase/server';
import { CommunityControls, type CommunityState } from './community-controls';

export async function Community({ projectId, devlogId }: { projectId: string; devlogId?: string }) {
  const client = await createClient();
  const { data, error } = await client.rpc('read_community', { p_project: projectId, p_devlog: devlogId ?? null });
  if (error) return <p role="alert">커뮤니티를 불러오지 못했습니다.</p>;
  if (!data) return null;
  return <CommunityControls projectId={projectId} devlogId={devlogId} state={data as CommunityState} />;
}
