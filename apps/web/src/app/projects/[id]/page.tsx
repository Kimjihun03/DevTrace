import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProject } from '@/lib/projects';
import { HttpError } from '@/lib/validation';
import { Connections } from './connections';
import { Timeline } from './timeline';
import { getDevelopmentOverview } from '@/lib/development-overview';
import { DevelopmentOverview } from './development-overview';
import { PublicationControls } from './publication-controls';
import { Devlogs } from './devlogs';
import { DemoActivity } from './demo-activity';
import { AiConnections } from './ai-connections';
import { PlayLink } from './play-link';
import { Community } from './community';
const statusNames: Record<string, string> = { planning: '기획 중', developing: '개발 중', testing: '테스트 중', released: '출시', paused: '중단' };
export default async function Project({ params }: { params: Promise<{ id: string }> }) {
  let result;
  try { result = await getProject((await params).id); }
  catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    return <main className="content"><h1>프로젝트</h1><p role="alert">프로젝트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p><Link href="/projects">내 프로젝트</Link></main>;
  }
  const { project, isOwner } = result;
  const isPublic = project.visibility === 'public';
  const overview = isPublic ? await getDevelopmentOverview(project.id)
    .then(data => ({ data, failed: false }), () => ({ data: null, failed: true }))
    : { data: null, failed: false };
  return <main className="content project-detail"><header className="project-heading"><Link href={isOwner ? "/projects" : "/explore"}>{isOwner ? "내 프로젝트" : "프로젝트 탐색"}</Link><h1>{project.name}</h1>
    {project.is_demo && <strong className="demo-badge">DEMO</strong>}
    <p>{project.visibility === 'public' ? '공개' : '비공개'} · {statusNames[project.status]}</p><p>장르: {project.genre || '미입력'}</p><p className="whitespace-pre-wrap break-words">{project.description || '아직 소개가 없습니다.'}</p>
    {project.game_url && <p><a href={project.game_url} rel="noopener noreferrer" target="_blank">외부에서 게임 플레이</a></p>}
    </header>
    {isOwner && <PlayLink key={`play-link-${project.id}`} id={project.id} value={project.game_url} />}
    {isPublic && <DevelopmentOverview overview={overview.data} failed={overview.failed} />}
    {isOwner && <PublicationControls key={`publication-${project.id}`} id={project.id} isPublic={isPublic}
      needsConsent={!overview.data && !overview.failed} />}
    <Devlogs key={`devlogs-${project.id}`} projectId={project.id} isOwner={isOwner}
      canPublish={Boolean(overview.data)} isDemo={project.is_demo} isPublic={isPublic} />
    {isPublic && <Community projectId={project.id} />}
    {isOwner && (project.is_demo
      ? <DemoActivity key={`demo-${project.id}`} projectId={project.id} />
      : <><Connections key={`connections-${project.id}`} projectId={project.id} />
        <AiConnections key={`ai-connections-${project.id}`} projectId={project.id} />
        <Timeline key={`timeline-${project.id}`} projectId={project.id} ownerId={project.owner_id} /></>)}
  </main>;
}
