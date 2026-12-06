import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import {
  buildGoogleOAuthUrl,
  getAppBaseUrl,
  issueOAuthState,
} from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

const GBP_SCOPES = ['https://www.googleapis.com/auth/business.manage'];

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
  const state = await issueOAuthState('google_business');
  const redirectUri = `${getAppBaseUrl(req)}/api/social/gbp/callback`;
  return NextResponse.redirect(
    buildGoogleOAuthUrl({ redirectUri, scopes: GBP_SCOPES, state })
  );
}
