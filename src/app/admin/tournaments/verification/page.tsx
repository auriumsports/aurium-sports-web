import Link from 'next/link';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export default function AdminVerificationPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
          Tournament Intelligence · Quality Gate
        </p>
        <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">Pending Verification Queue</h1>
        <p className="text-sm text-[#5B6470] mt-1">
          Only Status A (Open Entry) and Status B (Invitation) verified tournaments qualify for public promotion. Status C/E candidates remain private until verified by an administrator.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E3DB] p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-sm text-[#134E3A]">
          <ShieldCheck className="w-4 h-4" />
          <span>167 Verified Tournaments Ready · 16 Flagged Candidates in Excel Sheet 10</span>
        </div>
        <p className="text-xs text-[#5B6470] leading-relaxed">
          All 167 verified tournaments are loaded in your private Interactive Calendar as <strong>Private (Admin-Only)</strong> by default. Choose which ones to publish publicly from the calendar or table view.
        </p>
        <Link
          href="/admin/tournaments/calendar"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold"
        >
          <span>Open Private Interactive Calendar</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
