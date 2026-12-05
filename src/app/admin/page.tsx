'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Trophy,
  CheckCircle2,
  CalendarClock,
  ShieldAlert,
  Megaphone,
  Bell,
  Eye,
  MousePointerClick,
  Upload,
  PlusCircle,
  Search,
  Image as ImageIcon,
  BarChart3,
  Clock,
  ArrowUpRight,
} from 'lucide-react';

interface DashboardData {
  stats: {
    totalTournaments: number;
    publishedTournaments: number;
    upcomingEditions: number;
    pendingVerification: number;
    approachingDeadlines: number;
    activeCampaigns: number;
    scheduledCampaigns: number;
    expiredCampaigns: number;
    activeNotices: number;
    pendingApprovals: number;
    totalImpressions: number;
    bannerClicks: number;
    ctaClicks: number;
    popupDismissals: number;
    attributedLeads: number;
  };
  upcomingEditions: Array<{
    id: string;
    editionYear: number;
    startDate: string | null;
    tournament: { name: string; country: string; city: string; sport: string };
  }>;
  approachingDeadlines: Array<{
    id: string;
    editionYear: number;
    registrationCloseAt: string | null;
    tournament: { name: string; country: string };
  }>;
  recentAuditLogs: Array<{
    id: string;
    actorEmail: string | null;
    action: string;
    entityType: string;
    summary: string | null;
    createdAt: string;
  }>;
}

const EMPTY_STATS: DashboardData['stats'] = {
  totalTournaments: 0,
  publishedTournaments: 0,
  upcomingEditions: 0,
  pendingVerification: 0,
  approachingDeadlines: 0,
  activeCampaigns: 0,
  scheduledCampaigns: 0,
  expiredCampaigns: 0,
  activeNotices: 0,
  pendingApprovals: 0,
  totalImpressions: 0,
  bannerClicks: 0,
  ctaClicks: 0,
  popupDismissals: 0,
  attributedLeads: 0,
};

const QUICK_ACTIONS = [
  { label: 'Add New Tournament', href: '/admin/tournaments', icon: Trophy },
  { label: 'Import Excel (.xlsx)', href: '/admin/tournaments/import', icon: Upload },
  { label: 'Fetch Upcoming Cups', href: '/admin/tournaments/research', icon: Search },
  { label: 'Create Advertisement', href: '/admin/campaigns/new', icon: Megaphone },
  { label: 'Publish Notice', href: '/admin/notices/new', icon: Bell },
  { label: 'Schedule Popup', href: '/admin/placements', icon: PlusCircle },
  { label: 'Upload Media', href: '/admin/media', icon: ImageIcon },
  { label: 'Campaign Analytics', href: '/admin/analytics', icon: BarChart3 },
];

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/dashboard', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          if (active) setStatusMsg(err.error || 'Connect Supabase PostgreSQL to load live metrics.');
          return;
        }
        const json = await res.json();
        if (active) setData(json);
      })
      .catch(() => {
        if (active) setStatusMsg('Unable to fetch dashboard metrics.');
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats ?? EMPTY_STATS;

  const kpiCards = [
    { label: 'Total Tournaments', value: stats.totalTournaments, sub: `${stats.publishedTournaments} published`, icon: Trophy, accent: 'text-[#0B1210]' },
    { label: 'Upcoming Editions', value: stats.upcomingEditions, sub: `${stats.approachingDeadlines} deadlines <30d`, icon: CalendarClock, accent: 'text-[#134E3A]' },
    { label: 'Pending Verification', value: stats.pendingVerification, sub: `${stats.pendingApprovals} approvals queued`, icon: ShieldAlert, accent: 'text-[#B45309]' },
    { label: 'Active Campaigns', value: stats.activeCampaigns, sub: `${stats.scheduledCampaigns} scheduled · ${stats.expiredCampaigns} expired`, icon: Megaphone, accent: 'text-[#0B1210]' },
    { label: 'Active Notices', value: stats.activeNotices, sub: 'Live across site', icon: Bell, accent: 'text-[#1D4ED8]' },
    { label: 'Ad Impressions', value: stats.totalImpressions.toLocaleString(), sub: `${stats.popupDismissals.toLocaleString()} popup interactions`, icon: Eye, accent: 'text-[#0B1210]' },
    { label: 'Banner & CTA Clicks', value: (stats.bannerClicks + stats.ctaClicks).toLocaleString(), sub: `${stats.bannerClicks} banner · ${stats.ctaClicks} CTA`, icon: MousePointerClick, accent: 'text-[#134E3A]' },
    { label: 'Attributed Leads', value: stats.attributedLeads.toLocaleString(), sub: 'Verified form submissions only', icon: CheckCircle2, accent: 'text-[#134E3A]' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B58500]">
            Operations Control Center
          </p>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-[#0B1210] mt-1">
            Aurium Sports Admin Dashboard
          </h1>
          <p className="text-sm text-[#5B6470] mt-1">
            Real-time overview of global tournament intelligence, active promotional campaigns, notices, and verified conversions.
          </p>
        </div>
        {statusMsg && (
          <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/30">
            {statusMsg}
          </span>
        )}
      </div>

      {/* Live KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-[#E5E3DB] p-5 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#5B6470]">{card.label}</span>
                <Icon className={`w-4 h-4 ${card.accent}`} />
              </div>
              <div className="text-2xl font-extrabold text-[#0B1210] tracking-tight">
                {card.value}
              </div>
              <div className="text-[11.5px] text-[#5B6470] mt-1">{card.sub}</div>
            </div>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section className="bg-white rounded-xl border border-[#E5E3DB] p-5">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5B6470] mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            return (
              <Link
                key={qa.label}
                href={qa.href}
                className="group flex items-center justify-between gap-2 p-3.5 rounded-xl border border-[#E5E3DB] bg-[#FAF9F6] hover:bg-[#0B1210] hover:text-[#FBC108] hover:border-[#0B1210] transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold truncate">{qa.label}</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Upcoming Activity & Recent Audit Trail */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E5E3DB] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0B1210]">
              Upcoming Tournaments &amp; Deadlines (Next 90 Days)
            </h2>
            <Link href="/admin/tournaments" className="text-xs font-semibold text-[#134E3A] hover:underline">
              Manage All →
            </Link>
          </div>
          {!data || (data.upcomingEditions.length === 0 && data.approachingDeadlines.length === 0) ? (
            <div className="py-10 text-center text-xs text-[#5B6470] bg-[#FAF9F6] rounded-lg border border-dashed border-[#D4D1C7]">
              No upcoming editions in database yet. Import{' '}
              <code className="font-mono">AURIUM_GLOBAL_YOUTH_TOURNAMENT_DATABASE_2026_2030.xlsx</code>{' '}
              in Tournament Import to populate 167 verified tournaments.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.upcomingEditions.map((ed) => (
                <div
                  key={ed.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#FAF9F6] border border-[#E5E3DB]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1210] truncate">
                      {ed.tournament.name} ({ed.editionYear})
                    </div>
                    <div className="text-[11px] text-[#5B6470]">
                      {ed.tournament.city}, {ed.tournament.country} · {ed.tournament.sport}
                    </div>
                  </div>
                  <div className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#E8F5EE] text-[#134E3A] shrink-0">
                    {ed.startDate ? new Date(ed.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBA'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E5E3DB] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0B1210]">Recent Audit Activity</h2>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-[#134E3A] hover:underline">
              Full Audit Log →
            </Link>
          </div>
          {!data || data.recentAuditLogs.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#5B6470] bg-[#FAF9F6] rounded-lg border border-dashed border-[#D4D1C7]">
              No audit events recorded yet. All sign-ins, imports, edits, and publishing actions are logged automatically.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#FAF9F6] border border-[#E5E3DB]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1210]">
                      {log.action}{' '}
                      <span className="font-normal text-[#5B6470]">({log.entityType})</span>
                    </div>
                    <div className="text-[11px] text-[#5B6470] truncate">
                      {log.summary || '—'} · {log.actorEmail || 'system'}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-[#5B6470] shrink-0">
                    <Clock className="w-3 h-3" />
                    {new Date(log.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
