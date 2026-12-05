'use client';

import React, { useEffect, useState } from 'react';
import { Upload, Copy, Trash2, Check, Image as ImageIcon } from 'lucide-react';
import type { MediaAssetItem } from '@/lib/cms/cms-types';

interface MediaRow extends MediaAssetItem {
  usages: string[];
}

export default function AdminMediaPage() {
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [storageMode, setStorageMode] = useState('local');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [altText, setAltText] = useState('');
  const [category, setCategory] = useState('Campaigns');

  async function refresh() {
    const res = await fetch('/api/admin/media', { cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    setMedia(data.media || []);
    setStorageMode(data.storageMode || 'local');
  }

  useEffect(() => {
    let active = true;
    fetch('/api/admin/media', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setMedia(d.media || []);
        setStorageMode(d.storageMode || 'local');
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('altText', altText || file.name);
      fd.append('category', category);
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed.');
        return;
      }
      setAltText('');
      await refresh();
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleDelete(item: MediaRow) {
    setError(null);
    const res = await fetch(`/api/admin/media?id=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Unable to delete asset.');
      return;
    }
    await refresh();
  }

  function copyUrl(item: MediaRow) {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
            Central Asset Repository · {storageMode === 'supabase' ? 'Supabase Storage' : 'Local Storage'}
          </p>
          <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">Shared Media Library</h1>
          <p className="text-sm text-[#5B6470] mt-1">
            Upload WebP, JPEG, PNG, SVG, MP4, or PDF assets once and reuse them across campaigns, notices, and pages.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">{error}</div>
      )}

      {/* Upload Dropzone */}
      <div className="bg-white rounded-xl border-2 border-dashed border-[#D4D1C7] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Accessible alt text (optional)"
            className="px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs w-56"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white"
          >
            <option value="Campaigns">Campaigns</option>
            <option value="Notices">Notices</option>
            <option value="Tournaments">Tournaments</option>
            <option value="Logos">Logos</option>
            <option value="Documents">Documents</option>
          </select>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold cursor-pointer hover:bg-[#1A2A22] transition">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Select File to Upload (Max 15MB)'}</span>
          <input type="file" accept="image/*,video/mp4,application/pdf" onChange={handleFileChange} className="hidden" disabled={uploading} />
        </label>
      </div>

      {media.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E5E3DB] p-12 text-center text-xs text-[#5B6470]">
          <ImageIcon className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
          No uploaded media assets yet. Upload your first banner creative or PDF attachment above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {media.map((m) => (
            <div key={m.id} className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden flex flex-col">
              {m.kind === 'IMAGE' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt={m.altText} className="w-full h-36 object-cover bg-[#F5F4EF]" />
              ) : (
                <div className="w-full h-36 bg-[#0B1210] text-[#FBC108] flex items-center justify-center text-xs font-bold uppercase">
                  {m.kind}
                </div>
              )}
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="font-bold text-xs text-[#0B1210] truncate">{m.filename}</div>
                  <div className="text-[10.5px] text-[#5B6470]">
                    {m.category} · {Math.round(m.sizeBytes / 1024)} KB
                  </div>
                  {m.usages.length > 0 && (
                    <div className="mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FEF8DF] text-[#8A6500]">
                      In use: {m.usages.length} {m.usages.length === 1 ? 'item' : 'items'}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#F0EFEA]">
                  <button type="button" onClick={() => copyUrl(m)} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#134E3A]">
                    {copiedId === m.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === m.id ? 'Copied URL' : 'Copy URL'}</span>
                  </button>
                  <button type="button" onClick={() => handleDelete(m)} className="p-1 rounded text-red-600 hover:bg-red-50" title="Delete asset">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
