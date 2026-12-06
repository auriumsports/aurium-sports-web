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
  const errParam = searchParams.get('error_description') || searchParams.get('error');

  if (errParam) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(errParam)}`
    );
  }

  const check = await consumeOAuthState(state, 'tiktok');
  if (!check.ok || !code) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent('Invalid TikTok OAuth state.')}`
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/social/tiktok/callback`;
    const body = new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY!.trim(),
      client_secret: process.env.TIKTOK_CLIENT_SECRET!.trim(),
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
      ...(check.extra?.codeVerifier ? { code_verifier: check.extra.codeVerifier } : {}),
    });

    const res = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      open_id?: string;
      scope?: string;
      error_description?: string;
    };

    if (!res.ok || !data.access_token) {
      throw new Error(data.error_description || 'TikTok token exchange failed');
    }

    const expiresAt = new Date(Date.now() + (data.expires_in || 86400) * 1000);

    await saveSocialConnection({
      platform: 'tiktok',
      status: 'connected',
      accountName: 'Aurium Sports TikTok',
      accountHandle: '@auriumsports',
      externalAccountId: data.open_id || null,
      scopes: (data.scope || '').split(',').filter(Boolean),
      envelope: {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: expiresAt.toISOString(),
      },
      tokenExpiresAt: expiresAt,
      metadata: { mode: 'inbox_draft_until_audit_approved' },
    });

    return NextResponse.redirect(`${baseUrl}/admin/ame?connected=tiktok`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'TikTok OAuth failed';
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(msg)}`
    );
  }
}
