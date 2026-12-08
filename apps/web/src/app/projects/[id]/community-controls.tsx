'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type Message = { id: string; body: string; created_at: string; canEdit: boolean; canRemove: boolean };
export type CommunityState = { signedIn: boolean; following: boolean; messages: Message[] };
const timestamp = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' });

export function CommunityControls({ projectId, devlogId, state }: { projectId: string; devlogId?: string; state: CommunityState }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<string>();
  async function send(action: string, options: { body?: string; message?: string } = {}) {
    setPending(true);
    setNotice('');
    try {
      const response = await fetch(`/api/v1/projects/${projectId}/community`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, devlog: devlogId, ...options }),
      });
      if (!response.ok) {
        setNotice(response.status === 429 ? '요청이 많습니다. 잠시 후 다시 시도해 주세요.' : '저장하지 못했습니다. 권한과 네트워크 상태를 확인해 주세요.');
        return false;
      }
      router.refresh();
      setNotice('저장했습니다.');
      return true;
    } catch {
      setNotice('연결이 끊겼습니다. 다시 시도해 주세요.');
      return false;
    } finally { setPending(false); }
  }
  async function submit(event: FormEvent<HTMLFormElement>, action: string, message?: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get('body') ?? '');
    if (await send(action, { body, message })) {
      form.reset();
      setEditing(undefined);
    }
  }
  return <section className="community" aria-label={devlogId ? '일지 댓글' : '프로젝트 커뮤니티'}>
    <h3>{devlogId ? '일지 댓글' : '프로젝트 커뮤니티'}</h3>
    {!devlogId && state.signedIn && <button disabled={pending} type="button" onClick={() => send(state.following ? 'unfollow' : 'follow')}>
      {state.following ? '팔로우 취소' : '프로젝트 팔로우'}
    </button>}
    {state.messages.map(message => <article key={message.id} className="community-message">
      <time dateTime={message.created_at}>{timestamp.format(new Date(message.created_at))}</time>
      {editing === message.id ? <form className="form-stack" onSubmit={event => submit(event, 'edit', message.id)}>
        <label>댓글 수정<textarea name="body" defaultValue={message.body} required maxLength={1000} /></label>
        <button disabled={pending}>수정 저장</button>
        <button type="button" onClick={() => setEditing(undefined)}>취소</button>
      </form> : <p className="whitespace-pre-wrap">{message.body}</p>}
      {message.canEdit && editing !== message.id && <button disabled={pending} type="button" onClick={() => setEditing(message.id)}>수정</button>}
      {message.canRemove && <button disabled={pending} type="button" onClick={() => send('remove', { message: message.id })}>삭제</button>}
    </article>)}
    {state.messages.length === 0 && devlogId && <p>등록된 댓글이 없습니다.</p>}
    {state.signedIn ? <form className="form-stack" onSubmit={event => submit(event, devlogId ? 'comment' : 'feedback')}>
      <label>{devlogId ? '댓글 작성' : '비공개 피드백'}<textarea name="body" required maxLength={1000} rows={3} /></label>
      {!devlogId && <small>피드백은 작성자와 프로젝트 소유자만 볼 수 있습니다.</small>}
      <button disabled={pending}>{devlogId ? '댓글 등록' : '피드백 보내기'}</button>
    </form> : <p><Link href="/auth/login">로그인</Link>하면 {devlogId ? '댓글을 작성' : '프로젝트를 팔로우하거나 피드백을 작성'}할 수 있습니다.</p>}
    <output role="status" aria-live="polite">{notice}</output>
  </section>;
}
