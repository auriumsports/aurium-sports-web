import { getPrisma } from '@/lib/cms/prisma';
import { decryptTokenEnvelope } from './crypto';
import type { SocialPlatform } from '@prisma/client';

export type CommentIntent = 'lead' | 'question' | 'positive' | 'concern';

export function classifyCommentIntent(text: string): CommentIntent {
  const lower = text.toLowerCase();
  if (
    /\b(fee|fees|cost|price|join|enroll|enrol|admission|register|trial|age|branch|location|schedule|timing|whatsapp)\b/.test(
      lower
    )
  ) {
    return 'lead';
  }
  if (/\b(bad|worst|issue|problem|disappointed|late|rude|refund|cancel)\b/.test(lower)) {
    return 'concern';
  }
  if (text.includes('?') || /\b(where|when|how|which|what|can my)\b/.test(lower)) {
    return 'question';
  }
  return 'positive';
}

export function draftSuggestedReply(params: {
  authorName: string;
  commentText: string;
  intent: CommentIntent;
  landingUrl?: string | null;
}): string {
  const firstName = params.authorName.split(' ')[0] || 'there';
  const formUrl =
    params.landingUrl ||
    'https://www.auriumsports.com/schedule?enquire=register&service=academy&option=Trial+Session';

  if (params.intent === 'lead' || params.intent === 'question') {
    return `Hi ${firstName}! Thank you for reaching out to Aurium Sports. We train Ages 3–16 across 5 branches: Sinamangal, Shantinagar, Sirutar, Nikoshera & Budhanilkantha. You can book a trial or check timings directly here: ${formUrl} — or WhatsApp our coaching desk at +977-9828978044!`;
  }
  if (params.intent === 'concern') {
    return `Hi ${firstName}, thank you for sharing this feedback. Player safety and parent experience come first at Aurium Sports — please message our Sports Director desk on WhatsApp at +977-9828978044 so we can resolve this right away.`;
  }
  return `Thank you so much, ${firstName}! We’re proud to build confident young athletes across Kathmandu & Bhaktapur. See you on the pitch!`;
}

/**
 * Syncs recent comments from published Facebook & Instagram posts via Meta Graph API,
 * classifies parent/player intent, and drafts context-aware replies.
 */
export async function syncSocialComments(): Promise<{
  ok: boolean;
  synced: number;
  postsScanned: number;
  error?: string;
}> {
  const prisma = getPrisma();
  const [publishedPosts, connections] = await Promise.all([
    prisma.ameContentCalendar.findMany({
      where: {
        state: 'PUBLISHED',
        externalPostId: { not: null },
        platform: { in: ['facebook', 'instagram'] },
      },
      orderBy: { publishedAt: 'desc' },
      take: 25,
    }),
    prisma.socialConnection.findMany({
      where: { platform: { in: ['facebook', 'instagram'] }, status: 'connected' },
    }),
  ]);

  let synced = 0;
  let postsScanned = 0;

  for (const post of publishedPosts) {
    if (!post.externalPostId) continue;
    const conn = connections.find((c) => c.platform === post.platform);
    if (!conn?.encryptedTokenEnvelope) continue;

    const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
    const token = env?.page_access_token || env?.access_token;
    if (!token) continue;

    postsScanned++;
    try {
      const fields =
        post.platform === 'instagram'
          ? 'id,text,username,timestamp'
          : 'id,message,from{name,id},created_time';
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(
          post.externalPostId
        )}/comments?fields=${encodeURIComponent(fields)}&limit=25&access_token=${encodeURIComponent(
          token
        )}`,
        { cache: 'no-store' }
      );
      if (!res.ok) continue;

      const data = (await res.json()) as {
        data?: Array<{
          id: string;
          text?: string;
          message?: string;
          username?: string;
          from?: { name?: string; id?: string };
          timestamp?: string;
          created_time?: string;
        }>;
      };

      for (const c of data.data || []) {
        const commentText = (c.text || c.message || '').trim();
        if (!commentText) continue;
        const authorName = c.from?.name || c.username || 'Parent / Follower';
        const intent = classifyCommentIntent(commentText);
        const suggestedReply = draftSuggestedReply({
          authorName,
          commentText,
          intent,
          landingUrl: post.landingUrl,
        });

        await prisma.ameSocialComment.upsert({
          where: { externalCommentId: c.id },
          update: {
            commentText,
            intent,
          },
          create: {
            platform: post.platform as SocialPlatform,
            externalCommentId: c.id,
            externalPostId: post.externalPostId,
            calendarItemId: post.id,
            authorName,
            authorHandle: c.username || null,
            commentText,
            intent,
            suggestedReply,
            replyStatus: 'pending',
            commentCreatedAt: c.timestamp || c.created_time
              ? new Date(c.timestamp || c.created_time!)
              : new Date(),
          },
        });
        synced++;
      }
    } catch {
      // Continue scanning other posts cleanly
    }
  }

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'comment-sync',
      level: 'info',
      status: 'ok',
      message: `Synced ${synced} social comments across ${postsScanned} published Meta/IG posts.`,
      details: { synced, postsScanned },
    },
  });

  return { ok: true, synced, postsScanned };
}

/**
 * Replies to a synced social comment via Meta Graph API (or records reply for manual/non-API items).
 */
export async function replyToSocialComment(params: {
  commentId: string;
  replyText: string;
}): Promise<{ ok: boolean; error?: string }> {
  const prisma = getPrisma();
  const comment = await prisma.ameSocialComment.findUnique({
    where: { id: params.commentId },
  });
  if (!comment) {
    return { ok: false, error: 'Comment not found.' };
  }

  const conn = await prisma.socialConnection.findUnique({
    where: { platform: comment.platform },
  });

  if (conn?.status === 'connected' && conn.encryptedTokenEnvelope) {
    const env = decryptTokenEnvelope(conn.encryptedTokenEnvelope);
    const token = env?.page_access_token || env?.access_token;
    if (token) {
      const endpoint =
        comment.platform === 'instagram'
          ? `https://graph.facebook.com/v21.0/${encodeURIComponent(comment.externalCommentId)}/replies`
          : `https://graph.facebook.com/v21.0/${encodeURIComponent(comment.externalCommentId)}/comments`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: params.replyText,
          access_token: token,
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: { message?: string };
        };
        return {
          ok: false,
          error: errData.error?.message || `Meta reply HTTP ${res.status}`,
        };
      }
    }
  }

  await prisma.ameSocialComment.update({
    where: { id: comment.id },
    data: {
      replyStatus: 'replied',
      repliedText: params.replyText,
      repliedAt: new Date(),
    },
  });

  return { ok: true };
}
