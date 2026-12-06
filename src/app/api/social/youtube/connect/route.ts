import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import {
  buildGoogleOAuthUrl,
  getAppBaseUrl,
  issueOAuthState,
} from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
];

export async function GET(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  if (!process.env.GOOGLE_CLIENT_ID?.trim()) {
    return NextResponse.json(
      { error: 'GOOGLE_CLIENT_ID is not configured.' },
      { status: 500 }
    );
  }
  const state = await issueOAuthState('youtube');
  const redirectUri = `${getAppBaseUrl(req)}/api/social/youtube/callback`;
  return NextResponse.redirect(
    buildGoogleOAuthUrl({ redirectUri, scopes: YOUTUBE_SCOPES, state })
  );
}
