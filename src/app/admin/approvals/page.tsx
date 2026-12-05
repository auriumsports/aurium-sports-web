import { FileCheck2 } from 'lucide-react';

export default function AdminApprovalsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">Workflow Governance</p>
        <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">Publishing Approvals</h1>
        <p className="text-sm text-[#5B6470] mt-1">
          Content submitted by Content Editors for Sports Director / Super Admin review appears here before going live.
        </p>
      </div>
      <div className="bg-white rounded-xl border border-dashed border-[#D4D1C7] p-12 text-center space-y-2">
        <FileCheck2 className="w-8 h-8 text-[#9CA3AF] mx-auto" />
        <div className="text-sm font-bold text-[#0B1210]">No Pending Approval Requests</div>
        <p className="text-xs text-[#5B6470]">All current publishing queues are clear.</p>
      </div>
    </div>
  );
}
