'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface SummaryRow {
  campaignId: string;
  campaignName: string;
  impressions: number;
  clicks: number;
  ctaClicks: number;
  popupDismissals: number;
  attributedLeads: number;
  ctr: number;
}

export default function AdminAnalyticsPage() {
  const [summary, setSummary] = useState<SummaryRow[]>([]);
  const [device, setDevice] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const q = device ? `?device=${device}` : '';
    fetch(`/api/admin/analytics${q}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (active) setSummary(d.summary || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [device]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
            Performance Intelligence · GA4 + Server Rollups
          </p>
          <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">Campaign Analytics</h1>
          <p className="text-sm text-[#5B6470] mt-1">
            Real tracked impressions, clicks, CTR, and verified attributed leads. Clicks never count as leads.
          </p>
        </div>
        <select
          value={device}
          onChange={(e) => setDevice(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#D4D1C7] bg-white text-xs font-semibold"
        >
          <option value="">All Devices</option>
          <option value="desktop">Desktop</option>
          <option value="mobile">Mobile</option>
        </select>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-[#5B6470]">Loading analytics...</div>
      ) : summary.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#D4D1C7] p-12 text-center space-y-2">
          <BarChart3 className="w-8 h-8 text-[#9CA3AF] mx-auto" />
          <h2 className="text-sm font-extrabold text-[#0B1210]">No Campaign Events Recorded Yet</h2>
          <p className="text-xs text-[#5B6470] max-w-md mx-auto">
            Publish a campaign or notice to begin capturing real impressions, clicks, and attributed enquiries (zero sample data is fabricated).
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF9F6] text-[#5B6470] uppercase text-[10.5px] border-b border-[#E5E3DB]">
                <tr>
                  <th className="px-4 py-3">Campaign / Notice</th>
                  <th className="px-4 py-3 text-right">Impressions</th>
                  <th className="px-4 py-3 text-right">Clicks</th>
                  <th className="px-4 py-3 text-right">CTA Clicks</th>
                  <th className="px-4 py-3 text-right">CTR</th>
                  <th className="px-4 py-3 text-right">Attributed Leads</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EFEA]">
                {summary.map((row) => (
                  <tr key={row.campaignId}>
                    <td className="px-4 py-3 font-bold text-[#0B1210]">{row.campaignName}</td>
                    <td className="px-4 py-3 text-right">{row.impressions.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">{row.clicks.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">{row.ctaClicks.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#134E3A]">{row.ctr}%</td>
                    <td className="px-4 py-3 text-right font-extrabold">{row.attributedLeads.toLocaleString()}</td>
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
