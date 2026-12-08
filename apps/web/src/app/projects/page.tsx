import Link from 'next/link';
import { redirect } from 'next/navigation';
import { listProjects } from '@/lib/projects';
import { HttpError } from '@/lib/validation';
import { LogoutButton } from './logout-button';
import { DemoControls } from './demo-controls';
export default async function Projects({ searchParams }: { searchParams: Promise<{ cursor?: string }> }) {
  let result;
  try { result = await listProjects('mine', (await searchParams).cursor ?? null); }
  catch (error) {
    if (error instanceof HttpError && error.status === 401) redirect('/auth/login');
    return <main className="content"><h1>내 프로젝트</h1><p role="alert">프로젝트를 불러오지 못했습니다. Supabase 설정과 DB 적용 상태를 확인한 후 다시 시도해 주세요.</p><Link href="/projects">다시 시도</Link><LogoutButton /></main>;
  }
  return <main className="content"><div className="page-heading"><h1>내 프로젝트</h1><nav aria-label="프로젝트 메뉴"><Link className="button-link" href="/projects/new">프로젝트 등록</Link><LogoutButton /></nav></div>
    {process.env.DEVTRACE_DEMO_ENABLED === 'true' && <DemoControls />}
    {result.projects.length === 0 ? <p>등록한 프로젝트가 없습니다.</p> : <ul className="project-list">{result.projects.map(project => <li key={project.id}><Link href={`/projects/${project.id}`}>{project.name}</Link>{project.is_demo && <strong className="demo-badge">DEMO</strong>}<span>{project.visibility === 'private' ? '비공개' : '공개'}</span></li>)}</ul>}
    {result.next_cursor && <Link href={`/projects?cursor=${result.next_cursor}`}>다음 페이지</Link>}
  </main>;
}
