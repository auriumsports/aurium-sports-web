'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Sparkles,
  Power,
  ShieldAlert,
  RefreshCw,
  Calendar,
  BarChart3,
  Link2,
  Film,
  CheckCircle2,
  AlertCircle,
  Play,
  FolderSync,
  XCircle,
  Eye,
  MessageSquare,
  BookOpen,
  Download,
  Send,
} from 'lucide-react';

interface AmeOverviewData {
  settings: {
    autonomousEnabled: boolean;
    emergencyPaused: boolean;
    aiMode: string;
    monthlyAiBudgetUsd: number;
    timezone: string;
  } | null;
  connections: Array<{
    platform: string;
    status: string;
    accountName: string | null;
    accountHandle: string | null;
    tokenExpiresAt: string | null;
    lastError: string | null;
  }>;
  calendarItems: Array<{
    id: string;
    platform: string;
    placement: string;
    format: string;
    state: string;
    pillar: string;
    allocationBucket: string;
    hookText: string;
    caption: string;
    hashtags?: string[];
    ctaText?: string | null;
    landingUrl?: string;
    assetUrl?: string | null;
    assetMimeType?: string | null;
    qaScore: number | null;
    qaPassed: boolean;
    scheduledFor: string;
    publishedAt: string | null;
    lastError: string | null;
  }>;
  insights: Array<{
    id: string;
    platform: string;
    category: string;
    insightKey: string;
    summary: string;
    evidenceSummary: string;
    confidence: string;
    liftPercent: number;
  }>;
  experiments: Array<{
    id: string;
    name: string;
    platform: string;
    hypothesis: string;
    variantA: string;
    variantB: string;
    status: string;
  }>;
  cronHeartbeats: Array<{
    jobName: string;
    lastRunAt: string | null;
    status: string;
    message: string;
  }>;
  stats: {
    brandPagesCount: number;
    topicsCount: number;
    driveAssetsCount?: number;
    pendingCommentsCount?: number;
    scheduledCount: number;
    publishedCount: number;
  };
  socialComments?: Array<{
    id: string;
    platform: string;
    authorName: string;
    authorHandle: string | null;
    commentText: string;
    intent: string;
    suggestedReply: string;
    replyStatus: string;
    repliedText: string | null;
    commentCreatedAt: string;
  }>;
  evolutionLogs?: Array<{
    id: string;
    version: string;
    category: string;
    title: string;
    finding: string;
    strategyChange: string;
    portableRule: string;
    createdAt: string;
  }>;
  driveAssets?: Array<{
    id: string;
    driveFileId: string | null;
    folderName: string;
    fileName: string;
    publicUrl: string | null;
    mimeType: string;
    width: number | null;
    height: number | null;
    durationSec: number | null;
    platform: string | null;
  }>;
}

const PLATFORMS_META = [
  { key: 'facebook', label: 'Facebook Page', connectUrl: '/api/social/meta/connect', disconnectUrl: '/api/social/meta/disconnect' },
  { key: 'instagram', label: 'Instagram Business', connectUrl: '/api/social/meta/connect', disconnectUrl: '/api/social/meta/disconnect' },
  { key: 'tiktok', label: 'TikTok Business', connectUrl: '/api/social/tiktok/connect', disconnectUrl: '/api/social/tiktok/disconnect' },
  { key: 'youtube', label: 'YouTube Channel', connectUrl: '/api/social/youtube/connect', disconnectUrl: '/api/social/youtube/disconnect' },
  { key: 'linkedin', label: 'LinkedIn (@auriumsports)', connectUrl: '/api/social/linkedin/connect', disconnectUrl: '/api/social/linkedin/disconnect' },
  { key: 'google_business', label: 'Google Business Profile', connectUrl: '/api/social/gbp/connect', disconnectUrl: '/api/social/gbp/disconnect' },
  { key: 'google_drive', label: 'Google Drive Vault', connectUrl: '/api/admin/ame/drive/connect', disconnectUrl: '/api/admin/ame/drive/disconnect' },
];

type TabKey = 'overview' | 'calendar' | 'drive_media' | 'comments' | 'evolution' | 'studio' | 'analytics';

export function AmeDashboard() {
  const [tab, setTab] = useState<TabKey>('overview');
  const [driveFolderFilter, setDriveFolderFilter] = useState<string>('All');
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [interactivePlatform, setInteractivePlatform] = useState<string>('instagram');
  const [interactiveStyle, setInteractiveStyle] = useState<'poll' | 'quiz' | 'qa' | 'challenge'>('poll');
  const [customHook, setCustomHook] = useState<string>('');
  const [previewItemId, setPreviewItemId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [data, setData] = useState<AmeOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [platformFilter, setPlatformFilter] = useState('ALL');
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  const notify = useCallback((ok: boolean, msg: string) => {
    setToast({ ok, msg });
    setTimeout(() => setToast((c) => (c?.msg === msg ? null : c)), 4500);
  }, []);

  const refresh = useCallback(async () => {
    const res = await fetch('/api/admin/ame/overview', { cache: 'no-store' });
    if (res.ok) {
      setData((await res.json()) as AmeOverviewData);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const oauthErr = sp.get('oauth_error');
      const connected = sp.get('connected');
      if (oauthErr) {
        queueMicrotask(() => {
          if (active) notify(false, `OAuth Error: ${oauthErr}`);
        });
      } else if (connected) {
        queueMicrotask(() => {
          if (active) notify(true, `Connected ${connected.replace(/_/g, ' ')} successfully!`);
        });
      }
    }
    fetch('/api/admin/ame/overview', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: AmeOverviewData | null) => {
        if (active && d) setData(d);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  async function runAction(
    label: string,
    payload: Record<string, unknown>
  ) {
    setBusy(label);
    try {
      const res = await fetch('/api/admin/ame/overview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const out = await res.json();
      if (!res.ok) {
        notify(false, out.error || out.outcome?.error || `${label} failed`);
      } else {
        notify(true, `${label} completed.`);
      }
      await refresh();
    } finally {
      setBusy(null);
    }
  }

  async function runCronNow(jobName: string) {
    setBusy(jobName);
    try {
      const res = await fetch(`/api/cron/${jobName}`, { cache: 'no-store' });
      const out = await res.json();
      if (!res.ok) {
        notify(false, out.error || `CRON ${jobName} failed`);
      } else {
        notify(true, `CRON ${jobName} ran cleanly.`);
      }
      await refresh();
    } finally {
      setBusy(null);
    }
  }

  async function disconnectPlatform(url: string, label: string) {
    setBusy(label);
    try {
      await fetch(url, { method: 'POST' });
      notify(true, `${label} disconnected & tokens purged.`);
      await refresh();
    } finally {
      setBusy(null);
    }
  }

  const settings = data?.settings;
  const filteredCalendar = (data?.calendarItems || []).filter(
    (item) => platformFilter === 'ALL' || item.platform === platformFilter
  );

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 max-w-md ${
            toast.ok
              ? 'bg-[#0B1210] text-[#FBC108] border-[#FBC108]/40'
              : 'bg-red-950 text-red-100 border-red-500/40'
          }`}
        >
          {toast.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header + Emergency Pause Kill Switch */}
      <div className="rounded-2xl bg-[#0B1210] text-white p-6 border border-white/10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#FBC108] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Autonomous Marketing Engine (AME) · {settings?.aiMode || 'LOCAL_FIRST'} ($
              {settings?.monthlyAiBudgetUsd ?? 0}/mo)
            </div>
            <h1 className="display text-3xl sm:text-4xl uppercase tracking-tight">
              Aurium Sports Social &amp; Growth Control Plane
            </h1>
            <p className="text-xs text-white/70">
              6 Social &amp; GBP Channels · 7D QA Safety Gate · 30-Day Rolling Calendar · 70/20/10 Self-Learning Loop
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() =>
                runAction('Toggle Autonomous Mode', {
                  action: 'toggle_autonomous',
                  value: !settings?.autonomousEnabled,
                })
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                settings?.autonomousEnabled
                  ? 'bg-emerald-500 text-[#0B1210]'
                  : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
              }`}
            >
              <Power className="w-4 h-4" />
              Autonomous: {settings?.autonomousEnabled ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() =>
                runAction('Emergency Pause', {
                  action: 'toggle_emergency_pause',
                  value: !settings?.emergencyPaused,
                })
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                settings?.emergencyPaused
                  ? 'bg-red-600 text-white ring-2 ring-red-300'
                  : 'bg-red-600/20 text-red-200 border border-red-500/40 hover:bg-red-600 hover:text-white'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              {settings?.emergencyPaused ? 'EMERGENCY PAUSED (Resume)' : 'Emergency Pause'}
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Mapped Public Pages', value: loading ? '…' : String(data?.stats.brandPagesCount ?? 0), sub: 'SHA-256 delta tracked' },
            { label: 'SEO/AEO/GEO Topics', value: loading ? '…' : String(data?.stats.topicsCount ?? 0), sub: 'Mapped with UTM URLs' },
            { label: 'Scheduled Queue', value: loading ? '…' : String(data?.stats.scheduledCount ?? 0), sub: 'Passed 7D QA Gate' },
            { label: 'Published Posts', value: loading ? '…' : String(data?.stats.publishedCount ?? 0), sub: `${data?.insights.length ?? 0} learning insights` },
          ].map((k) => (
            <div key={k.label} className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <div className="text-[10px] font-mono uppercase text-white/55">{k.label}</div>
              <div className="display text-2xl font-bold text-[#FBC108] mt-0.5">{k.value}</div>
              <div className="text-[11px] text-white/65">{k.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3DB] pb-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'overview', label: 'Accounts & CRON Health', icon: Link2 },
              { key: 'calendar', label: `30-Day Calendar (${data?.calendarItems.length ?? 0})`, icon: Calendar },
              { key: 'drive_media', label: `Aurium Media (${data?.driveAssets?.length ?? 0})`, icon: FolderSync },
              { key: 'comments', label: `Comments (${data?.stats.pendingCommentsCount ?? 0})`, icon: MessageSquare },
              { key: 'evolution', label: 'Evolution Playbook', icon: BookOpen },
              { key: 'studio', label: 'Brand Creative & Video Studio', icon: Film },
              { key: 'analytics', label: '70/20/10 Analytics', icon: BarChart3 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  tab === t.key
                    ? 'bg-[#0B1210] text-[#FBC108]'
                    : 'bg-white text-[#5B6470] border border-[#E5E3DB] hover:text-[#0B1210]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => runAction('Sync Aurium Media', { action: 'sync_aurium_media' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5E3DB] text-xs font-semibold hover:border-[#0B1210]"
          >
            <FolderSync className={`w-3.5 h-3.5 ${busy === 'Sync Aurium Media' ? 'animate-spin' : ''}`} />
            Sync Aurium Media
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => runAction('Brand & Site Sync', { action: 'sync_brand' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5E3DB] text-xs font-semibold hover:border-[#0B1210]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy === 'Brand & Site Sync' ? 'animate-spin' : ''}`} />
            Sync Website &amp; Brand
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => runAction('Generate 30-Day Calendar', { action: 'generate_calendar' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FBC108] text-[#0B1210] text-xs font-bold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Generate 30-Day Calendar
          </button>
        </div>
      </div>

      {/* TAB 1: ACCOUNTS & CRON HEALTH */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="display text-xl uppercase text-[#0B1210]">
                Connected Social Accounts &amp; Drive Vault
              </h2>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => runAction('Bootstrap Drive Vault', { action: 'bootstrap_drive' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F4EF] border border-[#E5E3DB] text-[11px] font-bold"
              >
                <FolderSync className="w-3.5 h-3.5" /> Bootstrap 10 Drive Folders
              </button>
            </div>
            <div className="divide-y divide-[#E5E3DB]">
              {PLATFORMS_META.map((p) => {
                const conn = data?.connections.find((c) => c.platform === p.key);
                const connected = conn?.status === 'connected';
                return (
                  <div key={p.key} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-[#0B1210]">{p.label}</div>
                      <div className="text-[11px] text-[#5B6470]">
                        {connected
                          ? `${conn?.accountName || ''} (${conn?.accountHandle || 'connected'})`
                          : conn?.lastError || 'Not connected yet — configure OAuth env vars & click Connect'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          connected
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {conn?.status || 'disconnected'}
                      </span>
                      <a
                        href={p.connectUrl}
                        className="px-3 py-1.5 rounded-lg bg-[#0B1210] text-[#FBC108] font-bold text-[11px]"
                      >
                        {connected ? 'Reconnect' : 'Connect'}
                      </a>
                      {connected && (
                        <button
                          type="button"
                          onClick={() => disconnectPlatform(p.disconnectUrl, p.label)}
                          className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-700 font-semibold text-[11px]"
                        >
                          Disconnect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-4">
            <h2 className="display text-xl uppercase text-[#0B1210]">
              Cron Health &amp; Heartbeat Monitor
            </h2>
            <div className="space-y-3">
              {(data?.cronHeartbeats || []).map((hb) => (
                <div key={hb.jobName} className="p-3.5 rounded-xl bg-[#F5F4EF]/70 border border-[#E5E3DB] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#0B1210]">/api/cron/{hb.jobName}</span>
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => runCronNow(hb.jobName)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B1210] text-[#FBC108] text-[10px] font-bold"
                    >
                      <Play className="w-3 h-3" /> Run Now
                    </button>
                  </div>
                  <div className="text-[11px] text-[#5B6470]">{hb.message}</div>
                  <div className="text-[10px] font-mono text-[#5B6470]">
                    Last heartbeat: {hb.lastRunAt ? new Date(hb.lastRunAt).toLocaleString() : 'Never'} · Status: {hb.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 30-DAY CALENDAR */}
      {tab === 'calendar' && (
        <div className="bg-white rounded-2xl border border-[#E5E3DB] overflow-hidden">
          <div className="p-4 border-b border-[#E5E3DB] bg-[#F5F4EF]/60 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'facebook', 'instagram', 'tiktok', 'youtube', 'linkedin', 'google_business'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatformFilter(p)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase ${
                    platformFilter === p
                      ? 'bg-[#0B1210] text-[#FBC108]'
                      : 'bg-white border border-[#E5E3DB] text-[#5B6470]'
                  }`}
                >
                  {p.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#5B6470]">{filteredCalendar.length} curated posts</span>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => runAction('Regenerate Curated Calendar', { action: 'regenerate_calendar' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1210] text-[#FBC108] text-[11px] font-bold"
              >
                <RefreshCw className={`w-3 h-3 ${busy === 'Regenerate Curated Calendar' ? 'animate-spin' : ''}`} />
                Regenerate Curated Calendar
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#E5E3DB] max-h-[600px] overflow-y-auto">
            {filteredCalendar.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#5B6470]">
                No posts planned yet. Click <strong>Generate 30-Day Calendar</strong> above to plan your rolling multi-platform queue!
              </div>
            ) : (
              filteredCalendar.map((item) => (
                <div key={item.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#0B1210] text-[#FBC108] font-mono text-[10px] font-bold uppercase">
                        {item.platform}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#F5F4EF] border border-[#E5E3DB] font-mono text-[10px] font-bold">
                        {item.allocationBucket}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">
                        QA {item.qaScore ?? 0}/100
                      </span>
                      <span className="text-[11px] text-[#5B6470]">
                        {new Date(item.scheduledFor).toLocaleString()} · {item.state}
                      </span>
                    </div>
                    <div className="font-bold text-[#0B1210]">{item.hookText}</div>
                    <div className="text-[11px] text-[#5B6470] line-clamp-2">{item.caption}</div>
                    {item.landingUrl && (
                      <div className="text-[10px] font-mono text-[#0B1210]/70 truncate">
                        Form / CTA Link: {item.landingUrl}
                      </div>
                    )}
                    {item.lastError && (
                      <div className="text-[11px] text-red-600 font-medium">{item.lastError}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewItemId(item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F4EF] border border-[#E5E3DB] text-[#0B1210] font-bold text-[11px] hover:border-[#0B1210]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    {item.state !== 'PUBLISHED' && (
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() =>
                          runAction('Publish Now', { action: 'publish_now', itemId: item.id })
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#FBC108] text-[#0B1210] font-bold text-[11px]"
                      >
                        Publish Now
                      </button>
                    )}
                    {item.state !== 'CANCELLED' && item.state !== 'PUBLISHED' && (
                      <button
                        type="button"
                        onClick={() =>
                          runAction('Cancel Post', {
                            action: 'update_item_state',
                            itemId: item.id,
                            state: 'CANCELLED',
                          })
                        }
                        className="p-1.5 rounded-lg border border-[#E5E3DB] text-[#5B6470] hover:text-red-600"
                        title="Cancel post"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BRAND CREATIVE & VIDEO STUDIO */}
      {tab === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3">
            <h2 className="display text-xl uppercase text-[#0B1210]">
              Sample Deterministic 1:1 Feed PNG (1080×1080)
            </h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/ame-samples/sample-feed-card-1080x1080.png"
              alt="Aurium Sports Brand-Locked Feed Card"
              className="w-full max-w-md rounded-xl border border-[#E5E3DB]"
            />
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-3">
            <h2 className="display text-xl uppercase text-[#0B1210]">
              Sample 9:16 Vertical Short-Form Video (FFmpeg H.264 MP4)
            </h2>
            <video
              controls
              playsInline
              className="w-full max-w-[260px] rounded-xl border border-[#E5E3DB] bg-black"
              src="/brand/ame-samples/sample-vertical-reel-1080x1920.mp4"
            />
          </div>
        </div>
      )}

      {/* TAB 3B: AURIUM MEDIA DRIVE LIBRARY */}
      {tab === 'drive_media' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="display text-xl uppercase text-[#0B1210]">
                Aurium Media Google Drive Library
              </h2>
              <p className="text-xs text-[#5B6470]">
                Synced from shared folder <code className="font-mono">Aurium Media</code> (Academy Video, Camp Photos, International Selection). Click any asset to craft an interactive post.
              </p>
            </div>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('Sync Aurium Media', { action: 'sync_aurium_media' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1210] text-[#FBC108] text-xs font-bold"
            >
              <FolderSync className={`w-3.5 h-3.5 ${busy === 'Sync Aurium Media' ? 'animate-spin' : ''}`} />
              Sync All Subfolders Now
            </button>
          </div>

          {selectedAssetId && (
            <div className="bg-[#0B1210] text-white rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="display text-lg uppercase text-[#FBC108]">
                  Create Interactive Post from Selected Media
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedAssetId(null)}
                  className="text-xs text-white/70 hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] uppercase text-white/60 mb-1">Target Platform</label>
                  <select
                    value={interactivePlatform}
                    onChange={(e) => setInteractivePlatform(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
                  >
                    <option value="instagram" className="text-black">Instagram (Feed / Reel)</option>
                    <option value="facebook" className="text-black">Facebook Page</option>
                    <option value="tiktok" className="text-black">TikTok</option>
                    <option value="youtube" className="text-black">YouTube Shorts</option>
                    <option value="linkedin" className="text-black">LinkedIn</option>
                    <option value="google_business" className="text-black">Google Business Profile</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-white/60 mb-1">Interactive Format</label>
                  <select
                    value={interactiveStyle}
                    onChange={(e) => setInteractiveStyle(e.target.value as 'poll' | 'quiz' | 'qa' | 'challenge')}
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
                  >
                    <option value="poll" className="text-black">Parent Poll (Vote A/B/C)</option>
                    <option value="quiz" className="text-black">Football Academy Quiz</option>
                    <option value="qa" className="text-black">Coach Q&amp;A Prompt</option>
                    <option value="challenge" className="text-black">Weekly Skill Challenge</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-white/60 mb-1">Custom Hook (Optional)</label>
                  <input
                    type="text"
                    value={customHook}
                    onChange={(e) => setCustomHook(e.target.value)}
                    placeholder="e.g. Watch our U14 Girls Dana Cup prep!"
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={async () => {
                    await runAction('Create Interactive Post', {
                      action: 'create_interactive_post',
                      driveAssetId: selectedAssetId,
                      platform: interactivePlatform,
                      interactiveStyle,
                      customHook,
                    });
                    setSelectedAssetId(null);
                    setCustomHook('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FBC108] text-[#0B1210] text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Schedule Interactive Post
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {['All', ...Array.from(new Set((data?.driveAssets || []).map((a) => a.folderName)))].map((folder) => (
              <button
                key={folder}
                type="button"
                onClick={() => setDriveFolderFilter(folder)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  driveFolderFilter === folder
                    ? 'bg-[#0B1210] text-[#FBC108] border-[#0B1210]'
                    : 'bg-white text-[#5B6470] border-[#E5E3DB]'
                }`}
              >
                {folder}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(data?.driveAssets || [])
              .filter((a) => driveFolderFilter === 'All' || a.folderName === driveFolderFilter)
              .map((asset) => {
                const isVideo = asset.mimeType.startsWith('video/');
                const mediaSrc = asset.driveFileId
                  ? `/api/ame/media/${asset.driveFileId}`
                  : asset.publicUrl || '';
                return (
                  <div
                    key={asset.id}
                    className="bg-white rounded-2xl border border-[#E5E3DB] overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-square bg-[#0B1210]/5 relative flex items-center justify-center overflow-hidden">
                      {isVideo ? (
                        <video
                          src={mediaSrc}
                          controls
                          preload="metadata"
                          className="w-full h-full object-cover bg-black"
                        />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={mediaSrc}
                          alt={asset.fileName}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-[#FBC108] font-mono text-[10px] font-bold uppercase">
                        {isVideo ? 'VIDEO' : 'PHOTO'}
                      </span>
                    </div>
                    <div className="p-3 space-y-2 text-xs">
                      <div className="font-bold text-[#0B1210] truncate" title={asset.fileName}>
                        {asset.fileName}
                      </div>
                      <div className="text-[11px] text-[#5B6470] truncate">{asset.folderName}</div>
                      <button
                        type="button"
                        onClick={() => setSelectedAssetId(asset.id)}
                        className="w-full py-1.5 rounded-lg bg-[#F5F4EF] hover:bg-[#FBC108] text-[#0B1210] font-bold text-[11px] transition"
                      >
                        Create Interactive Post
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
          {(data?.driveAssets || []).length === 0 && (
            <div className="bg-white rounded-2xl border border-[#E5E3DB] p-8 text-center text-xs text-[#5B6470]">
              No Drive media synced yet. Reconnect Google Drive in Tab 1 (with read access) and click <strong>Sync All Subfolders Now</strong>.
            </div>
          )}
        </div>
      )}

      {/* TAB 3C: SOCIAL COMMENTS INBOX */}
      {tab === 'comments' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="display text-xl uppercase text-[#0B1210]">
                Social Comments &amp; Lead Inbox
              </h2>
              <p className="text-xs text-[#5B6470]">
                Pulls parent &amp; player comments from published Facebook &amp; Instagram posts, classifies intent, and lets you reply directly with your enrollment links.
              </p>
            </div>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('Sync Social Comments', { action: 'sync_comments' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1210] text-[#FBC108] text-xs font-bold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy === 'Sync Social Comments' ? 'animate-spin' : ''}`} />
              Sync Comments Now
            </button>
          </div>

          <div className="space-y-3">
            {(data?.socialComments || []).length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5E3DB] p-10 text-center text-xs text-[#5B6470]">
                No comments synced yet. Once posts are published to Facebook or Instagram, click <strong>Sync Comments Now</strong> to pull and reply to comments here.
              </div>
            ) : (
              (data?.socialComments || []).map((c) => {
                const draft = replyDrafts[c.id] ?? c.suggestedReply;
                return (
                  <div key={c.id} className="bg-white rounded-2xl border border-[#E5E3DB] p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-[#0B1210] text-[#FBC108] font-mono text-[10px] font-bold uppercase">
                          {c.platform}
                        </span>
                        <span className="font-bold text-[#0B1210]">{c.authorName}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F5F4EF] border border-[#E5E3DB] font-mono text-[10px] font-bold uppercase">
                          {c.intent}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#5B6470] uppercase">
                        {c.replyStatus} · {new Date(c.commentCreatedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[#0B1210] bg-[#F5F4EF]/70 p-3 rounded-xl">{c.commentText}</p>
                    {c.replyStatus === 'replied' ? (
                      <div className="text-[11px] text-emerald-700 font-medium">
                        Replied: {c.repliedText}
                      </div>
                    ) : c.replyStatus === 'pending' ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={draft}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#E5E3DB] text-xs"
                        />
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            type="button"
                            disabled={Boolean(busy)}
                            onClick={() =>
                              runAction('Ignore Comment', { action: 'ignore_comment', commentId: c.id })
                            }
                            className="px-3 py-1.5 rounded-lg border border-[#E5E3DB] text-[#5B6470] text-[11px] font-semibold"
                          >
                            Ignore
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(busy)}
                            onClick={() =>
                              runAction('Reply to Comment', {
                                action: 'reply_comment',
                                commentId: c.id,
                                replyText: draft,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBC108] text-[#0B1210] text-[11px] font-bold"
                          >
                            <Send className="w-3 h-3" />
                            Send Reply
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3D: EVOLUTION PLAYBOOK & PORTABLE BLUEPRINT */}
      {tab === 'evolution' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="display text-xl uppercase text-[#0B1210]">
                System Evolution Playbook &amp; Portable Blueprint
              </h2>
              <p className="text-xs text-[#5B6470]">
                Every weekly engagement audit, creative revision, and comment-intelligence rule is documented here so you can port the evolved AME into other websites.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => runAction('Weekly Engagement Audit', { action: 'run_weekly_audit' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FBC108] text-[#0B1210] text-xs font-bold"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${busy === 'Weekly Engagement Audit' ? 'animate-spin' : ''}`} />
                Run Weekly Audit Now
              </button>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={async () => {
                  const res = await fetch('/api/admin/ame/overview', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'export_blueprint' }),
                  });
                  const d = (await res.json()) as { ok?: boolean; markdown?: string };
                  if (d.ok && d.markdown) {
                    const blob = new Blob([d.markdown], { type: 'text/markdown;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `ame-portable-blueprint-${new Date().toISOString().slice(0, 10)}.md`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1210] text-[#FBC108] text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                Export Portable Blueprint (.md)
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {(data?.evolutionLogs || []).map((ev) => (
              <div key={ev.id} className="bg-white rounded-2xl border border-[#E5E3DB] p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#0B1210] text-[#FBC108] font-mono text-[10px] font-bold">
                      {ev.version}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F5F4EF] border border-[#E5E3DB] font-mono text-[10px] font-bold uppercase">
                      {ev.category.replace(/_/g, ' ')}
                    </span>
                    <span className="font-bold text-[#0B1210]">{ev.title}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#5B6470]">
                    {new Date(ev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-[#5B6470]">
                  <strong className="text-[#0B1210]">Finding:</strong> {ev.finding}
                </p>
                <p className="text-[#5B6470]">
                  <strong className="text-[#0B1210]">Strategy Revision:</strong> {ev.strategyChange}
                </p>
                <p className="text-[#0B1210] bg-[#F5F4EF] p-2.5 rounded-xl font-medium">
                  Portable Rule: {ev.portableRule}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SELF-LEARNING ANALYTICS */}
      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="display text-xl uppercase text-[#0B1210]">
                Why the Engine Planned Your Next Posts (70/20/10)
              </h2>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => runAction('Run Learning Cycle', { action: 'run_learning' })}
                className="px-3 py-1.5 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold"
              >
                Refresh Insights
              </button>
            </div>
            <div className="space-y-3">
              {(data?.insights || []).map((ins) => (
                <div key={ins.id} className="p-3.5 rounded-xl bg-[#F5F4EF] border border-[#E5E3DB] text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase font-bold text-[#0B1210]">
                      {ins.platform} · {ins.category}: {ins.insightKey}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">
                      +{ins.liftPercent}% · {ins.confidence}
                    </span>
                  </div>
                  <p className="font-semibold text-[#0B1210]">{ins.summary}</p>
                  <p className="text-[11px] text-[#5B6470]">{ins.evidenceSummary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E3DB] p-5 space-y-4">
            <h2 className="display text-xl uppercase text-[#0B1210]">
              Active A/B Experiments (20% Iterate Bucket)
            </h2>
            <div className="space-y-3">
              {(data?.experiments || []).map((exp) => (
                <div key={exp.id} className="p-3.5 rounded-xl bg-[#F5F4EF] border border-[#E5E3DB] text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0B1210]">{exp.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FBC108]/30 text-[#0B1210] font-mono text-[10px] font-bold uppercase">
                      {exp.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5B6470]">{exp.hypothesis}</p>
                  <div className="text-[11px] font-mono text-[#0B1210]">
                    A: {exp.variantA} vs. B: {exp.variantB}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* SCHEDULED POST PREVIEW MODAL */}
      {previewItemId && (() => {
        const previewItem = (data?.calendarItems || []).find((i) => i.id === previewItemId);
        if (!previewItem) return null;
        const isVideo =
          previewItem.format === 'SHORT_VIDEO' ||
          Boolean(previewItem.assetMimeType?.startsWith('video/')) ||
          Boolean(previewItem.assetUrl?.endsWith('.mp4'));
        return (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#E5E3DB] max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="p-4 border-b border-[#E5E3DB] flex items-center justify-between bg-[#F5F4EF]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0B1210] text-[#FBC108] font-mono text-[10px] font-bold uppercase">
                    {previewItem.platform}
                  </span>
                  <span className="text-xs font-bold text-[#0B1210]">
                    Scheduled Post Preview
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItemId(null)}
                  className="text-xs font-semibold text-[#5B6470] hover:text-[#0B1210]"
                >
                  Close
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#0B1210] text-[#FBC108] flex items-center justify-center font-bold text-[11px]">
                      AS
                    </div>
                    <div>
                      <div className="font-bold text-[#0B1210]">Aurium Sports (@auriumsports)</div>
                      <div className="text-[10px] text-[#5B6470]">
                        {new Date(previewItem.scheduledFor).toLocaleString()} · QA {previewItem.qaScore ?? 0}/100
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#F5F4EF] border border-[#E5E3DB] font-mono text-[10px] font-bold">
                    {previewItem.allocationBucket}
                  </span>
                </div>

                {previewItem.assetUrl && (
                  <div className="rounded-xl overflow-hidden border border-[#E5E3DB] bg-black/5">
                    {isVideo ? (
                      <video
                        src={previewItem.assetUrl}
                        controls
                        playsInline
                        className="w-full max-h-[320px] bg-black"
                      />
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={previewItem.assetUrl}
                        alt={previewItem.hookText}
                        className="w-full max-h-[340px] object-cover"
                      />
                    )}
                  </div>
                )}

                <div className="space-y-2 whitespace-pre-line text-[#0B1210] leading-relaxed">
                  {previewItem.caption}
                </div>

                {previewItem.hashtags && previewItem.hashtags.length > 0 && (
                  <div className="text-[11px] text-[#5B6470] font-medium">
                    {previewItem.hashtags.join(' ')}
                  </div>
                )}

                {previewItem.landingUrl && (
                  <div className="p-3 rounded-xl bg-[#F5F4EF] border border-[#E5E3DB] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase font-bold text-[#5B6470]">
                        Attached Form / CTA ({previewItem.ctaText || 'Open Form'})
                      </div>
                      <div className="text-[11px] font-mono text-[#0B1210] truncate">
                        {previewItem.landingUrl}
                      </div>
                    </div>
                    <a
                      href={previewItem.landingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#0B1210] text-[#FBC108] font-bold text-[11px] shrink-0"
                    >
                      Test Link
                    </a>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E3DB]">
                  {previewItem.state !== 'PUBLISHED' && (
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={async () => {
                        await runAction('Publish Now', {
                          action: 'publish_now',
                          itemId: previewItem.id,
                        });
                        setPreviewItemId(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#FBC108] text-[#0B1210] font-bold text-xs"
                    >
                      Publish Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
