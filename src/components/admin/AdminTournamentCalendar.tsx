'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  LayoutGrid,
  Table as TableIcon,
  Search,
  Globe,
  Lock,
  Star,
  Download,
  RotateCcw,
  ExternalLink,
  X,
  CheckCircle2,
} from 'lucide-react';
import type { TournamentRecord } from '@/lib/cms/tournaments-repo';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ASIA_REGIONS = new Set(['South Asia', 'Southeast Asia', 'East Asia', 'Central Asia', 'Middle East & West Asia']);
const NEPAL_EASY = new Set([
  'Nepal', 'India', 'Sri Lanka', 'Thailand', 'Singapore', 'Malaysia', 'United Arab Emirates',
  'Qatar', 'Oman', 'China', 'South Korea', 'Turkey', 'Hong Kong', 'Japan', 'Vietnam', 'Indonesia', 'Taiwan', 'Philippines',
]);

function parseDateSafe(str?: string) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split('-').map(Number);
  return { y, m: m - 1, d };
}

function formatRange(start?: string, end?: string) {
  const s = parseDateSafe(start);
  const e = parseDateSafe(end);
  if (!s) return 'Dates TBA';
  if (!e) return `${SHORT_MONTHS[s.m]} ${s.d}, ${s.y}`;
  if (s.m === e.m) return `${SHORT_MONTHS[s.m]} ${s.d}–${e.d}`;
  return `${SHORT_MONTHS[s.m]} ${s.d} – ${SHORT_MONTHS[e.m]} ${e.d}`;
}

function hasPublishedFee(t: TournamentRecord) {
  return t.costs.some((c) => c.amount !== null && c.amount !== undefined);
}

function headlineFee(t: TournamentRecord) {
  const pub = t.costs.find((c) => c.amount !== null && c.amount !== undefined);
  if (!pub || pub.amount === null) return 'Quote via Portal';
  return `${pub.currency} ${Number(pub.amount).toLocaleString()} ${pub.unit === 'Per Person' ? '/ person' : '/ team'}`;
}

function matchesAge(agesStr: string, bracket: string) {
  if (bracket === 'ALL') return true;
  const nums = (agesStr.match(/\d+/g) || []).map(Number);
  if (!nums.length) return true;
  const minA = Math.min(...nums);
  const maxA = Math.max(...nums);
  const ranges: Record<string, [number, number]> = {
    'U8-10': [6, 10],
    'U11-12': [11, 12],
    'U13-14': [13, 14],
    'U15-16': [15, 16],
    'U17-19': [17, 23],
  };
  const [bMin, bMax] = ranges[bracket];
  return maxA >= bMin && minA <= bMax;
}

export function AdminTournamentCalendar({
  defaultView = 'calendar',
}: {
  defaultView?: 'calendar' | 'cards' | 'table';
}) {
  const [tournaments, setTournaments] = useState<TournamentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const [view, setView] = useState<'calendar' | 'cards' | 'table'>(defaultView);
  const [year, setYear] = useState<'2027' | '2026'>('2027');
  const [preset, setPreset] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('ALL');
  const [age, setAge] = useState('ALL');
  const [entryType, setEntryType] = useState('ALL');
  const [selected, setSelected] = useState<TournamentRecord | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/tournaments', { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setError(data.error || 'Unable to load private tournament intelligence.');
          return;
        }
        setTournaments(data.tournaments || []);
      })
      .catch(() => {
        if (active) setError('Network error loading tournaments.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const regions = useMemo(
    () => Array.from(new Set(tournaments.map((t) => t.region))).sort(),
    [tournaments]
  );

  const publishedTotal = useMemo(
    () => tournaments.filter((t) => t.isPublishedToPublic).length,
    [tournaments]
  );

  const filtered = useMemo(() => {
    return tournaments.filter((t) => {
      if (preset === 'public' && !t.isPublishedToPublic) return false;
      if (preset === 'private' && t.isPublishedToPublic) return false;
      if (preset === 'top' && t.score < 88) return false;
      if (preset === 'asia' && !ASIA_REGIONS.has(t.region)) return false;
      if (preset === 'direct' && !NEPAL_EASY.has(t.country)) return false;
      if (preset === 'girls' && !t.hasGirls) return false;
      if (preset === 'futsal' && t.sport !== 'Futsal' && !t.format.toLowerCase().includes('futsal')) return false;
      if (preset === 'confirmed27' && t.ed2027.status !== 'Confirmed') return false;
      if (preset === 'fees' && !hasPublishedFee(t)) return false;

      if (region !== 'ALL' && t.region !== region) return false;
      if (entryType !== 'ALL' && t.status !== entryType) return false;
      if (!matchesAge(t.ages, age)) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${t.name} ${t.altName} ${t.country} ${t.city} ${t.region} ${t.organizer} ${t.sport} ${t.ages} ${t.itinerary.airport}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tournaments, preset, region, entryType, age, search]);

  async function togglePublish(t: TournamentRecord, nextPub: boolean, nextFeat?: boolean) {
    setSavingId(t.id);
    try {
      const res = await fetch(`/api/admin/tournaments/${encodeURIComponent(t.id)}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isPublishedToPublic: nextPub,
          isFeatured: nextFeat ?? t.isFeatured,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error || 'Failed to update visibility.');
        return;
      }
      const updated: TournamentRecord = data.tournament;
      setTournaments((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      if (selected?.id === updated.id) setSelected(updated);
      setToast(
        updated.isPublishedToPublic
          ? `Published "${updated.name}" to public /tournaments`
          : `Moved "${updated.name}" back to Private (Admin-only)`
      );
      setTimeout(() => setToast(null), 3500);
    } finally {
      setSavingId(null);
    }
  }

  function exportCsv() {
    const headers = ['ID', 'Name', 'Country', 'City', 'Region', 'Sport', 'Ages', 'Genders', '2027 Start', '2027 End', 'Status', 'Score', 'Public Visibility', 'Website'];
    const rows = filtered.map((t) =>
      [
        t.id, t.name, t.country, t.city, t.region, t.sport, t.ages, t.genders,
        t.ed2027.start, t.ed2027.end, t.ed2027.status, t.score,
        t.isPublishedToPublic ? 'PUBLIC' : 'PRIVATE', t.website,
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aurium_admin_tournaments_${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetFilters() {
    setPreset('all');
    setSearch('');
    setRegion('ALL');
    setAge('ALL');
    setEntryType('ALL');
  }

  const calendarBuckets = useMemo(() => {
    const buckets: Array<Array<{ t: TournamentRecord; start: string; end: string; status: string; day: number }>> = Array.from(
      { length: 12 },
      () => []
    );
    const tba: TournamentRecord[] = [];
    for (const t of filtered) {
      const ed = year === '2027' ? t.ed2027 : t.ed2026;
      const parsed = parseDateSafe(ed.start);
      if (parsed) {
        buckets[parsed.m].push({ t, start: ed.start, end: ed.end, status: ed.status, day: parsed.d });
      } else {
        tba.push(t);
      }
    }
    buckets.forEach((b) => b.sort((a, z) => a.day - z.day || z.t.score - a.t.score));
    tba.sort((a, z) => z.score - a.score);
    return { buckets, tba };
  }, [filtered, year]);

  if (loading) {
    return <div className="py-16 text-center text-sm text-[#5B6470]">Loading Private Tournament Intelligence Calendar...</div>;
  }

  if (error) {
    return <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#0B1210] text-white rounded-2xl p-6 border-b-4 border-[#FBC108]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#FBC108]">
              <Lock className="w-3.5 h-3.5" />
              <span>Private Admin Intelligence · Not Visible to Public</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight mt-1">
              Global Youth Football &amp; Futsal Calendar
            </h1>
            <p className="text-xs sm:text-sm text-white/75 mt-1 max-w-2xl">
              Explore all <strong>{tournaments.length}</strong> verified international tournaments privately. Only the tournaments you toggle to{' '}
              <strong className="text-[#FBC108]">Posted to Public</strong> will appear on{' '}
              <code className="text-xs bg-white/10 px-1.5 py-0.5 rounded">/tournaments</code>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FBC108] hover:bg-[#E5AF00] text-[#0B1210] font-bold text-xs transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <Link
              href="/tournaments"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/15 transition"
            >
              <Globe className="w-3.5 h-3.5 text-[#FBC108]" />
              <span>Public View ({publishedTotal} Live)</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          <div className="bg-white/6 border border-white/10 rounded-xl px-4 py-3">
            <div className="text-[11px] text-white/65">Showing</div>
            <div className="text-xl font-extrabold mt-0.5">
              {filtered.length} <span className="text-xs font-medium text-[#FBC108]">of {tournaments.length}</span>
            </div>
          </div>
          <div className="bg-white/6 border border-white/10 rounded-xl px-4 py-3">
            <div className="text-[11px] text-white/65">Posted to Public</div>
            <div className="text-xl font-extrabold mt-0.5 text-[#4ADE80]">
              {publishedTotal} <span className="text-xs font-medium text-white/60">live on site</span>
            </div>
          </div>
          <div className="bg-white/6 border border-white/10 rounded-xl px-4 py-3">
            <div className="text-[11px] text-white/65">Private (Admin-Only)</div>
            <div className="text-xl font-extrabold mt-0.5">
              {tournaments.length - publishedTotal} <span className="text-xs font-medium text-white/60">internal</span>
            </div>
          </div>
          <div className="bg-white/6 border border-white/10 rounded-xl px-4 py-3">
            <div className="text-[11px] text-white/65">Countries Filtered</div>
            <div className="text-xl font-extrabold mt-0.5">
              {new Set(filtered.map((t) => t.country)).size} <span className="text-xs font-medium text-[#FBC108]">nations</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#0B1210] text-white text-xs font-semibold shadow-xl border border-[#FBC108]/40 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#FBC108]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Controls Card */}
      <div className="bg-white rounded-xl border border-[#E5E3DB] p-4 space-y-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6470] mr-1">
            Quick Views:
          </span>
          {[
            ['all', 'All'],
            ['public', `🌐 Posted to Public (${publishedTotal})`],
            ['private', '🔒 Private Only'],
            ['top', '★ Top Aurium (88+)'],
            ['asia', '🌏 Asia Only'],
            ['direct', '✈ Easy Flights from Nepal'],
            ['girls', '♀ Girls'],
            ['futsal', '⚽ Futsal'],
            ['confirmed27', '✓ Confirmed 2027'],
            ['fees', '$ Published Fees'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreset(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                preset === key
                  ? 'bg-[#0B1210] text-[#FBC108] border-[#0B1210]'
                  : 'bg-white text-[#1F2937] border-[#D4D1C7] hover:bg-[#F5F4EF]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-[#5B6470] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, country, city, airport..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#D4D1C7] bg-[#FAF9F6] text-xs focus:bg-white focus:outline-none focus:border-[#0B1210]"
              />
            </div>

            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="px-2.5 py-2 rounded-lg border border-[#D4D1C7] bg-white text-xs font-medium"
            >
              <option value="ALL">All Regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            <select
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="px-2.5 py-2 rounded-lg border border-[#D4D1C7] bg-white text-xs font-medium"
            >
              <option value="ALL">All Youth Ages</option>
              <option value="U8-10">U8 – U10</option>
              <option value="U11-12">U11 – U12</option>
              <option value="U13-14">U13 – U14</option>
              <option value="U15-16">U15 – U16</option>
              <option value="U17-19">U17 – U19</option>
            </select>

            <select
              value={entryType}
              onChange={(e) => setEntryType(e.target.value)}
              className="px-2.5 py-2 rounded-lg border border-[#D4D1C7] bg-white text-xs font-medium"
            >
              <option value="ALL">Open &amp; Invitational</option>
              <option value="A">Open Entry (A)</option>
              <option value="B">Invitation Only (B)</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-[#D4D1C7] text-xs font-semibold text-[#5B6470] hover:text-[#0B1210]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-[#F5F4EF] p-0.5 border border-[#E5E3DB]">
              {(['2027', '2026'] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYear(yr)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                    year === yr ? 'bg-white text-[#0B1210] shadow-xs' : 'text-[#5B6470]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg bg-[#F5F4EF] p-0.5 border border-[#E5E3DB]">
              <button
                type="button"
                onClick={() => setView('calendar')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold transition ${
                  view === 'calendar' ? 'bg-white text-[#0B1210] shadow-xs' : 'text-[#5B6470]'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" /> Calendar
              </button>
              <button
                type="button"
                onClick={() => setView('cards')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold transition ${
                  view === 'cards' ? 'bg-white text-[#0B1210] shadow-xs' : 'text-[#5B6470]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Cards
              </button>
              <button
                type="button"
                onClick={() => setView('table')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold transition ${
                  view === 'table' ? 'bg-white text-[#0B1210] shadow-xs' : 'text-[#5B6470]'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" /> Table
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW 1: 12-MONTH CALENDAR */}
      {view === 'calendar' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {MONTHS.map((mName, mIdx) => {
              const items = calendarBuckets.buckets[mIdx];
              return (
                <div
                  key={mName}
                  className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden flex flex-col shadow-xs"
                >
                  <div className="px-4 py-3 bg-[#FAF9F6] border-b border-[#E5E3DB] flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#0B1210]">
                      {mName} {year}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        items.length ? 'bg-[#FEF8DF] text-[#9A7100]' : 'bg-[#F0EFEA] text-[#6B7280]'
                      }`}
                    >
                      {items.length} {items.length === 1 ? 'cup' : 'cups'}
                    </span>
                  </div>
                  <div className="p-2.5 space-y-2 flex-1 min-h-[100px]">
                    {items.length === 0 ? (
                      <div className="py-8 text-center text-xs text-[#9CA3AF]">No matching cups</div>
                    ) : (
                      items.map(({ t, start, end, status }) => (
                        <div
                          key={t.id}
                          className={`p-2.5 rounded-lg border border-[#E5E3DB] border-l-4 bg-white hover:border-[#0B1210] transition ${
                            t.sport === 'Futsal'
                              ? 'border-l-[#2563EB]'
                              : status === 'Confirmed'
                              ? 'border-l-[#16A34A]'
                              : 'border-l-[#D97706]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setSelected(t)}
                              className="font-bold text-[#1F2937] hover:underline text-left"
                            >
                              {formatRange(start, end)}
                            </button>
                            <div className="flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-[#E8F5EE] text-[#134E3A] font-extrabold text-[10px]">
                                {t.score}/100
                              </span>
                              <button
                                type="button"
                                disabled={savingId === t.id}
                                onClick={() => togglePublish(t, !t.isPublishedToPublic)}
                                title={t.isPublishedToPublic ? 'Click to hide from public' : 'Click to post on public /tournaments'}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition ${
                                  t.isPublishedToPublic
                                    ? 'bg-[#134E3A] text-white hover:bg-[#0F3D2E]'
                                    : 'bg-[#F5F4EF] text-[#5B6470] hover:bg-[#0B1210] hover:text-[#FBC108]'
                                }`}
                              >
                                {t.isPublishedToPublic ? (
                                  <>
                                    <Globe className="w-2.5 h-2.5" /> Public
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-2.5 h-2.5" /> Post
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelected(t)}
                            className="block text-left mt-1 w-full"
                          >
                            <div className="font-bold text-xs text-[#0B1210] leading-snug">{t.name}</div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-[#5B6470]">
                              <span>
                                {t.city}, <strong className="text-[#1F2937]">{t.country}</strong>
                              </span>
                              <span className="px-1.5 py-0.2 rounded bg-[#F5F4EF] text-[10px] font-semibold">{t.ages}</span>
                              {t.hasGirls && (
                                <span className="px-1.5 py-0.2 rounded bg-[#FCE7F3] text-[#BE185D] text-[10px] font-semibold">Girls</span>
                              )}
                              {t.sport === 'Futsal' && (
                                <span className="px-1.5 py-0.2 rounded bg-[#EFF6FF] text-[#1D4ED8] text-[10px] font-semibold">Futsal</span>
                              )}
                            </div>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {calendarBuckets.tba.length > 0 && (
            <div className="bg-white rounded-xl border border-dashed border-[#D4D1C7] p-5">
              <h3 className="text-sm font-extrabold text-[#0B1210] mb-1">
                Dates Not Yet Announced for {year} ({calendarBuckets.tba.length} Recurring Tournaments)
              </h3>
              <p className="text-xs text-[#5B6470] mb-4">
                Click any tournament to inspect historical dates or toggle public visibility.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {calendarBuckets.tba.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-lg border border-[#E5E3DB] border-l-4 border-l-[#D97706] bg-[#FAF9F6] flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#5B6470] font-semibold">Typical: {t.recurrence}</span>
                      <button
                        type="button"
                        disabled={savingId === t.id}
                        onClick={() => togglePublish(t, !t.isPublishedToPublic)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition ${
                          t.isPublishedToPublic
                            ? 'bg-[#134E3A] text-white'
                            : 'bg-white border border-[#D4D1C7] text-[#5B6470] hover:bg-[#0B1210] hover:text-[#FBC108]'
                        }`}
                      >
                        {t.isPublishedToPublic ? 'Public' : 'Post'}
                      </button>
                    </div>
                    <button type="button" onClick={() => setSelected(t)} className="text-left">
                      <div className="font-bold text-xs text-[#0B1210]">{t.name}</div>
                      <div className="text-[11px] text-[#5B6470]">
                        {t.city}, {t.country} · {t.ages} · {t.score}/100
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: CARDS */}
      {view === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((t) => {
            const ed = year === '2027' ? t.ed2027 : t.ed2026;
            return (
              <div
                key={t.id}
                className="bg-white rounded-xl border border-[#E5E3DB] p-4 flex flex-col justify-between gap-3 shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" onClick={() => setSelected(t)} className="text-left">
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#5B6470]">
                        {t.region} · {t.sport}
                      </div>
                      <div className="font-extrabold text-sm text-[#0B1210] hover:underline mt-0.5">
                        {t.name}
                      </div>
                      <div className="text-xs text-[#5B6470]">
                        {t.city}, {t.country}
                      </div>
                    </button>
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#E8F5EE] text-[#134E3A] font-extrabold text-xs shrink-0">
                      {t.score}/100
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-[#FAF9F6] text-[11.5px]">
                    <div>
                      <div className="text-[#5B6470] text-[10px]">{year} Dates</div>
                      <div className="font-bold text-[#0B1210]">{formatRange(ed.start, ed.end)}</div>
                    </div>
                    <div>
                      <div className="text-[#5B6470] text-[10px]">Published Cost</div>
                      <div className="font-bold text-[#0B1210]">{headlineFee(t)}</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F0EFEA]">
                  <button
                    type="button"
                    onClick={() => setSelected(t)}
                    className="text-xs font-bold text-[#0B1210] hover:underline"
                  >
                    Inspect Details →
                  </button>
                  <button
                    type="button"
                    disabled={savingId === t.id}
                    onClick={() => togglePublish(t, !t.isPublishedToPublic)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      t.isPublishedToPublic
                        ? 'bg-[#134E3A] text-white hover:bg-[#0D3829]'
                        : 'bg-[#0B1210] text-[#FBC108] hover:bg-[#1E2E27]'
                    }`}
                  >
                    {t.isPublishedToPublic ? (
                      <>
                        <Globe className="w-3.5 h-3.5" /> Posted to Public
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" /> Post to Public
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: TABLE */}
      {view === 'table' && (
        <div className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[900px]">
              <thead className="bg-[#FAF9F6] text-[#5B6470] uppercase text-[10.5px] border-b border-[#E5E3DB]">
                <tr>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3">Fit</th>
                  <th className="px-4 py-3">Tournament</th>
                  <th className="px-4 py-3">Country &amp; City</th>
                  <th className="px-4 py-3">{year} Dates</th>
                  <th className="px-4 py-3">Ages &amp; Genders</th>
                  <th className="px-4 py-3">Published Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EFEA]">
                {filtered.map((t) => {
                  const ed = year === '2027' ? t.ed2027 : t.ed2026;
                  return (
                    <tr key={t.id} className="hover:bg-[#FCFBF8]">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={savingId === t.id}
                          onClick={() => togglePublish(t, !t.isPublishedToPublic)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                            t.isPublishedToPublic
                              ? 'bg-[#134E3A] text-white'
                              : 'bg-[#F5F4EF] text-[#5B6470] hover:bg-[#0B1210] hover:text-[#FBC108]'
                          }`}
                        >
                          {t.isPublishedToPublic ? 'Public' : 'Private'}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-extrabold text-[#134E3A]">{t.score}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSelected(t)}
                          className="font-bold text-[#0B1210] hover:underline text-left"
                        >
                          {t.name}
                        </button>
                        <div className="text-[11px] text-[#5B6470]">
                          {t.sport} · {t.format}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0B1210]">{t.country}</div>
                        <div className="text-[11px] text-[#5B6470]">{t.city}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{formatRange(ed.start, ed.end)}</div>
                        <div className="text-[10.5px] text-[#5B6470]">{ed.status}</div>
                      </td>
                      <td className="px-4 py-3">
                        {t.ages} · {t.genders}
                      </td>
                      <td className="px-4 py-3 font-medium">{headlineFee(t)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B1210] text-white px-6 py-5 sticky top-0 flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBC108]">
                  {selected.id} · {selected.region} · {selected.sport} ({selected.format})
                </div>
                <h2 className="text-xl font-extrabold mt-1">{selected.name}</h2>
                <p className="text-xs text-white/75 mt-0.5">
                  {selected.city}, {selected.country} · {selected.organizer}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              {/* Public Visibility Action Bar */}
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E3DB] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-[#0B1210]">
                    Public Website Visibility:{' '}
                    <span className={selected.isPublishedToPublic ? 'text-[#134E3A]' : 'text-[#B45309]'}>
                      {selected.isPublishedToPublic ? 'LIVE on /tournaments' : 'PRIVATE (Admin-Only)'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#5B6470] mt-0.5">
                    Only tournaments you explicitly publish here appear to parents and visitors on auriumsports.com/tournaments.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {selected.isPublishedToPublic && (
                    <button
                      type="button"
                      disabled={savingId === selected.id}
                      onClick={() => togglePublish(selected, true, !selected.isFeatured)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-bold border transition ${
                        selected.isFeatured
                          ? 'bg-[#FEF8DF] border-[#FBC108] text-[#8A6500]'
                          : 'bg-white border-[#D4D1C7] text-[#5B6470]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>{selected.isFeatured ? 'Featured' : 'Mark Featured'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={savingId === selected.id}
                    onClick={() => togglePublish(selected, !selected.isPublishedToPublic)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold transition ${
                      selected.isPublishedToPublic
                        ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                        : 'bg-[#134E3A] text-white hover:bg-[#0D3829]'
                    }`}
                  >
                    {selected.isPublishedToPublic ? 'Unpublish (Make Private)' : 'Post to Public Website'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-[#F5F4EF]">
                  <div className="text-[10.5px] font-semibold text-[#5B6470]">2027 Edition ({selected.ed2027.status})</div>
                  <div className="font-bold text-sm text-[#0B1210] mt-0.5">
                    {formatRange(selected.ed2027.start, selected.ed2027.end)}
                  </div>
                  <div className="text-[11px] text-[#5B6470] mt-0.5">Reg. Closes: {selected.ed2027.regClose}</div>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F5F4EF]">
                  <div className="text-[10.5px] font-semibold text-[#5B6470]">Ages, Genders &amp; Matches</div>
                  <div className="font-bold text-sm text-[#0B1210] mt-0.5">
                    {selected.ages} · {selected.genders}
                  </div>
                  <div className="text-[11px] text-[#5B6470] mt-0.5">Min {selected.minMatches} guaranteed matches</div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5B6470] mb-1.5">
                  Aurium Suitability ({selected.score}/100) — Internal Note
                </div>
                <p className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E5E3DB] text-[#1F2937]">
                  {selected.rationale}
                </p>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5B6470] mb-1.5">
                  Published Fees (Original Currency)
                </div>
                <div className="border border-[#E5E3DB] rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF9F6]">
                      <tr>
                        <th className="px-3 py-2">Item</th>
                        <th className="px-3 py-2">Amount</th>
                        <th className="px-3 py-2">Unit</th>
                        <th className="px-3 py-2">Includes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E3DB]">
                      {selected.costs.map((c, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2 font-semibold">{c.type}</td>
                          <td className="px-3 py-2 font-bold">
                            {c.amount !== null ? `${c.currency} ${Number(c.amount).toLocaleString()}` : 'NOT PUBLISHED'}
                          </td>
                          <td className="px-3 py-2">{c.unit}</td>
                          <td className="px-3 py-2 text-[#5B6470]">{c.included}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E3DB]">
                <div className="text-[#5B6470]">
                  Airport: <strong className="text-[#0B1210]">{selected.itinerary.airport}</strong> · Contact: <strong>{selected.email}</strong>
                </div>
                <div className="flex gap-2">
                  {selected.website?.startsWith('http') && (
                    <a
                      href={selected.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-[#D4D1C7] font-bold text-[#0B1210] hover:bg-[#F5F4EF]"
                    >
                      Official Website ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
