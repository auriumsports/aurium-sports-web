import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { site } from '@/data/site';
import { getPrisma } from '@/lib/cms/prisma';
import {
  decryptTokenEnvelope,
  encryptTokenEnvelope,
  type OAuthTokenEnvelope,
} from './crypto';
import type { SocialPlatform } from '@prisma/client';

const STATE_COOKIE = 'ame_oauth_state';

export function getAppBaseUrl(req?: NextRequest): string {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
    return process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/$/, '');
  }
  if (process.env.NODE_ENV === 'production') {
    return site.url;
  }
  if (req) {
    const url = new URL(req.url);
    return `${url.protocol}//${url.host}`;
  }
  return site.url;
}

export async function issueOAuthState(
  platform: string,
  extra?: Record<string, string>
): Promise<string> {
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = JSON.stringify({ nonce, platform, ...(extra || {}) });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');

  const store = await cookies();
  store.set(STATE_COOKIE, encoded, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 15, // 15 minutes
  });

  return nonce;
}

export async function consumeOAuthState(
  returnedState: string | null,
  expectedPlatform: string
): Promise<{ ok: boolean; extra?: Record<string, string> }> {
  if (!returnedState) return { ok: false };
  const store = await cookies();
  const raw = store.get(STATE_COOKIE)?.value;
  store.delete(STATE_COOKIE);
  if (!raw) return { ok: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(raw, 'base64url').toString('utf8')
    ) as Record<string, string>;
    if (parsed.nonce !== returnedState || parsed.platform !== expectedPlatform) {
      return { ok: false };
    }
    return { ok: true, extra: parsed };
  } catch {
    return { ok: false };
  }
}

export async function saveSocialConnection(params: {
  platform: SocialPlatform;
  status: 'connected' | 'disconnected' | 'expired' | 'reauth_required';
  accountName?: string | null;
  accountHandle?: string | null;
  externalAccountId?: string | null;
  externalPageId?: string | null;
  externalLocationId?: string | null;
  scopes?: string[];
  envelope?: OAuthTokenEnvelope | null;
  tokenExpiresAt?: Date | null;
  lastError?: string | null;
  metadata?: Record<string, unknown> | null;
}) {
  const prisma = getPrisma();
  const encryptedTokenEnvelope = params.envelope
    ? encryptTokenEnvelope(params.envelope)
    : undefined;

  return prisma.socialConnection.upsert({
    where: { platform: params.platform },
    create: {
      platform: params.platform,
      status: params.status,
      accountName: params.accountName ?? null,
      accountHandle: params.accountHandle ?? null,
      externalAccountId: params.externalAccountId ?? null,
      externalPageId: params.externalPageId ?? null,
      externalLocationId: params.externalLocationId ?? null,
      scopes: params.scopes ?? [],
      encryptedTokenEnvelope: encryptedTokenEnvelope ?? null,
      tokenExpiresAt: params.tokenExpiresAt ?? null,
      lastRefreshedAt: params.envelope ? new Date() : null,
      lastError: params.lastError ?? null,
      metadata: (params.metadata as object) ?? undefined,
    },
    update: {
      status: params.status,
      ...(params.accountName !== undefined ? { accountName: params.accountName } : {}),
      ...(params.accountHandle !== undefined ? { accountHandle: params.accountHandle } : {}),
      ...(params.externalAccountId !== undefined ? { externalAccountId: params.externalAccountId } : {}),
      ...(params.externalPageId !== undefined ? { externalPageId: params.externalPageId } : {}),
      ...(params.externalLocationId !== undefined ? { externalLocationId: params.externalLocationId } : {}),
      ...(params.scopes !== undefined ? { scopes: params.scopes } : {}),
      ...(encryptedTokenEnvelope !== undefined ? { encryptedTokenEnvelope } : {}),
      ...(params.tokenExpiresAt !== undefined ? { tokenExpiresAt: params.tokenExpiresAt } : {}),
      ...(params.envelope ? { lastRefreshedAt: new Date() } : {}),
      lastError: params.lastError ?? null,
      ...(params.metadata !== undefined ? { metadata: params.metadata as object } : {}),
    },
  });
}

export async function disconnectSocialPlatform(platform: SocialPlatform) {
  const prisma = getPrisma();
  return prisma.socialConnection.upsert({
    where: { platform },
    create: {
      platform,
      status: 'disconnected',
      encryptedTokenEnvelope: null,
    },
    update: {
      status: 'disconnected',
      encryptedTokenEnvelope: null,
      tokenExpiresAt: null,
      lastError: null,
    },
  });
}

/**
 * Shared Google OAuth token auto-refresh for YouTube, GBP, and Google Drive.
 * Reads encrypted `{ access_token, refresh_token }`, refreshes via Google OAuth2 if near expiry,
 * re-encrypts, and returns a fresh access token.
 */
export async function getFreshGoogleAccessToken(
  platform: 'youtube' | 'google_business' | 'google_drive'
): Promise<{ accessToken: string; connectionId: string } | null> {
  const prisma = getPrisma();
  const conn = await prisma.socialConnection.findUnique({ where: { platform } });
  if (!conn || !conn.encryptedTokenEnvelope) return null;

  const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
  if (!env) return null;

  const expiresMs = conn.tokenExpiresAt ? conn.tokenExpiresAt.getTime() : 0;
  const needsRefresh = !expiresMs || expiresMs - Date.now() < 5 * 60 * 1000;

  if (!needsRefresh && env.access_token) {
    return { accessToken: env.access_token, connectionId: conn.id };
  }

  if (!env.refresh_token || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    if (env.access_token) {
      return { accessToken: env.access_token, connectionId: conn.id };
    }
    return null;
  }

  try {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET.trim(),
        refresh_token: env.refresh_token,
        grant_type: 'refresh_token',
      }),
    });
    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
      error?: string;
    };
    if (!res.ok || !data.access_token) {
      await prisma.socialConnection.update({
        where: { platform },
        data: {
          status: 'reauth_required',
          lastError: data.error || `Google refresh HTTP ${res.status}`,
        },
      });
      return null;
    }

    const nextExpires = new Date(Date.now() + (data.expires_in || 3600) * 1000);
    const nextEnvelope: OAuthTokenEnvelope = {
      ...env,
      access_token: data.access_token,
      expires_at: nextExpires.toISOString(),
    };

    await prisma.socialConnection.update({
      where: { platform },
      data: {
        status: 'connected',
        encryptedTokenEnvelope: encryptTokenEnvelope(nextEnvelope),
        tokenExpiresAt: nextExpires,
        lastRefreshedAt: new Date(),
        lastError: null,
      },
    });

    return { accessToken: data.access_token, connectionId: conn.id };
  } catch (err) {
    await prisma.socialConnection.update({
      where: { platform },
      data: {
        lastError: err instanceof Error ? err.message : 'Google refresh error',
      },
    });
    return null;
  }
}

export function buildGoogleOAuthUrl(params: {
  redirectUri: string;
  scopes: string[];
  state: string;
}): string {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID!.trim());
  url.searchParams.set('redirect_uri', params.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', params.scopes.join(' '));
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  url.searchParams.set('state', params.state);
  return url.toString();
}

export async function exchangeGoogleAuthCode(params: {
  code: string;
  redirectUri: string;
}): Promise<{
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
}> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: params.code,
      client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
      client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      redirect_uri: params.redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  return (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    error?: string;
  };
}

/**
 * TikTok OAuth v2 auto-refresh helper.
 * Reads encrypted `{ access_token, refresh_token }`, refreshes via open.tiktokapis.com if near expiry,
 * re-encrypts, and returns a fresh access token.
 */
export async function getFreshTikTokAccessToken(): Promise<{
  accessToken: string;
  openId: string | null;
} | null> {
  const prisma = getPrisma();
  const conn = await prisma.socialConnection.findUnique({
    where: { platform: 'tiktok' },
  });
  if (!conn || !conn.encryptedTokenEnvelope) return null;

  const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
  if (!env) return null;

  const expiresMs = conn.tokenExpiresAt ? conn.tokenExpiresAt.getTime() : 0;
  const needsRefresh = !expiresMs || expiresMs - Date.now() < 5 * 60 * 1000;

  if (!needsRefresh && env.access_token) {
    return { accessToken: env.access_token, openId: conn.externalAccountId };
  }

  if (
    !env.refresh_token ||
    !process.env.TIKTOK_CLIENT_KEY?.trim() ||
    !process.env.TIKTOK_CLIENT_SECRET?.trim()
  ) {
    return env.access_token
      ? { accessToken: env.access_token, openId: conn.externalAccountId }
      : null;
  }

  try {
    const res = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: process.env.TIKTOK_CLIENT_KEY.trim(),
        client_secret: process.env.TIKTOK_CLIENT_SECRET.trim(),
        grant_type: 'refresh_token',
        refresh_token: env.refresh_token,
      }),
    });
    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      error_description?: string;
    };
    if (!res.ok || !data.access_token) {
      await prisma.socialConnection.update({
        where: { platform: 'tiktok' },
        data: {
          status: 'reauth_required',
          lastError: data.error_description || `TikTok refresh HTTP ${res.status}`,
        },
      });
      return null;
    }

    const nextExpires = new Date(Date.now() + (data.expires_in || 86400) * 1000);
    const nextEnvelope: OAuthTokenEnvelope = {
      ...env,
      access_token: data.access_token,
      refresh_token: data.refresh_token || env.refresh_token,
      expires_at: nextExpires.toISOString(),
    };
    await prisma.socialConnection.update({
      where: { platform: 'tiktok' },
      data: {
        status: 'connected',
        encryptedTokenEnvelope: encryptTokenEnvelope(nextEnvelope),
        tokenExpiresAt: nextExpires,
        lastRefreshedAt: new Date(),
        lastError: null,
      },
    });
    return { accessToken: data.access_token, openId: conn.externalAccountId };
  } catch (err) {
    await prisma.socialConnection.update({
      where: { platform: 'tiktok' },
      data: {
        lastError: err instanceof Error ? err.message : 'TikTok refresh error',
      },
    });
    return null;
  }
}
