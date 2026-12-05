import Link from 'next/link';
import { Globe, LayoutGrid, Bell, Trophy } from 'lucide-react';

export default function AdminWebsiteManagementPage() {
  const cards = [
    { title: 'Featured International Tournaments', desc: 'Control which tournaments appear publicly on /tournaments.', href: '/admin/tournaments/calendar', icon: Trophy },
    { title: 'Homepage Banners, Cards & Popups', desc: 'Manage Placement Slots A–I with live desktop/mobile previews.', href: '/admin/placements', icon: LayoutGrid },
    { title: 'Official Notices & Notice Strip', desc: 'Publish announcements to /announcements and the global top strip.', href: '/admin/notices', icon: Bell },
    { title: 'View Live Public Website', desc: 'Open auriumsports.com in a new tab to inspect live placements.', href: '/', icon: Globe },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B58500]">Website Management</p>
        <h1 className="text-2xl font-extrabold text-[#0B1210] mt-1">Public Website Controls</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.title} href={c.href} className="bg-white rounded-xl border border-[#E5E3DB] p-5 hover:border-[#0B1210] transition flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#FEF8DF] text-[#8A6500] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#0B1210]">{c.title}</div>
                <p className="text-xs text-[#5B6470] mt-1">{c.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
