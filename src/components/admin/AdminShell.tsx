'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Activity,
  Trophy,
  Calendar,
  Upload,
  Search,
  ShieldCheck,
  Megaphone,
  PlusCircle,
  LayoutGrid,
  Bell,
  Image as ImageIcon,
  Globe,
  Users,
  FileCheck2,
  ClipboardList,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
  ExternalLink,
  AlertTriangle,
  School,
} from 'lucide-react';
import type { SessionUser } from '@/lib/cms/auth';

interface NavGroup {
  label: string;
  items: Array<{
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    permission?: string;
    phaseTag?: string;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Main Dashboard',
    items: [
      { title: 'Overview', href: '/admin', icon: LayoutDashboard },
      { title: 'Activity Log', href: '/admin/audit-logs', icon: Activity, permission: 'audit:view' },
    ],
  },
  {
    label: 'School Outreach & CRM',
    items: [
      { title: 'Nepal Schools CRM (28,840)', href: '/admin/schools-crm', icon: School },
      { title: 'Autonomous Marketing (AME)', href: '/admin/ame', icon: Megaphone },
    ],
  },
  {
    label: 'Tournament Intelligence',
    items: [
      { title: 'Tournament Database', href: '/admin/tournaments', icon: Trophy, permission: 'tournaments:view' },
      { title: 'Interactive Calendar (Private)', href: '/admin/tournaments/calendar', icon: Calendar, permission: 'tournaments:view' },
      { title: 'Import Excel (.xlsx)', href: '/admin/tournaments/import', icon: Upload, permission: 'tournaments:import' },
      { title: 'Fetch & Research', href: '/admin/tournaments/research', icon: Search, permission: 'tournaments:research' },
      { title: 'Pending Verification', href: '/admin/tournaments/verification', icon: ShieldCheck, permission: 'tournaments:verify' },
    ],
  },
  {
    label: 'Marketing & Advertising',
    items: [
      { title: 'Campaign Dashboard', href: '/admin/campaigns', icon: Megaphone, permission: 'campaigns:view' },
      { title: 'Create Advertisement', href: '/admin/campaigns/new', icon: PlusCircle, permission: 'campaigns:edit' },
      { title: 'Placement Manager', href: '/admin/placements', icon: LayoutGrid, permission: 'placements:manage' },
      { title: 'Campaign Analytics', href: '/admin/analytics', icon: Activity, permission: 'analytics:view' },
    ],
  },
  {
    label: 'Notices & Announcements',
    items: [
      { title: 'All Notices', href: '/admin/notices', icon: Bell, permission: 'notices:view' },
      { title: 'Create Notice', href: '/admin/notices/new', icon: PlusCircle, permission: 'notices:edit' },
    ],
  },
  {
    label: 'Media & Website',
    items: [
      { title: 'Shared Media Library', href: '/admin/media', icon: ImageIcon, permission: 'media:view' },
      { title: 'Website Management', href: '/admin/website', icon: Globe, permission: 'website:manage' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { title: 'Users & Roles', href: '/admin/users', icon: Users, permission: 'users:manage' },
      { title: 'Publishing Approvals', href: '/admin/approvals', icon: FileCheck2, permission: 'approvals:review' },
      { title: 'Audit Logs', href: '/admin/audit-logs', icon: ClipboardList, permission: 'audit:view' },
      { title: 'General Settings', href: '/admin/settings', icon: Settings, permission: 'settings:manage' },
    ],
  },
];

export interface AdminContextValue {
  user: SessionUser | null;
  system: {
    databaseConfigured: boolean;
    storageConfigured: boolean;
    searchProvider: string;
  };
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [system, setSystem] = useState({
    databaseConfigured: true,
    storageConfigured: true,
    searchProvider: 'none',
  });

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const res = await fetch('/api/admin/auth/me', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        setSystem(data.system || { databaseConfigured: false, storageConfigured: false, searchProvider: 'none' });
        setUser(data.user || null);
        if (!data.authenticated && !isLoginPage) {
          router.replace('/admin/login');
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSession();
    return () => {
      active = false;
    };
  }, [isLoginPage, router]);

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    setUser(null);
    router.replace('/admin/login');
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  const canSee = (perm?: string) => {
    if (!perm) return true;
    if (!user) return false;
    return user.permissions.includes(perm);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F4EF] text-[#0B1210]">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Collapsible Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#0B1210] text-white flex flex-col border-r border-white/10 transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[264px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FBC108]" />
              <div>
                <div className="font-bold text-sm tracking-wide uppercase text-white leading-none">
                  Aurium Sports
                </div>
                <div className="text-[10px] tracking-[0.16em] uppercase text-[#FBC108] mt-0.5">
                  Admin CMS
                </div>
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex w-8 h-8 rounded-lg items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((i) => canSee(i.permission));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label}>
                {!collapsed && (
                  <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">
                    {group.label}
                  </div>
                )}
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={`${group.label}-${item.href}-${item.title}`}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        title={collapsed ? item.title : undefined}
                        className={`flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13px] font-medium transition ${
                          active
                            ? 'bg-[#FBC108] text-[#0B1210] font-semibold'
                            : 'text-white/75 hover:text-white hover:bg-white/8'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.title}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 shrink-0">
          {user && !collapsed && (
            <div className="mb-2.5 px-2">
              <div className="text-xs font-semibold text-white truncate">{user.name}</div>
              <div className="text-[11px] text-[#FBC108] truncate">
                {user.roles.map((r) => r.replace(/_/g, ' ')).join(' · ')}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-semibold text-white/85 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-[#E5E3DB] px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5E3DB] text-[#0B1210]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#5B6470]">
              Aurium Sports Digital Operations
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F5F4EF] text-[#1F2937] border border-[#E5E3DB]">
              Timezone: Asia/Kathmandu (NPT)
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#D4D1C7] bg-white hover:bg-[#F5F4EF] text-[#0B1210] transition"
            >
              <span>View Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Infrastructure Setup Banner when Supabase env vars aren't added yet */}
        {!loading && (!system.databaseConfigured || !system.storageConfigured) && (
          <div className="mx-4 lg:mx-8 mt-4 p-4 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div className="text-xs text-[#78350F] space-y-1">
              <div className="font-bold text-sm">Supabase Connection Pending</div>
              <p>
                {!system.databaseConfigured && (
                  <>Add <code className="px-1 py-0.5 bg-white/70 rounded font-mono">DATABASE_URL</code>, <code className="px-1 py-0.5 bg-white/70 rounded font-mono">DIRECT_URL</code>, and <code className="px-1 py-0.5 bg-white/70 rounded font-mono">AUTH_SESSION_SECRET</code> to <code className="font-mono">.env.local</code> (and Vercel), then run <code className="px-1 py-0.5 bg-white/70 rounded font-mono">npx prisma db push && npx prisma db seed</code>. </>
                )}
                {!system.storageConfigured && (
                  <>Configure <code className="px-1 py-0.5 bg-white/70 rounded font-mono">NEXT_PUBLIC_SUPABASE_URL</code> &amp; <code className="px-1 py-0.5 bg-white/70 rounded font-mono">SUPABASE_SERVICE_ROLE_KEY</code> for Media Library uploads.</>
                )}
              </p>
            </div>
          </div>
        )}

        <div className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto">
          {loading ? (
            <div className="py-24 text-center text-sm text-[#5B6470]">
              Loading Aurium Sports Admin Portal...
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
