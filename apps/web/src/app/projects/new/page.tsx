import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient, requireUser } from '@/lib/supabase/server';
import { HttpError } from '@/lib/validation';
import { ProjectForm } from './project-form';
export default async function NewProject() {
  try { await requireUser(await createClient()); }
  catch (error) {
    if (error instanceof HttpError && error.status === 401) redirect('/auth/login');
    return <main className="content"><h1>프로젝트 등록</h1><p role="alert">인증 서비스에 연결하지 못했습니다. 설정을 확인한 후 다시 시도해 주세요.</p><Link href="/projects/new">다시 시도</Link></main>;
  }
  return <main className="content"><Link href="/projects">내 프로젝트</Link><h1>프로젝트 등록</h1><ProjectForm /></main>;
}
