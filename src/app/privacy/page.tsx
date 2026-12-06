import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'Privacy Policy | Aurium Sports',
  description:
    'Privacy Policy for Aurium Sports (The Aurium Academy / Aurium Academy Pvt. Ltd.) covering website enquiries, youth academy registrations, cookies, and connected social media integrations.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="flex flex-col w-full pb-24 bg-chalk text-ink">
      <section className="bg-ink text-chalk py-16 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-3">
          <span className="eyebrow text-gold">Legal &amp; Compliance</span>
          <h1 className="display text-4xl sm:text-5xl uppercase text-white">
            Privacy Policy
          </h1>
          <p className="text-xs font-mono text-chalk/70">
            Effective Date: December 6, 2026 · Entity: {site.legalName} ({site.name})
          </p>
        </div>
      </section>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8 text-sm leading-relaxed text-ink/85 font-sans">
        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">1. Who We Are</h2>
          <p>
            <strong>{site.name}</strong> ({site.academyName}), operated by{' '}
            <strong>{site.legalName}</strong>, headquartered at {site.address}, is
            committed to protecting the privacy of parents, youth athletes, partner
            schools, coaches, and visitors using{' '}
            <a href={site.url} className="underline font-semibold">
              {site.url}
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            2. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Enquiry &amp; Registration Details:</strong> Parent/guardian
              name, phone/WhatsApp number, email address, player age group, preferred
              training hub, and school/organisation details submitted via our website
              forms.
            </li>
            <li>
              <strong>Analytics &amp; Performance Data:</strong> Aggregated,
              anonymized website usage metrics via Google Analytics 4 (with IP
              anonymization enabled and ad personalization signals disabled).
            </li>
            <li>
              <strong>Authorized Social Media Platform Integrations (Admin Only):</strong>{' '}
              When authorized administrators connect official Aurium Sports accounts
              (Facebook, Instagram, TikTok, YouTube, LinkedIn, Google Business Profile,
              and Google Drive), OAuth tokens are stored encrypted at rest using
              AES-256-GCM solely for publishing official brand content and reading
              aggregated post analytics.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            3. How We Use Information
          </h2>
          <p>
            We use submitted contact details strictly to coordinate football academy
            trials, school PE/ECA partnerships, holiday camps, tournament
            registrations, and child safeguarding communications. We never sell or
            rent personal data to third parties.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            4. Children&apos;s Privacy &amp; Safeguarding
          </h2>
          <p>
            All youth player registrations for children under 16 must be submitted by
            a parent or legal guardian. For our full safeguarding framework, see our{' '}
            <Link href="/safeguarding" className="underline font-semibold">
              Child Safeguarding Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            5. Data Retention &amp; Deletion Requests
          </h2>
          <p>
            You may request access, correction, or permanent deletion of your data at
            any time by following the instructions on our{' '}
            <Link href="/data-deletion" className="underline font-semibold">
              User Data Deletion page
            </Link>{' '}
            or emailing{' '}
            <a href={`mailto:${site.email}`} className="underline font-semibold">
              {site.email}
            </a>{' '}
            / {site.secondaryEmail} or calling {site.phone}.
          </p>
        </section>
      </article>
    </div>
  );
}
