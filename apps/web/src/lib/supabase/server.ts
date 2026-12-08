import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { supabaseConfig } from './config';
import { HttpError } from '@/lib/validation';

export async function createClient() {
  const config = supabaseConfig();
  if (!config) throw new HttpError(503, 'CONFIG', 'Supabase 연결 설정을 확인해 주세요.');
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store', signal: AbortSignal.timeout(10000) }) },
    cookies: {
      getAll: () => store.getAll(),
      setAll: values => {
        try { values.forEach(({ name, value, options }) => store.set(name, value, options)); }
        catch { /* Server Components cannot write cookies; proxy refreshes them. */ }
      },
    },
  });
}

export async function requireUser(client: Awaited<ReturnType<typeof createClient>>) {
  const { data, error } = await client.auth.getUser();
  if (error?.status && error.status >= 500) throw new HttpError(503, 'AUTH_UNAVAILABLE', '인증 서비스 연결을 확인한 후 다시 시도해 주세요.');
  if (error || !data.user) throw new HttpError(401, 'AUTH', '로그인이 필요합니다.');
  return data.user;
}

export async function getOptionalUser() {
  if (!supabaseConfig()) return null;
  const client = await createClient();
  const { data, error } = await client.auth.getUser();
  return error ? null : data.user;
}

export function createServiceClient() {
  const config = supabaseConfig();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!config || !key?.startsWith('sb_secret_')) throw new HttpError(503, 'CONFIG', '연동 관리 서버 설정이 필요합니다.');
  return createSupabaseClient(config.url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store', signal: AbortSignal.timeout(10000) }) },
  });
}
