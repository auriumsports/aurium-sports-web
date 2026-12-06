import type {
  CrmThread,
  SchoolRecord,
  ThreadAnalysis,
  ThreadIntent,
} from './types';

function extractDateMentions(text: string): string[] {
  const found: string[] = [];
  const patterns = [
    /\b(\d{4}-\d{2}-\d{2})\b/g,
    /\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,?\s+\d{4})?)\b/gi,
    /\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?:\s+\d{4})?)\b/gi,
    /\b(tomorrow|next\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week)|this\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/gi,
    /\b(\d{1,2}:\d{2}\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm))\b/gi,
  ];
  for (const rx of patterns) {
    let m: RegExpExecArray | null;
    while ((m = rx.exec(text)) !== null) {
      if (!found.includes(m[1])) found.push(m[1]);
    }
  }
  return found.slice(0, 6);
}

export function heuristicAnalyzeThread(
  thread: CrmThread,
  school: SchoolRecord | null
): ThreadAnalysis {
  const messages = Array.isArray(thread.messages) ? thread.messages : [];
  const inbound = messages.filter((m) => m.direction === 'inbound');
  const outbound = messages.filter((m) => m.direction === 'outbound');
  const lastMsg = messages[messages.length - 1] || null;
  const latestInbound = inbound[inbound.length - 1] || null;
  const fullText = messages
    .map((m) => `${m.subject || ''} ${m.body || ''}`)
    .join('\n');
  const focusText = latestInbound
    ? `${latestInbound.subject || ''} ${latestInbound.body || ''}`
    : fullText;
  const lower = focusText.toLowerCase();

  let intent: ThreadIntent = 'NEUTRAL';
  let sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' = 'NEUTRAL';
  let opportunityScore = 40;
  let urgency: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';

  const hasOptOut = /\b(unsubscribe|stop emailing|remove us|do not contact|opt out)\b/i.test(lower);
  const hasNotInterested = /\b(not interested|no thank|decline|busy right now|not looking)\b/i.test(lower);
  const hasAccepted = /\b(we accept|approved|officially join|count us in|confirm our participation|signed up|ready to start|welcome aboard|agree to partner|स्वीकृत|सहभागी हुन तयार)\b/i.test(lower);
  const hasMeeting = /\b(meet|meeting|call|zoom|google meet|visit|schedule|appointment|demo|talk|available on|time slot|भेटघाट|कल)\b/i.test(lower);
  const hasInterest = /\b(interested|love to|sounds great|please share|send more|proposal|brochure|collaborate|partner|onboard|join|participate|खुसी|इच्छुक)\b/i.test(lower);
  const hasQuestion = /\?|cost|price|fee|free|how does|details|requirement|safeguarding|when|where/i.test(lower);

  if (hasOptOut) {
    intent = 'OPT_OUT';
    sentiment = 'NEGATIVE';
    opportunityScore = 0;
    urgency = 'HIGH';
  } else if (hasNotInterested) {
    intent = 'NOT_INTERESTED';
    sentiment = 'NEGATIVE';
    opportunityScore = 10;
    urgency = 'LOW';
  } else if (hasAccepted) {
    intent = 'ACCEPTED';
    sentiment = 'POSITIVE';
    opportunityScore = 100;
    urgency = 'URGENT';
  } else if (hasMeeting) {
    intent = 'MEETING_REQUESTED';
    sentiment = 'POSITIVE';
    opportunityScore = 92;
    urgency = 'URGENT';
  } else if (hasInterest) {
    intent = 'HIGH_INTEREST';
    sentiment = 'POSITIVE';
    opportunityScore = 82;
    urgency = 'HIGH';
  } else if (hasQuestion) {
    intent = 'QUESTION_OR_INFO';
    sentiment = 'POSITIVE';
    opportunityScore = 70;
    urgency = 'HIGH';
  } else if (outbound.length > 0 && inbound.length === 0) {
    intent = 'FOLLOW_UP_NEEDED';
    sentiment = 'NEUTRAL';
    opportunityScore = 45;
    urgency = 'MEDIUM';
  }

  const needsReply = Boolean(
    lastMsg && lastMsg.direction === 'inbound' && intent !== 'OPT_OUT'
  );
  const detectedDates = extractDateMentions(focusText);

  const schoolName = school?.official_name || thread.school_name || 'the school';
  const lastSnippet = (lastMsg?.body || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);

  const summary =
    inbound.length === 0
      ? `${outbound.length} outbound email(s) sent to ${schoolName} with no reply yet. Recommended to send Follow-Up #1 in 4 days.`
      : `${schoolName} replied (${inbound.length} inbound, ${outbound.length} outbound). Intent: ${intent.replace(/_/g, ' ')}. Latest: "${lastSnippet}${lastSnippet.length >= 180 ? '…' : ''}"`;

  const actionItems: string[] = [];
  if (intent === 'OPT_OUT') {
    actionItems.push('Marked as Do Not Contact / Opted Out.');
  } else if (intent === 'ACCEPTED') {
    actionItems.push('School accepted! Send Aurium SportsEd onboarding kit & schedule campus kickoff.');
  } else if (intent === 'MEETING_REQUESTED') {
    actionItems.push('Confirm meeting date/time immediately and send calendar invite.');
    if (detectedDates.length > 0) {
      actionItems.push(`Check mentioned timing: ${detectedDates.join(', ')}.`);
    }
  } else if (intent === 'HIGH_INTEREST') {
    actionItems.push('Reply within 24 hours with Aurium SportsEd proposal and propose a 15-min call.');
  } else if (intent === 'QUESTION_OR_INFO') {
    actionItems.push('Answer questions clearly and share programme / safeguarding overview.');
  } else if (intent === 'FOLLOW_UP_NEEDED') {
    actionItems.push('Schedule polite Follow-Up #1 if no reply within 4 days.');
  } else {
    actionItems.push('Review latest reply and update school partnership stage.');
  }

  const recipient = school?.contact_person_name || 'Principal / Sports Coordinator';
  let suggestedReply = '';
  if (intent === 'ACCEPTED') {
    suggestedReply = `Dear ${recipient},\n\nThank you so much for welcoming Aurium Sports to ${schoolName}! We are thrilled to begin this partnership. I will share our onboarding checklist and coach schedule shortly — please let us know a convenient date for our kickoff meeting.\n\nWarm regards,\nDiwas Agasti — Aurium Sports`;
  } else if (intent === 'MEETING_REQUESTED') {
    suggestedReply = `Dear ${recipient},\n\nThank you for your prompt reply! We would be delighted to connect with ${schoolName}. ${detectedDates.length ? `The timing you mentioned (${detectedDates[0]}) works well for us — ` : ''}please let us know if you prefer a quick phone call, Google Meet, or an in-person campus visit.\n\nWarm regards,\nDiwas Agasti — Aurium Sports`;
  } else if (intent === 'HIGH_INTEREST' || intent === 'QUESTION_OR_INFO') {
    suggestedReply = `Dear ${recipient},\n\nThank you for your interest from ${schoolName}! I would be glad to share our Aurium SportsEd brochure, safeguarding framework, and sample timetable. Would a brief 10-minute call this week work for you?\n\nWarm regards,\nDiwas Agasti — Aurium Sports`;
  } else if (intent === 'FOLLOW_UP_NEEDED') {
    suggestedReply = `Dear ${recipient},\n\nI hope this message finds you well at ${schoolName}. I am writing to gently follow up on my previous note regarding Aurium SportsEd football ECA & student wellbeing programmes. We would be happy to run a complimentary demo clinic on campus.\n\nWarm regards,\nDiwas Agasti — Aurium Sports`;
  } else if (intent === 'OPT_OUT') {
    suggestedReply = `Dear Team,\n\nThank you for letting us know. We have removed ${schoolName} from our outreach list and will not send further emails.\n\nBest regards,\nAurium Sports`;
  } else {
    suggestedReply = `Dear ${recipient},\n\nThank you for getting back to us. Please let us know how Aurium Sports can best support ${schoolName}.\n\nWarm regards,\nDiwas Agasti — Aurium Sports`;
  }

  return {
    summary,
    intent,
    sentiment,
    opportunity_score: opportunityScore,
    urgency,
    needs_reply: needsReply,
    action_items: actionItems,
    detected_dates: detectedDates,
    suggested_reply: suggestedReply,
    analyzer_mode: 'built_in_intelligence',
    analyzed_at: new Date().toISOString(),
  };
}

export async function analyzeThread(
  thread: CrmThread,
  school: SchoolRecord | null
): Promise<ThreadAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const baseAnalysis = heuristicAnalyzeThread(thread, school);

  if (!apiKey) {
    return baseAnalysis;
  }

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const transcript = (thread.messages || [])
      .map(
        (m, idx) =>
          `[${idx + 1}] ${m.direction.toUpperCase()} (${m.timestamp}) From: ${m.from} -> To: ${m.to}\nSubject: ${m.subject}\n${m.body}`
      )
      .join('\n\n---\n\n');

    const prompt = `Analyze this email thread between Aurium Sports (youth football & school PE/ECA partner in Nepal) and a Nepalese school (${school?.official_name || thread.school_name}, ${school?.district || ''}).
Return ONLY valid JSON with these exact keys:
{
  "summary": "2 concise sentences explaining what happened and what matters most",
  "intent": "ACCEPTED|MEETING_REQUESTED|HIGH_INTEREST|QUESTION_OR_INFO|FOLLOW_UP_NEEDED|NEUTRAL|NOT_INTERESTED|OPT_OUT",
  "sentiment": "POSITIVE|NEUTRAL|NEGATIVE",
  "opportunity_score": 0-100,
  "urgency": "URGENT|HIGH|MEDIUM|LOW",
  "needs_reply": true/false,
  "action_items": ["short concrete action 1", "short concrete action 2"],
  "detected_dates": ["any date/time strings mentioned"],
  "suggested_reply": "polite, concise reply draft signed by Diwas Agasti — Aurium Sports"
}

Thread:
${transcript}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!res.ok) return baseAnalysis;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return baseAnalysis;
    const parsed = JSON.parse(raw) as Partial<ThreadAnalysis>;

    return {
      ...baseAnalysis,
      ...parsed,
      analyzer_mode: `gemini:${model}`,
      analyzed_at: new Date().toISOString(),
    };
  } catch {
    return baseAnalysis;
  }
}
