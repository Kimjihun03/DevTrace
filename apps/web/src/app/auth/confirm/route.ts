import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requestOrigin } from '@/lib/validation';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type');
  let valid = false;
  if (tokenHash && /^[a-zA-Z0-9_-]{20,256}$/.test(tokenHash) && type === 'email') {
    try {
      const client = await createClient();
      const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: 'email' });
      valid = !error;
    } catch { /* Never include confirmation tokens in errors. */ }
  }
  const response = NextResponse.redirect(new URL(valid ? '/projects' : '/auth/login?confirmation=failed', requestOrigin(request)), 303);
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}
