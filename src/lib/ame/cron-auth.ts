import { NextRequest } from 'next/server';
import { getSessionUser, timingSafeStringEqual } from '@/lib/cms/auth';

/**
 * Authorizes a CRON endpoint via EITHER:
 * 1. `Authorization: Bearer <CRON_SECRET>` (GitHub Actions / Vercel Cron / VPS crontab)
 * 2. An authenticated Aurium Admin session (manual "Run Now" in /admin/ame)
 */
export async function authorizeCronOrAdmin(
  req: NextRequest
): Promise<{ authorized: true; actor: 'cron' | 'admin' } | { authorized: false }> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = req.headers.get('authorization') || '';
  if (cronSecret && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (timingSafeStringEqual(token, cronSecret)) {
      return { authorized: true, actor: 'cron' };
    }
  }

  const user = await getSessionUser();
  if (user) {
    return { authorized: true, actor: 'admin' };
  }

  return { authorized: false };
}
