'use client';
import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { overviewConsentVersion, overviewDisclosure } from '@/lib/publication';
export function ProjectForm() {
  const router = useRouter();
  const requestId = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [visibility, setVisibility] = useState('private');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    requestId.current ??= crypto.randomUUID();
    const data = new FormData(event.currentTarget);
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/v1/projects', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: requestId.current, name: data.get('name'), description: data.get('description'), genre: data.get('genre'), status: data.get('status'), visibility,
          ...(visibility === 'public' && data.has('overview_consent') ? { overview_consent_version: overviewConsentVersion } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error?.message ?? '등록하지 못했습니다. 다시 시도해 주세요.'); return; }
      router.push(`/projects/${result.project.id}`); router.refresh();
    } catch { setMessage('연결을 확인한 후 같은 내용으로 다시 시도해 주세요. 입력은 유지됩니다.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="form-stack">
    <label>프로젝트 이름<input name="name" maxLength={100} required /></label>
    <label>소개<textarea name="description" maxLength={5000} rows={5} /></label>
    <label>장르<input name="genre" maxLength={80} /></label>
    <label>개발 상태<select name="status" defaultValue="planning"><option value="planning">기획 중</option><option value="developing">개발 중</option><option value="testing">테스트 중</option><option value="released">출시</option><option value="paused">중단</option></select></label>
    <label>공개 범위<select name="visibility" value={visibility} onChange={event => setVisibility(event.target.value)}><option value="private">비공개</option><option value="public">공개</option></select></label>
    {visibility === 'public' && <>
      <p>{overviewDisclosure}</p>
      <p>프로젝트 이름·소개·장르·개발 상태도 표시됩니다.</p>
      <label><input name="overview_consent" type="checkbox" required /> 기본 개발 현황 자동 공개에 동의합니다.</label>
    </>}
    {message && <p role="alert">{message}</p>}
    <button type="submit" disabled={busy}>{busy ? '등록 중…' : '등록'}</button>
  </form>;
}
