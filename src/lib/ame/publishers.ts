import { getPrisma } from '@/lib/cms/prisma';
import { decryptTokenEnvelope } from './crypto';
import {
  getFreshGoogleAccessToken,
  getFreshTikTokAccessToken,
} from './oauth';
import type { AmeContentCalendar, SocialConnection } from '@prisma/client';

export interface PublishOutcome {
  ok: boolean;
  externalPostId?: string;
  externalPostUrl?: string;
  reauthRequired?: boolean;
  error?: string;
}

async function publishToFacebook(
  item: AmeContentCalendar,
  conn: SocialConnection
): Promise<PublishOutcome> {
  if (!conn.encryptedTokenEnvelope || !conn.externalPageId) {
    return { ok: false, reauthRequired: true, error: 'Facebook Page not connected.' };
  }
  const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
  const pageToken = env?.page_access_token || env?.access_token;
  if (!pageToken) return { ok: false, reauthRequired: true, error: 'Missing Page token.' };

  const fullCaption = `${item.caption}\n\n${item.hashtags.join(' ')}`.trim();

  if (
    item.assetUrl &&
    (item.format === 'IMAGE' || item.assetMimeType?.startsWith('image/')) &&
    !item.assetUrl.endsWith('.svg')
  ) {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${conn.externalPageId}/photos`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: item.assetUrl,
          caption: fullCaption,
          access_token: pageToken,
        }),
      }
    );
    const data = (await res.json()) as { id?: string; post_id?: string; error?: { message?: string; code?: number } };
    if (!res.ok) {
      return {
        ok: false,
        reauthRequired: data.error?.code === 190,
        error: data.error?.message || `Facebook HTTP ${res.status}`,
      };
    }
    const postId = data.post_id || data.id;
    return {
      ok: true,
      externalPostId: postId,
      externalPostUrl: postId ? `https://www.facebook.com/${postId}` : undefined,
    };
  }

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${conn.externalPageId}/feed`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: fullCaption,
        link: item.landingUrl,
        access_token: pageToken,
      }),
    }
  );
  const data = (await res.json()) as { id?: string; error?: { message?: string; code?: number } };
  if (!res.ok) {
    return {
      ok: false,
      reauthRequired: data.error?.code === 190,
      error: data.error?.message || `Facebook Feed HTTP ${res.status}`,
    };
  }
  return {
    ok: true,
    externalPostId: data.id,
    externalPostUrl: data.id ? `https://www.facebook.com/${data.id}` : undefined,
  };
}

async function publishToInstagram(
  item: AmeContentCalendar,
  conn: SocialConnection
): Promise<PublishOutcome> {
  if (!conn.encryptedTokenEnvelope || !conn.externalAccountId) {
    return { ok: false, reauthRequired: true, error: 'Instagram Business account not connected.' };
  }
  if (!item.assetUrl || item.assetUrl.endsWith('.svg')) {
    return { ok: false, error: 'Instagram requires a public HTTPS PNG/JPG or MP4 URL.' };
  }
  const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
  const token = env?.page_access_token || env?.access_token;
  if (!token) return { ok: false, reauthRequired: true, error: 'Missing IG token.' };

  const caption = `${item.caption}\n\n${item.hashtags.join(' ')}`.trim();
  const isVideo =
    item.format === 'SHORT_VIDEO' ||
    item.assetUrl.endsWith('.mp4') ||
    Boolean(item.assetMimeType?.startsWith('video/'));

  const createBody: Record<string, string> = {
    caption,
    access_token: token,
    ...(isVideo
      ? { media_type: 'REELS', video_url: item.assetUrl }
      : { image_url: item.assetUrl }),
  };

  const createRes = await fetch(
    `https://graph.facebook.com/v21.0/${conn.externalAccountId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(createBody),
    }
  );
  const createData = (await createRes.json()) as {
    id?: string;
    error?: { message?: string; code?: number };
  };
  if (!createRes.ok || !createData.id) {
    return {
      ok: false,
      reauthRequired: createData.error?.code === 190,
      error: createData.error?.message || `IG container HTTP ${createRes.status}`,
    };
  }

  const pubRes = await fetch(
    `https://graph.facebook.com/v21.0/${conn.externalAccountId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: createData.id,
        access_token: token,
      }),
    }
  );
  const pubData = (await pubRes.json()) as {
    id?: string;
    error?: { message?: string };
  };
  if (!pubRes.ok || !pubData.id) {
    return { ok: false, error: pubData.error?.message || `IG publish HTTP ${pubRes.status}` };
  }

  return {
    ok: true,
    externalPostId: pubData.id,
    externalPostUrl: 'https://www.instagram.com/auriumsports/',
  };
}

async function publishToLinkedIn(
  item: AmeContentCalendar,
  conn: SocialConnection
): Promise<PublishOutcome> {
  if (!conn.encryptedTokenEnvelope) {
    return { ok: false, reauthRequired: true, error: 'LinkedIn not connected.' };
  }
  const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
  if (!env?.access_token) return { ok: false, reauthRequired: true, error: 'Missing LinkedIn token.' };

  const useOrg =
    process.env.LINKEDIN_ENABLE_ORG_SCOPE === 'true' && Boolean(conn.externalPageId);
  const author = useOrg ? conn.externalPageId : conn.externalAccountId;
  if (!author) return { ok: false, error: 'Missing LinkedIn author URN.' };

  const text = `${item.caption}\n\n${item.hashtags.join(' ')}`.trim();
  const res = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify({
      author,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: { text },
          shareMediaCategory: 'ARTICLE',
          media: [
            {
              status: 'READY',
              originalUrl: item.landingUrl,
              title: { text: item.hookText.slice(0, 180) },
            },
          ],
        },
      },
      visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok) {
    return {
      ok: false,
      reauthRequired: res.status === 401,
      error: data.message || `LinkedIn HTTP ${res.status}`,
    };
  }
  return {
    ok: true,
    externalPostId: data.id || `li-${Date.now()}`,
    externalPostUrl: 'https://www.linkedin.com/company/auriumsports/',
  };
}

async function publishToGbp(
  item: AmeContentCalendar,
  conn: SocialConnection
): Promise<PublishOutcome> {
  const tokenInfo = await getFreshGoogleAccessToken('google_business');
  if (!tokenInfo || !conn.externalLocationId) {
    return { ok: false, reauthRequired: !tokenInfo, error: 'GBP account/location not connected.' };
  }

  const res = await fetch(
    `https://mybusiness.googleapis.com/v4/${conn.externalLocationId}/localPosts`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenInfo.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        languageCode: 'en',
        summary: item.caption.slice(0, 1500),
        callToAction: {
          actionType: 'LEARN_MORE',
          url: item.landingUrl,
        },
        topicType: 'STANDARD',
      }),
    }
  );
  const data = (await res.json().catch(() => ({}))) as {
    name?: string;
    searchUrl?: string;
    error?: { message?: string };
  };
  if (!res.ok) {
    return {
      ok: false,
      reauthRequired: res.status === 401,
      error: data.error?.message || `GBP HTTP ${res.status}`,
    };
  }
  return {
    ok: true,
    externalPostId: data.name,
    externalPostUrl: data.searchUrl || 'https://business.google.com/locations',
  };
}

async function publishToTikTok(item: AmeContentCalendar): Promise<PublishOutcome> {
  const tokenInfo = await getFreshTikTokAccessToken();
  if (!tokenInfo) {
    return {
      ok: false,
      reauthRequired: true,
      error: 'TikTok is not connected or token expired. Reconnect in /admin/ame.',
    };
  }
  if (!item.assetUrl || !item.assetUrl.endsWith('.mp4')) {
    return {
      ok: false,
      error: 'TikTok Content Posting API requires a verified public HTTPS .mp4 video URL.',
    };
  }

  const title = `${item.hookText} ${item.hashtags.join(' ')}`.trim().slice(0, 2200);

  // 1. Try Direct Post (works for PUBLIC once TikTok audit approves, or SELF_ONLY in sandbox/unaudited)
  const directRes = await fetch(
    'https://open.tiktokapis.com/v2/post/publish/video/init/',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenInfo.accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({
        post_info: {
          title,
          privacy_level:
            process.env.TIKTOK_DIRECT_POST_PUBLIC === 'true'
              ? 'PUBLIC_TO_EVERYONE'
              : 'SELF_ONLY',
          disable_duet: false,
          disable_comment: false,
          disable_stitch: false,
        },
        source_info: {
          source: 'PULL_FROM_URL',
          video_url: item.assetUrl,
        },
      }),
    }
  );
  const directData = (await directRes.json().catch(() => ({}))) as {
    data?: { publish_id?: string };
    error?: { code?: string; message?: string };
  };

  if (directRes.ok && directData.data?.publish_id && (!directData.error?.code || directData.error.code === 'ok')) {
    return {
      ok: true,
      externalPostId: directData.data.publish_id,
      externalPostUrl: 'https://www.tiktok.com/@auriumsports',
    };
  }

  // 2. Graceful App-Review Fallback: Upload to TikTok Creator Inbox / Drafts
  const inboxRes = await fetch(
    'https://open.tiktokapis.com/v2/post/publish/inbox/video/init/',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenInfo.accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({
        source_info: {
          source: 'PULL_FROM_URL',
          video_url: item.assetUrl,
        },
      }),
    }
  );
  const inboxData = (await inboxRes.json().catch(() => ({}))) as {
    data?: { publish_id?: string };
    error?: { code?: string; message?: string };
  };

  if (inboxRes.ok && inboxData.data?.publish_id && (!inboxData.error?.code || inboxData.error.code === 'ok')) {
    return {
      ok: true,
      externalPostId: inboxData.data.publish_id,
      externalPostUrl: 'https://www.tiktok.com/@auriumsports',
    };
  }

  return {
    ok: false,
    reauthRequired: directRes.status === 401 || inboxRes.status === 401,
    error:
      inboxData.error?.message ||
      directData.error?.message ||
      `TikTok publish HTTP ${inboxRes.status}`,
  };
}

export async function publishCalendarItem(
  item: AmeContentCalendar
): Promise<PublishOutcome> {
  const prisma = getPrisma();
  const conn = await prisma.socialConnection.findUnique({
    where: { platform: item.platform },
  });

  if (!conn || conn.status !== 'connected') {
    return {
      ok: false,
      reauthRequired: true,
      error: `${item.platform} is not connected in /admin/ame.`,
    };
  }

  if (item.platform === 'facebook') return publishToFacebook(item, conn);
  if (item.platform === 'instagram') return publishToInstagram(item, conn);
  if (item.platform === 'linkedin') return publishToLinkedIn(item, conn);
  if (item.platform === 'google_business') return publishToGbp(item, conn);
  if (item.platform === 'tiktok') return publishToTikTok(item);
  if (item.platform === 'youtube') {
    const tokenInfo = await getFreshGoogleAccessToken('youtube');
    if (!tokenInfo) {
      return { ok: false, reauthRequired: true, error: 'YouTube OAuth token expired or missing.' };
    }
    return {
      ok: false,
      error: 'YouTube Shorts resumable upload ready — attach a hosted MP4 binary stream when YouTube Data API v3 is enabled.',
    };
  }

  return { ok: false, error: `Unsupported platform: ${item.platform}` };
}
