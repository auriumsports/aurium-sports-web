import type { Metadata } from 'next';
import Link from 'next/link';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'Terms of Service | Aurium Sports',
  description:
    'Terms of Service governing use of Aurium Sports (The Aurium Academy / Aurium Academy Pvt. Ltd.) websites, training enquiries, tournaments, and digital services.',
  alternates: { canonical: '/terms' },
};

export default function TermsOfServicePage() {
  return (
    <div className="flex flex-col w-full pb-24 bg-chalk text-ink">
      <section className="bg-ink text-chalk py-16 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-3">
          <span className="eyebrow text-gold">Legal &amp; Compliance</span>
          <h1 className="display text-4xl sm:text-5xl uppercase text-white">
            Terms of Service
          </h1>
          <p className="text-xs font-mono text-chalk/70">
            Effective Date: December 6, 2026 · Entity: {site.legalName} ({site.name})
          </p>
        </div>
      </section>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8 text-sm leading-relaxed text-ink/85 font-sans">
        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using{' '}
            <a href={site.url} className="underline font-semibold">
              {site.url}
            </a>{' '}
            or submitting enquiries to <strong>{site.name}</strong> ({site.legalName}),
            you agree to these Terms of Service and our{' '}
            <Link href="/privacy" className="underline font-semibold">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            2. Academy Programmes, Camps &amp; Tournaments
          </h2>
          <p>
            Schedules, venue timings, and fee structures displayed on this website
            are subject to seasonal term updates. Enrollment is confirmed only after
            parent/guardian registration, medical/safety acknowledgment, and official
            confirmation from our admissions desk ({site.phone} / {site.email}).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            3. Intellectual Property
          </h2>
          <p>
            All logos, brand graphics, coaching curriculum descriptions (including
            the B.U.S.T. framework), photography, and written guides published on
            this site belong to {site.legalName} unless otherwise credited, and may
            not be reproduced commercially without written permission.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            4. Third-Party Platform Integrations
          </h2>
          <p>
            Authorized administrators may connect official {site.name} social media
            and Google Workspace accounts in compliance with each platform&apos;s
            developer terms (Meta, Google/YouTube, TikTok, LinkedIn).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            5. Governing Law &amp; Contact
          </h2>
          <p>
            These terms are governed by the laws of Nepal. For questions, contact{' '}
            {site.legalName}, {site.address}, Phone: {site.phone}, Email:{' '}
            <a href={`mailto:${site.email}`} className="underline font-semibold">
              {site.email}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
