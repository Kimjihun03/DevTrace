'use client';

import { createBrowserClient } from '@supabase/ssr';
import { useEffect, useRef, useState } from 'react';
import { compareEvents, eventLabels, mergeEvents, type TimelineEvent } from '@/lib/events/timeline';
import { supabaseConfig } from '@/lib/supabase/config';

const pageSize = 50;
const eventFields = 'id,kind,source,occurred_at,received_at';
const config = supabaseConfig();
type Activity = { day: string; total: number };
type Connection = '연결 중' | '동기화 중' | '실시간 연결됨' | '연결 끊김';

export function Timeline({ projectId, ownerId }: { projectId: string; ownerId: string }) {
  const [kind, setKind] = useState('');
  if (!config) return <p role="alert">Supabase 연결 설정을 확인해 주세요.</p>;
  return <section aria-labelledby="timeline-title">
    <h2 id="timeline-title">개발 타임라인</h2>
    <label>이벤트 종류 <select value={kind} onChange={event => setKind(event.target.value)}>
      <option value="">전체</option>
      {Object.entries(eventLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    <TimelineFeed key={kind} projectId={projectId} ownerId={ownerId} kind={kind} />
  </section>;
}

function TimelineFeed({ projectId, ownerId, kind }: { projectId: string; ownerId: string; kind: string }) {
  const [rows, setRows] = useState<TimelineEvent[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [connection, setConnection] = useState<Connection>('연결 중');
  const [error, setError] = useState('');
  const [statsError, setStatsError] = useState(false);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(true);
  const controls = useRef<{ loadMore: () => void; retry: () => void } | null>(null);

  useEffect(() => {
    if (!config) return;
    const client = createBrowserClient(config.url, config.key);
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const abort = new AbortController();
    let cursor: TimelineEvent | undefined;
    let hasMore = false;
    let subscribed = false;
    let revision = 0;
    let pending = Promise.resolve();
    let statsTimer: ReturnType<typeof setTimeout> | undefined;
    let statsRunning = false;
    let statsDirty = false;
    const current = () => !abort.signal.aborted;

    async function page(before?: TimelineEvent) {
      let query = client.from('development_events').select(eventFields).eq('project_id', projectId)
        .order('received_at', { ascending: false }).order('id', { ascending: false }).limit(pageSize + 1);
      if (kind) query = query.eq('kind', kind);
      if (before) query = query.or(`received_at.lt.${before.received_at},and(received_at.eq.${before.received_at},id.lt.${before.id})`);
      const result = await query.abortSignal(abort.signal);
      if (result.error) throw result.error;
      return { items: result.data.slice(0, pageSize), more: result.data.length > pageSize };
    }

    function scheduleStats() {
      statsDirty = true;
      if (statsTimer || statsRunning || !current()) return;
      statsTimer = setTimeout(async () => {
        statsTimer = undefined;
        statsDirty = false;
        statsRunning = true;
        try {
          const result = await client.rpc('development_activity', {
            p_project_id: projectId, p_timezone: timezone, p_kind: kind || null,
          }).abortSignal(abort.signal);
          if (current()) {
            setStatsError(Boolean(result.error));
            if (!result.error) setActivity(result.data);
          }
        } catch {
          if (current()) setStatsError(true);
        } finally {
          statsRunning = false;
          if (statsDirty) scheduleStats();
        }
      }, 750);
    }

    function enqueue(work: () => Promise<void>) {
      pending = pending.then(async () => {
        if (!current()) return;
        setBusy(true);
        setError('');
        try { await work(); }
        catch { if (current()) setError('개발 기록을 불러오지 못했습니다. 다시 시도해 주세요.'); }
        finally { if (current()) setBusy(false); }
      });
    }

    function sync() {
      const version = revision;
      enqueue(async () => {
        if (revision !== version) return;
        if (subscribed) setConnection('동기화 중');
        const boundary = cursor;
        let before: TimelineEvent | undefined;
        do {
          const result = await page(before);
          if (!current() || revision !== version) return;
          setRows(previous => mergeEvents(previous, result.items));
          before = result.items.at(-1);
          if (!boundary) {
            cursor = before;
            hasMore = result.more;
            setMore(hasMore);
            break;
          }
          if (!result.more || !before || compareEvents(before, boundary) >= 0) break;
        } while (before);
        scheduleStats();
        setConnection(subscribed ? '실시간 연결됨' : '연결 끊김');
      });
    }

    controls.current = {
      retry: sync,
      loadMore: () => enqueue(async () => {
        if (!cursor || !hasMore) return;
        const result = await page(cursor);
        if (!current()) return;
        setRows(previous => mergeEvents(previous, result.items));
        cursor = result.items.at(-1) ?? cursor;
        hasMore = result.more;
        setMore(hasMore);
      }),
    };

    const channel = client.channel(`development-events:${projectId}:${crypto.randomUUID()}`);
    let initial: ReturnType<typeof setTimeout> | undefined;
    const dispose = () => {
      if (!current()) return;
      abort.abort();
      clearTimeout(initial);
      clearTimeout(statsTimer);
      controls.current = null;
      void client.removeChannel(channel);
    };
    function loseSession() {
      if (current()) {
        dispose();
        setRows([]);
        setActivity([]);
        setMore(false);
        setBusy(false);
        setConnection('연결 끊김');
        setError('프로젝트 소유자 계정으로 로그인해 주세요.');
      }
    }
    const { data: auth } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || session?.user.id !== ownerId) loseSession();
    });

    function disconnected() {
      if (!current()) return;
      subscribed = false;
      revision++;
      setConnection('연결 끊김');
      if (!cursor) {
        clearTimeout(initial);
        sync();
      }
    }

    channel.on('system', {}, (message: { extension?: string; status?: string }) => {
      if (!current() || message.extension !== 'postgres_changes') return;
      if (message.status !== 'ok') {
        disconnected();
        return;
      }
      clearTimeout(initial);
      subscribed = true;
      revision++;
      sync();
    }).on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'development_events', filter: `project_id=eq.${projectId}`,
    }, payload => {
      if (!current() || (kind && payload.new.kind !== kind)) return;
      const incoming = payload.new as TimelineEvent;
      setRows(previous => mergeEvents(previous, [incoming]));
      if (incoming.source === 'system_auto') scheduleStats();
    });

    async function subscribe() {
      try {
        const { data, error } = await client.auth.getSession();
        if (!current()) return;
        if (error || data.session?.user.id !== ownerId) {
          loseSession();
          return;
        }
        // Postgres Changes validates the filter using the role in the initial join token.
        await client.realtime.setAuth(data.session.access_token);
        if (!current()) return;
        initial = setTimeout(() => { if (!subscribed) disconnected(); }, 4000);
        channel.subscribe(status => { if (status !== 'SUBSCRIBED') disconnected(); });
      } catch {
        disconnected();
      }
    }
    void subscribe();

    return () => { auth.subscription.unsubscribe(); dispose(); };
  }, [projectId, ownerId, kind]);

  return <>
    <p role="status">{connection}</p>
    {error && <p role="alert">{error}</p>}
    {(error || connection === '연결 끊김') && <button type="button" disabled={busy} onClick={() => controls.current?.retry()}>다시 조회</button>}
    <h3>최근 7일 실제 개발 활동</h3>
    {statsError && <p role="alert">일별 활동을 갱신하지 못했습니다.</p>}
    {activity.length > 0 ? <ul>{activity.map(day => <li key={day.day}>{day.day} · {day.total}건</li>)}</ul> : <p>표시할 활동이 없습니다.</p>}
    {busy && rows.length === 0 && <p>기록을 불러오는 중입니다.</p>}
    {!busy && !error && rows.length === 0 && <p>표시할 개발 기록이 없습니다.</p>}
    <ol className="timeline-entries">{rows.map(row => <li key={row.id}>
      <time dateTime={row.occurred_at}>{new Date(row.occurred_at).toLocaleString('ko-KR')}</time>
      {' · '}{eventLabels[row.kind] ?? row.kind}
      {' · '}{row.source === 'system_auto' ? 'Unity' : row.source === 'simulation' ? '데모' : '기타'}
    </li>)}</ol>
    {more && <button type="button" disabled={busy} onClick={() => controls.current?.loadMore()}>이전 기록 더 보기</button>}
  </>;
}
