'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusCircle, Bell, Play, Pause, Trash2, AlertTriangle, ExternalLink } from 'lucide-react';
import type { CmsPublishStatus, NoticeItem } from '@/lib/cms/cms-types';

interface NoticeRow extends NoticeItem {
  effectiveStatus: CmsPublishStatus;
}

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<NoticeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch('/api/admin/notices', { cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    setNotices(data.notices || []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch('/api/admin/notices', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (active) setNotices(d.notices || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(n: NoticeRow, status: CmsPublishStatus) {
    const res = await fetch('/api/admin/notices', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: n.id, status }),
    });
    if (res.ok) {
      setMsg(`Updated "${n.title}" to ${status}`);
      await refresh();
      setTimeout(() => setMsg(null), 3000);
    }
  }

  async function deleteNotice(n: NoticeRow) {
    if (!confirm(`Delete notice "${n.title}"?`)) return;
    const res = await fetch(`/api/admin/notices?id=${encodeURIComponent(n.id)}`, { method: 'DELETE' });
    if (res.ok) {
      setMsg(`Deleted "${n.title}"`);
      await refresh();
      setTimeout(() => setMsg(null), 3000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
            Notices &amp; Official Bulletins
          </p>
          <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">
            Notice &amp; Announcement Publisher
          </h1>
          <p className="text-sm text-[#5B6470] mt-1">
            Publish admissions notices, trial deadlines, schedule changes, and urgent bulletins to `/announcements`, top strips, or popups.
          </p>
        </div>
        <Link
          href="/admin/notices/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Create Notice
        </Link>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#E8F5EE] border border-[#134E3A]/20 text-xs font-semibold text-[#134E3A]">
          {msg}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[#5B6470]">Loading notices...</div>
      ) : notices.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#D4D1C7] p-12 text-center space-y-3">
          <Bell className="w-8 h-8 text-[#B58500] mx-auto" />
          <h2 className="text-base font-extrabold text-[#0B1210]">No Dynamic Notices Published Yet</h2>
          <p className="text-xs text-[#5B6470] max-w-md mx-auto">
            Create your first official bulletin for trial dates, holiday camps, venue updates, or registration deadlines.
          </p>
          <Link
            href="/admin/notices/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FBC108] text-[#0B1210] text-xs font-bold"
          >
            <PlusCircle className="w-4 h-4" /> Create First Notice
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[820px]">
              <thead className="bg-[#FAF9F6] text-[#5B6470] uppercase text-[10.5px] border-b border-[#E5E3DB]">
                <tr>
                  <th className="px-4 py-3">Notice</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Display Surfaces</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EFEA]">
                {notices.map((n) => (
                  <tr key={n.id} className="hover:bg-[#FCFBF8]">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0B1210] flex items-center gap-1.5">
                        {n.isUrgent && <AlertTriangle className="w-3.5 h-3.5 text-red-600" />}
                        <span>{n.title}</span>
                      </div>
                      <div className="text-[11px] text-[#5B6470] line-clamp-1">{n.summary}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{n.category}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {n.showOnBoard && <span className="px-1.5 py-0.5 rounded bg-[#F5F4EF] text-[10px] font-bold">Board</span>}
                        {n.showInStrip && <span className="px-1.5 py-0.5 rounded bg-[#FEF8DF] text-[#8A6500] text-[10px] font-bold">Top Strip</span>}
                        {n.showInPopup && <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">Popup</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10.5px] ${
                          n.effectiveStatus === 'PUBLISHED' ? 'bg-[#E8F5EE] text-[#134E3A]' : 'bg-[#F5F4EF] text-[#5B6470]'
                        }`}
                      >
                        {n.effectiveStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/announcements/${n.slug}`}
                          target="_blank"
                          className="p-1.5 rounded text-[#5B6470] hover:text-[#0B1210]"
                          title="View public notice page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        {n.status !== 'PUBLISHED' ? (
                          <button type="button" onClick={() => updateStatus(n, 'PUBLISHED')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#134E3A] text-white font-bold">
                            <Play className="w-3 h-3" /> Publish
                          </button>
                        ) : (
                          <button type="button" onClick={() => updateStatus(n, 'PAUSED')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FEF3C7] text-[#92400E] font-bold">
                            <Pause className="w-3 h-3" /> Pause
                          </button>
                        )}
                        <button type="button" onClick={() => deleteNotice(n)} className="p-1.5 rounded text-red-600 hover:bg-red-50">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
