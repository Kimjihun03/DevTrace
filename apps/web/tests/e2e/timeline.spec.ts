import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('timeline merges live inserts and batches statistics refreshes', async ({ context, page, request }) => {
  const headers = { Origin: 'http://127.0.0.1:3100' };
  await request.post('http://127.0.0.1:54329/__test/reset');
  expect((await context.request.post('/api/auth/login', { headers, data: {
    email: 'a@example.test', password: 'simulation-password',
  } })).status()).toBe(200);
  const created = await context.request.post('/api/v1/projects', { headers, data: {
    request_id: randomUUID(), name: 'Timeline test', description: '', genre: '', status: 'planning', visibility: 'public',
    overview_consent_version: 'development-overview-v1',
  } });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()).project;
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  let statsQueries = 0;
  const first = { id: randomUUID(), kind: 'script.changed', source: 'system_auto', occurred_at: new Date().toISOString(), received_at: new Date().toISOString() };
  const stored = [first];
  let disconnect: () => Promise<void>;
  let insert: (row: typeof first) => void = () => { throw Error('Realtime join missing'); };
  await page.route('**/rest/v1/development_events?*', async route => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    insert(first);
    await route.fulfill({ json: stored, headers: cors });
  });
  await page.route('**/rest/v1/rpc/development_activity', async route => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    statsQueries++;
    await route.fulfill({ json: [{ day: '2026-12-07', total: statsQueries }], headers: cors });
  });
  await page.routeWebSocket('**/realtime/v1/websocket*', socket => {
    disconnect = () => socket.close();
    socket.onMessage(raw => {
      const [joinRef, ref, topic, event, payload] = JSON.parse(String(raw));
      if (event === 'phx_join') {
        const claims = JSON.parse(Buffer.from(payload.access_token?.split('.')[1] ?? '', 'base64url').toString());
        expect(claims.role).toBe('authenticated');
        socket.send(JSON.stringify([joinRef, ref, topic, 'phx_reply', {
          status: 'ok', response: { postgres_changes: [{ ...payload.config.postgres_changes[0], id: 1 }] },
        }]));
        socket.send(JSON.stringify([joinRef, null, topic, 'system', {
          status: 'ok', extension: 'postgres_changes', message: 'Subscribed to PostgreSQL',
        }]));
        insert = row => socket.send(JSON.stringify([joinRef, null, topic, 'postgres_changes', {
          ids: [1], data: { type: 'INSERT', schema: 'public', table: 'development_events', columns: [], record: row },
        }]));
      } else if (event === 'heartbeat') {
        socket.send(JSON.stringify([joinRef, ref, topic, 'phx_reply', { status: 'ok', response: {} }]));
      }
    });
  });
  await page.goto(`/projects/${id}`);
  const timeline = page.getByRole('region', { name: '개발 타임라인' });
  await expect(timeline.getByText('실시간 연결됨')).toBeVisible();
  await expect(timeline.locator('ol li')).toHaveCount(1);
  await expect(timeline.getByText('2026-12-07 · 1건')).toBeVisible();
  for (let index = 0; index < 5; index++) {
    const row = { ...first, id: randomUUID(), kind: 'play.entered' };
    stored.push(row);
    insert(row);
  }
  await expect(timeline.locator('ol li')).toHaveCount(6);
  await expect(timeline.getByText('2026-12-07 · 2건')).toBeVisible();
  expect(statsQueries).toBe(2);
  await disconnect!();
  stored.push({ ...first, id: randomUUID(), received_at: '2026-12-07T00:00:00.000Z' });
  await expect(timeline.locator('ol li')).toHaveCount(7, { timeout: 10000 });
  expect((await request.post('/api/auth/login', { headers, data: {
    email: 'b@example.test', password: 'simulation-password',
  } })).status()).toBe(200);
  const other = await page.context().browser()!.newContext({ storageState: await request.storageState() });
  try {
    const visitor = await other.newPage();
    await visitor.goto(`http://127.0.0.1:3100/projects/${id}`);
    await expect(visitor.getByRole('heading', { name: 'Timeline test' })).toBeVisible();
    await expect(visitor.getByRole('heading', { name: '개발 타임라인' })).toHaveCount(0);
  } finally {
    await other.close();
  }
});
