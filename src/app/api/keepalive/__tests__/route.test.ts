import { describe, it, expect, vi } from 'vitest';
import { GET } from '../route';
import { supabase } from '@/lib/supabase';

vi.mock('@/lib/supabase', () => ({ supabase: { rpc: vi.fn() } }));

describe('keepalive route', () => {
  it('queries the database and answers 200 without exposing data', async () => {
    vi.mocked(supabase.rpc).mockResolvedValueOnce({ data: [], error: null } as never);
    const res = await GET();
    expect(supabase.rpc).toHaveBeenCalledWith('find_invite', { q: 'keepalive-ping' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it('answers 503 when the database is down (so a failing cron is visible)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(supabase.rpc).mockResolvedValueOnce({ data: null, error: { message: 'down' } } as never);
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false });
  });
});
