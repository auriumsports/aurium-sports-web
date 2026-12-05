'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Monitor, Smartphone, Check, Send, Save } from 'lucide-react';
import {
  DEFAULT_CAMPAIGN_CATEGORIES,
  WEBSITE_PLACEMENTS,
  type CmsPriority,
  type PopupFrequency,
  type PopupStyle,
} from '@/lib/cms/cms-types';

export default function AdminNewCampaignPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(DEFAULT_CAMPAIGN_CATEGORIES[1]);
  const [headline, setHeadline] = useState('');
  const [subheadline, setSubheadline] = useState('');
  const [supportingText, setSupportingText] = useState('');
  const [ctaText, setCtaText] = useState('Explore International Tours');
  const [ctaUrl, setCtaUrl] = useState('/services/international');
  const [badgeText, setBadgeText] = useState('Featured');
  const [priority, setPriority] = useState<CmsPriority>('HIGH');
  const [desktopImageUrl, setDesktopImageUrl] = useState('/images/curated/dana-cup-huddle.webp');
  const [mobileImageUrl, setMobileImageUrl] = useState('');
  const [popupImageUrl, setPopupImageUrl] = useState('');
  const [placements, setPlacements] = useState<string[]>(['PLACEMENT_B']);
  const [popupStyle, setPopupStyle] = useState<PopupStyle>('IMAGE_WITH_CTA');
  const [popupDelaySec, setPopupDelaySec] = useState(4);
  const [popupFrequency, setPopupFrequency] = useState<PopupFrequency>('ONCE_PER_DAY');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function togglePlacement(code: string) {
    setPlacements((prev) => (prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code]));
  }

  async function submit(status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED') {
    setError(null);
    if (!name.trim() || !headline.trim()) {
      setError('Campaign name and headline are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category,
          headline,
          subheadline,
          supportingText,
          ctaText,
          ctaUrl,
          badgeText,
          priority,
          status,
          desktopImageUrl,
          mobileImageUrl: mobileImageUrl || desktopImageUrl,
          popupImageUrl: popupImageUrl || desktopImageUrl,
          placements,
          targetPages: ['*'],
          popupStyle,
          popupDelaySec,
          popupFrequency,
          startAt: startAt ? new Date(startAt).toISOString() : null,
          endAt: endAt ? new Date(endAt).toISOString() : null,
          timezone: 'Asia/Kathmandu',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save campaign.');
        return;
      }
      router.push('/admin/campaigns');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href="/admin/campaigns" className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B6470] hover:text-[#0B1210] mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Campaigns
          </Link>
          <h1 className="text-2xl font-extrabold text-[#0B1210]">Create Advertisement Campaign</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => submit('DRAFT')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4D1C7] bg-white text-xs font-bold text-[#0B1210]"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => submit(startAt ? 'SCHEDULED' : 'PUBLISHED')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold"
          >
            <Send className="w-3.5 h-3.5" /> {startAt ? 'Schedule Campaign' : 'Publish Now'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-white rounded-xl border border-[#E5E3DB] p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5B6470]">1. Campaign Copy &amp; Targeting</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Internal Campaign Name *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Dana Cup 2027 Trials" className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white">
                  {DEFAULT_CAMPAIGN_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Public Headline *</label>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Take Your Team to Europe in 2027" className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Subheadline / Supporting Copy</label>
              <textarea rows={2} value={supportingText} onChange={(e) => setSupportingText(e.target.value)} placeholder="Explore international youth football tournament pathways with Aurium Sports." className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">CTA Button Text</label>
                <input value={ctaText} onChange={(e) => setCtaText(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">CTA Destination URL</label>
                <input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as CmsPriority)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white">
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="NORMAL">Normal</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E3DB] p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5B6470]">2. Creative Assets (Separate Desktop / Mobile / Popup URLs)</h2>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Desktop Banner / Primary Creative URL</label>
                <input value={desktopImageUrl} onChange={(e) => setDesktopImageUrl(e.target.value)} placeholder="/uploads/cms/... or /images/..." className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Mobile Creative URL (optional)</label>
                  <input value={mobileImageUrl} onChange={(e) => setMobileImageUrl(e.target.value)} placeholder="Defaults to primary creative" className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Popup Creative URL (optional)</label>
                  <input value={popupImageUrl} onChange={(e) => setPopupImageUrl(e.target.value)} placeholder="4:5 portrait recommended" className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
                </div>
              </div>
              <p className="text-[11px] text-[#5B6470]">
                Upload images in <Link href="/admin/media" className="underline font-semibold text-[#134E3A]">Shared Media Library</Link> and paste their URL here.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E3DB] p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5B6470]">3. Website Placements &amp; Schedule (Asia/Kathmandu)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WEBSITE_PLACEMENTS.filter((p) => p.code !== 'PLACEMENT_J').map((p) => {
                const active = placements.includes(p.code);
                return (
                  <button
                    type="button"
                    key={p.code}
                    onClick={() => togglePlacement(p.code)}
                    className={`p-3 rounded-lg border text-left transition flex items-start justify-between gap-2 ${
                      active ? 'bg-[#0B1210] text-white border-[#0B1210]' : 'bg-[#FAF9F6] text-[#1F2937] border-[#E5E3DB]'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{p.name}</div>
                      <div className={`text-[10.5px] ${active ? 'text-[#FBC108]' : 'text-[#5B6470]'}`}>
                        {p.recommendedRatio}
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#FBC108] shrink-0" />}
                  </button>
                );
              })}
            </div>

            {placements.includes('PLACEMENT_B') && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-lg bg-[#FEF8DF] border border-[#FBC108]/40">
                <div>
                  <label className="block text-[11px] font-bold mb-1">Popup Style</label>
                  <select value={popupStyle} onChange={(e) => setPopupStyle(e.target.value as PopupStyle)} className="w-full px-2.5 py-1.5 rounded border border-[#D4D1C7] text-xs bg-white">
                    <option value="IMAGE_WITH_CTA">Image + CTA</option>
                    <option value="IMAGE_WITH_TEXT">Image + Text</option>
                    <option value="TEXT_FIRST">Text First</option>
                    <option value="COMPACT_MODAL">Compact Modal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">Delay (seconds)</label>
                  <input type="number" min={1} max={30} value={popupDelaySec} onChange={(e) => setPopupDelaySec(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-[#D4D1C7] text-xs bg-white" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">Frequency Cap</label>
                  <select value={popupFrequency} onChange={(e) => setPopupFrequency(e.target.value as PopupFrequency)} className="w-full px-2.5 py-1.5 rounded border border-[#D4D1C7] text-xs bg-white">
                    <option value="ONCE_PER_DAY">Once per day (Recommended)</option>
                    <option value="ONCE_PER_SESSION">Once per session</option>
                    <option value="ONCE_PER_CAMPAIGN">Once per campaign</option>
                    <option value="EVERY_VISIT">Every visit</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Start Date &amp; Time (optional)</label>
                <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Expiry Date &amp; Time (auto-expires)</label>
                <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
              </div>
            </div>
          </div>
        </div>

        {/* Live Desktop / Mobile Preview */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-[#E5E3DB] p-5 sticky top-20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5B6470]">Live Placement Preview</span>
              <div className="inline-flex rounded-lg bg-[#F5F4EF] p-0.5 border border-[#E5E3DB]">
                <button type="button" onClick={() => setPreviewDevice('desktop')} className={`px-2.5 py-1 rounded text-xs font-bold inline-flex items-center gap-1 ${previewDevice === 'desktop' ? 'bg-white shadow-xs' : 'text-[#5B6470]'}`}>
                  <Monitor className="w-3.5 h-3.5" /> Desktop
                </button>
                <button type="button" onClick={() => setPreviewDevice('mobile')} className={`px-2.5 py-1 rounded text-xs font-bold inline-flex items-center gap-1 ${previewDevice === 'mobile' ? 'bg-white shadow-xs' : 'text-[#5B6470]'}`}>
                  <Smartphone className="w-3.5 h-3.5" /> Mobile
                </button>
              </div>
            </div>

            <div className={`mx-auto rounded-2xl overflow-hidden border border-[#E5E3DB] bg-[#0B1210] text-white shadow-lg transition-all ${previewDevice === 'mobile' ? 'max-w-[300px]' : 'w-full'}`}>
              {(popupImageUrl || desktopImageUrl) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewDevice === 'mobile' ? (mobileImageUrl || popupImageUrl || desktopImageUrl) : (desktopImageUrl || popupImageUrl)}
                  alt="Campaign creative preview"
                  className="w-full h-44 object-cover"
                />
              )}
              <div className="p-5 space-y-2.5">
                {badgeText && (
                  <span className="inline-block px-2 py-0.5 rounded bg-[#FBC108] text-[#0B1210] text-[10px] font-extrabold uppercase">
                    {badgeText}
                  </span>
                )}
                <h3 className="text-lg font-extrabold leading-tight">
                  {headline || 'Your Campaign Headline Appears Here'}
                </h3>
                <p className="text-xs text-white/75 leading-relaxed">
                  {supportingText || subheadline || 'Supporting description for parents, players, and schools.'}
                </p>
                <div className="pt-2">
                  <span className="inline-block px-4 py-2 rounded-lg bg-[#FBC108] text-[#0B1210] text-xs font-extrabold">
                    {ctaText || 'Learn More'} →
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-[#5B6470]">
              Badge: <input value={badgeText} onChange={(e) => setBadgeText(e.target.value)} className="ml-1 px-2 py-0.5 rounded border border-[#D4D1C7] text-xs" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
