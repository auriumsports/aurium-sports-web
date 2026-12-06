import type { Metadata } from 'next';
import { AmeDashboard } from '@/components/admin/ame/AmeDashboard';

export const metadata: Metadata = {
  title: 'Autonomous Marketing Engine (AME) | Aurium Sports Admin',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminAmePage() {
  return <AmeDashboard />;
}
