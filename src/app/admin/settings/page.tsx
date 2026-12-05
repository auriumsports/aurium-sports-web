'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

export default function AdminSettingsPage() {
  const [sys, setSys] = useState({ databaseConfigured: false, storageConfigured: false, searchProvider: 'none' });

  useEffect(() => {
    fetch('/api/admin/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d.system) setSys(d.system);
      });
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">Administration</p>
        <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">General Settings &amp; Integrations</h1>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E3DB] p-6 space-y-4 text-xs">
        <div className="flex items-center justify-between py-2 border-b border-[#F0EFEA]">
          <span className="font-bold text-[#0B1210]">Default Administrative Timezone</span>
          <span className="font-mono bg-[#F5F4EF] px-2.5 py-1 rounded">Asia/Kathmandu (UTC+05:45)</span>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-[#F0EFEA]">
          <span className="font-bold text-[#0B1210]">Supabase PostgreSQL (`DATABASE_URL`)</span>
          {sys.databaseConfigured ? (
            <span className="inline-flex items-center gap-1 font-bold text-[#134E3A]"><CheckCircle2 className="w-4 h-4" /> Connected</span>
          ) : (
            <span className="inline-flex items-center gap-1 font-bold text-[#B45309]"><AlertTriangle className="w-4 h-4" /> Pending Env Setup</span>
          )}
        </div>
        <div className="flex items-center justify-between py-2 border-b border-[#F0EFEA]">
          <span className="font-bold text-[#0B1210]">Supabase Storage (`aurium-media`)</span>
          {sys.storageConfigured ? (
            <span className="inline-flex items-center gap-1 font-bold text-[#134E3A]"><CheckCircle2 className="w-4 h-4" /> Connected</span>
          ) : (
            <span className="inline-flex items-center gap-1 font-bold text-[#B45309]"><AlertTriangle className="w-4 h-4" /> Local Fallback Active</span>
          )}
        </div>
        <div className="flex items-center justify-between py-2">
          <span className="font-bold text-[#0B1210]">Tournament Search API Provider</span>
          <span className="font-mono bg-[#F5F4EF] px-2.5 py-1 rounded">{sys.searchProvider}</span>
        </div>
      </div>
    </div>
  );
}
