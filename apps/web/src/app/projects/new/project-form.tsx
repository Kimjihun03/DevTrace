'use client';
import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
export function ProjectForm() {
  const router = useRouter();
  const requestId = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    requestId.current ??= crypto.randomUUID();
    const data = new FormData(event.currentTarget);
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/v1/projects', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: requestId.current, name: data.get('name'), description: data.get('description'), genre: data.get('genre'), status: data.get('status'), visibility: data.get('visibility') }),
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
    <label>공개 범위<select name="visibility" defaultValue="private"><option value="private">비공개</option><option value="public">공개</option></select></label>
    <p>공개를 선택하면 이름·소개·장르·개발 상태가 다른 사람에게 보입니다. 원본 개발 이벤트는 공개되지 않습니다.</p>
    {message && <p role="alert">{message}</p>}
    <button type="submit" disabled={busy}>{busy ? '등록 중…' : '등록'}</button>
  </form>;
}
