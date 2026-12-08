import { supabase } from '@/lib/supabase';

// Never cache: every call must really reach the database.
export const dynamic = 'force-dynamic';

/**
 * Daily keep-alive (called by the Vercel cron in vercel.json).
 * The free Supabase plan pauses a project after ~7 days without activity, which
 * silently breaks RSVPs, gifts, guestbook and the guest dropdown. A tiny query
 * every day counts as activity and prevents the pause.
 * It runs the same public lookup function the site uses and returns no data.
 * @return {Promise<Response>} 200 {ok: true} if the database answered, 503 otherwise.
 */
export async function GET() {
  const { error } = await supabase.rpc('find_invite', { q: 'keepalive-ping' });
  if (error) {
    console.error('[keepalive] database did not answer:', error.message);
    return Response.json({ ok: false }, { status: 503 });
  }
  return Response.json({ ok: true });
}
