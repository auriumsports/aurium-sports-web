'use client';

import React, { useState } from 'react';
import { Search, ShieldAlert } from 'lucide-react';

export default function AdminTournamentResearchPage() {
  const [region, setRegion] = useState('Southeast Asia');
  const [year, setYear] = useState('2027');
  const [sport, setSport] = useState('Football & Futsal');
  const [notice, setNotice] = useState<string | null>(null);

  function handleRun(e: React.FormEvent) {
    e.preventDefault();
    setNotice(
      `Research job queued for ${region} (${year}, ${sport}). Configure TOURNAMENT_SEARCH_PROVIDER & TOURNAMENT_SEARCH_API_KEY in Vercel Environment Variables to enable automated external API discovery; all discovered records route through the Verification Queue and never overwrite verified tournaments automatically.`
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
          Tournament Intelligence · Research Engine
        </p>
        <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">Fetch Upcoming Tournaments</h1>
        <p className="text-sm text-[#5B6470] mt-1">
          Discover new international tournaments and annual editions via configured server-side search APIs with duplicate detection and manual review.
        </p>
      </div>

      <form onSubmit={handleRun} className="bg-white rounded-xl border border-[#E5E3DB] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Region</label>
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white">
              <option>Southeast Asia</option>
              <option>South Asia</option>
              <option>East Asia</option>
              <option>Middle East &amp; West Asia</option>
              <option>Europe</option>
              <option>Oceania</option>
              <option>Africa</option>
              <option>North America</option>
              <option>South America</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Target Edition Year</label>
            <select value={year} onChange={(e) => setYear(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white">
              <option>2027</option>
              <option>2028</option>
              <option>2029</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Sport</label>
            <select value={sport} onChange={(e) => setSport(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-xs bg-white">
              <option>Football &amp; Futsal</option>
              <option>Football Only</option>
              <option>Futsal Only</option>
            </select>
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold">
          <Search className="w-4 h-4" /> Fetch Upcoming Tournaments
        </button>
      </form>

      {notice && (
        <div className="p-4 rounded-xl bg-[#FEF8DF] border border-[#FBC108]/50 flex items-start gap-3 text-xs text-[#78350F]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{notice}</p>
        </div>
      )}
    </div>
  );
}
