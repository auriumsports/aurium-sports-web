import type { Metadata } from 'next';
import { site } from '@/data/site';

export const metadata: Metadata = {
  title: 'User Data Deletion Instructions | Aurium Sports',
  description:
    'How to request deletion of your personal data or revoke connected social media permissions from Aurium Sports (Aurium Academy Pvt. Ltd.).',
  alternates: { canonical: '/data-deletion' },
};

export default function DataDeletionPage() {
  return (
    <div className="flex flex-col w-full pb-24 bg-chalk text-ink">
      <section className="bg-ink text-chalk py-16 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-3">
          <span className="eyebrow text-gold">Privacy &amp; Platform Compliance</span>
          <h1 className="display text-4xl sm:text-5xl uppercase text-white">
            User Data Deletion Instructions
          </h1>
          <p className="text-xs font-mono text-chalk/70">
            Entity: {site.legalName} ({site.name}) · Meta, Google, TikTok &amp; LinkedIn Compliance
          </p>
        </div>
      </section>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8 text-sm leading-relaxed text-ink/85 font-sans">
        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            1. Requesting Deletion of Website Enquiry or Registration Data
          </h2>
          <p>
            If you have submitted an academy registration, school partnership
            enquiry, or contact message on <strong>{site.url}</strong> and would
            like your personal data permanently removed from our records, please
            email{' '}
            <a href={`mailto:${site.email}`} className="underline font-semibold">
              {site.email}
            </a>{' '}
            (or{' '}
            <a
              href={`mailto:${site.secondaryEmail}`}
              className="underline font-semibold"
            >
              {site.secondaryEmail}
            </a>
            ) with the subject line <strong>&ldquo;Data Deletion Request&rdquo;</strong>{' '}
            and include the name, phone number, or email address used in your
            submission.
          </p>
          <p>
            Our Data &amp; Safeguarding Coordinator will verify your request and
            permanently erase all associated records within{' '}
            <strong>7 business days</strong>, sending you a written confirmation.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display text-2xl uppercase text-ink">
            2. Disconnecting Authorized Social Media Accounts (Meta / Google / TikTok / LinkedIn)
          </h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Sign in to the Aurium Sports Admin Portal at{' '}
              <code>{site.url}/admin</code> and click <strong>Disconnect</strong>{' '}
              on any connected platform to immediately purge its encrypted OAuth
              access and refresh tokens from our database.
            </li>
            <li>
              You may also revoke permissions directly from your platform account
              settings (e.g., Facebook → Settings &amp; Privacy → Business
              Integrations → Aurium Sports → Remove).
            </li>
          </ol>
        </section>

        <section className="p-6 rounded-2xl bg-white border border-ink/10 space-y-1.5 text-xs">
          <div className="font-mono uppercase tracking-wider text-gold-deep font-bold">
            Data Protection Contact
          </div>
          <div>
            <strong>{site.legalName}</strong> ({site.name})
          </div>
          <div>{site.address}</div>
          <div>
            Phone / WhatsApp: {site.phone} · Email: {site.email} |{' '}
            {site.secondaryEmail}
          </div>
        </section>
      </article>
    </div>
  );
}
