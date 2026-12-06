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

  const check = await consumeOAuthState(state, 'linkedin');
  if (!check.ok || !code) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent('Invalid LinkedIn OAuth state.')}`
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/social/linkedin/callback`;
    const res = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: process.env.LINKEDIN_CLIENT_ID!.trim(),
        client_secret: process.env.LINKEDIN_CLIENT_SECRET!.trim(),
      }),
    });
    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
      error_description?: string;
    };

    if (!res.ok || !data.access_token) {
      throw new Error(data.error_description || 'LinkedIn token exchange failed');
    }

    let memberSub: string | null = null;
    let displayName = 'Aurium Sports LinkedIn';
    try {
      const meRes = await fetch('https://api.linkedin.com/v2/userinfo', {
        headers: { Authorization: `Bearer ${data.access_token}` },
      });
      const me = (await meRes.json()) as { sub?: string; name?: string };
      memberSub = me.sub || null;
      if (me.name) displayName = `${me.name} (Aurium Sports)`;
    } catch {
      // ignore
    }

    const expiresAt = new Date(Date.now() + (data.expires_in || 60 * 24 * 3600) * 1000);

    await saveSocialConnection({
      platform: 'linkedin',
      status: 'connected',
      accountName: displayName,
      accountHandle: '@auriumsports',
      externalAccountId: memberSub ? `urn:li:person:${memberSub}` : null,
      externalPageId: 'urn:li:organization:105182970',
      scopes: (data.scope || '').split(/[\s,]+/).filter(Boolean),
      envelope: {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: expiresAt.toISOString(),
      },
      tokenExpiresAt: expiresAt,
      metadata: {
        orgPostingEnabled: process.env.LINKEDIN_ENABLE_ORG_SCOPE === 'true',
      },
    });

    return NextResponse.redirect(`${baseUrl}/admin/ame?connected=linkedin`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'LinkedIn OAuth failed';
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(msg)}`
    );
  }
}
