import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { parentGuides } from '@/data/guides';
import { site } from '@/data/site';
import { getBreadcrumbSchema, getWebPageSchema } from '@/lib/schema';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: {
    absolute:
      'Youth Football Parent Guides & Resources in Nepal | Aurium Sports',
  },
  description:
    'Expert guides for Nepal parents, players, and schools on choosing a youth football academy in Kathmandu, Lalitpur & Bhaktapur, sports for mental health (B.U.S.T.), and international tournaments like the Dana Cup and Norway Cup.',
  alternates: { canonical: '/guides' },
  openGraph: {
    title: 'Youth Football Parent Guides & Resources in Nepal | Aurium Sports',
    description:
      'Read verified guides from Aurium Sports on Kathmandu Valley football academies, youth mental health through sports, and international tournament pathways.',
    url: `${site.url}/guides`,
    siteName: site.name,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/images/academy.jpg',
        width: 1200,
        height: 630,
        alt: 'Aurium Sports Youth Football Parent Guides in Nepal',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Youth Football Parent Guides & Resources in Nepal | Aurium Sports',
    description:
      'Guides on youth football academies in Kathmandu Valley, mental health in sports, and international tournaments.',
    images: ['/images/academy.jpg'],
  },
};

export default function GuidesIndexPage() {
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Guides', path: '/guides' },
  ]);

  const webPageSchema = getWebPageSchema({
    title: 'Youth Football Parent Guides & Resources in Nepal | Aurium Sports',
    description:
      'Authoritative parent and school guides on youth football development in Kathmandu, Lalitpur, Bhaktapur, and Nepal.',
    path: '/guides',
    type: 'CollectionPage',
  });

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

      {/* Hero */}
      <section className="bg-ink text-chalk py-16 md:py-24 border-b border-white/10 grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <span className="eyebrow text-gold">
            Aurium Knowledge Hub • Nepal Football Guides
          </span>
          <h1 className="display text-4xl sm:text-6xl uppercase text-white max-w-4xl leading-[0.95]">
            Parent &amp; Player{' '}
            <span className="accent font-serif italic text-gold normal-case">
              Guides.
            </span>
          </h1>
          <p className="text-chalk/80 font-sans text-base max-w-2xl leading-relaxed">
            Practical, research-grounded articles for parents, young footballers, and school leaders across Kathmandu, Lalitpur, Bhaktapur, and Nepal.
          </p>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-20 bg-chalk text-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {parentGuides.map((guide) => (
              <article
                key={guide.slug}
                className="bg-white rounded-3xl overflow-hidden border border-ink/10 shadow-sm hover:border-gold transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-ink-2">
                    <Image
                      src={guide.image}
                      alt={guide.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-7 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono text-gold-deep font-bold uppercase tracking-wider">
                      <span>{guide.category}</span>
                      <span className="inline-flex items-center gap-1 text-muted font-normal">
                        <Clock size={12} /> {guide.readingTime}
                      </span>
                    </div>
                    <h2 className="display text-2xl uppercase text-ink leading-tight">
                      <Link
                        href={`/guides/${guide.slug}`}
                        className="hover:text-gold-deep transition-colors"
                      >
                        {guide.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted font-sans leading-relaxed">
                      {guide.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-7 pb-7 pt-2">
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink hover:text-gold-deep transition-colors"
                  >
                    <BookOpen size={14} /> Read Full Guide{' '}
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
