import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/data/site';
import { trainingLocations, trainingSchedule } from '@/data/schedule';
import {
  localLandingList,
  type LocalLandingConfig,
} from '@/data/local-landing';
import {
  getBreadcrumbSchema,
  getCourseSchema,
  getFAQSchema,
  getWebPageSchema,
} from '@/lib/schema';
import { LocalLandingCta } from './LocalLandingCta';
import {
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowRight,
  Phone,
  Mail,
  ExternalLink,
} from 'lucide-react';

export function LocalLandingPage({ config }: { config: LocalLandingConfig }) {
  const matchedLocations = trainingLocations.filter((loc) =>
    config.locationSlugs.includes(loc.slug)
  );
  const matchedSlots = trainingSchedule.filter((slot) =>
    config.locationSlugs.includes(slot.locationSlug)
  );

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: config.schemaName, path: config.route },
  ]);

  const webPageSchema = getWebPageSchema({
    title: config.seoTitle,
    description: config.seoDescription,
    path: config.route,
  });

  const offeringSchema =
    config.schemaType === 'Course'
      ? getCourseSchema({
          name: config.schemaName,
          description: config.seoDescription,
          path: config.route,
        })
      : {
          '@context': 'https://schema.org',
          '@type': 'Service',
          '@id': `${site.url}${config.route}#service`,
          name: config.schemaName,
          description: config.seoDescription,
          url: `${site.url}${config.route}`,
          provider: { '@id': `${site.url}/#organization` },
          areaServed: [
            { '@type': 'City', name: 'Kathmandu' },
            { '@type': 'City', name: 'Lalitpur' },
            { '@type': 'City', name: 'Bhaktapur' },
            { '@type': 'Country', name: 'Nepal' },
          ],
        };

  const faqSchema = getFAQSchema(config.faqs);

  const siblingPages = localLandingList.filter((p) => p.slug !== config.slug);

  return (
    <div className="flex flex-col w-full pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offeringSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Editorial Hero */}
      <section className="bg-ink text-chalk relative grain overflow-hidden py-16 md:py-24 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-chalk/60 mb-6 font-sans"
          >
            <Link href="/" className="hover:text-gold transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gold font-medium">{config.eyebrow}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="eyebrow text-gold">{config.eyebrow}</span>
              <h1 className="display text-4xl sm:text-6xl uppercase text-white leading-[0.95]">
                {config.h1}{' '}
                <span className="accent font-serif italic text-gold normal-case">
                  {config.accentWord}
                </span>
              </h1>
              <p className="text-chalk/85 font-sans text-base leading-relaxed max-w-2xl">
                {config.subtitle}
              </p>

              <div className="pt-2">
                <LocalLandingCta
                  enquiryKind={config.enquiryKind}
                  enquiryOption={config.enquiryOption}
                  whatsappText={config.whatsappText}
                  pageSlug={config.slug}
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-chalk/70 font-sans border-t border-white/10">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-gold shrink-0" />
                  {config.coordinatesLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone size={14} className="text-gold shrink-0" />
                  {site.phone}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-ink-2">
                <Image
                  src={config.heroImage}
                  alt={config.heroImageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Grid */}
      <section className="py-20 bg-chalk text-ink border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="eyebrow text-gold-deep">
              Verified Aurium Sports Standards
            </span>
            <h2 className="display text-3xl sm:text-5xl uppercase tracking-tight text-ink">
              {config.highlightsTitle}
            </h2>
            <p className="text-sm sm:text-base text-muted font-sans leading-relaxed">
              {config.curriculumNote}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {config.highlights.map((item, index) => (
              <div
                key={item.title}
                className="p-7 rounded-3xl bg-white border border-ink/10 shadow-sm space-y-3"
              >
                <span className="font-mono text-xs font-bold text-gold-deep block">
                  0{index + 1}
                </span>
                <h3 className="display text-2xl uppercase tracking-tight text-ink">
                  {item.title}
                </h3>
                <p className="text-sm text-muted font-sans leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Hubs & Embedded Google Map */}
      <section className="py-20 bg-white text-ink border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="eyebrow text-gold-deep">
                  Verified Locations &amp; Coordinates
                </span>
                <h2 className="display text-3xl sm:text-4xl uppercase tracking-tight text-ink mt-2">
                  Training Grounds &amp; Contact Desk
                </h2>
              </div>

              <div className="space-y-4">
                {matchedLocations.map((loc) => (
                  <div
                    key={loc.id}
                    className="p-6 rounded-2xl bg-chalk border border-ink/10 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-gold-deep font-bold">
                          {loc.city}, Bagmati Province
                        </span>
                        <h3 className="display text-2xl uppercase text-ink">
                          <Link
                            href={`/locations/${loc.slug}`}
                            className="hover:text-gold-deep transition-colors"
                          >
                            {loc.name}
                          </Link>
                        </h3>
                      </div>
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(loc.mapQuery)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-gold-deep hover:underline shrink-0"
                      >
                        Directions <ExternalLink size={12} />
                      </a>
                    </div>
                    <p className="text-xs text-muted font-sans leading-relaxed">
                      {loc.address} (GPS: {loc.geo.latitude.toFixed(4)},{' '}
                      {loc.geo.longitude.toFixed(4)})
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {loc.facilityFeatures.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-1.5 text-xs text-ink/85 font-sans"
                        >
                          <CheckCircle2
                            size={14}
                            className="text-gold-deep shrink-0 mt-0.5"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Standardized NAP Block */}
              <div className="p-5 rounded-2xl bg-ink text-chalk space-y-2 text-xs font-sans">
                <div className="font-mono uppercase tracking-widest text-[10px] text-gold font-bold">
                  Official HQ &amp; Admissions Desk ({site.legalName})
                </div>
                <p className="text-chalk/85">{site.address}</p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={`tel:${site.phone}`}
                    className="inline-flex items-center gap-1.5 text-gold font-bold hover:underline"
                  >
                    <Phone size={13} /> {site.phone}
                  </a>
                  <a
                    href={`mailto:${site.email}`}
                    className="inline-flex items-center gap-1.5 text-chalk/85 hover:text-gold"
                  >
                    <Mail size={13} /> {site.email}
                  </a>
                  <a
                    href={`mailto:${site.secondaryEmail}`}
                    className="inline-flex items-center gap-1.5 text-chalk/70 hover:text-gold"
                  >
                    <Mail size={13} /> {site.secondaryEmail}
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="rounded-3xl overflow-hidden border border-ink/15 shadow-md bg-chalk aspect-[4/3]">
                <iframe
                  title={config.mapLabel}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(config.mapQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <p className="text-xs text-muted font-sans">
                Map pin: <strong className="text-ink">{config.mapLabel}</strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Hub Schedule */}
      {matchedSlots.length > 0 && (
        <section className="py-20 bg-chalk text-ink border-b border-ink/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="eyebrow text-gold-deep">
                  Active Weekly Training Cohorts
                </span>
                <h2 className="display text-3xl sm:text-5xl uppercase tracking-tight text-ink mt-2">
                  Hub Schedule &amp; Age Groups
                </h2>
              </div>
              <Link
                href="/schedule"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ink hover:text-gold-deep"
              >
                Full Kathmandu Valley Schedule <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchedSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="p-6 rounded-3xl bg-white border border-ink/10 flex flex-col justify-between space-y-4 shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-ink text-gold font-mono text-[10px] font-bold uppercase tracking-wider">
                        {slot.ageGroup}
                      </span>
                      <span className="text-[11px] font-mono text-muted">
                        {slot.sessionType}
                      </span>
                    </div>
                    <h3 className="display text-xl uppercase text-ink">
                      {slot.venueName}
                    </h3>
                    <div className="space-y-1.5 text-xs text-ink/85 font-sans">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gold-deep shrink-0" />
                        <span>{slot.days.join(', ')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-gold-deep shrink-0" />
                        <span>{slot.timing}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-gold-deep shrink-0" />
                        <span>{slot.address}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted font-sans leading-relaxed pt-1">
                      {slot.focus}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Parent FAQs */}
      <section className="py-20 bg-white text-ink border-b border-ink/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="eyebrow text-gold-deep justify-center">
              Frequently Asked Questions
            </span>
            <h2 className="display text-3xl sm:text-5xl uppercase tracking-tight text-ink">
              Parent &amp; School Questions Answered
            </h2>
          </div>

          <div className="space-y-4">
            {config.faqs.map((faq) => (
              <div
                key={faq.question}
                className="p-6 rounded-2xl bg-chalk border border-ink/10 space-y-2"
              >
                <h3 className="display text-xl uppercase tracking-tight text-ink">
                  {faq.question}
                </h3>
                <p className="text-sm text-muted font-sans leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>

          <div className="p-8 rounded-3xl bg-ink text-chalk flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="eyebrow text-gold">Ready to Start?</span>
              <h3 className="display text-2xl sm:text-3xl uppercase text-white">
                Book Your Free Trial Session Today
              </h3>
              <p className="text-xs sm:text-sm text-chalk/75 font-sans">
                Speak directly with our coaching desk on WhatsApp or reserve a slot online.
              </p>
            </div>
            <LocalLandingCta
              enquiryKind={config.enquiryKind}
              enquiryOption={config.enquiryOption}
              whatsappText={config.whatsappText}
              pageSlug={`${config.slug}_bottom`}
            />
          </div>
        </div>
      </section>

      {/* Internal Cross-Linking to Other Local Hubs & Guides */}
      <section className="py-16 bg-chalk text-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="eyebrow text-gold-deep">
                Explore Aurium Across Nepal
              </span>
              <h2 className="display text-2xl sm:text-3xl uppercase text-ink mt-1">
                Other Hubs &amp; Specialised Pathways
              </h2>
            </div>
            <Link
              href="/guides"
              className="text-xs font-bold text-ink hover:text-gold-deep inline-flex items-center gap-1"
            >
              Read Parent Guides <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {siblingPages.map((p) => (
              <Link
                key={p.slug}
                href={p.route}
                className="p-5 rounded-2xl bg-white border border-ink/10 hover:border-gold transition-colors space-y-1.5"
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-gold-deep font-bold">
                  {p.eyebrow.split('•')[0].trim()}
                </div>
                <div className="display text-lg uppercase text-ink leading-tight">
                  {p.h1} {p.accentWord}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
