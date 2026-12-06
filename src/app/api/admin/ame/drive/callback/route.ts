import { NextRequest, NextResponse } from 'next/server';
import {
  consumeOAuthState,
  exchangeGoogleAuthCode,
  getAppBaseUrl,
  saveSocialConnection,
} from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const baseUrl = getAppBaseUrl(req);
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const errParam = searchParams.get('error');

  if (errParam) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(errParam)}`
    );
  }

  const check = await consumeOAuthState(state, 'google_drive');
  if (!check.ok || !code) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent('Invalid Drive OAuth state.')}`
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/admin/ame/drive/callback`;
    const tokens = await exchangeGoogleAuthCode({ code, redirectUri });
    if (!tokens.access_token) {
      throw new Error(tokens.error || 'Google Drive token exchange failed');
    }

    const expiresAt = new Date(Date.now() + (tokens.expires_in || 3600) * 1000);
    await saveSocialConnection({
      platform: 'google_drive',
      status: 'connected',
      accountName: 'Aurium Sports Drive Asset Vault',
      accountHandle: 'auriumsports@gmail.com',
      scopes: (tokens.scope || '').split(' ').filter(Boolean),
      envelope: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: expiresAt.toISOString(),
      },
      tokenExpiresAt: expiresAt,
    });

    return NextResponse.redirect(`${baseUrl}/admin/ame?connected=google_drive`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Google Drive OAuth failed';
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(msg)}`
    );
  }
}
