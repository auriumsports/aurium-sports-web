'use client';

import React, { useEffect, useState } from 'react';
import { Shield, UserPlus, Check } from 'lucide-react';

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  lastLoginAt: string | null;
  roles: Array<{ role: { slug: string; name: string } }>;
}

interface RoleRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  _count: { permissions: number; users: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>(['content_editor']);
  const [saving, setSaving] = useState(false);

  async function fetchUsersAndRoles() {
    const res = await fetch('/api/admin/users', { cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Unable to load users.');
      return;
    }
    setError(null);
    setUsers(data.users || []);
    setRoles(data.roles || []);
  }

  useEffect(() => {
    let active = true;
    fetch('/api/admin/users', { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setError(data.error || 'Unable to load users.');
          return;
        }
        setError(null);
        setUsers(data.users || []);
        setRoles(data.roles || []);
      })
      .catch(() => {
        if (active) setError('Unable to load users.');
      });
    return () => {
      active = false;
    };
  }, []);

  function toggleRole(slug: string) {
    setSelectedRoles((prev) =>
      prev.includes(slug) ? prev.filter((r) => r !== slug) : [...prev, slug]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, roleSlugs: selectedRoles }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to create user.');
        return;
      }
      setSuccess(`Created admin account for ${data.user.email}`);
      setName('');
      setEmail('');
      setPassword('');
      await fetchUsersAndRoles();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">
          Administration · RBAC
        </p>
        <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">
          Users, Roles &amp; Permissions
        </h1>
        <p className="text-sm text-[#5B6470] mt-1">
          All role permissions are enforced server-side on every API route and publishing action.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Admin User */}
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border border-[#E5E3DB] p-5 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 font-bold text-sm text-[#0B1210]">
            <UserPlus className="w-4 h-4 text-[#134E3A]" />
            <span>Add Administrator</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sports Director"
              className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@auriumsports.com"
              className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#374151] mb-1">
              Temporary Password (min 10 chars)
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D4D1C7] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#374151] mb-2">Assign Roles</label>
            <div className="space-y-1.5">
              {roles.map((r) => {
                const checked = selectedRoles.includes(r.slug);
                return (
                  <button
                    type="button"
                    key={r.slug}
                    onClick={() => toggleRole(r.slug)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs transition ${
                      checked
                        ? 'bg-[#0B1210] text-[#FBC108] border-[#0B1210] font-semibold'
                        : 'bg-[#FAF9F6] text-[#1F2937] border-[#E5E3DB]'
                    }`}
                  >
                    <span>{r.name}</span>
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || selectedRoles.length === 0}
            className="w-full py-2.5 rounded-lg bg-[#FBC108] hover:bg-[#E5AF00] text-[#0B1210] font-bold text-xs transition disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Admin Account'}
          </button>
        </form>

        {/* Users + Roles Lists */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-[#E5E3DB] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5E3DB] font-bold text-sm text-[#0B1210]">
              Active Administrators ({users.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAF9F6] text-[#5B6470] uppercase text-[10.5px]">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Roles</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFEA]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#0B1210]">{u.name}</div>
                        <div className="text-[#5B6470]">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <span
                              key={r.role.slug}
                              className="px-2 py-0.5 rounded bg-[#FEF8DF] text-[#8A6500] font-semibold"
                            >
                              {r.role.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            u.isActive ? 'bg-[#E8F5EE] text-[#134E3A]' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#5B6470]">
                        {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-[#5B6470]">
                        No admin accounts loaded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E3DB] p-5">
            <div className="flex items-center gap-2 font-bold text-sm text-[#0B1210] mb-3">
              <Shield className="w-4 h-4 text-[#134E3A]" />
              <span>Configured RBAC Roles ({roles.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {roles.map((r) => (
                <div key={r.id} className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#E5E3DB]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#0B1210]">{r.name}</span>
                    <span className="text-[10.5px] font-semibold text-[#134E3A]">
                      {r._count.permissions} perms
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5B6470] mt-1">{r.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
