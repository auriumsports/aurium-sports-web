import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { getAppBaseUrl, issueOAuthState } from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

const META_SCOPES = [
  'business_management',
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_posts',
  'instagram_basic',
  'instagram_content_publish',
  'instagram_manage_insights',
];

export async function GET(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const appId = process.env.META_APP_ID?.trim();
  if (!appId) {
    return NextResponse.json(
      { error: 'META_APP_ID is not configured in environment variables.' },
      { status: 500 }
    );
  }

  const state = await issueOAuthState('meta');
  const redirectUri = `${getAppBaseUrl(req)}/api/social/meta/callback`;

  const url = new URL('https://www.facebook.com/v21.0/dialog/oauth');
  url.searchParams.set('client_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('scope', META_SCOPES.join(','));
  url.searchParams.set('auth_type', 'rerequest');
  url.searchParams.set('response_type', 'code');

  return NextResponse.redirect(url.toString());
}
