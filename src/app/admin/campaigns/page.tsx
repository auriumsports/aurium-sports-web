'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusCircle, Pause, Play, Trash2, Megaphone, LayoutGrid } from 'lucide-react';
import type { CampaignItem, CmsPublishStatus } from '@/lib/cms/cms-types';

interface CampaignRow extends CampaignItem {
  effectiveStatus: CmsPublishStatus;
}

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch('/api/admin/campaigns', { cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    setCampaigns(data.campaigns || []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch('/api/admin/campaigns', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (active) setCampaigns(d.campaigns || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(c: CampaignRow, status: CmsPublishStatus) {
    const res = await fetch('/api/admin/campaigns', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, status }),
    });
    if (res.ok) {
      setMsg(`Updated "${c.name}" to ${status}`);
      await refresh();
      setTimeout(() => setMsg(null), 3000);
    }
  }

  async function deleteCampaign(c: CampaignRow) {
    if (!confirm(`Delete campaign "${c.name}"?`)) return;
    const res = await fetch(`/api/admin/campaigns?id=${encodeURIComponent(c.id)}`, { method: 'DELETE' });
    if (res.ok) {
      setMsg(`Deleted "${c.name}"`);
      await refresh();
      setTimeout(() => setMsg(null), 3000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
            Marketing &amp; Advertising
          </p>
          <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">
            Advertisement &amp; Campaign Manager
          </h1>
          <p className="text-sm text-[#5B6470] mt-1">
            Create a campaign once and publish it across homepage banners, popups, notice strips, and program pages.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/placements"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4D1C7] bg-white hover:bg-[#F5F4EF] text-xs font-bold text-[#0B1210]"
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Placement Manager
          </Link>
          <Link
            href="/admin/campaigns/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1210] hover:bg-[#1A2A22] text-[#FBC108] text-xs font-bold"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Create Advertisement
          </Link>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#E8F5EE] border border-[#134E3A]/20 text-xs font-semibold text-[#134E3A]">
          {msg}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[#5B6470]">Loading campaigns...</div>
      ) : campaigns.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#D4D1C7] p-12 text-center space-y-3">
          <Megaphone className="w-8 h-8 text-[#B58500] mx-auto" />
          <h2 className="text-base font-extrabold text-[#0B1210]">No Advertising Campaigns Yet</h2>
          <p className="text-xs text-[#5B6470] max-w-md mx-auto">
            Launch your first campaign for International Tours, Winter/Summer Camps, Girls&apos; Football, or Academy Admissions in under 2 minutes.
          </p>
          <Link
            href="/admin/campaigns/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FBC108] text-[#0B1210] text-xs font-bold"
          >
            <PlusCircle className="w-4 h-4" /> Create First Advertisement
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[820px]">
              <thead className="bg-[#FAF9F6] text-[#5B6470] uppercase text-[10.5px] border-b border-[#E5E3DB]">
                <tr>
                  <th className="px-4 py-3">Campaign</th>
                  <th className="px-4 py-3">Category &amp; Priority</th>
                  <th className="px-4 py-3">Placements</th>
                  <th className="px-4 py-3">Schedule (NPT)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EFEA]">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FCFBF8]">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0B1210]">{c.name}</div>
                      <div className="text-[11px] text-[#5B6470]">{c.headline}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{c.category}</div>
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#F5F4EF]">
                        {c.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.placements.map((p) => (
                          <span key={p} className="px-1.5 py-0.5 rounded bg-[#FEF8DF] text-[#8A6500] font-mono text-[10px] font-bold">
                            {p.replace('PLACEMENT_', 'Slot ')}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#5B6470]">
                      <div>Start: {c.startAt ? new Date(c.startAt).toLocaleDateString() : 'Immediate'}</div>
                      <div>End: {c.endAt ? new Date(c.endAt).toLocaleDateString() : 'No expiry'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10.5px] ${
                          c.effectiveStatus === 'PUBLISHED'
                            ? 'bg-[#E8F5EE] text-[#134E3A]'
                            : c.effectiveStatus === 'SCHEDULED'
                            ? 'bg-blue-50 text-blue-700'
                            : c.effectiveStatus === 'EXPIRED'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-[#F5F4EF] text-[#5B6470]'
                        }`}
                      >
                        {c.effectiveStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {c.status !== 'PUBLISHED' ? (
                          <button
                            type="button"
                            onClick={() => updateStatus(c, 'PUBLISHED')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#134E3A] text-white font-bold"
                          >
                            <Play className="w-3 h-3" /> Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateStatus(c, 'PAUSED')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FEF3C7] text-[#92400E] font-bold"
                          >
                            <Pause className="w-3 h-3" /> Pause
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteCampaign(c)}
                          className="p-1.5 rounded text-red-600 hover:bg-red-50"
                          title="Delete campaign"
                        >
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
