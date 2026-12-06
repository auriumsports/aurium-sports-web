import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { getAppBaseUrl, issueOAuthState } from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const clientId = process.env.LINKEDIN_CLIENT_ID?.trim();
  if (!clientId) {
    return NextResponse.json(
      { error: 'LINKEDIN_CLIENT_ID is not configured.' },
      { status: 500 }
    );
  }

  // Graceful app-review fallback: w_member_social works immediately;
  // enable w_organization_social once Community Management API is approved.
  const scopes = ['openid', 'profile', 'email', 'w_member_social'];
  if (process.env.LINKEDIN_ENABLE_ORG_SCOPE === 'true') {
    scopes.push('w_organization_social', 'r_organization_social');
  }

  const state = await issueOAuthState('linkedin');
  const redirectUri = `${getAppBaseUrl(req)}/api/social/linkedin/callback`;

  const url = new URL('https://www.linkedin.com/oauth/v2/authorization');
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('scope', scopes.join(' '));

  return NextResponse.redirect(url.toString());
}
