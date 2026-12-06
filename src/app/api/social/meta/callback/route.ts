import { NextRequest, NextResponse } from 'next/server';
import {
  consumeOAuthState,
  getAppBaseUrl,
  saveSocialConnection,
} from '@/lib/ame/oauth';
import { getPrisma } from '@/lib/cms/prisma';

export const dynamic = 'force-dynamic';

interface MetaPageNode {
  id: string;
  name: string;
  username?: string;
  access_token?: string;
  instagram_business_account?: {
    id: string;
    username?: string;
    name?: string;
  };
}

const KNOWN_AURIUM_PAGE_ID = '114011351690153';

export async function GET(req: NextRequest) {
  const baseUrl = getAppBaseUrl(req);
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const errorParam =
    searchParams.get('error_description') || searchParams.get('error');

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

    const pageFields =
      'id,name,username,access_token,instagram_business_account{id,username,name}';
    const pages: MetaPageNode[] = [];

    // 3a. Primary lookup: /me/accounts
    const pagesUrl = new URL('https://graph.facebook.com/v21.0/me/accounts');
    pagesUrl.searchParams.set('fields', pageFields);
    pagesUrl.searchParams.set('limit', '100');
    pagesUrl.searchParams.set('access_token', userAccessToken);

    const pagesRes = await fetch(pagesUrl.toString());
    const pagesData = (await pagesRes.json()) as { data?: MetaPageNode[] };
    if (Array.isArray(pagesData.data)) {
      pages.push(...pagesData.data);
    }

    // 3b. Business Portfolio fallback: /me/businesses -> owned_pages & client_pages
    if (pages.length === 0) {
      const bizUrl = new URL('https://graph.facebook.com/v21.0/me/businesses');
      bizUrl.searchParams.set(
        'fields',
        `id,name,owned_pages{${pageFields}},client_pages{${pageFields}}`
      );
      bizUrl.searchParams.set('access_token', userAccessToken);
      const bizRes = await fetch(bizUrl.toString());
      const bizData = (await bizRes.json()) as {
        data?: Array<{
          owned_pages?: { data?: MetaPageNode[] };
          client_pages?: { data?: MetaPageNode[] };
        }>;
      };
      for (const b of bizData.data || []) {
        if (b.owned_pages?.data) pages.push(...b.owned_pages.data);
        if (b.client_pages?.data) pages.push(...b.client_pages.data);
      }
    }

    // 3c. Direct known Aurium Sports Page ID fallback (114011351690153)
    if (pages.length === 0) {
      const directUrl = new URL(
        `https://graph.facebook.com/v21.0/${KNOWN_AURIUM_PAGE_ID}`
      );
      directUrl.searchParams.set('fields', pageFields);
      directUrl.searchParams.set('access_token', userAccessToken);
      const directRes = await fetch(directUrl.toString());
      const directData = (await directRes.json()) as MetaPageNode & {
        error?: { message?: string };
      };
      if (directRes.ok && directData.id) {
        pages.push(directData);
      }
    }

    const targetPage = pages.find(
      (p) =>
        p.id === KNOWN_AURIUM_PAGE_ID ||
        p.username?.toLowerCase() === 'auriumsports' ||
        p.name?.toLowerCase().includes('aurium')
    );

    if (!targetPage) {
      const returnedNames = pages.map((p) => `${p.name} (${p.id})`).join(', ') || 'none';
      throw new Error(
        `Aurium Sports Page (114011351690153) was not selected in Facebook Login (returned: ${returnedNames}). Click Connect again -> choose "Edit previous settings" -> select Business "Aurium Academy Pvt Ltd" and check ONLY the "Aurium Sports" Page & Instagram account.`
      );
    }

    const pageAccessToken = targetPage.access_token || userAccessToken;

    // 4. Save Facebook Page connection
    await saveSocialConnection({
      platform: 'facebook',
      status: 'connected',
      accountName: targetPage.name || 'Aurium Sports',
      accountHandle: targetPage.username
        ? `@${targetPage.username}`
        : '@auriumsports',
      externalPageId: targetPage.id,
      scopes: [
        'business_management',
        'pages_show_list',
        'pages_manage_posts',
      ],
      envelope: {
        access_token: userAccessToken,
        page_access_token: pageAccessToken,
        expires_at: expiresAt.toISOString(),
      },
      tokenExpiresAt: expiresAt,
      metadata: { pagesCount: pages.length },
    });

    // 5. Look up Instagram Business Account (from page object or direct page edge)
    let ig = targetPage.instagram_business_account || null;
    if (!ig) {
      const igUrl = new URL(
        `https://graph.facebook.com/v21.0/${targetPage.id}`
      );
      igUrl.searchParams.set(
        'fields',
        'instagram_business_account{id,username,name},connected_instagram_account{id,username,name}'
      );
      igUrl.searchParams.set('access_token', pageAccessToken);
      const igRes = await fetch(igUrl.toString());
      const igData = (await igRes.json()) as {
        instagram_business_account?: { id: string; username?: string; name?: string };
        connected_instagram_account?: { id: string; username?: string; name?: string };
      };
      ig =
        igData.instagram_business_account ||
        igData.connected_instagram_account ||
        null;
    }

    if (ig?.id) {
      await saveSocialConnection({
        platform: 'instagram',
        status: 'connected',
        accountName: ig.name || targetPage.name || 'Aurium Sports',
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
          page_access_token: pageAccessToken,
          expires_at: expiresAt.toISOString(),
        },
        tokenExpiresAt: expiresAt,
      });
    }

    return NextResponse.redirect(`${baseUrl}/admin/ame?connected=meta`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Meta callback failed';
    try {
      const prisma = getPrisma();
      await prisma.ameAgentLog.create({
        data: {
          jobName: 'meta-oauth-callback',
          level: 'error',
          status: 'failed',
          message: msg,
        },
      });
    } catch {
      // ignore logging errors
    }
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(msg)}`
    );
  }
}
