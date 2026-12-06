import { HttpError } from './validation';
export function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie', ...(status === 429 ? { 'Retry-After': '60' } : {}) } });
}
export function failure(error: unknown) {
  return error instanceof HttpError
    ? json({ error: { code: error.code, message: error.message } }, error.status)
    : json({ error: { code: 'UNAVAILABLE', message: '연결을 확인한 후 다시 시도해 주세요.' } }, 503);
}
