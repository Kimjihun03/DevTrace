import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { uuid } from '@/lib/validation';

type Filters = { q?: string; genre?: string; tool?: string; mode?: string; cursor?: string };
type Result = { id: string; name: string; description: string; genre: string; status: string; is_demo: boolean; tools: string[] };
const toolLabels: Record<string, string> = { unity: 'Unity', codex: 'Codex', claude_code: 'Claude Code' };
const statuses: Record<string, string> = { planning: '기획 중', developing: '개발 중', testing: '테스트 중', released: '출시', paused: '중단' };

export default async function Explore({ searchParams }: { searchParams: Promise<Filters> }) {
  const raw = await searchParams;
  const q = typeof raw.q === 'string' ? raw.q.trim().slice(0,100) : '';
  const genre = typeof raw.genre === 'string' ? raw.genre.trim().slice(0,80) : '';
  const tool = typeof raw.tool === 'string' && Object.hasOwn(toolLabels, raw.tool) ? raw.tool : '';
  const mode = raw.mode === 'demo' || raw.mode === 'real' ? raw.mode : 'all';
  const { data, error } = await (await createClient()).rpc('explore_public_projects', {
    p_query: q, p_genre: genre, p_tool: tool, p_mode: mode, p_cursor: uuid(raw.cursor) ? raw.cursor : null,
  });
  const rows = (data ?? []) as Result[];
  const visible = rows.slice(0,24);
  const next = rows.length > 24 ? new URLSearchParams({ q, genre, tool, mode, cursor: visible[23].id }) : null;
  return <main className="content">
    <nav aria-label="탐색 메뉴"><Link href="/">DevTrace</Link><Link href="/projects">내 프로젝트</Link></nav>
    <h1>게임 프로젝트 탐색</h1>
    <form className="form-stack explore-filters" action="/explore">
      <label>프로젝트 검색<input name="q" defaultValue={q} maxLength={100} /></label>
      <label>장르<input name="genre" defaultValue={genre} maxLength={80} /></label>
      <div className="filter-field"><label htmlFor="explore-tool">연동 도구</label><select id="explore-tool" name="tool" defaultValue={tool}>
        <option value="">전체</option>{Object.entries(toolLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}
      </select></div>
      <div className="filter-field"><label htmlFor="explore-mode">프로젝트 유형</label><select id="explore-mode" name="mode" defaultValue={mode}>
        <option value="all">전체</option><option value="real">실제 프로젝트</option><option value="demo">데모</option>
      </select></div>
      <button type="submit">검색</button>
    </form>
    {error ? <p role="alert">공개 프로젝트를 불러오지 못했습니다.</p> : visible.length === 0 ? <p>조건에 맞는 공개 프로젝트가 없습니다.</p> :
      <ul className="explore-list">{visible.map(project => <li key={project.id}>
        <h2><Link href={`/projects/${project.id}`}>{project.name}</Link>{project.is_demo && <span className="demo-badge">DEMO</span>}</h2>
        <p>{project.genre || '장르 미입력'} · {statuses[project.status]}</p>
        {project.tools.length > 0 && <p>{project.tools.map(tool => toolLabels[tool]).filter(Boolean).join(' · ')}</p>}
        {project.description && <p>{project.description}</p>}
      </li>)}</ul>}
    {next && <Link href={`/explore?${next}`}>다음 프로젝트</Link>}
  </main>;
}
