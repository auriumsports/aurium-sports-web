import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { disconnectSocialPlatform } from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

export async function POST() {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await disconnectSocialPlatform('facebook');
  await disconnectSocialPlatform('instagram');
  return NextResponse.json({ ok: true, disconnected: ['facebook', 'instagram'] });
}
