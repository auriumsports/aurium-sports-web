import type { Metadata } from 'next';
import { SchoolsCrmWorkspace } from '@/components/admin/schools-crm/SchoolsCrmWorkspace';

export const metadata: Metadata = {
  title: 'Nepal Schools CRM & Email Hub | Aurium Sports Admin',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminSchoolsCrmPage() {
  return <SchoolsCrmWorkspace />;
}
