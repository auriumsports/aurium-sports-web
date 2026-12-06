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

  const check = await consumeOAuthState(state, 'google_business');
  if (!check.ok || !code) {
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent('Invalid GBP OAuth state.')}`
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/social/gbp/callback`;
    const tokens = await exchangeGoogleAuthCode({ code, redirectUri });
    if (!tokens.access_token) {
      throw new Error(tokens.error || 'Google token exchange failed for GBP');
    }

    let accountId: string | null = null;
    let locationId: string | null = null;
    let accountName = 'Aurium Sports GBP';

    try {
      const accRes = await fetch(
        'https://mybusinessaccountmanagement.googleapis.com/v1/accounts',
        { headers: { Authorization: `Bearer ${tokens.access_token}` } }
      );
      const accData = (await accRes.json()) as {
        accounts?: Array<{ name: string; accountName?: string }>;
      };
      const firstAcc = accData.accounts?.[0];
      if (firstAcc) {
        accountId = firstAcc.name;
        accountName = firstAcc.accountName || accountName;
        const locRes = await fetch(
          `https://mybusinessbusinessinformation.googleapis.com/v1/${firstAcc.name}/locations?readMask=name,title`,
          { headers: { Authorization: `Bearer ${tokens.access_token}` } }
        );
        const locData = (await locRes.json()) as {
          locations?: Array<{ name: string; title?: string }>;
        };
        if (locData.locations?.[0]) {
          locationId = locData.locations[0].name;
        }
      }
    } catch {
      // GBP API quota/approval may still be pending; still store valid encrypted token
    }

    const expiresAt = new Date(Date.now() + (tokens.expires_in || 3600) * 1000);

    await saveSocialConnection({
      platform: 'google_business',
      status: 'connected',
      accountName,
      accountHandle: 'Google Business Profile',
      externalAccountId: accountId,
      externalLocationId: locationId,
      scopes: (tokens.scope || '').split(' ').filter(Boolean),
      envelope: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: expiresAt.toISOString(),
      },
      tokenExpiresAt: expiresAt,
    });

    return NextResponse.redirect(`${baseUrl}/admin/ame?connected=google_business`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'GBP OAuth failed';
    return NextResponse.redirect(
      `${baseUrl}/admin/ame?oauth_error=${encodeURIComponent(msg)}`
    );
  }
}
