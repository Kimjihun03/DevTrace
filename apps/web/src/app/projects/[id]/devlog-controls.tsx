'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { eventLabels } from '@/lib/events/timeline';

export function DevlogDraftForm({ projectId, events, showAi }: {
  projectId: string; events: { id: string; kind: string; occurred_at: string }[]; showAi: boolean;
}) {
  const router = useRouter();
  const requestId = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function generate(form: HTMLFormElement) {
    const values = new FormData(form);
    setError('');
    setBusy(true);
    try {
      const result = await fetch(`/api/v1/projects/${projectId}/devlogs/ai`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consent: values.has('gemini_consent') ? 'gemini-counts-v1' : null, event_ids: values.getAll('event_ids') }),
      });
      if (!result.ok) {
        const response = await result.json().catch(() => null);
        const seconds = Number(result.headers.get('Retry-After'));
        const condition = response?.error?.code === 'RATE_LIMIT' ? '' : ' 남은 시도가 있으면';
        const wait = seconds > 0
          ? `${condition} 약 ${seconds <= 60 ? `${seconds}초` : `${Math.ceil(seconds / 60)}분`} 후 다시 시도해 주세요.` : '';
        throw new Error((response?.error?.message ?? 'AI 초안을 만들지 못했습니다.') + wait);
      }
      form.reset();
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error && failure.message ? failure.message : 'AI 초안을 만들지 못했습니다.');
    } finally { setBusy(false); }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    requestId.current ??= crypto.randomUUID();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/v1/projects/${projectId}/devlogs`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: requestId.current, title: data.get('title'), body: data.get('body'), event_ids: data.getAll('event_ids') }),
      });
      if (!response.ok) throw new Error((await response.json()).error?.message);
      requestId.current = null;
      form.reset();
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error && failure.message ? failure.message : '초안을 저장하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }
  return <form onSubmit={save} className="form-stack">
    <h3>개발 일지 초안 작성</h3>
    <label>일지 제목<input name="title" maxLength={160} required /></label>
    <label>일지 내용<textarea name="body" maxLength={5000} rows={5} required /></label>
    {events.length > 0 && <fieldset>
      <legend>일지에 포함할 최근 개발 기록</legend>
      <p>선택한 기록은 종류별 건수로 일지에 추가됩니다.</p>
      {events.map(row => <div key={row.id}><label>
        <input type="checkbox" name="event_ids" value={row.id} /> {eventLabels[row.kind] ?? row.kind}
        {' · '}{row.occurred_at.slice(0, 16).replace('T', ' ')} UTC
      </label></div>)}
    </fieldset>}
    {error && <p role="alert">{error}</p>}
    <button type="submit" disabled={busy}>{busy ? '저장 중…' : '비공개 초안 저장'}</button>
    {showAi && events.length > 0 && <fieldset>
      <legend>Gemini 비공개 초안</legend>
      <p>선택한 활동의 종류별 건수만 Google Gemini로 전송합니다. 무료 서비스의 데이터는 Google 제품 개선에 사용될 수 있습니다. <a href="https://ai.google.dev/gemini-api/terms">Gemini 데이터 이용 정책</a></p>
      <label><input name="gemini_consent" type="checkbox" /> 위 데이터 전송에 동의합니다.</label>
      <button type="button" disabled={busy} onClick={event => {
        if (event.currentTarget.form) void generate(event.currentTarget.form);
      }}>AI 비공개 초안 만들기</button>
    </fieldset>}
  </form>;
}

export function AiReview({ id, title, body, canPublish }: { id: string; title: string; body: string; canPublish: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const publish = submitter?.value === 'publish';
    const values = new FormData(event.currentTarget);
    if (publish && !values.has('reviewed')) { setError('초안 내용을 검토한 뒤 공개해 주세요.'); return; }
    setBusy(true); setError('');
    try {
      const result = await fetch(`/api/v1/devlogs/${id}/review`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: values.get('title'), body: values.get('body'), publish, reviewed: publish }),
      });
      if (!result.ok) throw new Error((await result.json()).error?.message);
      router.refresh();
    } catch (failure) { setError(failure instanceof Error ? failure.message : '검토 내용을 저장하지 못했습니다.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={review} className="form-stack">
    <label>검토 제목<input name="title" defaultValue={title} maxLength={160} required /></label>
    <label>검토 내용<textarea name="body" defaultValue={body} maxLength={5000} required /></label>
    <label><input name="reviewed" type="checkbox" /> AI가 만든 내용을 검토했습니다.</label>
    <button type="submit" value="private" disabled={busy}>비공개로 저장</button>
    <button type="submit" value="publish" disabled={busy || !canPublish}>검토한 일지 공개</button>
    {error && <p role="alert">{error}</p>}
  </form>;
}

export function DevlogPublication({ id, published, canPublish }: { id: string; published: boolean; canPublish: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function change() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/v1/devlogs/${id}/publish`, {
        method: published ? 'DELETE' : 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
      });
      if (!response.ok) throw new Error((await response.json()).error?.message);
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error && failure.message ? failure.message : '공개 상태를 변경하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }
  return <>
    <button type="button" disabled={busy || (!published && !canPublish)} onClick={() => void change()}>
      {published ? '일지 공개 해제' : '검토 완료 · 일지 공개'}
    </button>
    {error && <p role="alert">{error}</p>}
  </>;
}
