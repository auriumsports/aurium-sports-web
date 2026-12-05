'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import Link from 'next/link';
import { Upload, FileSpreadsheet, CheckCircle2 } from 'lucide-react';

interface SheetPreview {
  sheetName: string;
  rowCount: number;
  columns: string[];
}

export default function AdminTournamentImportPage() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [sheets, setSheets] = useState<SheetPreview[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const parsed: SheetPreview[] = wb.SheetNames.map((name) => {
        const ws = wb.Sheets[name];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
        const cols = rows.length > 0 ? Object.keys(rows[0]).slice(0, 8) : [];
        return { sheetName: name, rowCount: rows.length, columns: cols };
      });
      setFileName(file.name);
      setSheets(parsed);
    } catch {
      setError('Unable to parse workbook. Please upload a valid .xlsx file.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
          Tournament Intelligence · Excel Importer
        </p>
        <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">
          Import Tournament Database (.xlsx)
        </h1>
        <p className="text-sm text-[#5B6470] mt-1">
          All 167 verified tournaments from <code className="font-mono text-xs">AURIUM_GLOBAL_YOUTH_TOURNAMENT_DATABASE_2026_2030.xlsx</code> are already preloaded in your private{' '}
          <Link href="/admin/tournaments/calendar" className="underline font-bold text-[#134E3A]">
            Interactive Calendar
          </Link>
          . Upload any updated workbook below to inspect sheets &amp; verify rows before syncing.
        </p>
      </div>

      {error && <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

      <div className="bg-white rounded-xl border-2 border-dashed border-[#D4D1C7] p-8 text-center space-y-3">
        <FileSpreadsheet className="w-9 h-9 text-[#134E3A] mx-auto" />
        <div className="text-sm font-bold text-[#0B1210]">Upload Aurium Tournament Workbook (.xlsx)</div>
        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1210] text-[#FBC108] text-xs font-bold cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>Choose .xlsx File</span>
          <input type="file" accept=".xlsx,.xls" onChange={handleFile} className="hidden" />
        </label>
      </div>

      {fileName && (
        <div className="bg-white rounded-xl border border-[#E5E3DB] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#134E3A]">
            <CheckCircle2 className="w-4 h-4" />
            <span>Parsed {fileName} ({sheets.length} sheets detected)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sheets.map((s) => (
              <div key={s.sheetName} className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#E5E3DB] text-xs">
                <div className="flex items-center justify-between font-bold text-[#0B1210]">
                  <span>{s.sheetName}</span>
                  <span className="text-[#134E3A]">{s.rowCount} rows</span>
                </div>
                {s.columns.length > 0 && (
                  <div className="text-[10.5px] text-[#5B6470] mt-1 truncate">
                    Columns: {s.columns.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
