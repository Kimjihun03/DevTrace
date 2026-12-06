import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProject } from '@/lib/projects';
import { HttpError } from '@/lib/validation';
import { Connections } from './connections';
const statusNames: Record<string, string> = { planning: '기획 중', developing: '개발 중', testing: '테스트 중', released: '출시', paused: '중단' };
export default async function Project({ params }: { params: Promise<{ id: string }> }) {
  let result;
  try { result = await getProject((await params).id); }
  catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    return <main className="content"><h1>프로젝트</h1><p role="alert">프로젝트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p><Link href="/projects">내 프로젝트</Link></main>;
  }
  const { project, isOwner } = result;
  return <main className="content"><Link href="/projects">내 프로젝트</Link><h1>{project.name}</h1>
    <p>{project.visibility === 'public' ? '공개' : '비공개'} · {statusNames[project.status]}</p><p>장르: {project.genre || '미입력'}</p><p className="whitespace-pre-wrap break-words">{project.description || '아직 소개가 없습니다.'}</p>
    {isOwner && <Connections key={project.id} projectId={project.id} />}
  </main>;
}
