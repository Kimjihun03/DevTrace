import Link from 'next/link';
import { AuthForm } from '../auth-form';
import { supabaseConfig } from '@/lib/supabase/config';
export default function Signup() {
  return <main className="content"><Link href="/">DevTrace 홈</Link><h1>회원가입</h1>
    <AuthForm signup configured={!!supabaseConfig()} />
    <p>이미 계정이 있으신가요? <Link href="/auth/login">로그인</Link></p>
  </main>;
}
