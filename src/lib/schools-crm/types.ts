export interface CustomStage {
  key: string;
  label: string;
  color: string;
}

export interface SchoolRecord {
  id: string;
  school_code: string;
  official_name: string;
  alternate_name: string | null;
  nepali_name: string | null;
  operational_status: string;
  province: string;
  district: string;
  municipality: string;
  municipality_type: string;
  ward_number: string | number | null;
  locality: string | null;
  postal_address: string | null;
  latitude: number | null;
  longitude: number | null;
  coord_precision: string;
  google_maps_url: string | null;
  ownership_type: string;
  education_levels: string[];
  grade_range: string | null;
  curriculum: string | null;
  official_phone: string | null;
  official_email: string | null;
  official_website: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  contact_person_name: string | null;
  contact_person_role: string | null;
  contact_person_email: string | null;
  source_name: string;
  source_url: string | null;
  source_type: string;
  verification_status: string;
  email_verified: boolean;
  outreach_stage: string;
  priority: string;
  priority_reason: string | null;
  tags: string[];
  do_not_contact: boolean;
  opted_out: boolean;
  internal_notes: string;
  next_followup_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CrmSettings {
  setup_completed: boolean;
  brand_name: string;
  brand_tagline: string;
  primary_color: string;
  website_url: string;
  sender_name: string;
  sender_email: string;
  reply_to_email: string;
  email_signature: string;
  default_followup_days: number;
  timezone: string;
  auto_update_stages: boolean;
  custom_stages: CustomStage[];
  updated_at?: string;
}

export interface CrmCampaign {
  id: string;
  name: string;
  target_province: string;
  target_category: string;
  target_level: string;
  goal: string;
  subject: string;
  body: string;
  followup_1_days: number;
  followup_1_body: string;
  followup_2_days: number;
  followup_2_body: string;
  status: 'active' | 'paused' | 'archived';
  created_at: string;
}

export interface ThreadMessage {
  id: string;
  direction: 'outbound' | 'inbound';
  from: string;
  to: string;
  subject: string;
  body: string;
  campaign_id?: string | null;
  is_followup?: boolean;
  delivery_status: string;
  provider: string;
  provider_message_id?: string | null;
  provider_response?: string;
  timestamp: string;
}

export type ThreadIntent =
  | 'ACCEPTED'
  | 'MEETING_REQUESTED'
  | 'HIGH_INTEREST'
  | 'QUESTION_OR_INFO'
  | 'FOLLOW_UP_NEEDED'
  | 'NEUTRAL'
  | 'NOT_INTERESTED'
  | 'OPT_OUT';

export interface ThreadAnalysis {
  summary: string;
  intent: ThreadIntent;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  opportunity_score: number;
  urgency: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
  needs_reply: boolean;
  action_items: string[];
  detected_dates: string[];
  suggested_reply: string;
  analyzer_mode: string;
  analyzed_at: string;
}

export interface CrmThread {
  id: string;
  school_id: string | null;
  school_name: string;
  school_district: string | null;
  school_email: string;
  campaign_id: string | null;
  subject: string;
  status: 'AWAITING_REPLY' | 'NEEDS_ACTION' | 'CLOSED';
  unread: boolean;
  messages: ThreadMessage[];
  analysis: ThreadAnalysis | null;
  created_at: string;
  updated_at: string;
}

export interface CrmEvent {
  id: string;
  title: string;
  type: 'meeting' | 'followup' | 'reminder' | 'campus_visit';
  school_id: string | null;
  school_name: string | null;
  thread_id: string | null;
  start_at: string;
  end_at: string;
  location: string;
  notes: string;
  completed: boolean;
  created_at: string;
}

export interface ProvinceCoverage {
  province: string;
  totalDistricts: number;
  coveredDistricts: number;
  schoolCount: number;
  verifiedCount: number;
  withEmailCount: number;
  withPhoneCount: number;
  withCoordsCount: number;
}

export interface NepalCoverage {
  totalProvinces: number;
  coveredProvinces: number;
  totalDistricts: number;
  coveredDistricts: number;
  totalSchools: number;
  verifiedOfficialCount: number;
  withOfficialEmailCount: number;
  withOfficialPhoneCount: number;
  withWebsiteCount: number;
  withMappedCoordsCount: number;
  contactedCount: number;
  sportsAcademiesCount: number;
  byProvince: ProvinceCoverage[];
}

export interface MapSchoolPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  province: string;
  district: string;
  municipality: string;
  category: string;
  stage: string;
  email: string | null;
  phone: string | null;
}

export const NEPAL_PROVINCES_AND_DISTRICTS: Record<string, string[]> = {
  Koshi: [
    'Bhojpur', 'Dhankuta', 'Ilam', 'Jhapa', 'Khotang', 'Morang', 'Okhaldhunga',
    'Panchthar', 'Sankhuwasabha', 'Solukhumbu', 'Sunsari', 'Taplejung', 'Terhathum', 'Udayapur',
  ],
  Madhesh: [
    'Bara', 'Dhanusha', 'Mahottari', 'Parsa', 'Rautahat', 'Saptari', 'Sarlahi', 'Siraha',
  ],
  Bagmati: [
    'Bhaktapur', 'Chitwan', 'Dhading', 'Dolakha', 'Kathmandu', 'Kavrepalanchok', 'Lalitpur',
    'Makwanpur', 'Nuwakot', 'Ramechhap', 'Rasuwa', 'Sindhuli', 'Sindhupalchok',
  ],
  Gandaki: [
    'Baglung', 'Gorkha', 'Kaski', 'Lamjung', 'Manang', 'Mustang', 'Myagdi',
    'Nawalpur', 'Parbat', 'Syangja', 'Tanahun',
  ],
  Lumbini: [
    'Arghakhanchi', 'Banke', 'Bardiya', 'Dang', 'Eastern Rukum', 'Gulmi',
    'Kapilvastu', 'Palpa', 'Parasi', 'Pyuthan', 'Rolpa', 'Rupandehi',
  ],
  Karnali: [
    'Dailekh', 'Dolpa', 'Humla', 'Jajarkot', 'Jumla', 'Kalikot',
    'Mugu', 'Salyan', 'Surkhet', 'Western Rukum',
  ],
  Sudurpashchim: [
    'Achham', 'Baitadi', 'Bajhang', 'Bajura', 'Dadeldhura',
    'Darchula', 'Doti', 'Kailali', 'Kanchanpur',
  ],
};

export const ALL_NEPAL_PROVINCES = Object.keys(NEPAL_PROVINCES_AND_DISTRICTS);

export const DEFAULT_CUSTOM_STAGES: CustomStage[] = [
  { key: 'DISCOVERED', label: 'Discovered', color: '#64748B' },
  { key: 'READY_FOR_OUTREACH', label: 'Ready for Outreach', color: '#0284C7' },
  { key: 'EMAIL_SENT', label: 'Initial Email Sent', color: '#2563EB' },
  { key: 'FOLLOW_UP_SENT', label: 'Follow-Up Sent', color: '#7C3AED' },
  { key: 'REPLIED', label: 'School Replied', color: '#0D9488' },
  { key: 'INTERESTED', label: 'Interested', color: '#059669' },
  { key: 'MEETING_REQUESTED', label: 'Meeting Requested', color: '#D97706' },
  { key: 'MEETING_SCHEDULED', label: 'Meeting Scheduled', color: '#EA580C' },
  { key: 'PROPOSAL_SENT', label: 'Proposal Sent', color: '#4F46E5' },
  { key: 'OFFICIALLY_ONBOARDED', label: 'Accepted / Onboarded', color: '#16A34A' },
  { key: 'NOT_INTERESTED', label: 'Not Interested', color: '#94A3B8' },
  { key: 'DO_NOT_CONTACT', label: 'Do Not Contact', color: '#DC2626' },
];

export const DEFAULT_AURIUM_CRM_SETTINGS: CrmSettings = {
  setup_completed: true,
  brand_name: 'Aurium Sports — Nepal Schools Intelligence & Outreach',
  brand_tagline:
    'Aurium SportsEd · School PE & ECA Partnerships · 7 Provinces · 77 Districts · 28,840 Institutions',
  primary_color: '#FBC108',
  website_url: 'https://www.auriumsports.com',
  sender_name: 'Diwas Agasti — Aurium Sports',
  sender_email: 'auriumsports@gmail.com',
  reply_to_email: 'inquiry@theauriumacademy.com',
  email_signature:
    'Warm regards,\nDiwas Agasti\nFounder & Sports Director | Aurium Sports (The Aurium Academy)\nHouse No. 41/11 Ka, Matakumari Marg, Baneshwor Height, Kathmandu\n+977-9828978044 | https://www.auriumsports.com',
  default_followup_days: 4,
  timezone: 'Asia/Kathmandu',
  auto_update_stages: true,
  custom_stages: DEFAULT_CUSTOM_STAGES,
};

export const STARTER_AURIUM_CAMPAIGNS: CrmCampaign[] = [
  {
    id: 'cmp-aurium-sportsed-pe-eca',
    name: 'Aurium SportsEd — School PE & Football ECA Partnership (English)',
    target_province: 'Bagmati',
    target_category: 'institutional_private',
    target_level: 'secondary',
    goal: 'School PE / ECA Partnership & Campus Coaching',
    subject:
      'Structured Football ECA, B.U.S.T. Wellbeing & Inter-School Pathway for {{school_name}}',
    body: `{{recipient_greeting}},

I hope you and the students of {{school_name}} in {{municipality}}, {{district}} are having a wonderful academic term.

I am writing from Aurium Sports (The Aurium Academy), a Kathmandu-based youth football and sports education organisation working with schools across Nepal through our **Aurium SportsEd** programme.

Our turnkey school partnership brings:
- Certified, safeguarding-trained coaches delivering structured PE & Football ECA (Ages 3–16)
- Our signature B.U.S.T. (Breathing, Warm-Up, Stretching, Training) framework for student mental wellbeing & injury prevention
- Termly NextSportz TPR Digital Player Cards and direct entry into the Aurium Mini League & Aurium International Cup
- International youth tournament pathways (including the Dana Cup in Denmark, Norway Cup, and Yangshuo Cup)

Would you be open to a brief 15-minute call or campus visit next week to share a tailored SportsEd proposal for {{school_name}}?

{{signature}}`,
    followup_1_days: 4,
    followup_1_body: `{{recipient_greeting}},

I wanted to gently follow up on my previous email regarding an Aurium SportsEd Football ECA & student wellbeing partnership for {{school_name}} ({{district}}).

We can also run a complimentary 1-day demonstration coaching clinic on your campus so your leadership team and students can experience our B.U.S.T. methodology firsthand.

Would Tuesday or Thursday work for a quick 10-minute conversation?

{{signature}}`,
    followup_2_days: 8,
    followup_2_body: `{{recipient_greeting}},

Just checking in one final time this term to see if {{school_name}} would like our Aurium SportsEd school partnership brochure or team invitation for the upcoming Aurium Mini League.

If there is a Sports Coordinator or ECA Head I should connect with instead, I would be grateful if you could point me in their direction.

{{signature}}`,
    status: 'active',
    created_at: '2026-12-06T00:00:00.000Z',
  },
  {
    id: 'cmp-aurium-mini-league-girls',
    name: 'Aurium Mini League & Girls’ Football Invitation (English + नेपाली)',
    target_province: 'ALL',
    target_category: 'ALL',
    target_level: 'basic',
    goal: 'Tournament Team Registration & Girls’ Football Development',
    subject:
      'Invitation for {{school_name}} — Aurium Mini League & Girls’ Youth Football Pathway',
    body: `{{recipient_greeting}},

नमस्कार! We are delighted to invite {{school_name}} ({{municipality}}, {{district}}, {{province}}) to participate in Aurium Sports' upcoming youth football initiatives:

1. **Aurium Mini League (U-8, U-10, U-12, U-14 & U-16 Boys & Girls):** Official refereeing, safe child-first environment, and verified NextSportz match statistics.
2. **Girls’ Football Development Pathway:** Following our U-14 Girls’ historic European Quarter-Final run at the Dana Cup in Denmark, we are actively supporting school girls’ squads across Nepal.

यदि {{school_name}} का विद्यार्थी टोलीहरू सहभागी हुन वा नि:शुल्क परिचयात्मक सत्र (Demo Session) आयोजना गर्न इच्छुक हुनुहुन्छ भने कृपया यस इमेलमा जवाफ दिनुहोस् वा +977-9828978044 (WhatsApp) मा सम्पर्क गर्नुहोस्।

{{signature}}`,
    followup_1_days: 4,
    followup_1_body: `{{recipient_greeting}},

Following up on our invitation for {{school_name}} to register boys’ and girls’ teams for the Aurium Mini League and seasonal inter-school fixtures.

Please let us know if you would like the official fixture schedule and registration pack sent over today.

{{signature}}`,
    followup_2_days: 9,
    followup_2_body: `{{recipient_greeting}},

Final reminder from Aurium Sports — team registration slots for {{district}} schools are closing soon. Reply with "Interested" or message us on WhatsApp (+977-9828978044) and our coordinator will handle the rest.

{{signature}}`,
    status: 'active',
    created_at: '2026-12-06T00:00:00.000Z',
  },
];

export function interpolateTemplate(
  template: string,
  school: Partial<SchoolRecord>,
  settings: CrmSettings
): string {
  const greeting = school.contact_person_name
    ? `Dear ${school.contact_person_name}`
    : `Dear Principal / Sports Coordinator`;
  return template
    .replace(/\{\{school_name\}\}/g, school.official_name || 'your school')
    .replace(/\{\{municipality\}\}/g, school.municipality || school.district || 'Nepal')
    .replace(/\{\{district\}\}/g, school.district || 'Nepal')
    .replace(/\{\{province\}\}/g, school.province || 'Nepal')
    .replace(/\{\{recipient_greeting\}\}/g, greeting)
    .replace(/\{\{signature\}\}/g, settings.email_signature || '');
}

export function buildGoogleCalendarUrl(event: CrmEvent): string {
  const fmt = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${fmt(event.start_at)}/${fmt(event.end_at)}`,
    details: event.notes || 'Scheduled via Aurium Sports Nepal Schools CRM',
    location: event.location || 'Kathmandu, Nepal',
    ctz: 'Asia/Kathmandu',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
