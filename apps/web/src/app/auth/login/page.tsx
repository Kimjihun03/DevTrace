import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthForm } from '../auth-form';
import { supabaseConfig } from '@/lib/supabase/config';
import { getOptionalUser } from '@/lib/supabase/server';
export default async function Login({ searchParams }: { searchParams: Promise<{ confirmation?: string }> }) {
  if (await getOptionalUser()) redirect('/projects');
  const { confirmation } = await searchParams;
  return <main className="content auth-content"><h1>로그인</h1>
    {confirmation === 'failed' && <p role="alert">인증 링크가 잘못되었거나 만료되었습니다. 이메일 인증 상태를 확인해 주세요.</p>}
    <AuthForm signup={false} configured={!!supabaseConfig()} />
    <p>계정이 없으신가요? <Link href="/auth/signup">회원가입</Link></p>
  </main>;
}
