import { getEmailProviderStatus } from './email-service';
import {
  findSchoolById,
  getAllSchools,
  patchSchoolInState,
  readCrmState,
  uid,
  writeCrmState,
} from './store';
import { analyzeThread } from './thread-analyzer';
import type { CrmEvent, CrmThread, ThreadMessage } from './types';

export async function ingestInboundCrmEmail(params: {
  from: string;
  subject?: string;
  body: string;
  school_id?: string | null;
  thread_id?: string | null;
}) {
  const state = readCrmState();
  const schools = getAllSchools(state);

  const fromEmail =
    String(params.from || '').match(/<([^>]+)>/)?.[1] ||
    String(params.from || '').trim();
  const normalizedFrom = fromEmail.toLowerCase();

  let thread: CrmThread | null = params.thread_id
    ? state.threads.find((t) => t.id === params.thread_id) || null
    : null;
  let school = params.school_id
    ? findSchoolById(params.school_id, state)
    : null;

  if (!school && normalizedFrom) {
    school =
      schools.find(
        (s) =>
          s.official_email?.toLowerCase() === normalizedFrom ||
          s.contact_person_email?.toLowerCase() === normalizedFrom
      ) || null;
  }
  if (!thread && school) {
    thread = state.threads.find((t) => t.school_id === school!.id) || null;
  }
  if (!thread && normalizedFrom) {
    thread =
      state.threads.find(
        (t) => t.school_email?.toLowerCase() === normalizedFrom
      ) || null;
  }

  const now = new Date().toISOString();
  const message: ThreadMessage = {
    id: uid('msg'),
    direction: 'inbound',
    from: fromEmail,
    to: state.settings.sender_email || getEmailProviderStatus().from,
    subject: params.subject || thread?.subject || '(No Subject)',
    body: params.body || '',
    delivery_status: 'received',
    provider: 'inbound',
    timestamp: now,
  };

  if (!thread) {
    thread = {
      id: uid('thr'),
      school_id: school?.id || null,
      school_name: school?.official_name || fromEmail,
      school_district: school?.district || null,
      school_email: fromEmail,
      campaign_id: null,
      subject: message.subject,
      status: 'NEEDS_ACTION',
      unread: true,
      messages: [message],
      analysis: null,
      created_at: now,
      updated_at: now,
    };
    state.threads.unshift(thread);
  } else {
    thread.messages.push(message);
    thread.updated_at = now;
    thread.status = 'NEEDS_ACTION';
    thread.unread = true;
  }

  thread.analysis = await analyzeThread(thread, school);

  // Auto-update school stage when enabled in settings
  let updatedSchool = school;
  if (school && state.settings.auto_update_stages !== false) {
    const intent = thread.analysis.intent;
    if (intent === 'OPT_OUT') {
      updatedSchool = patchSchoolInState(state, school.id, {
        opted_out: true,
        do_not_contact: true,
        outreach_stage: 'DO_NOT_CONTACT',
      });
    } else if (intent === 'NOT_INTERESTED') {
      updatedSchool = patchSchoolInState(state, school.id, {
        outreach_stage: 'NOT_INTERESTED',
      });
    } else if (intent === 'ACCEPTED') {
      updatedSchool = patchSchoolInState(state, school.id, {
        outreach_stage: 'OFFICIALLY_ONBOARDED',
      });
    } else if (intent === 'MEETING_REQUESTED') {
      updatedSchool = patchSchoolInState(state, school.id, {
        outreach_stage: 'MEETING_REQUESTED',
      });
    } else if (intent === 'HIGH_INTEREST') {
      updatedSchool = patchSchoolInState(state, school.id, {
        outreach_stage: 'INTERESTED',
      });
    } else {
      updatedSchool = patchSchoolInState(state, school.id, {
        outreach_stage: 'REPLIED',
      });
    }
  }

  // Auto-create urgent calendar event / reminder on high-value intents
  let autoEvent: CrmEvent | null = null;
  if (
    ['ACCEPTED', 'MEETING_REQUESTED', 'HIGH_INTEREST', 'QUESTION_OR_INFO'].includes(
      thread.analysis.intent
    )
  ) {
    const startAt = new Date(Date.now() + 24 * 3600000).toISOString();
    autoEvent = {
      id: uid('evt'),
      title:
        thread.analysis.intent === 'ACCEPTED'
          ? `Onboarding Kickoff: ${thread.school_name}`
          : thread.analysis.intent === 'MEETING_REQUESTED'
          ? `Schedule Meeting: ${thread.school_name}`
          : `Reply to Opportunity: ${thread.school_name}`,
      type:
        thread.analysis.intent === 'MEETING_REQUESTED' ||
        thread.analysis.intent === 'ACCEPTED'
          ? 'meeting'
          : 'reminder',
      school_id: school?.id || null,
      school_name: thread.school_name,
      thread_id: thread.id,
      start_at: startAt,
      end_at: new Date(new Date(startAt).getTime() + 30 * 60000).toISOString(),
      location: fromEmail,
      notes: `Auto-created from AI analysis (${thread.analysis.intent}): ${thread.analysis.summary}`,
      completed: false,
      created_at: now,
    };
    state.events.push(autoEvent);
  }

  writeCrmState(state);
  return { thread, message, autoEvent, school: updatedSchool };
}
