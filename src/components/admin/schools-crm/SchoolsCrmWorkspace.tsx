'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALL_NEPAL_PROVINCES,
  DEFAULT_AURIUM_CRM_SETTINGS,
  NEPAL_PROVINCES_AND_DISTRICTS,
  buildGoogleCalendarUrl,
  interpolateTemplate,
  type CrmCampaign,
  type CrmEvent,
  type CrmSettings,
  type CrmThread,
  type MapSchoolPoint,
  type NepalCoverage,
  type SchoolRecord,
} from '@/lib/schools-crm/types';
import { NepalEsriMap } from './NepalEsriMap';
import {
  Building2,
  Map as MapIcon,
  Mail,
  Inbox,
  Radar,
  Calendar as CalendarIcon,
  Settings,
  Search,
  Send,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Download,
  RefreshCw,
  MessageSquarePlus,
  X,
  Phone,
  Globe,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type TabKey =
  | 'directory'
  | 'map'
  | 'campaigns'
  | 'inbox'
  | 'radar'
  | 'calendar'
  | 'setup';

interface BootstrapData {
  coverage: NepalCoverage;
  settings: CrmSettings;
  campaigns: CrmCampaign[];
  threads: CrmThread[];
  events: CrmEvent[];
  radar: {
    unansweredCount: number;
    hotLeadsCount: number;
    overdueCount: number;
  };
  provider: {
    provider: 'resend' | 'smtp' | 'local';
    configured: boolean;
    from: string;
  };
  ai: {
    gemini_configured: boolean;
    model: string;
  };
}

const CATEGORY_OPTIONS = [
  { value: 'ALL', label: 'All Categories' },
  { value: 'institutional_private', label: 'Private / Institutional' },
  { value: 'government_community', label: 'Government / Community' },
  { value: 'trust_foundation', label: 'Trust / Foundation' },
  { value: 'religious_cultural', label: 'Religious (Gurukul/Madrasa/Monastic)' },
  { value: 'specialised', label: 'Specialised / Technical' },
  { value: 'sports_academy', label: 'Sports Academies (51+)' },
  { value: 'cooperative', label: 'Cooperative' },
];

const LEVEL_OPTIONS = [
  { value: 'ALL', label: 'All Education Levels' },
  { value: 'ecd_kindergarten', label: 'ECD / Pre-School' },
  { value: 'basic', label: 'Basic (1–8)' },
  { value: 'secondary', label: 'Secondary (9–10)' },
  { value: 'higher_secondary', label: '+2 / Higher Secondary' },
  { value: 'college', label: 'College' },
  { value: 'university', label: 'University' },
  { value: 'sports_academy', label: 'Sports Academy' },
];

const CONTACT_OPTIONS = [
  { value: 'ALL', label: 'All Contact Status' },
  { value: 'HAS_EMAIL', label: 'Has Official Email' },
  { value: 'HAS_PHONE', label: 'Has Official Phone' },
  { value: 'VERIFIED', label: 'Verified Official' },
  { value: 'NO_EMAIL', label: 'Missing Email' },
];

function intentBadgeStyle(intent?: string): string {
  switch (intent) {
    case 'ACCEPTED':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'MEETING_REQUESTED':
      return 'bg-amber-100 text-amber-900 border-amber-300';
    case 'HIGH_INTEREST':
      return 'bg-teal-100 text-teal-800 border-teal-200';
    case 'QUESTION_OR_INFO':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'OPT_OUT':
    case 'NOT_INTERESTED':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function SchoolsCrmWorkspace() {
  const [activeTab, setActiveTab] = useState<TabKey>('directory');
  const [boot, setBoot] = useState<BootstrapData | null>(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Directory filters & pagination
  const [q, setQ] = useState('');
  const [province, setProvince] = useState('ALL');
  const [district, setDistrict] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [level, setLevel] = useState('ALL');
  const [contact, setContact] = useState('ALL');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 1,
  });
  const [schoolsLoading, setSchoolsLoading] = useState(false);

  // Esri Map state
  const [mapPoints, setMapPoints] = useState<MapSchoolPoint[]>([]);
  const [mapMeta, setMapMeta] = useState({ totalMatched: 0, truncated: false });
  const [mapLoading, setMapLoading] = useState(false);

  // Inbox selection
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [threadReplyBody, setThreadReplyBody] = useState('');
  const [threadSending, setThreadSending] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  // Compose Email modal
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeSchool, setComposeSchool] = useState<Partial<SchoolRecord> | null>(null);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeCampaignId, setComposeCampaignId] = useState('');
  const [composeFollowupDays, setComposeFollowupDays] = useState(4);
  const [composeSending, setComposeSending] = useState(false);

  // Log Inbound Reply modal
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [replyFrom, setReplyFrom] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replySchoolId, setReplySchoolId] = useState<string | null>(null);
  const [replyThreadId, setReplyThreadId] = useState<string | null>(null);
  const [replySaving, setReplySaving] = useState(false);

  // Add School modal
  const [addSchoolOpen, setAddSchoolOpen] = useState(false);
  const [newSchool, setNewSchool] = useState({
    official_name: '',
    province: 'Bagmati',
    district: 'Kathmandu',
    municipality: 'Kathmandu Metropolitan City',
    ownership_type: 'institutional_private',
    official_email: '',
    official_phone: '',
    official_website: '',
    contact_person_name: '',
  });

  // New Campaign form
  const [newCampaignOpen, setNewCampaignOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    target_province: 'Bagmati',
    target_category: 'institutional_private',
    target_level: 'secondary',
    goal: 'Aurium SportsEd School Partnership',
    subject: 'Aurium SportsEd Partnership for {{school_name}}',
    body: '{{recipient_greeting}},\n\nWriting from Aurium Sports regarding a football ECA & B.U.S.T. wellbeing partnership for {{school_name}} in {{municipality}}, {{district}}.\n\n{{signature}}',
    followup_1_days: 4,
    followup_1_body: '{{recipient_greeting}},\n\nFollowing up on our Aurium SportsEd note for {{school_name}}.\n\n{{signature}}',
    followup_2_days: 8,
    followup_2_body: '{{recipient_greeting}},\n\nFinal check-in for {{school_name}} this term.\n\n{{signature}}',
  });

  // Calendar state
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [newEvent, setNewEvent] = useState({
    title: '',
    type: 'meeting' as CrmEvent['type'],
    school_id: '',
    school_name: '',
    start_at: '',
    location: '',
    notes: '',
  });

  // Setup & Branding editable state
  const [settingsForm, setSettingsForm] = useState<CrmSettings>(
    DEFAULT_AURIUM_CRM_SETTINGS
  );
  const [newStageLabel, setNewStageLabel] = useState('');
  const [newStageColor, setNewStageColor] = useState('#FBC108');
  const [savingSettings, setSavingSettings] = useState(false);

  const notify = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  }, []);

  const loadBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/schools-crm/bootstrap', {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as BootstrapData;
      setBoot(data);
      setSettingsForm(data.settings);
      setComposeFollowupDays(data.settings.default_followup_days || 4);
    } finally {
      setBootLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/schools-crm/bootstrap', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: BootstrapData | null) => {
        if (!active || !data) return;
        setBoot(data);
        setSettingsForm(data.settings);
        setComposeFollowupDays(data.settings.default_followup_days || 4);
      })
      .finally(() => {
        if (active) setBootLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load paginated directory whenever filters change
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      limit: '50',
      q,
      province,
      district,
      category,
      level,
      contact,
      stage: stageFilter,
    });
    const timer = setTimeout(() => {
      setSchoolsLoading(true);
      fetch(`/api/admin/schools-crm/schools?${params.toString()}`, {
        cache: 'no-store',
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!active || !data) return;
          setSchools(data.items || []);
          setPagination(data.pagination || { page: 1, limit: 50, total: 0, totalPages: 1 });
        })
        .finally(() => {
          if (active) setSchoolsLoading(false);
        });
    }, 140);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, q, province, district, category, level, contact, stageFilter]);

  // Load Esri map points when Map tab is active
  useEffect(() => {
    if (activeTab !== 'map') return;
    let active = true;
    const params = new URLSearchParams({
      q,
      province,
      district,
      category,
      level,
      contact,
      stage: stageFilter,
      limit: '1000',
    });
    fetch(`/api/admin/schools-crm/map?${params.toString()}`, {
      cache: 'no-store',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setMapPoints(data.points || []);
        setMapMeta({
          totalMatched: data.totalMatchedWithCoords || 0,
          truncated: Boolean(data.truncated),
        });
      })
      .finally(() => {
        if (active) setMapLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab, q, province, district, category, level, contact, stageFilter]);

  const [renderNowMs] = useState(() => Date.now());
  const settings = boot?.settings || DEFAULT_AURIUM_CRM_SETTINGS;
  const stages = settings.custom_stages || DEFAULT_AURIUM_CRM_SETTINGS.custom_stages;
  const campaigns = useMemo(() => boot?.campaigns || [], [boot?.campaigns]);
  const threads = useMemo(() => boot?.threads || [], [boot?.threads]);
  const events = useMemo(() => boot?.events || [], [boot?.events]);

  const availableDistricts = useMemo(() => {
    if (province === 'ALL') {
      return Object.values(NEPAL_PROVINCES_AND_DISTRICTS).flat().sort();
    }
    return NEPAL_PROVINCES_AND_DISTRICTS[province] || [];
  }, [province]);

  const selectedThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) || threads[0] || null,
    [threads, selectedThreadId]
  );

  // Open Compose drawer pre-filled with Aurium SportsEd starter campaign
  const openComposeForSchool = useCallback(
    (school: Partial<SchoolRecord>) => {
      const starter = campaigns[0] || null;
      setComposeSchool(school);
      setComposeTo(school.official_email || school.contact_person_email || '');
      setComposeCampaignId(starter?.id || '');
      setComposeSubject(
        starter
          ? interpolateTemplate(starter.subject, school, settings)
          : `Aurium SportsEd Partnership — ${school.official_name || 'Your School'}`
      );
      setComposeBody(
        starter
          ? interpolateTemplate(starter.body, school, settings)
          : interpolateTemplate(
              '{{recipient_greeting}},\n\nWriting from Aurium Sports regarding youth football & student wellbeing for {{school_name}}.\n\n{{signature}}',
              school,
              settings
            )
      );
      setComposeFollowupDays(settings.default_followup_days || 4);
      setComposeOpen(true);
    },
    [campaigns, settings]
  );

  const applyCampaignToCompose = (cmpId: string) => {
    setComposeCampaignId(cmpId);
    const cmp = campaigns.find((c) => c.id === cmpId);
    if (!cmp || !composeSchool) return;
    setComposeSubject(interpolateTemplate(cmp.subject, composeSchool, settings));
    setComposeBody(interpolateTemplate(cmp.body, composeSchool, settings));
    setComposeFollowupDays(cmp.followup_1_days || settings.default_followup_days || 4);
  };

  async function handleInlineStageChange(schoolId: string, nextStage: string) {
    setSchools((prev) =>
      prev.map((s) => (s.id === schoolId ? { ...s, outreach_stage: nextStage } : s))
    );
    const res = await fetch(`/api/admin/schools-crm/schools/${schoolId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ outreach_stage: nextStage }),
    });
    if (res.ok) {
      notify('ok', `Stage updated to ${nextStage.replace(/_/g, ' ')}`);
      loadBootstrap();
    } else {
      notify('err', 'Failed to update stage');
    }
  }

  async function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim() || !composeBody.trim()) {
      notify('err', 'Recipient email, subject, and body are required.');
      return;
    }
    setComposeSending(true);
    try {
      const res = await fetch('/api/admin/schools-crm/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          school_id: composeSchool?.id || null,
          campaign_id: composeCampaignId || null,
          to: composeTo.trim(),
          subject: composeSubject.trim(),
          body: composeBody,
          followup_days: composeFollowupDays,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('err', data.error || 'Failed to send email.');
        return;
      }
      setComposeOpen(false);
      notify(
        'ok',
        data.dispatch?.delivery_status === 'sent'
          ? `Live email sent via ${data.dispatch.provider}! Stage & follow-up updated.`
          : `Saved to CRM outbox (${data.dispatch?.provider_response || 'local mode'}). Stage & follow-up auto-updated.`
      );
      if (data.school) {
        setSchools((prev) =>
          prev.map((s) => (s.id === data.school.id ? data.school : s))
        );
      }
      await loadBootstrap();
      if (data.thread?.id) {
        setSelectedThreadId(data.thread.id);
      }
    } finally {
      setComposeSending(false);
    }
  }

  async function handleSendThreadReply(isFollowup = false) {
    if (!selectedThread || !threadReplyBody.trim()) return;
    setThreadSending(true);
    try {
      const res = await fetch('/api/admin/schools-crm/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          school_id: selectedThread.school_id,
          thread_id: selectedThread.id,
          campaign_id: selectedThread.campaign_id,
          to: selectedThread.school_email,
          subject: selectedThread.subject.startsWith('Re:')
            ? selectedThread.subject
            : `Re: ${selectedThread.subject}`,
          body: threadReplyBody,
          is_followup: isFollowup,
          followup_days: settings.default_followup_days,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('err', data.error || 'Failed to send reply.');
        return;
      }
      setThreadReplyBody('');
      notify(
        'ok',
        isFollowup
          ? 'Follow-up logged & stage auto-advanced to FOLLOW UP SENT.'
          : 'Reply sent & thread updated.'
      );
      await loadBootstrap();
    } finally {
      setThreadSending(false);
    }
  }

  function handleDraftFollowup(step: 1 | 2) {
    if (!selectedThread) return;
    const cmp =
      campaigns.find((c) => c.id === selectedThread.campaign_id) || campaigns[0];
    const pseudoSchool: Partial<SchoolRecord> = {
      official_name: selectedThread.school_name,
      district: selectedThread.school_district || 'Nepal',
    };
    const template =
      step === 1
        ? cmp?.followup_1_body ||
          '{{recipient_greeting}},\n\nFollowing up gently on my previous email regarding Aurium SportsEd for {{school_name}}.\n\n{{signature}}'
        : cmp?.followup_2_body ||
          '{{recipient_greeting}},\n\nChecking in one final time this term regarding {{school_name}}.\n\n{{signature}}';
    setThreadReplyBody(interpolateTemplate(template, pseudoSchool, settings));
    notify('ok', `Drafted Follow-Up #${step} in reply box.`);
  }

  async function handleLogInboundReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyFrom.trim() || !replyBody.trim()) {
      notify('err', 'Sender email and reply text are required.');
      return;
    }
    setReplySaving(true);
    try {
      const res = await fetch('/api/admin/schools-crm/emails/receive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: replyFrom.trim(),
          subject: replySubject.trim() || 'Re: Partnership Inquiry',
          body: replyBody,
          school_id: replySchoolId,
          thread_id: replyThreadId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('err', data.error || 'Failed to log inbound reply.');
        return;
      }
      setReplyModalOpen(false);
      setReplyBody('');
      notify(
        'ok',
        `Reply analyzed (${data.thread?.analysis?.intent || 'REPLIED'}, score ${data.thread?.analysis?.opportunity_score ?? 0}/100). Stage & calendar auto-updated!`
      );
      if (data.school) {
        setSchools((prev) =>
          prev.map((s) => (s.id === data.school.id ? data.school : s))
        );
      }
      await loadBootstrap();
      if (data.thread?.id) {
        setSelectedThreadId(data.thread.id);
        setActiveTab('inbox');
      }
    } finally {
      setReplySaving(false);
    }
  }

  async function handleReanalyzeThread(threadId: string) {
    setAnalyzingId(threadId);
    try {
      const res = await fetch(`/api/admin/schools-crm/threads/${threadId}/analyze`, {
        method: 'POST',
      });
      if (res.ok) {
        notify('ok', 'AI thread analysis refreshed.');
        await loadBootstrap();
      }
    } finally {
      setAnalyzingId(null);
    }
  }

  async function handleAddSchool(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/schools-crm/schools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSchool),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Failed to add school.');
      return;
    }
    setAddSchoolOpen(false);
    setNewSchool({
      official_name: '',
      province: 'Bagmati',
      district: 'Kathmandu',
      municipality: 'Kathmandu Metropolitan City',
      ownership_type: 'institutional_private',
      official_email: '',
      official_phone: '',
      official_website: '',
      contact_person_name: '',
    });
    notify('ok', `Added ${data.school.official_name} to directory.`);
    setPage(1);
    loadBootstrap();
  }

  async function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/schools-crm/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCampaign),
    });
    if (!res.ok) {
      notify('err', 'Campaign name is required.');
      return;
    }
    setNewCampaignOpen(false);
    notify('ok', 'Campaign sequence created.');
    loadBootstrap();
  }

  async function handleDeleteCampaign(id: string) {
    await fetch(`/api/admin/schools-crm/campaigns/${id}`, { method: 'DELETE' });
    notify('ok', 'Campaign deleted.');
    loadBootstrap();
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEvent.title.trim() || !newEvent.start_at) {
      notify('err', 'Event title and date/time are required.');
      return;
    }
    const res = await fetch('/api/admin/schools-crm/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newEvent,
        school_id: newEvent.school_id || null,
        school_name: newEvent.school_name || null,
      }),
    });
    if (!res.ok) {
      notify('err', 'Failed to schedule event.');
      return;
    }
    setNewEvent({
      title: '',
      type: 'meeting',
      school_id: '',
      school_name: '',
      start_at: '',
      location: '',
      notes: '',
    });
    notify('ok', 'Event scheduled! School stage auto-updated if linked.');
    loadBootstrap();
  }

  async function handleToggleEventComplete(evt: CrmEvent) {
    await fetch(`/api/admin/schools-crm/events/${evt.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !evt.completed }),
    });
    loadBootstrap();
  }

  async function handleDeleteEvent(id: string) {
    await fetch(`/api/admin/schools-crm/events/${id}`, { method: 'DELETE' });
    loadBootstrap();
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/schools-crm/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm),
      });
      if (res.ok) {
        notify('ok', 'Setup & Branding saved!');
        await loadBootstrap();
      } else {
        notify('err', 'Failed to save settings.');
      }
    } finally {
      setSavingSettings(false);
    }
  }

  function handleAddCustomStage() {
    if (!newStageLabel.trim()) return;
    const key = newStageLabel
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_');
    if (settingsForm.custom_stages.some((s) => s.key === key)) {
      notify('err', 'Stage already exists.');
      return;
    }
    setSettingsForm((prev) => ({
      ...prev,
      custom_stages: [
        ...prev.custom_stages,
        { key, label: newStageLabel.trim(), color: newStageColor },
      ],
    }));
    setNewStageLabel('');
  }

  // Monthly Calendar Grid computation
  const calendarDays = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: Date | null; dayNum?: number; events: CrmEvent[] }> = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ date: null, events: [] });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const dayEvents = events.filter((ev) => {
        const dt = new Date(ev.start_at);
        return (
          dt.getFullYear() === year &&
          dt.getMonth() === month &&
          dt.getDate() === d
        );
      });
      cells.push({ date: cellDate, dayNum: d, events: dayEvents });
    }
    return cells;
  }, [calMonth, events]);

  const cov = boot?.coverage;

  return (
    <div className="space-y-6">
      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 max-w-md ${
            toast.type === 'ok'
              ? 'bg-[#0B1210] text-[#FBC108] border-[#FBC108]/40'
              : 'bg-red-950 text-red-100 border-red-500/40'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Branded Aurium Sports Header */}
      <div className="rounded-2xl bg-[#0B1210] text-white p-6 border border-white/10 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#FBC108] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#FBC108]" />
              Aurium SportsEd · Private Admin Intelligence
            </div>
            <h1 className="display text-3xl sm:text-4xl uppercase tracking-tight text-white">
              {settings.brand_name}
            </h1>
            <p className="text-xs text-white/70 font-sans">
              {settings.brand_tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border ${
                boot?.provider.configured
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-[#FBC108]/15 text-[#FBC108] border-[#FBC108]/30'
              }`}
            >
              Email:{' '}
              {boot?.provider.configured
                ? `${boot.provider.provider.toUpperCase()} Live`
                : 'Local Outbox (Set RESEND/SMTP)'}
            </span>
            <span
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border ${
                boot?.ai.gemini_configured
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-white/10 text-white/80 border-white/15'
              }`}
            >
              AI:{' '}
              {boot?.ai.gemini_configured
                ? `Gemini (${boot.ai.model})`
                : 'Built-in NLP Active'}
            </span>
            <button
              type="button"
              onClick={() => setAddSchoolOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FBC108] text-[#0B1210] font-bold text-xs hover:bg-white transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Institution
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              label: 'Total Institutions',
              value: bootLoading ? '…' : (cov?.totalSchools || 0).toLocaleString(),
              sub: `${cov?.coveredProvinces || 7}/7 Provinces · ${cov?.coveredDistricts || 77}/77 Districts`,
            },
            {
              label: 'Verified Official',
              value: bootLoading ? '…' : (cov?.verifiedOfficialCount || 0).toLocaleString(),
              sub: 'Zero fabricated contacts',
            },
            {
              label: 'With Official Email',
              value: bootLoading ? '…' : (cov?.withOfficialEmailCount || 0).toLocaleString(),
              sub: `${(cov?.withOfficialPhoneCount || 0).toLocaleString()} with phone`,
            },
            {
              label: 'Sports Academies',
              value: bootLoading ? '…' : String(cov?.sportsAcademiesCount || 0),
              sub: 'Incl. Aurium Sports',
            },
            {
              label: 'Active Threads',
              value: String(threads.length),
              sub: `${boot?.radar.hotLeadsCount || 0} hot leads (75+)`,
            },
            {
              label: 'Calendar & Radar',
              value: String(events.filter((e) => !e.completed).length),
              sub: `${boot?.radar.unansweredCount || 0} need reply · ${boot?.radar.overdueCount || 0} overdue`,
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl bg-white/5 border border-white/10 p-3.5"
            >
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/55">
                {kpi.label}
              </div>
              <div className="display text-2xl font-bold text-[#FBC108] mt-0.5">
                {kpi.value}
              </div>
              <div className="text-[11px] text-white/65 truncate">{kpi.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E3DB] pb-3">
        {(
          [
            { key: 'directory', label: 'Directory (28,840)', icon: Building2 },
            { key: 'map', label: 'Nepal Map (Esri)', icon: MapIcon },
            { key: 'campaigns', label: `Campaigns (${campaigns.length})`, icon: Mail },
            {
              key: 'inbox',
              label: `AI Threads (${threads.length})`,
              icon: Inbox,
            },
            {
              key: 'radar',
              label: `Opportunity Radar (${(boot?.radar.unansweredCount || 0) + (boot?.radar.overdueCount || 0)})`,
              icon: Radar,
            },
            {
              key: 'calendar',
              label: `Calendar (${events.filter((e) => !e.completed).length})`,
              icon: CalendarIcon,
            },
            { key: 'setup', label: 'Setup & Branding', icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                if (tab.key === 'map') setMapLoading(true);
                setActiveTab(tab.key);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                active
                  ? 'bg-[#0B1210] text-[#FBC108] shadow-xs'
                  : 'bg-white text-[#5B6470] border border-[#E5E3DB] hover:text-[#0B1210]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SHARED FILTER BAR for Directory & Map */}
      {(activeTab === 'directory' || activeTab === 'map') && (
        <div className="bg-white rounded-2xl border border-[#E5E3DB] p-4 shadow-xs space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-2.5">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-[#5B6470] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search 28,840 schools, municipalities, email, phone..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5E3DB] bg-[#F5F4EF]/60 text-xs text-[#0B1210] focus:outline-none focus:border-[#0B1210]"
              />
            </div>

            <select
              value={province}
              onChange={(e) => {
                setProvince(e.target.value);
                setDistrict('ALL');
                setPage(1);
              }}
              className="px-2.5 py-2 rounded-lg border border-[#E5E3DB] bg-white text-xs text-[#0B1210]"
            >
              <option value="ALL">All 7 Provinces</option>
              {ALL_NEPAL_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p} Province
                </option>
              ))}
            </select>

            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 rounded-lg border border-[#E5E3DB] bg-white text-xs text-[#0B1210]"
            >
              <option value="ALL">All 77 Districts</option>
              {availableDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 rounded-lg border border-[#E5E3DB] bg-white text-xs text-[#0B1210]"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 rounded-lg border border-[#E5E3DB] bg-white text-xs text-[#0B1210]"
            >
              {LEVEL_OPTIONS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={contact}
                onChange={(e) => {
                  setContact(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-[#E5E3DB] bg-white text-xs text-[#0B1210]"
              >
                {CONTACT_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>

              <select
                value={stageFilter}
                onChange={(e) => {
                  setStageFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-[#E5E3DB] bg-white text-xs text-[#0B1210]"
              >
                <option value="ALL">All Outreach Stages</option>
                {stages.map((st) => (
                  <option key={st.key} value={st.key}>
                    {st.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setQ('');
                  setProvince('ALL');
                  setDistrict('ALL');
                  setCategory('ALL');
                  setLevel('ALL');
                  setContact('ALL');
                  setStageFilter('ALL');
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#5B6470] hover:text-[#0B1210]"
              >
                Reset Filters
              </button>
            </div>

            <div className="text-xs text-[#5B6470] font-medium">
              Matched{' '}
              <strong className="text-[#0B1210]">
                {pagination.total.toLocaleString()}
              </strong>{' '}
              institutions (50 / page)
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 1: DIRECTORY ==================== */}
      {activeTab === 'directory' && (
        <div className="bg-white rounded-2xl border border-[#E5E3DB] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F4EF] border-b border-[#E5E3DB] text-[10px] font-mono uppercase tracking-wider text-[#5B6470]">
                  <th className="py-3 px-4">Institution</th>
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">Category &amp; Levels</th>
                  <th className="py-3 px-3">Verified Contacts</th>
                  <th className="py-3 px-3">Outreach Stage (1-Click)</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3DB]">
                {schoolsLoading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#5B6470]">
                      Filtering 28,840 Nepal institutions...
                    </td>
                  </tr>
                ) : schools.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#5B6470]">
                      No institutions match the selected filters.
                    </td>
                  </tr>
                ) : (
                  schools.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F5F4EF]/50 transition">
                      <td className="py-3 px-4 max-w-[260px]">
                        <div className="font-bold text-[#0B1210] leading-snug">
                          {s.official_name}
                        </div>
                        {s.nepali_name && (
                          <div className="text-[11px] text-[#5B6470]">
                            {s.nepali_name}
                          </div>
                        )}
                        <div className="text-[10px] font-mono text-[#5B6470] mt-0.5">
                          {s.school_code}
                          {s.verification_status === 'VERIFIED_OFFICIAL' && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                              VERIFIED
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#0B1210]">
                          {s.municipality}
                        </div>
                        <div className="text-[11px] text-[#5B6470]">
                          {s.district}, {s.province}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            s.ownership_type === 'sports_academy'
                              ? 'bg-[#FBC108]/25 text-[#0B1210]'
                              : 'bg-[#F5F4EF] text-[#5B6470]'
                          }`}
                        >
                          {s.ownership_type.replace(/_/g, ' ')}
                        </span>
                        <div className="text-[10px] text-[#5B6470] mt-1">
                          {(s.education_levels || [])
                            .map((l) => l.replace(/_/g, ' '))
                            .join(' · ')}
                        </div>
                      </td>

                      <td className="py-3 px-3 space-y-1">
                        {s.official_email ? (
                          <div className="text-[11px] font-medium text-[#0B1210] truncate max-w-[200px]">
                            {s.official_email}
                          </div>
                        ) : (
                          <div className="text-[11px] text-[#5B6470]/70 italic">
                            No verified email
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-[11px] text-[#5B6470]">
                          {s.official_phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3" /> {s.official_phone}
                            </span>
                          )}
                          {s.official_website && (
                            <a
                              href={s.official_website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-[#0B1210] hover:underline"
                            >
                              <Globe className="w-3 h-3" /> Web
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <select
                          aria-label={`Stage for ${s.official_name}`}
                          value={s.outreach_stage}
                          onChange={(e) =>
                            handleInlineStageChange(s.id, e.target.value)
                          }
                          className="px-2 py-1 rounded-lg border border-[#E5E3DB] bg-white text-[11px] font-semibold text-[#0B1210]"
                        >
                          {stages.map((st) => (
                            <option key={st.key} value={st.key}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => openComposeForSchool(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FBC108] text-[#0B1210] font-bold text-[11px] hover:bg-[#0B1210] hover:text-[#FBC108] transition"
                        >
                          <Send className="w-3 h-3" /> Email
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplySchoolId(s.id);
                            setReplyThreadId(null);
                            setReplyFrom(s.official_email || '');
                            setReplySubject(`Re: Aurium SportsEd — ${s.official_name}`);
                            setReplyModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F4EF] border border-[#E5E3DB] text-[#0B1210] font-semibold text-[11px] hover:border-[#0B1210] transition"
                        >
                          <MessageSquarePlus className="w-3 h-3" /> Log Reply
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-4 py-3 border-t border-[#E5E3DB] bg-[#F5F4EF]/60 flex items-center justify-between text-xs">
            <span className="text-[#5B6470]">
              Page <strong className="text-[#0B1210]">{pagination.page}</strong> of{' '}
              <strong className="text-[#0B1210]">
                {pagination.totalPages.toLocaleString()}
              </strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E5E3DB] font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E5E3DB] font-semibold disabled:opacity-40"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ESRI NEPAL MAP ==================== */}
      {activeTab === 'map' && (
        <NepalEsriMap
          points={mapPoints}
          totalMatched={mapMeta.totalMatched}
          truncated={mapMeta.truncated}
          loading={mapLoading}
          onSelectSchoolEmail={(pt) =>
            openComposeForSchool({
              id: pt.id,
              official_name: pt.name,
              province: pt.province,
              district: pt.district,
              municipality: pt.municipality,
              official_email: pt.email,
            })
          }
        />
      )}

      {/* ==================== TAB 3: CAMPAIGNS & SEQUENCES ==================== */}
      {activeTab === 'campaigns' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="display text-2xl uppercase text-[#0B1210]">
                Aurium SportsEd Email Campaigns &amp; Multi-Step Sequences
              </h2>
              <p className="text-xs text-[#5B6470]">
                Merge variables supported:{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#E5E3DB]">
                  {'{{school_name}}'}
                </code>{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#E5E3DB]">
                  {'{{municipality}}'}
                </code>{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#E5E3DB]">
                  {'{{district}}'}
                </code>{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#E5E3DB]">
                  {'{{province}}'}
                </code>{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#E5E3DB]">
                  {'{{recipient_greeting}}'}
                </code>{' '}
                <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#E5E3DB]">
                  {'{{signature}}'}
                </code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewCampaignOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1210] text-[#FBC108] font-bold text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> New Campaign
            </button>
          </div>

          {newCampaignOpen && (
            <form
              onSubmit={handleCreateCampaign}
              className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  required
                  value={newCampaign.name}
                  onChange={(e) =>
                    setNewCampaign({ ...newCampaign, name: e.target.value })
                  }
                  placeholder="Campaign Name"
                  className="px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
                <input
                  value={newCampaign.goal}
                  onChange={(e) =>
                    setNewCampaign({ ...newCampaign, goal: e.target.value })
                  }
                  placeholder="Goal"
                  className="px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
                <select
                  value={newCampaign.target_province}
                  onChange={(e) =>
                    setNewCampaign({
                      ...newCampaign,
                      target_province: e.target.value,
                    })
                  }
                  className="px-3 py-2 rounded-lg border border-[#E5E3DB]"
                >
                  <option value="ALL">All Provinces</option>
                  {ALL_NEPAL_PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                value={newCampaign.subject}
                onChange={(e) =>
                  setNewCampaign({ ...newCampaign, subject: e.target.value })
                }
                placeholder="Email Subject"
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
              />
              <textarea
                rows={4}
                required
                value={newCampaign.body}
                onChange={(e) =>
                  setNewCampaign({ ...newCampaign, body: e.target.value })
                }
                placeholder="Initial Email Body"
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB] font-mono text-[11px]"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <textarea
                  rows={3}
                  value={newCampaign.followup_1_body}
                  onChange={(e) =>
                    setNewCampaign({
                      ...newCampaign,
                      followup_1_body: e.target.value,
                    })
                  }
                  placeholder="Follow-Up #1 Body"
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB] font-mono text-[11px]"
                />
                <textarea
                  rows={3}
                  value={newCampaign.followup_2_body}
                  onChange={(e) =>
                    setNewCampaign({
                      ...newCampaign,
                      followup_2_body: e.target.value,
                    })
                  }
                  placeholder="Follow-Up #2 Body"
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB] font-mono text-[11px]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewCampaignOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E5E3DB]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#FBC108] text-[#0B1210] font-bold"
                >
                  Save Campaign
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {campaigns.map((cmp) => (
              <div
                key={cmp.id}
                className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FBC108]/20 text-[#0B1210] font-mono text-[10px] font-bold uppercase">
                      {cmp.target_province} · {cmp.goal}
                    </span>
                    <h3 className="display text-xl uppercase text-[#0B1210] mt-1">
                      {cmp.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCampaign(cmp.id)}
                    className="p-1.5 rounded-lg text-[#5B6470] hover:text-red-600 hover:bg-red-50"
                    aria-label="Delete campaign"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs font-semibold text-[#0B1210] bg-[#F5F4EF] px-3 py-2 rounded-lg">
                  Subject: {cmp.subject}
                </div>
                <pre className="text-[11px] text-[#5B6470] whitespace-pre-wrap font-sans bg-[#F5F4EF]/40 p-3 rounded-lg border border-[#E5E3DB] max-h-40 overflow-y-auto">
                  {cmp.body}
                </pre>
                <div className="flex items-center justify-between text-[11px] text-[#5B6470] pt-1">
                  <span>
                    Follow-Up #1: Day {cmp.followup_1_days} · Follow-Up #2: Day{' '}
                    {cmp.followup_2_days}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('directory');
                      notify('ok', `Select any school row to send "${cmp.name}"`);
                    }}
                    className="font-bold text-[#0B1210] hover:underline"
                  >
                    Use on Schools →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: TWO-WAY AI THREADED INBOX ==================== */}
      {activeTab === 'inbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Thread List */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E3DB] overflow-hidden shadow-xs flex flex-col max-h-[680px]">
            <div className="p-4 border-b border-[#E5E3DB] bg-[#F5F4EF]/60 flex items-center justify-between">
              <span className="font-bold text-xs text-[#0B1210]">
                School Threads ({threads.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setReplySchoolId(null);
                  setReplyThreadId(null);
                  setReplyFrom('');
                  setReplySubject('Re: Aurium SportsEd');
                  setReplyModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B1210] text-[#FBC108] text-[11px] font-bold"
              >
                <MessageSquarePlus className="w-3 h-3" /> Log Reply
              </button>
            </div>
            <div className="overflow-y-auto divide-y divide-[#E5E3DB] flex-1">
              {threads.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5B6470] space-y-2">
                  <p>No email threads yet.</p>
                  <p>
                    Go to <strong>Directory</strong> and click{' '}
                    <strong>Email</strong> or <strong>Log Reply</strong> on any
                    school to start a thread with live AI analysis.
                  </p>
                </div>
              ) : (
                threads.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedThreadId(t.id)}
                    className={`w-full text-left p-4 transition ${
                      selectedThread?.id === t.id
                        ? 'bg-[#FBC108]/15 border-l-4 border-l-[#FBC108]'
                        : 'hover:bg-[#F5F4EF]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-[#0B1210] truncate">
                        {t.school_name}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#0B1210] text-[#FBC108]">
                        {t.analysis?.opportunity_score ?? 40}/100
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5B6470] truncate mt-0.5">
                      {t.subject}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {t.analysis?.intent && (
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${intentBadgeStyle(
                            t.analysis.intent
                          )}`}
                        >
                          {t.analysis.intent.replace(/_/g, ' ')}
                        </span>
                      )}
                      <span className="text-[10px] text-[#5B6470]">
                        {t.messages.length} msg(s)
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right Thread Detail + AI Intelligence */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E3DB] overflow-hidden shadow-xs flex flex-col">
            {!selectedThread ? (
              <div className="p-16 text-center text-xs text-[#5B6470]">
                Select a thread to view conversation history, AI analysis, and 1-click follow-up drafting.
              </div>
            ) : (
              <>
                {/* Thread Header */}
                <div className="p-5 border-b border-[#E5E3DB] bg-[#0B1210] text-white flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white">
                      {selectedThread.school_name}
                    </div>
                    <div className="text-[11px] text-white/70">
                      {selectedThread.school_email} · {selectedThread.subject}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedThread.school_id && (
                      <select
                        aria-label="Update school stage"
                        onChange={(e) =>
                          handleInlineStageChange(
                            selectedThread.school_id!,
                            e.target.value
                          )
                        }
                        defaultValue=""
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/20 text-xs text-white"
                      >
                        <option value="" disabled className="text-[#0B1210]">
                          Change Stage…
                        </option>
                        {stages.map((st) => (
                          <option
                            key={st.key}
                            value={st.key}
                            className="text-[#0B1210]"
                          >
                            {st.label}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReplySchoolId(selectedThread.school_id);
                        setReplyThreadId(selectedThread.id);
                        setReplyFrom(selectedThread.school_email);
                        setReplySubject(`Re: ${selectedThread.subject}`);
                        setReplyModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#FBC108] text-[#0B1210] text-xs font-bold"
                    >
                      + Log Inbound Reply
                    </button>
                    <button
                      type="button"
                      disabled={analyzingId === selectedThread.id}
                      onClick={() => handleReanalyzeThread(selectedThread.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          analyzingId === selectedThread.id ? 'animate-spin' : ''
                        }`}
                      />
                      Re-Analyze
                    </button>
                  </div>
                </div>

                {/* AI Analysis Card */}
                {selectedThread.analysis && (
                  <div className="p-4 bg-[#F5F4EF] border-b border-[#E5E3DB] space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#0B1210]">
                        <Sparkles className="w-4 h-4 text-[#C99700]" />
                        AI Thread Intelligence ({selectedThread.analysis.analyzer_mode})
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${intentBadgeStyle(
                            selectedThread.analysis.intent
                          )}`}
                        >
                          {selectedThread.analysis.intent.replace(/_/g, ' ')}
                        </span>
                        <span className="font-mono font-bold text-[#0B1210]">
                          Score: {selectedThread.analysis.opportunity_score}/100
                        </span>
                      </div>
                    </div>
                    <p className="text-[#0B1210]/85 leading-relaxed">
                      {selectedThread.analysis.summary}
                    </p>
                    {selectedThread.analysis.detected_dates.length > 0 && (
                      <div className="text-[11px] font-semibold text-amber-900">
                        Detected Dates/Times:{' '}
                        {selectedThread.analysis.detected_dates.join(', ')}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setThreadReplyBody(
                            selectedThread.analysis?.suggested_reply || ''
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#0B1210] text-[#FBC108] font-bold text-[11px]"
                      >
                        Insert AI Smart Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDraftFollowup(1)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E3DB] text-[#0B1210] font-semibold text-[11px]"
                      >
                        Draft Follow-Up #1
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDraftFollowup(2)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E3DB] text-[#0B1210] font-semibold text-[11px]"
                      >
                        Draft Follow-Up #2
                      </button>
                    </div>
                  </div>
                )}

                {/* Messages Transcript */}
                <div className="p-5 space-y-3 max-h-[300px] overflow-y-auto">
                  {selectedThread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        m.direction === 'outbound'
                          ? 'bg-[#0B1210]/5 border-[#0B1210]/15 ml-6'
                          : 'bg-emerald-50/70 border-emerald-200 mr-6'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#5B6470]">
                        <span>
                          <strong className="uppercase text-[#0B1210]">
                            {m.direction}
                          </strong>{' '}
                          · {m.from} → {m.to}
                        </span>
                        <span>
                          {new Date(m.timestamp).toLocaleString()} ·{' '}
                          {m.delivery_status}
                        </span>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-[#0B1210] leading-relaxed">
                        {m.body}
                      </pre>
                    </div>
                  ))}
                </div>

                {/* Reply Box */}
                <div className="p-4 border-t border-[#E5E3DB] bg-[#F5F4EF]/40 space-y-2.5">
                  <textarea
                    rows={4}
                    value={threadReplyBody}
                    onChange={(e) => setThreadReplyBody(e.target.value)}
                    placeholder="Write reply or click 'Insert AI Smart Reply' / 'Draft Follow-Up #1' above..."
                    className="w-full p-3 rounded-xl border border-[#E5E3DB] bg-white text-xs text-[#0B1210]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={threadSending || !threadReplyBody.trim()}
                      onClick={() => handleSendThreadReply(true)}
                      className="px-3.5 py-2 rounded-lg border border-[#0B1210] text-[#0B1210] text-xs font-bold disabled:opacity-40"
                    >
                      Send as Follow-Up
                    </button>
                    <button
                      type="button"
                      disabled={threadSending || !threadReplyBody.trim()}
                      onClick={() => handleSendThreadReply(false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FBC108] text-[#0B1210] text-xs font-bold disabled:opacity-40"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {threadSending ? 'Sending...' : 'Send Reply'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: OPPORTUNITY RADAR ==================== */}
      {activeTab === 'radar' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Unanswered Replies */}
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3">
            <h3 className="display text-xl uppercase text-[#0B1210]">
              Unanswered Replies ({boot?.radar.unansweredCount || 0})
            </h3>
            {threads.filter(
              (t) => t.analysis?.needs_reply || t.status === 'NEEDS_ACTION'
            ).length === 0 ? (
              <p className="text-xs text-[#5B6470]">All replies handled.</p>
            ) : (
              threads
                .filter(
                  (t) => t.analysis?.needs_reply || t.status === 'NEEDS_ACTION'
                )
                .map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5 text-xs"
                  >
                    <div className="font-bold text-[#0B1210]">{t.school_name}</div>
                    <div className="text-[11px] text-[#5B6470]">
                      {t.analysis?.summary}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedThreadId(t.id);
                        setActiveTab('inbox');
                      }}
                      className="text-[11px] font-bold text-[#0B1210] underline"
                    >
                      Open Thread →
                    </button>
                  </div>
                ))
            )}
          </div>

          {/* Hot Leads (75+) */}
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3">
            <h3 className="display text-xl uppercase text-[#0B1210]">
              Hot Leads · Score 75+ ({boot?.radar.hotLeadsCount || 0})
            </h3>
            {threads.filter((t) => (t.analysis?.opportunity_score ?? 0) >= 75)
              .length === 0 ? (
              <p className="text-xs text-[#5B6470]">No hot leads yet.</p>
            ) : (
              threads
                .filter((t) => (t.analysis?.opportunity_score ?? 0) >= 75)
                .map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs"
                  >
                    <div className="flex justify-between font-bold text-[#0B1210]">
                      <span>{t.school_name}</span>
                      <span>{t.analysis?.opportunity_score}/100</span>
                    </div>
                    <div className="text-[11px] text-emerald-800 font-semibold">
                      {t.analysis?.intent.replace(/_/g, ' ')}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedThreadId(t.id);
                        setActiveTab('inbox');
                      }}
                      className="text-[11px] font-bold text-[#0B1210] underline"
                    >
                      Reply Now →
                    </button>
                  </div>
                ))
            )}
          </div>

          {/* Overdue Follow-Ups */}
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3">
            <h3 className="display text-xl uppercase text-[#0B1210]">
              Overdue Follow-Ups ({boot?.radar.overdueCount || 0})
            </h3>
            {events.filter(
              (e) => !e.completed && new Date(e.start_at).getTime() < renderNowMs
            ).length === 0 ? (
              <p className="text-xs text-[#5B6470]">No overdue reminders.</p>
            ) : (
              events
                .filter(
                  (e) =>
                    !e.completed && new Date(e.start_at).getTime() < renderNowMs
                )
                .map((e) => (
                  <div
                    key={e.id}
                    className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-1.5 text-xs"
                  >
                    <div className="font-bold text-[#0B1210]">{e.title}</div>
                    <div className="text-[11px] text-red-700">
                      Due: {new Date(e.start_at).toLocaleString()}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleEventComplete(e)}
                      className="text-[11px] font-bold text-[#0B1210] underline"
                    >
                      Mark Completed
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 6: CALENDAR & SYNC ==================== */}
      {activeTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Monthly Calendar Grid */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="display text-2xl uppercase text-[#0B1210]">
                {calMonth.toLocaleString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCalMonth(
                      new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1)
                    )
                  }
                  className="p-1.5 rounded-lg border border-[#E5E3DB]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCalMonth(
                      new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1)
                    )
                  }
                  className="p-1.5 rounded-lg border border-[#E5E3DB]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono uppercase text-[#5B6470]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1 font-bold">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((cell, idx) => (
                <div
                  key={idx}
                  className={`min-h-[82px] p-1.5 rounded-xl border text-[11px] ${
                    cell.date
                      ? 'bg-[#F5F4EF]/40 border-[#E5E3DB]'
                      : 'bg-transparent border-transparent'
                  }`}
                >
                  {cell.dayNum && (
                    <div className="font-bold text-[#0B1210] mb-1">
                      {cell.dayNum}
                    </div>
                  )}
                  <div className="space-y-1">
                    {cell.events.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`px-1.5 py-0.5 rounded text-[10px] truncate font-semibold ${
                          ev.completed
                            ? 'bg-slate-200 text-slate-500 line-through'
                            : 'bg-[#0B1210] text-[#FBC108]'
                        }`}
                        title={ev.title}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {cell.events.length > 2 && (
                      <div className="text-[10px] text-[#5B6470]">
                        +{cell.events.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Schedule Event Form + Upcoming Agenda */}
          <div className="lg:col-span-4 space-y-4">
            <form
              onSubmit={handleCreateEvent}
              className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3 text-xs"
            >
              <h3 className="display text-xl uppercase text-[#0B1210]">
                Schedule Meeting / Follow-Up
              </h3>
              <input
                required
                value={newEvent.title}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, title: e.target.value })
                }
                placeholder="e.g. Campus Visit — Rato Bangala School"
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newEvent.type}
                  onChange={(e) =>
                    setNewEvent({
                      ...newEvent,
                      type: e.target.value as CrmEvent['type'],
                    })
                  }
                  className="px-2.5 py-2 rounded-lg border border-[#E5E3DB]"
                >
                  <option value="meeting">Meeting</option>
                  <option value="campus_visit">Campus Visit</option>
                  <option value="followup">Follow-Up</option>
                  <option value="reminder">Reminder</option>
                </select>
                <input
                  required
                  type="datetime-local"
                  value={newEvent.start_at}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, start_at: e.target.value })
                  }
                  className="px-2.5 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <input
                value={newEvent.location}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, location: e.target.value })
                }
                placeholder="Location / Google Meet link"
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
              />
              <textarea
                rows={2}
                value={newEvent.notes}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, notes: e.target.value })
                }
                placeholder="Notes..."
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0B1210] text-[#FBC108] font-bold"
              >
                + Add to Calendar
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3">
              <h3 className="display text-xl uppercase text-[#0B1210]">
                Upcoming Agenda ({events.length})
              </h3>
              <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
                {events.length === 0 ? (
                  <p className="text-xs text-[#5B6470]">No scheduled events.</p>
                ) : (
                  [...events]
                    .sort(
                      (a, b) =>
                        new Date(a.start_at).getTime() -
                        new Date(b.start_at).getTime()
                    )
                    .map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3 rounded-xl bg-[#F5F4EF]/70 border border-[#E5E3DB] space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`font-bold ${
                              ev.completed
                                ? 'line-through text-[#5B6470]'
                                : 'text-[#0B1210]'
                            }`}
                          >
                            {ev.title}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(ev.id)}
                            className="text-[#5B6470] hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-[11px] text-[#5B6470] flex items-center gap-1.5">
                          <Clock className="w-3 h-3" />
                          {new Date(ev.start_at).toLocaleString()}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <a
                            href={buildGoogleCalendarUrl(ev)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#E5E3DB] text-[10px] font-bold text-[#0B1210]"
                          >
                            <ExternalLink className="w-3 h-3" /> Google Calendar
                          </a>
                          <a
                            href={`/api/admin/schools-crm/events/${ev.id}/ics`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0B1210] text-[#FBC108] text-[10px] font-bold"
                          >
                            <Download className="w-3 h-3" /> .ics
                          </a>
                          <button
                            type="button"
                            onClick={() => handleToggleEventComplete(ev)}
                            className="text-[10px] font-semibold text-[#5B6470] hover:text-[#0B1210]"
                          >
                            {ev.completed ? 'Reopen' : 'Mark Done'}
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 7: SETUP & BRANDING ==================== */}
      {activeTab === 'setup' && (
        <form
          onSubmit={handleSaveSettings}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs"
        >
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E3DB] p-6 space-y-4">
            <h2 className="display text-2xl uppercase text-[#0B1210]">
              Brand Identity &amp; Email Dispatch Setup
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Brand Name
                </label>
                <input
                  value={settingsForm.brand_name}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      brand_name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Website URL
                </label>
                <input
                  value={settingsForm.website_url}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      website_url: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Sender Display Name
                </label>
                <input
                  value={settingsForm.sender_name}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      sender_name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Sending Email Address
                </label>
                <input
                  type="email"
                  value={settingsForm.sender_email}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      sender_email: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Reply-To Email
                </label>
                <input
                  type="email"
                  value={settingsForm.reply_to_email}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      reply_to_email: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#5B6470] mb-1">
                Default Email Signature
              </label>
              <textarea
                rows={4}
                value={settingsForm.email_signature}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    email_signature: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB] font-mono text-[11px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Default Follow-Up Cadence (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={settingsForm.default_followup_days}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      default_followup_days: Number(e.target.value || 4),
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Timezone
                </label>
                <input
                  value={settingsForm.timezone}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      timezone: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <label className="flex items-center gap-2 pt-5 font-semibold text-[#0B1210] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsForm.auto_update_stages}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      auto_update_stages: e.target.checked,
                    })
                  }
                />
                Auto-update outreach stages
              </label>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-2.5 rounded-xl bg-[#0B1210] text-[#FBC108] font-bold hover:bg-[#FBC108] hover:text-[#0B1210] transition"
            >
              {savingSettings ? 'Saving...' : 'Save Setup & Branding'}
            </button>
          </div>

          {/* Right: Custom Stages + Live Webhook / Provider Diagnostics */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3">
              <h3 className="display text-xl uppercase text-[#0B1210]">
                Configurable Outreach Stages
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {settingsForm.custom_stages.map((st) => (
                  <span
                    key={st.key}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#E5E3DB] bg-[#F5F4EF] text-[11px] font-semibold"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: st.color }}
                    />
                    {st.label}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  value={newStageLabel}
                  onChange={(e) => setNewStageLabel(e.target.value)}
                  placeholder="Add custom stage (e.g. Demo Scheduled)"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#E5E3DB]"
                />
                <input
                  type="color"
                  value={newStageColor}
                  onChange={(e) => setNewStageColor(e.target.value)}
                  className="w-9 h-8 rounded border border-[#E5E3DB]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomStage}
                  className="px-3 py-1.5 rounded-lg bg-[#FBC108] text-[#0B1210] font-bold"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="bg-[#0B1210] text-white rounded-2xl p-5 space-y-2.5">
              <h3 className="display text-lg uppercase text-[#FBC108]">
                Live Integration Endpoints &amp; Env Vars
              </h3>
              <div className="text-[11px] text-white/80 space-y-1.5 font-mono">
                <div>
                  Inbound Webhook: <span className="text-[#FBC108]">POST /api/webhooks/inbound</span>
                </div>
                <div>Header: x-webhook-secret = INBOUND_WEBHOOK_SECRET</div>
                <div>Live Email: RESEND_API_KEY (or SMTP_HOST/USER/PASS)</div>
                <div>AI Thread Analysis: GEMINI_API_KEY (optional)</div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ==================== MODAL: COMPOSE EMAIL ==================== */}
      {composeOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="bg-[#0B1210] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono uppercase text-[#FBC108]">
                  Aurium SportsEd Outreach Composer
                </div>
                <div className="font-bold text-sm">
                  {composeSchool?.official_name || 'Compose School Email'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="p-1 text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSendEmail} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#5B6470] mb-1">
                    Recipient Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={composeTo}
                    onChange={(e) => setComposeTo(e.target.value)}
                    placeholder="principal@school.edu.np"
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5B6470] mb-1">
                    Campaign Template
                  </label>
                  <select
                    value={composeCampaignId}
                    onChange={(e) => applyCampaignToCompose(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                  >
                    <option value="">Custom Email</option>
                    {campaigns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Subject *
                </label>
                <input
                  required
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Message Body *
                </label>
                <textarea
                  required
                  rows={8}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB] font-sans"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-[#5B6470]">Auto-schedule follow-up in</span>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={composeFollowupDays}
                    onChange={(e) =>
                      setComposeFollowupDays(Number(e.target.value || 0))
                    }
                    className="w-14 px-2 py-1 rounded border border-[#E5E3DB]"
                  />
                  <span className="text-[#5B6470]">days</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setComposeOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#E5E3DB]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={composeSending}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#FBC108] text-[#0B1210] font-bold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {composeSending ? 'Dispatching...' : 'Send Email'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: LOG INBOUND REPLY ==================== */}
      {replyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="bg-[#0B1210] text-white px-5 py-4 flex items-center justify-between">
              <div className="font-bold text-sm">
                Log Inbound School Reply (Triggers AI Analysis &amp; Auto-Stage)
              </div>
              <button
                type="button"
                onClick={() => setReplyModalOpen(false)}
                className="p-1 text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleLogInboundReply} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  From Email *
                </label>
                <input
                  required
                  type="email"
                  value={replyFrom}
                  onChange={(e) => setReplyFrom(e.target.value)}
                  placeholder="office@school.edu.np"
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Subject
                </label>
                <input
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5B6470] mb-1">
                  Reply Content *
                </label>
                <textarea
                  required
                  rows={5}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Paste the school's email reply (e.g. 'We accept! Let us schedule a meeting next Tuesday at 10am.')"
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReplyModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E5E3DB]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={replySaving}
                  className="px-5 py-2 rounded-lg bg-[#0B1210] text-[#FBC108] font-bold"
                >
                  {replySaving ? 'Analyzing...' : 'Log & Analyze Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD INSTITUTION ==================== */}
      {addSchoolOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="bg-[#0B1210] text-white px-5 py-4 flex items-center justify-between">
              <div className="font-bold text-sm">Add Nepal Institution</div>
              <button
                type="button"
                onClick={() => setAddSchoolOpen(false)}
                className="p-1 text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSchool} className="p-5 space-y-3 text-xs">
              <input
                required
                value={newSchool.official_name}
                onChange={(e) =>
                  setNewSchool({ ...newSchool, official_name: e.target.value })
                }
                placeholder="Official School / Academy Name *"
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newSchool.province}
                  onChange={(e) =>
                    setNewSchool({
                      ...newSchool,
                      province: e.target.value,
                      district:
                        NEPAL_PROVINCES_AND_DISTRICTS[e.target.value]?.[0] || '',
                    })
                  }
                  className="px-3 py-2 rounded-lg border border-[#E5E3DB]"
                >
                  {ALL_NEPAL_PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={newSchool.district}
                  onChange={(e) =>
                    setNewSchool({ ...newSchool, district: e.target.value })
                  }
                  className="px-3 py-2 rounded-lg border border-[#E5E3DB]"
                >
                  {(NEPAL_PROVINCES_AND_DISTRICTS[newSchool.province] || []).map(
                    (d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    )
                  )}
                </select>
              </div>
              <input
                required
                value={newSchool.municipality}
                onChange={(e) =>
                  setNewSchool({ ...newSchool, municipality: e.target.value })
                }
                placeholder="Municipality *"
                className="w-full px-3 py-2 rounded-lg border border-[#E5E3DB]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  value={newSchool.official_email}
                  onChange={(e) =>
                    setNewSchool({ ...newSchool, official_email: e.target.value })
                  }
                  placeholder="Official Email"
                  className="px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
                <input
                  value={newSchool.official_phone}
                  onChange={(e) =>
                    setNewSchool({ ...newSchool, official_phone: e.target.value })
                  }
                  placeholder="Official Phone"
                  className="px-3 py-2 rounded-lg border border-[#E5E3DB]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddSchoolOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E5E3DB]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#FBC108] text-[#0B1210] font-bold"
                >
                  Add to Directory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
