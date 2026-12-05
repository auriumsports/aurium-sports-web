'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to sign in.');
        return;
      }
      router.replace('/admin');
    } catch {
      setError('Network error while connecting to admin authentication service.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B1210] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-white/10">
        <div className="bg-[#11241D] px-8 py-7 border-b-2 border-[#FBC108]">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FBC108] mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Aurium Sports Internal Platform</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Admin Portal Sign In
          </h1>
          <p className="text-xs text-white/70 mt-1">
            Tournament Intelligence, Advertisement Manager &amp; Notice Publishing
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#374151] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="auriumsports@gmail.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#D4D1C7] text-sm text-[#0B1210] focus:outline-none focus:border-[#0B1210]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#374151] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#D4D1C7] text-sm text-[#0B1210] focus:outline-none focus:border-[#0B1210]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg bg-[#0B1210] hover:bg-[#172821] text-[#FBC108] font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            <span>{submitting ? 'Signing In...' : 'Sign In to Admin Portal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[#5B6470] hover:text-[#0B1210] transition"
            >
              ← Return to auriumsports.com
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
