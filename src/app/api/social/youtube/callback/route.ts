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

  const check = await consumeOAuthState(state, 'youtube');
  if (!check.ok || !code) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent('Invalid YouTube OAuth state.')}`
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/social/youtube/callback`;
    const tokens = await exchangeGoogleAuthCode({ code, redirectUri });
    if (!tokens.access_token) {
      throw new Error(tokens.error || 'Google token exchange failed for YouTube');
    }

    const chRes = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
      { headers: { Authorization: `Bearer ${tokens.access_token}` } }
    );
    const chData = (await chRes.json()) as {
      items?: Array<{
        id: string;
        snippet?: { title?: string; customUrl?: string };
      }>;
    };
    const channel = chData.items?.[0];
    const expiresAt = new Date(Date.now() + (tokens.expires_in || 3600) * 1000);

    await saveSocialConnection({
      platform: 'youtube',
      status: 'connected',
      accountName: channel?.snippet?.title || 'Aurium Sports YouTube',
      accountHandle: channel?.snippet?.customUrl || '@AuriumSports',
      externalAccountId: channel?.id || null,
      scopes: (tokens.scope || '').split(' ').filter(Boolean),
      envelope: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: expiresAt.toISOString(),
      },
      tokenExpiresAt: expiresAt,
    });

    return NextResponse.redirect(`${baseUrl}/admin/ame?connected=youtube`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'YouTube OAuth failed';
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(msg)}`
    );
  }
}
