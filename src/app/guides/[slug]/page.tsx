import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { parentGuides, getParentGuide } from '@/data/guides';
import { site } from '@/data/site';
import {
  getArticleSchema,
  getBreadcrumbSchema,
  getFAQSchema,
  getWebPageSchema,
} from '@/lib/schema';
import { LocalLandingCta } from '@/components/LocalLandingCta';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';

export async function generateStaticParams() {
  return parentGuides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getParentGuide(slug);
  if (!guide) return { title: 'Guide Not Found | Aurium Sports' };

  return {
    title: { absolute: guide.seoTitle },
    description: guide.seoDescription,
    keywords: guide.keywords,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      title: guide.seoTitle,
      description: guide.seoDescription,
      url: `${site.url}/guides/${guide.slug}`,
      siteName: site.name,
      locale: 'en_US',
      type: 'article',
      publishedTime: guide.datePublished,
      modifiedTime: guide.dateModified,
      images: [
        {
          url: guide.image,
          width: 1200,
          height: 630,
          alt: guide.imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.seoTitle,
      description: guide.seoDescription,
      images: [guide.image],
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getParentGuide(slug);
  if (!guide) notFound();

  const path = `/guides/${guide.slug}`;

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
    { name: guide.title, path },
  ]);

  const webPageSchema = getWebPageSchema({
    title: guide.seoTitle,
    description: guide.seoDescription,
    path,
  });

  const articleSchema = getArticleSchema({
    headline: guide.title,
    description: guide.seoDescription,
    path,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    image: guide.image,
    keywords: guide.keywords,
  });

  const faqSchema = getFAQSchema(guide.faqs);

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Breadcrumb Bar */}
      <div className="bg-ink text-chalk border-b border-white/10 py-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-chalk/70 hover:text-gold transition-colors font-medium"
          >
            <ArrowLeft size={14} /> Back to All Parent Guides
          </Link>
          <span className="inline-flex items-center gap-1 text-gold font-mono text-[11px] uppercase">
            <Clock size={12} /> {guide.readingTime}
          </span>
        </div>
      </div>

      {/* Article Header */}
      <header className="bg-ink text-chalk py-14 md:py-20 border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <span className="eyebrow text-gold">{guide.category}</span>
          <h1 className="display text-4xl sm:text-5xl uppercase text-white leading-[1.02]">
            {guide.title}
          </h1>
          <p className="text-chalk/80 font-sans text-base leading-relaxed">
            {guide.excerpt}
          </p>
          <div className="text-xs text-chalk/60 font-mono">
            Published by Aurium Sports (Founder &amp; Sports Director: Diwas Agasti) • Updated {guide.dateModified}
          </div>
          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden border border-white/15 bg-ink-2 mt-4">
            <Image
              src={guide.image}
              alt={guide.imageAlt}
              fill
              sizes="(max-width: 900px) 100vw, 850px"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </header>

      {/* Article Body */}
      <article className="py-16 bg-chalk text-ink">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
          {guide.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="display text-2xl sm:text-3xl uppercase text-ink">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p
                  key={p}
                  className="text-sm sm:text-base text-ink/85 font-sans leading-relaxed"
                >
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2.5 pt-2">
                  {section.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 text-sm text-ink/85 font-sans bg-white p-4 rounded-2xl border border-ink/10"
                    >
                      <CheckCircle2
                        size={17}
                        className="text-gold-deep shrink-0 mt-0.5"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Related Links */}
          <section className="p-7 rounded-3xl bg-white border border-ink/10 space-y-4">
            <h2 className="display text-2xl uppercase text-ink">
              Explore Related Aurium Sports Pages
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {guide.relatedLinks.map((rl) => (
                <Link
                  key={rl.href}
                  href={rl.href}
                  className="flex items-center justify-between p-4 rounded-2xl bg-chalk border border-ink/10 hover:border-gold text-xs font-bold text-ink hover:text-gold-deep transition-colors"
                >
                  <span>{rl.label}</span>
                  <ArrowRight size={14} />
                </Link>
              ))}
            </div>
          </section>

          {/* Article FAQs */}
          <section className="space-y-4">
            <h2 className="display text-2xl sm:text-3xl uppercase text-ink">
              Frequently Asked Questions
            </h2>
            {guide.faqs.map((faq) => (
              <div
                key={faq.question}
                className="p-6 rounded-2xl bg-white border border-ink/10 space-y-2"
              >
                <h3 className="display text-xl uppercase text-ink">
                  {faq.question}
                </h3>
                <p className="text-sm text-muted font-sans leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </section>

          {/* Trial CTA */}
          <div className="p-8 rounded-3xl bg-ink text-chalk flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="eyebrow text-gold">Experience Aurium Sports</span>
              <h2 className="display text-2xl sm:text-3xl uppercase text-white">
                Book a Trial Session Across Kathmandu Valley
              </h2>
              <p className="text-xs sm:text-sm text-chalk/75 font-sans">
                Ages 3–16 across Kathmandu, Lalitpur, and Bhaktapur.
              </p>
            </div>
            <LocalLandingCta
              enquiryKind="register"
              enquiryOption={`Guide Reader Trial — ${guide.category}`}
              whatsappText={`Hi Aurium Sports, I just read your guide "${guide.title}" and would like to book a trial session.`}
              pageSlug={`guide_${guide.slug}`}
            />
          </div>
        </div>
      </article>
    </div>
  );
}
