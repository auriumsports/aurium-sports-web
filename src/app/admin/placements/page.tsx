'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Monitor, Smartphone, AlertTriangle, CheckCircle2, PlusCircle } from 'lucide-react';
import type { CampaignItem, PlacementDefinition } from '@/lib/cms/cms-types';

export default function AdminPlacementsPage() {
  const [placements, setPlacements] = useState<PlacementDefinition[]>([]);
  const [campaigns, setCampaigns] = useState<Array<CampaignItem & { effectiveStatus: string }>>([]);
  const [selectedCode, setSelectedCode] = useState<string>('PLACEMENT_B');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    fetch('/api/admin/campaigns', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setPlacements(d.placements || []);
        setCampaigns(d.campaigns || []);
      });
  }, []);

  const activeForSlot = (code: string) =>
    campaigns.filter((c) => c.effectiveStatus === 'PUBLISHED' && c.placements.includes(code));

  const selectedPlacement = placements.find((p) => p.code === selectedCode);
  const previewCampaign = activeForSlot(selectedCode)[0] || campaigns.find((c) => c.placements.includes(selectedCode));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
            Advertising Inventory &amp; Visual Preview
          </p>
          <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">
            Website Placement Manager (Slots A–J)
          </h1>
          <p className="text-sm text-[#5B6470] mt-1">
            Inspect occupied vs available slots, detect competing popup/banner conflicts, and preview live desktop/mobile rendering.
          </p>
        </div>
        <Link
          href="/admin/campaigns/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold"
        >
          <PlusCircle className="w-3.5 h-3.5" /> Assign New Campaign
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-2.5">
          {placements.map((p) => {
            const active = activeForSlot(p.code);
            const hasConflict = active.length > p.maxConcurrentActive;
            const isSelected = selectedCode === p.code;
            return (
              <button
                key={p.code}
                type="button"
                onClick={() => setSelectedCode(p.code)}
                className={`w-full text-left p-4 rounded-xl border transition ${
                  isSelected
                    ? 'bg-[#0B1210] text-white border-[#0B1210] shadow-md'
                    : 'bg-white text-[#0B1210] border-[#E5E3DB] hover:border-[#0B1210]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className={`text-[10.5px] font-mono font-bold ${isSelected ? 'text-[#FBC108]' : 'text-[#5B6470]'}`}>
                      {p.code} · {p.websiteLocation}
                    </div>
                    <div className="font-extrabold text-sm mt-0.5">{p.name}</div>
                    <div className={`text-[11px] mt-1 ${isSelected ? 'text-white/75' : 'text-[#5B6470]'}`}>
                      Ratio: <strong>{p.recommendedRatio}</strong> · {p.recommendedDims}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {hasConflict ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-700 text-[10.5px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> {active.length} Competing
                      </span>
                    ) : active.length > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E8F5EE] text-[#134E3A] text-[10.5px] font-bold">
                        <CheckCircle2 className="w-3 h-3" /> {active.length} Live
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-[#F5F4EF] text-[#5B6470] text-[10.5px] font-bold">
                        Available
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Visual Simulator */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-[#E5E3DB] p-5 sticky top-20 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5B6470]">
                Preview: {selectedPlacement?.name || selectedCode}
              </div>
              <div className="inline-flex rounded-lg bg-[#F5F4EF] p-0.5 border border-[#E5E3DB]">
                <button type="button" onClick={() => setDevice('desktop')} className={`px-2 py-1 rounded text-xs font-bold ${device === 'desktop' ? 'bg-white shadow-xs' : 'text-[#5B6470]'}`}>
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => setDevice('mobile')} className={`px-2 py-1 rounded text-xs font-bold ${device === 'mobile' ? 'bg-white shadow-xs' : 'text-[#5B6470]'}`}>
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className={`mx-auto rounded-xl border border-[#D4D1C7] bg-[#F5F4EF] overflow-hidden transition-all ${device === 'mobile' ? 'max-w-[290px]' : 'w-full'}`}>
              {/* Mock Site Frame */}
              <div className="bg-[#0B1210] px-3 py-2 flex items-center justify-between text-[10px] text-white/70">
                <span>auriumsports.com</span>
                <span className="text-[#FBC108] font-bold">{selectedCode}</span>
              </div>
              <div className="p-4">
                {previewCampaign ? (
                  <div className="rounded-xl overflow-hidden bg-[#0B1210] text-white shadow-md">
                    {previewCampaign.desktopImageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={previewCampaign.desktopImageUrl} alt={previewCampaign.headline} className="w-full h-36 object-cover" />
                    )}
                    <div className="p-4 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase text-[#FBC108]">{previewCampaign.category}</div>
                      <div className="font-extrabold text-sm leading-tight">{previewCampaign.headline}</div>
                      <div className="text-[11px] text-white/75">{previewCampaign.supportingText}</div>
                      <div className="pt-2">
                        <span className="inline-block px-3 py-1.5 rounded bg-[#FBC108] text-[#0B1210] text-[11px] font-extrabold">
                          {previewCampaign.ctaText}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-xs text-[#5B6470]">
                    Slot is currently <strong>Available</strong>.<br />
                    Create a campaign targeting <code>{selectedCode}</code> to preview it live here.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
