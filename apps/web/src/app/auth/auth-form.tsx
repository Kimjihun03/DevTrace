'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function AuthForm({ signup, configured }: { signup: boolean; configured: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/auth/${signup ? 'signup' : 'login'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.get('email'), password: data.get('password') }),
      });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error?.message ?? '다시 시도해 주세요.'); return; }
      form.reset();
      if (signup) setSent(true);
      else { router.replace('/projects'); router.refresh(); }
    } catch { setMessage('연결을 확인한 후 다시 시도해 주세요.'); }
    finally { setBusy(false); }
  }
  if (sent) return <p role="status">가입 가능한 주소라면 인증 메일이 발송됩니다. 받은 메일을 확인한 후 <Link href="/auth/login">로그인</Link>해 주세요.</p>;
  return <form onSubmit={submit} className="form-stack">
    {!configured && <p role="alert">Supabase 연결 설정이 필요합니다. apps/web/.env.local을 확인해 주세요.</p>}
    <label>이메일<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
    <label>비밀번호<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 12 : 1} maxLength={128} required aria-describedby={signup ? 'password-help' : undefined} /></label>
    {signup && <p id="password-help">비밀번호는 12~128자입니다. 이메일 인증 후 로그인할 수 있습니다.</p>}
    {message && <p role="alert">{message}</p>}
    <button type="submit" disabled={busy || !configured}>{busy ? '처리 중…' : signup ? '회원가입' : '로그인'}</button>
  </form>;
}
