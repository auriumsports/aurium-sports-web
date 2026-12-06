import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/cms/prisma';
import { authorizeCronOrAdmin } from '@/lib/ame/cron-auth';
import {
  getFreshGoogleAccessToken,
  getFreshTikTokAccessToken,
} from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await authorizeCronOrAdmin(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const prisma = getPrisma();
  const connections = await prisma.socialConnection.findMany({
    where: { status: { in: ['connected', 'expired'] } },
  });

  let healthy = 0;
  let refreshed = 0;
  let flagged = 0;

  for (const conn of connections) {
    if (
      conn.platform === 'youtube' ||
      conn.platform === 'google_business' ||
      conn.platform === 'google_drive'
    ) {
      const fresh = await getFreshGoogleAccessToken(conn.platform);
      if (fresh) {
        refreshed++;
        healthy++;
      } else {
        flagged++;
      }
      continue;
    }

    if (conn.platform === 'tiktok') {
      const fresh = await getFreshTikTokAccessToken();
      if (fresh) {
        refreshed++;
        healthy++;
      } else {
        flagged++;
      }
      continue;
    }

    const expMs = conn.tokenExpiresAt ? conn.tokenExpiresAt.getTime() : 0;
    const sevenDaysMs = 7 * 24 * 3600 * 1000;
    if (expMs && expMs - Date.now() < sevenDaysMs) {
      await prisma.socialConnection.update({
        where: { id: conn.id },
        data: {
          status: expMs < Date.now() ? 'reauth_required' : conn.status,
          lastError:
            expMs < Date.now()
              ? 'OAuth token expired — reconnect in /admin/ame.'
              : 'OAuth token expires within 7 days — refresh recommended.',
        },
      });
      flagged++;
    } else {
      healthy++;
    }
  }

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'social-token-health',
      level: flagged > 0 ? 'warn' : 'info',
      status: 'ok',
      message: `Token health check: ${healthy} healthy, ${refreshed} Google refreshed, ${flagged} needing attention.`,
      details: { actor: auth.actor, total: connections.length, healthy, refreshed, flagged },
    },
  });

  return NextResponse.json({
    ok: true,
    total: connections.length,
    healthy,
    refreshed,
    flagged,
  });
}
