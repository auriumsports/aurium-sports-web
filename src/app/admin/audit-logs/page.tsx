'use client';

import React, { useEffect, useState } from 'react';

interface AuditRow {
  id: string;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [entityType, setEntityType] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = entityType ? `?entityType=${encodeURIComponent(entityType)}` : '';
    fetch(`/api/admin/audit-logs${q}`, { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || 'Unable to load audit logs.');
          return;
        }
        setError(null);
        setLogs(data.logs || []);
      })
      .catch(() => setError('Failed to fetch audit logs.'));
  }, [entityType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
            Governance &amp; Accountability
          </p>
          <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">System Audit Logs</h1>
        </div>
        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#D4D1C7] bg-white text-xs font-semibold"
        >
          <option value="">All Entities</option>
          <option value="User">Users &amp; Auth</option>
          <option value="Tournament">Tournaments</option>
          <option value="Campaign">Campaigns</option>
          <option value="Notice">Notices</option>
          <option value="MediaAsset">Media Library</option>
        </select>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF9F6] text-[#5B6470] uppercase text-[10.5px]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EFEA]">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 whitespace-nowrap text-[#5B6470]">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#0B1210]">
                    {log.actorEmail || 'system'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-[#F5F4EF] font-mono text-[11px] font-semibold">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#5B6470]">{log.entityType}</td>
                  <td className="px-4 py-3 text-[#1F2937]">{log.summary || '—'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#5B6470]">
                    No audit log entries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
