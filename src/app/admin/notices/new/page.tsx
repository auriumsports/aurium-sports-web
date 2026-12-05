'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, Save } from 'lucide-react';
import { DEFAULT_NOTICE_CATEGORIES, type CmsPriority } from '@/lib/cms/cms-types';

export default function AdminNewNoticePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(DEFAULT_NOTICE_CATEGORIES[0]);
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [ctaText, setCtaText] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [priority, setPriority] = useState<CmsPriority>('NORMAL');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [showInPopup, setShowInPopup] = useState(false);
  const [showInStrip, setShowInStrip] = useState(false);
  const [showOnBoard, setShowOnBoard] = useState(true);
  const [publishAt, setPublishAt] = useState('');
  const [expireAt, setExpireAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED') {
    setError(null);
    if (!title.trim() || !summary.trim() || !content.trim()) {
      setError('Title, short summary, and full content are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          summary,
          content,
          coverImageUrl,
          ctaText,
          ctaUrl,
          priority,
          isUrgent,
          isFeatured,
          showInPopup,
          showInStrip,
          showInBanner: false,
          showOnBoard,
          targetPages: ['*'],
          status,
          publishAt: publishAt ? new Date(publishAt).toISOString() : null,
          expireAt: expireAt ? new Date(expireAt).toISOString() : null,
          timezone: 'Asia/Kathmandu',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save notice.');
        return;
      }
      router.push('/admin/notices');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link href="/admin/notices" className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B6470] hover:text-[#0B1210] mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Notices
          </Link>
          <h1 className="text-2xl font-extrabold text-[#0B1210]">Publish Official Notice</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" disabled={saving} onClick={() => submit('DRAFT')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4D1C7] bg-white text-xs font-bold">
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button type="button" disabled={saving} onClick={() => submit(publishAt ? 'SCHEDULED' : 'PUBLISHED')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold">
            <Send className="w-3.5 h-3.5" /> {publishAt ? 'Schedule Notice' : 'Publish Now'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-[#E5E3DB] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Notice Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Winter Football Camp Registration Open" className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white">
              {DEFAULT_NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Short Summary *</label>
          <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="1–2 sentence summary shown on cards, notice strips, and popups." className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Full Official Content *</label>
          <textarea rows={6} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Full announcement details, eligibility, timings, venue, and next steps." className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Cover Image URL</label>
            <input value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} placeholder="/uploads/cms/..." className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">CTA Text (optional)</label>
            <input value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="Register Now" className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">CTA URL (optional)</label>
            <input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} placeholder="/camps" className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as CmsPriority)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white">
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="NORMAL">Normal</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Publish Date (optional)</label>
            <input type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Expiry Date (auto-expires)</label>
            <input type="datetime-local" value={expireAt} onChange={(e) => setExpireAt(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs" />
          </div>
        </div>

        <div className="pt-2 border-t border-[#E5E3DB] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          {[
            ['Show on Announcements Board', showOnBoard, setShowOnBoard],
            ['Show in Website Notice Strip', showInStrip, setShowInStrip],
            ['Show in Homepage Popup', showInPopup, setShowInPopup],
            ['Featured Announcement', isFeatured, setIsFeatured],
            ['Urgent Style (use sparingly)', isUrgent, setIsUrgent],
          ].map(([label, val, setter]) => (
            <label key={label as string} className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={val as boolean}
                onChange={(e) => (setter as React.Dispatch<React.SetStateAction<boolean>>)(e.target.checked)}
                className="rounded"
              />
              <span>{label as string}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
