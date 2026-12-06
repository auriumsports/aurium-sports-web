import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import {
  getEmailProviderStatus,
  sendCrmEmail,
} from '@/lib/schools-crm/email-service';
import {
  findSchoolById,
  patchSchoolInState,
  readCrmState,
  uid,
  writeCrmState,
} from '@/lib/schools-crm/store';
import { analyzeThread } from '@/lib/schools-crm/thread-analyzer';
import type { CrmEvent, CrmThread, ThreadMessage } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json().catch(() => ({}))) as {
    school_id?: string | null;
    campaign_id?: string | null;
    thread_id?: string | null;
    to?: string;
    subject?: string;
    body?: string;
    followup_days?: number;
    is_followup?: boolean;
  };

  if (!body.to || !body.subject || !body.body) {
    return NextResponse.json(
      { error: 'to, subject, and body are required.' },
      { status: 400 }
    );
  }

  const state = readCrmState();
  const school = body.school_id ? findSchoolById(body.school_id, state) : null;

  let thread: CrmThread | null = body.thread_id
    ? state.threads.find((t) => t.id === body.thread_id) || null
    : null;
  if (!thread && school) {
    thread = state.threads.find((t) => t.school_id === school.id) || null;
  }

  const fromName = state.settings.sender_name || 'Aurium Sports';
  const fromEmail = state.settings.sender_email || undefined;
  const replyTo = state.settings.reply_to_email || fromEmail || undefined;

  const lastMessage = thread?.messages?.[thread.messages.length - 1] || null;
  const dispatch = await sendCrmEmail({
    to: body.to.trim(),
    subject: body.subject.trim(),
    body: body.body,
    fromName,
    fromEmail,
    replyTo,
    inReplyTo: lastMessage?.provider_message_id || undefined,
  });

  const now = new Date().toISOString();
  const isFollowup = Boolean(
    body.is_followup ||
      (thread && thread.messages.some((m) => m.direction === 'outbound'))
  );

  const message: ThreadMessage = {
    id: uid('msg'),
    direction: 'outbound',
    from: fromEmail || getEmailProviderStatus().from,
    to: body.to.trim(),
    subject: body.subject.trim(),
    body: body.body,
    campaign_id: body.campaign_id || thread?.campaign_id || null,
    is_followup: isFollowup,
    delivery_status: dispatch.delivery_status,
    provider: dispatch.provider,
    provider_message_id: dispatch.provider_message_id,
    provider_response: dispatch.provider_response,
    timestamp: now,
  };

  if (!thread) {
    thread = {
      id: uid('thr'),
      school_id: school?.id || null,
      school_name: school?.official_name || body.to.trim(),
      school_district: school?.district || null,
      school_email: body.to.trim(),
      campaign_id: body.campaign_id || null,
      subject: body.subject.trim(),
      status: 'AWAITING_REPLY',
      unread: false,
      messages: [message],
      analysis: null,
      created_at: now,
      updated_at: now,
    };
    state.threads.unshift(thread);
  } else {
    thread.messages.push(message);
    if (body.campaign_id) thread.campaign_id = body.campaign_id;
    thread.updated_at = now;
    thread.status = 'AWAITING_REPLY';
    thread.unread = false;
  }

  thread.analysis = await analyzeThread(thread, school);

  let autoEvent: CrmEvent | null = null;
  let updatedSchool = school;
  if (school) {
    const patch: Record<string, unknown> = {};
    if (state.settings.auto_update_stages !== false) {
      patch.outreach_stage = isFollowup ? 'FOLLOW_UP_SENT' : 'EMAIL_SENT';
    }
    if (!school.official_email) patch.official_email = body.to.trim();

    const followDays = Number(
      body.followup_days ?? state.settings.default_followup_days ?? 4
    );
    if (followDays > 0) {
      const followDate = new Date(Date.now() + followDays * 86400000).toISOString();
      patch.next_followup_at = followDate;
      autoEvent = {
        id: uid('evt'),
        title: `Follow up: ${school.official_name}`,
        type: 'followup',
        school_id: school.id,
        school_name: school.official_name,
        thread_id: thread.id,
        start_at: followDate,
        end_at: new Date(new Date(followDate).getTime() + 30 * 60000).toISOString(),
        location: body.to.trim(),
        notes: `Auto-scheduled follow-up for "${body.subject.trim()}"`,
        completed: false,
        created_at: now,
      };
      state.events.push(autoEvent);
    }

    updatedSchool = patchSchoolInState(state, school.id, patch);
  }

  writeCrmState(state);
  return NextResponse.json(
    { thread, message, dispatch, autoEvent, school: updatedSchool },
    { status: 201 }
  );
}
