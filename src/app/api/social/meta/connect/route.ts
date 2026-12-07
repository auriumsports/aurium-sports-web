import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { getAppBaseUrl, issueOAuthState } from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

// Default to core Page & Instagram publishing scopes; override via META_OAUTH_SCOPES if extra insights/read scopes are enabled
const DEFAULT_META_SCOPES = [
  'business_management',
  'pages_show_list',
  'pages_manage_posts',
  'instagram_basic',
  'instagram_content_publish',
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
  const scopes = process.env.META_OAUTH_SCOPES?.trim()
    ? process.env.META_OAUTH_SCOPES.split(',').map((s) => s.trim()).filter(Boolean)
    : DEFAULT_META_SCOPES;

  const url = new URL('https://www.facebook.com/v21.0/dialog/oauth');
  url.searchParams.set('client_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('response_type', 'code');
  if (process.env.META_LOGIN_CONFIG_ID?.trim()) {
    // Facebook Login for Business: only client_id, redirect_uri, state, config_id and
    // response_type are allowed. scope / auth_type here cause a generic "something went wrong" page.
    url.searchParams.set('config_id', process.env.META_LOGIN_CONFIG_ID.trim());
    url.searchParams.set('override_default_response_type', 'true');
  } else {
    url.searchParams.set('scope', scopes.join(','));
    url.searchParams.set('auth_type', 'rerequest');
  }

  return NextResponse.redirect(url.toString());
}
