import { listDevlogs, listSelectableEvents } from '@/lib/devlogs';
import { AiReview, DevlogDraftForm, DevlogPublication } from './devlog-controls';
import { Community } from './community';

export async function Devlogs({ projectId, isOwner, canPublish, isDemo, isPublic }: { projectId: string; isOwner: boolean; canPublish: boolean; isDemo: boolean; isPublic: boolean }) {
  const result = await Promise.all([
    listDevlogs(projectId),
    isOwner ? listSelectableEvents(projectId, isDemo) : [],
  ]).catch(() => null);
  if (!result) return <p role="alert">개발 일지 또는 선택할 기록을 불러오지 못했습니다.</p>;
  const [logs, events] = result;
  return <section className="devlogs-panel" aria-labelledby="devlogs-title">
      <h2 id="devlogs-title">개발자가 공개한 일지</h2>
      {isOwner && <DevlogDraftForm projectId={projectId} events={events} showAi={!isDemo} />}
      {isOwner && !canPublish && <p>기본 개발 현황 공개에 동의한 공개 프로젝트에서 일지를 발행할 수 있습니다.</p>}
      {logs.length === 0 && <p>{isOwner ? '저장된 일지가 없습니다.' : '공개된 일지가 없습니다.'}</p>}
      {logs.map(log => <article key={log.id} className="devlog-entry space-y-2">
        <h3>{log.title}</h3>
        {log.author_kind === 'ai_summary' && <p>AI 초안 기반 · 개발자 검토</p>}
        {isOwner && <p>{log.visibility === 'public' ? '공개 설정됨' : '비공개 초안'}</p>}
        <p className="whitespace-pre-wrap break-words">{log.body}</p>
        {isOwner && log.author_kind === 'developer' &&
          <DevlogPublication id={log.id} published={log.visibility === 'public'} canPublish={canPublish} />}
        {isOwner && log.author_kind === 'ai_summary' &&
          <AiReview id={log.id} title={log.title} body={log.body} canPublish={canPublish} />}
        {isPublic && log.visibility === 'public' && <Community key={log.id} projectId={projectId} devlogId={log.id} />}
      </article>)}
  </section>;
}
