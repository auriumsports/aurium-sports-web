import { NextRequest, NextResponse } from 'next/server';
import {
  consumeOAuthState,
  getAppBaseUrl,
  saveSocialConnection,
} from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const baseUrl = getAppBaseUrl(req);
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const errorParam = searchParams.get('error_description') || searchParams.get('error');

  if (errorParam) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(errorParam)}`
    );
  }

  const stateCheck = await consumeOAuthState(state, 'meta');
  if (!stateCheck.ok || !code) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent('Invalid Meta OAuth state or missing code.')}`
    );
  }

  const appId = process.env.META_APP_ID?.trim();
  const appSecret = process.env.META_APP_SECRET?.trim();
  if (!appId || !appSecret) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent('META_APP_ID / META_APP_SECRET missing.')}`
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/social/meta/callback`;

    // 1. Exchange code for short-lived user token
    const tokenUrl = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
    tokenUrl.searchParams.set('client_id', appId);
    tokenUrl.searchParams.set('client_secret', appSecret);
    tokenUrl.searchParams.set('redirect_uri', redirectUri);
    tokenUrl.searchParams.set('code', code);

    const tokenRes = await fetch(tokenUrl.toString());
    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: { message?: string };
    };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error?.message || 'Meta token exchange failed');
    }

    // 2. Exchange for 60-day long-lived user token
    const llUrl = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
    llUrl.searchParams.set('grant_type', 'fb_exchange_token');
    llUrl.searchParams.set('client_id', appId);
    llUrl.searchParams.set('client_secret', appSecret);
    llUrl.searchParams.set('fb_exchange_token', tokenData.access_token);

    const llRes = await fetch(llUrl.toString());
    const llData = (await llRes.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    const userAccessToken = llData.access_token || tokenData.access_token;
    const expiresAt = new Date(
      Date.now() + (llData.expires_in || 60 * 24 * 3600) * 1000
    );

    // 3. Fetch Pages (including Business Portfolio pages) + linked Instagram Business Account
    const pagesUrl = new URL('https://graph.facebook.com/v21.0/me/accounts');
    pagesUrl.searchParams.set(
      'fields',
      'id,name,username,access_token,instagram_business_account{id,username,name}'
    );
    pagesUrl.searchParams.set('access_token', userAccessToken);

    const pagesRes = await fetch(pagesUrl.toString());
    const pagesData = (await pagesRes.json()) as {
      data?: Array<{
        id: string;
        name: string;
        username?: string;
        access_token: string;
        instagram_business_account?: {
          id: string;
          username?: string;
          name?: string;
        };
      }>;
    };

    const pages = pagesData.data || [];
    const targetPage =
      pages.find(
        (p) =>
          p.username?.toLowerCase() === 'auriumsports' ||
          p.name.toLowerCase().includes('aurium')
      ) || pages[0];

    if (!targetPage) {
      throw new Error(
        'No Facebook Pages returned. Ensure Aurium Sports Page is selected in the Meta Business Portfolio permission screen.'
      );
    }

    // Save Facebook Page connection
    await saveSocialConnection({
      platform: 'facebook',
      status: 'connected',
      accountName: targetPage.name,
      accountHandle: targetPage.username ? `@${targetPage.username}` : '@auriumsports',
      externalPageId: targetPage.id,
      scopes: [
        'business_management',
        'pages_show_list',
        'pages_read_engagement',
        'pages_manage_posts',
      ],
      envelope: {
        access_token: userAccessToken,
        page_access_token: targetPage.access_token,
        expires_at: expiresAt.toISOString(),
      },
      tokenExpiresAt: expiresAt,
      metadata: { pagesCount: pages.length },
    });

    // Save linked Instagram Business connection if present
    if (targetPage.instagram_business_account) {
      const ig = targetPage.instagram_business_account;
      await saveSocialConnection({
        platform: 'instagram',
        status: 'connected',
        accountName: ig.name || targetPage.name,
        accountHandle: ig.username ? `@${ig.username}` : '@auriumsports',
        externalAccountId: ig.id,
        externalPageId: targetPage.id,
        scopes: [
          'instagram_basic',
          'instagram_content_publish',
          'instagram_manage_insights',
        ],
        envelope: {
          access_token: userAccessToken,
          page_access_token: targetPage.access_token,
          expires_at: expiresAt.toISOString(),
        },
        tokenExpiresAt: expiresAt,
      });
    }

    return NextResponse.redirect(`${baseUrl}/admin/ame?connected=meta`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Meta callback failed';
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(msg)}`
    );
  }
}
