'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { site, stats, bust, weeklyPlan } from '@/data/site';
import { useEnquiry } from '@/components/EnquiryContext';
import { PlayerProgrammesShowcase } from '@/components/PlayerProgrammesShowcase';
import { CoachingRemarksAndTestimonials } from '@/components/CoachingRemarksAndTestimonials';
import {
  Reveal,
  CountUpStat,
  PitchLinesBackdrop,
} from '@/components/MotionPrimitives';
import { buttonClass } from '@/lib/ui';
import {
  trackCtaClick,
  trackWhatsAppClick,
  trackFaqExpand,
} from '@/lib/analytics';
import {
  ArrowRight,
  MessageCircle,
  ChevronDown,
  HelpCircle,
  Globe2,
  ShieldCheck,
  HeartHandshake,
  MapPin,
  Calendar,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import type { FAQItem } from '@/lib/schema';

const PHILOSOPHY_PILLARS = [
  {
    num: '01',
    title: 'Age-Appropriate Football Development',
    text: 'Structured ball mastery, decision-making, and game intelligence tailored to every stage from Ages 3 to 16.',
  },
  {
    num: '02',
    title: 'Confidence & Self-Discipline',
    text: 'Young players learn to handle mistakes, stay composed under pressure, and show up consistently for their teammates.',
  },
  {
    num: '03',
    title: 'Teamwork & Belonging',
    text: 'Every pitch is a safe, inclusive environment where friendships are formed across schools, ages, and backgrounds.',
  },
  {
    num: '04',
    title: 'Physical & Emotional Wellbeing',
    text: 'Balanced athletic conditioning paired with mindful breathing and post-session reflection to develop the whole person.',
  },
];

const SESSION_PHASES = [
  {
    num: '01',
    phase: 'Arrival',
    summary: 'Coach welcome, wellbeing check-in, and setting clear session intentions.',
  },
  {
    num: '02',
    phase: 'Activation',
    summary: 'Mindful breathing (B.U.S.T.), ball-familiarity touches, and neural readiness.',
  },
  {
    num: '03',
    phase: 'Warm Up',
    summary: 'Dynamic mobility, agility mechanics, and injury-prevention movement patterns.',
  },
  {
    num: '04',
    phase: 'Technical-Tactical',
    summary: 'Focused 1v1 mastery, passing combinations, scanning, and positional cues.',
  },
  {
    num: '05',
    phase: 'Game',
    summary: 'Conditioned small-sided and match scenarios applying concepts under live pressure.',
  },
  {
    num: '06',
    phase: 'Cooldown',
    summary: 'Guided stretching, hydration, and a team reflection circle on effort and sportsmanship.',
  },
];

const INTERNATIONAL_MOMENTS = [
  {
    src: '/images/curated/intl-banner.webp',
    alt: 'Aurium Sports youth delegation holding the official Aurium Sports banner at the Dana Cup in Denmark',
    tag: 'Denmark • Dana Cup 2025',
    title: 'Representing Nepal on European Soil',
    caption:
      'Aurium Sports youth delegations travelling together, carrying Nepali pride and competing against international academies.',
  },
  {
    src: '/images/curated/intl-ceremony.webp',
    alt: 'Nepali youth players celebrating at the Dana Cup stadium opening ceremony in traditional attire',
    tag: 'Cultural Exchange',
    title: 'Opening Ceremony & Global Community',
    caption:
      'Beyond 90 minutes on the pitch — players share Nepali heritage and build lasting friendships with squads from over 40 nations.',
  },
  {
    src: '/images/curated/intl-flag.webp',
    alt: 'Young Nepali footballers proudly holding the national flag of Nepal during international tournament travel',
    tag: 'National Pride',
    title: 'Carrying the Flag Abroad',
    caption:
      'International tours build independence, teamwork, and perspective that stay with young athletes for life.',
  },
  {
    src: '/images/curated/intl-awards.webp',
    alt: 'Aurium Sports players receiving tournament medals and recognition at the Dana Cup awards presentation',
    tag: 'Competitive Growth',
    title: 'Earned Through Preparation',
    caption:
      'In July 2025, the Aurium x Rato Bangala U14 Girls squad reached the European Quarter-Finals at the Dana Cup.',
  },
];

const COMMUNITY_GALLERY = [
  {
    src: '/images/curated/community-camp.webp',
    alt: 'Youth players training during golden hour at an Aurium Sports holiday football camp in Kathmandu',
    label: 'Kathmandu Camps',
    title: 'Holiday Training & Skill Camps',
    span: 'md:col-span-7 md:row-span-2',
    aspect: 'aspect-[16/10] md:aspect-auto md:h-full',
  },
  {
    src: '/images/curated/coaching-gk-highclaim.webp',
    alt: 'Youth goalkeeper leaping high to claim an aerial football in front of goal',
    label: 'Goalkeeper Lab',
    title: 'Aerial Command & Shot-Stopping',
    span: 'md:col-span-5',
    aspect: 'aspect-[16/10]',
  },
  {
    src: '/images/curated/community-cross-culture.webp',
    alt: 'Aurium Sports girls squad posing together with European opponents after an international match',
    label: 'Global Friendship',
    title: 'Respect Across Borders',
    span: 'md:col-span-5',
    aspect: 'aspect-[16/10]',
  },
  {
    src: '/images/curated/community-match.webp',
    alt: 'Young footballers competing in an organised school football match in Kathmandu Valley',
    label: 'School Partnerships',
    title: 'Aurium Sports-Ed & Inter-School Play',
    span: 'md:col-span-12',
    aspect: 'aspect-[16/9] md:aspect-[21/8]',
  },
];

export function HomeClient({ faqs }: { faqs: FAQItem[] }) {
  const { openEnquiry } = useEnquiry();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeIntl, setActiveIntl] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    if (openFaq !== idx) {
      trackFaqExpand('home_academy_faq', idx);
    }
    setOpenFaq(openFaq === idx ? null : idx);
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % COMMUNITY_GALLERY.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + COMMUNITY_GALLERY.length) % COMMUNITY_GALLERY.length
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx]);

  const currentIntl = INTERNATIONAL_MOMENTS[activeIntl];

  return (
    <div className="flex flex-col w-full">
      {/* =========================================================================
          SECTION 1 — CINEMATIC HERO ("THE GAME CHANGES YOU.")
          ========================================================================= */}
      <section className="relative min-h-[100svh] flex flex-col justify-end bg-ink text-chalk grain overflow-hidden">
        {/* Curated Drive Hero Photograph (AUR-3643) */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/curated/hero-action.webp"
            alt="Aurium Sports youth footballer in black-and-gold kit controlling the ball in midfield action"
            fill
            sizes="100vw"
            priority
            className="object-cover object-[58%_24%] scale-[1.01]"
          />
          {/* Daylight-balanced editorial scrim — lets the real footballer & green pitch breathe while keeping WCAG AA headline contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-transparent" />
          <PitchLinesBackdrop className="text-chalk" opacity={0.04} />
        </div>

        {/* Hero Copy & CTAs */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16 sm:pb-20 lg:pb-24 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-6">
              <span className="w-2 h-2 rounded-full bg-gold animate-pulse shrink-0" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold font-sans">
                Aurium Sports • Kathmandu Valley, Nepal • Ages 3–16
              </span>
            </div>

            <h1 className="display text-5xl sm:text-7xl lg:text-[5.5rem] text-white mb-6 uppercase leading-[0.96]">
              <span className="block">The Game</span>
              <span className="accent text-gold font-serif italic normal-case block mt-1">
                Changes You.
              </span>
            </h1>

            <p className="text-base sm:text-xl text-chalk/90 max-w-xl font-sans leading-relaxed mb-9">
              Developing confident players and stronger individuals through football, sport and meaningful experiences.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/programs"
                onClick={() =>
                  trackCtaClick({
                    ctaText: 'Explore Programmes',
                    ctaType: 'navigation_cta',
                    ctaLocation: 'home_hero',
                    destinationUrl: '/programs',
                  })
                }
                className={buttonClass(
                  'gold',
                  '!py-4 !px-8 text-xs font-bold uppercase tracking-[0.16em] shadow-xl shadow-gold/20'
                )}
              >
                <span>Explore Programmes</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  trackCtaClick({
                    ctaText: 'Book a Trial',
                    ctaType: 'academy_enrollment_cta',
                    ctaLocation: 'home_hero',
                    destinationUrl: '#enquiry-modal',
                  });
                  openEnquiry('register', 'academy');
                }}
                className={buttonClass(
                  'outline-chalk',
                  '!py-4 !px-8 text-xs font-bold uppercase tracking-[0.16em] backdrop-blur-sm'
                )}
              >
                Book a Trial
              </button>
            </div>
          </div>

          {/* Subtle Editorial Scroll Indicator */}
          <div className="hidden md:flex items-center justify-between pt-12 mt-12 border-t border-white/15 text-[11px] font-mono uppercase tracking-[0.2em] text-chalk/65">
            <span>The Aurium Academy Pvt. Ltd. • Building More Than Footballers</span>
            <span>5 Kathmandu Valley Hubs • Boys &amp; Girls Ages 3–16</span>
          </div>
        </div>
      </section>

      {/* Continuous Right-to-Left Programmes & Pathways Marquee */}
      <section className="bg-gold text-ink py-3.5 border-y border-ink overflow-hidden select-none relative">
        <div className="animate-marquee flex items-center whitespace-nowrap font-display font-extrabold uppercase tracking-wider text-sm sm:text-base">
          {[0, 1].map((copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden={copyIdx === 1}
              className="flex items-center gap-8 pr-8 shrink-0"
            >
              <span>★ THE AURIUM ACADEMY (AGES 3–16)</span>
              <span>•</span>
              <span>LITTLE BALLERS (3–5)</span>
              <span>•</span>
              <span>ACADEMY PREP (6–8)</span>
              <span>•</span>
              <span>FOUNDATION (9–12)</span>
              <span>•</span>
              <span>YOUTH DEVELOPMENT (13–16)</span>
              <span>•</span>
              <span>GIRLS DEVELOPMENT (6–16)</span>
              <span>•</span>
              <span>GOALKEEPER LAB (7–16)</span>
              <span>•</span>
              <span>ELITE INVITE-ONLY</span>
              <span>•</span>
              <span>DANA CUP DENMARK • INTERNATIONAL TOURS</span>
              <span>•</span>
              <span>SPORTS FOR MENTAL HEALTH</span>
              <span>•</span>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 2 — BRAND PHILOSOPHY ("BUILDING MORE THAN FOOTBALLERS.")
          ========================================================================= */}
      <section className="py-24 lg:py-32 bg-chalk text-ink border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Editorial Visual */}
            <Reveal className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden bg-ink shadow-2xl border border-ink/10 aspect-[4/3]">
                <Image
                  src="/images/curated/philosophy-huddle.webp"
                  alt="Aurium Sports youth players standing arm-in-arm in a team huddle wearing black-and-gold jerseys"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold font-bold block">
                      Aurium Philosophy
                    </span>
                    <span className="display text-2xl text-white uppercase">
                      Develop The Player. Shape The Person.
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Editorial Copy + Numbered Pillars */}
            <Reveal delayMs={100} className="lg:col-span-6 space-y-8">
              <div className="space-y-4">
                <span className="eyebrow text-gold-deep">01 / Our Philosophy</span>
                <h2 className="display text-4xl sm:text-5xl lg:text-6xl uppercase text-ink">
                  Building More Than{' '}
                  <span className="accent font-serif italic text-gold-deep normal-case block sm:inline">
                    Footballers.
                  </span>
                </h2>
                <p className="text-base sm:text-lg text-muted font-sans leading-relaxed">
                  Aurium Sports is the public-facing home of <strong className="text-ink font-semibold">The Aurium Academy Pvt. Ltd.</strong> We use football as a structured vehicle to build resilient, confident, and emotionally grounded young people across Nepal.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                {PHILOSOPHY_PILLARS.map((p) => (
                  <div
                    key={p.num}
                    className="pt-4 border-t border-ink/15 space-y-2"
                  >
                    <span className="font-mono text-xs font-bold tracking-widest text-gold-deep">
                      {p.num}
                    </span>
                    <h3 className="display text-xl uppercase text-ink">
                      {p.title}
                    </h3>
                    <p className="text-sm text-muted font-sans leading-relaxed">
                      {p.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <Link
                  href="/about"
                  className={buttonClass('ink', '!py-3.5 !px-7 text-xs')}
                >
                  Read Our Story &amp; Vision <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3 — IMPACT ("THE NUMBERS BEHIND THE MOVEMENT.")
          ========================================================================= */}
      <section className="py-20 lg:py-24 bg-white text-ink border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-2">
              <span className="eyebrow text-gold-deep">02 / Verified Impact</span>
              <h2 className="display text-4xl sm:text-5xl lg:text-6xl uppercase text-ink">
                The Numbers Behind{' '}
                <span className="accent font-serif italic text-gold-deep normal-case">
                  The Movement.
                </span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-muted max-w-md font-sans leading-relaxed">
              Verified community footprint across our Kathmandu, Lalitpur, and Bhaktapur training hubs and school partnerships.
            </p>
          </Reveal>

          {/* Architectural Hairline Stat Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-ink/15 divide-y lg:divide-y-0 lg:divide-x divide-ink/15">
            {stats.map((s) => (
              <div
                key={s.label}
                className="py-10 px-4 sm:px-8 flex flex-col justify-between gap-3"
              >
                <CountUpStat
                  value={s.value}
                  suffix={s.suffix}
                  className="display text-5xl sm:text-6xl lg:text-7xl text-ink"
                />
                <span className="text-xs font-mono uppercase tracking-[0.18em] text-muted font-semibold">
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* 4-Stakeholder Quick Gateway Strip */}
          <div className="mt-14 pt-12 border-t border-ink/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-gold-deep font-bold">
                Choose Your Pathway With Aurium
              </span>
              <span className="text-xs text-muted font-sans">
                Direct entry points for families, schools, investors &amp; partners
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                href="/programs#cohort-finder"
                className="group p-6 rounded-2xl bg-chalk border border-ink/10 hover:border-ink transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold-deep font-bold">
                    01 • Parents &amp; Players
                  </span>
                  <h3 className="display text-2xl uppercase text-ink mt-1 group-hover:text-gold-deep transition-colors">
                    Find Your Cohort
                  </h3>
                  <p className="text-xs text-muted font-sans mt-1.5 leading-relaxed">
                    Match your child&apos;s age (3–16) and nearest Kathmandu hub in seconds.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
                  Match &amp; Book Trial <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>

              <Link
                href="/services/school-programs"
                className="group p-6 rounded-2xl bg-chalk border border-ink/10 hover:border-ink transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold-deep font-bold">
                    02 • Schools &amp; Principals
                  </span>
                  <h3 className="display text-2xl uppercase text-ink mt-1 group-hover:text-gold-deep transition-colors">
                    School Sports-Ed
                  </h3>
                  <p className="text-xs text-muted font-sans mt-1.5 leading-relaxed">
                    Turnkey ECA coaching, safeguarding standards &amp; inter-school tournaments.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
                  Explore School ECA <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>

              <Link
                href="/aurium-arena"
                className="group p-6 rounded-2xl bg-ink text-chalk border border-ink hover:border-gold transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">
                    03 • Investors &amp; Developers
                  </span>
                  <h3 className="display text-2xl uppercase text-white mt-1 group-hover:text-gold transition-colors">
                    Aurium Arena
                  </h3>
                  <p className="text-xs text-chalk/75 font-sans mt-1.5 leading-relaxed">
                    7v7 commercial turf, grandstands &amp; elevated viewing deck in Pasikot.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold">
                  View Infrastructure <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>

              <Link
                href="/partners"
                className="group p-6 rounded-2xl bg-chalk border border-ink/10 hover:border-ink transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold-deep font-bold">
                    04 • Sponsors &amp; CSR
                  </span>
                  <h3 className="display text-2xl uppercase text-ink mt-1 group-hover:text-gold-deep transition-colors">
                    Partner With Us
                  </h3>
                  <p className="text-xs text-muted font-sans mt-1.5 leading-relaxed">
                    Co-fund youth tournaments, girls&apos; football &amp; mental health impact.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
                  Explore Partnerships <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4 — PLAYER DEVELOPMENT PATHWAYS ("EVERY PLAYER HAS A PATHWAY.")
          ========================================================================= */}
      <PlayerProgrammesShowcase showHeader={true} showInternationalBanner={false} />

      {/* =========================================================================
          SECTION 5 — INTERNATIONAL EXPOSURE ("FROM KATHMANDU TO THE WORLD.")
          ========================================================================= */}
      <section className="py-24 lg:py-32 bg-ink text-chalk grain relative overflow-hidden border-b border-white/10">
        <PitchLinesBackdrop className="text-gold" opacity={0.04} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
            <Reveal className="lg:col-span-7 space-y-4">
              <span className="eyebrow text-gold">04 / International Exposure</span>
              <h2 className="display text-4xl sm:text-6xl lg:text-7xl uppercase text-white">
                From Kathmandu{' '}
                <span className="accent font-serif italic text-gold normal-case block sm:inline">
                  To The World.
                </span>
              </h2>
              <p className="text-base sm:text-lg text-chalk/80 max-w-2xl font-sans leading-relaxed">
                Dedicated academy players earn opportunities to experience international youth tournaments—including the <strong className="text-white">Dana Cup (Denmark)</strong>, <strong className="text-white">Norway Cup</strong>, and <strong className="text-white">Yangshuo Cup</strong>—gaining competitive maturity, cultural perspective, and lifelong confidence.
              </p>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-5 lg:text-right space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs font-mono text-gold">
                <Globe2 size={15} />
                <span>July 2025: U14 Girls Dana Cup Quarter-Finalists</span>
              </div>
              <p className="text-xs text-chalk/60 font-sans">
                International tour squads are selected transparently through academy assessment and trial preparation; participation is merit-based and not automatically guaranteed.
              </p>
            </Reveal>
          </div>

          {/* Center-Focused Peeking International Carousel */}
          <div className="relative">
            <div className="relative flex items-center justify-center gap-4 lg:gap-6">
              {/* Previous Peeking Slide (Desktop) */}
              {(() => {
                const prevIdx =
                  (activeIntl - 1 + INTERNATIONAL_MOMENTS.length) %
                  INTERNATIONAL_MOMENTS.length;
                const nextIdx = (activeIntl + 1) % INTERNATIONAL_MOMENTS.length;
                const prevItem = INTERNATIONAL_MOMENTS[prevIdx];
                const nextItem = INTERNATIONAL_MOMENTS[nextIdx];
                return (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveIntl(prevIdx)}
                      aria-label={`View previous slide: ${prevItem.title}`}
                      className="hidden lg:block relative w-1/5 aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 opacity-45 hover:opacity-75 transition-all shrink-0 cursor-pointer"
                    >
                      <Image
                        src={prevItem.src}
                        alt=""
                        fill
                        sizes="20vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-ink/35" />
                    </button>

                    {/* Left Arrow */}
                    <button
                      type="button"
                      onClick={() => setActiveIntl(prevIdx)}
                      aria-label="Previous international moment"
                      className="hidden sm:flex w-11 h-11 rounded-full bg-gold hover:bg-chalk text-ink items-center justify-center shadow-lg transition-transform active:scale-95 shrink-0"
                    >
                      <ChevronLeft size={20} />
                    </button>

                    {/* Center Active Slide */}
                    <div className="relative w-full lg:w-[62%] aspect-[16/10] rounded-3xl overflow-hidden border border-white/15 bg-ink-2 shadow-2xl shrink-0">
                      <Image
                        key={currentIntl.src}
                        src={currentIntl.src}
                        alt={currentIntl.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 62vw"
                        className="object-cover object-center transition-opacity duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                      <div className="absolute top-4 left-4">
                        <span className="inline-block px-3.5 py-1.5 rounded-full bg-gold text-ink font-mono text-[10px] font-bold uppercase tracking-widest shadow-md">
                          {currentIntl.tag}
                        </span>
                      </div>
                    </div>

                    {/* Right Arrow */}
                    <button
                      type="button"
                      onClick={() => setActiveIntl(nextIdx)}
                      aria-label="Next international moment"
                      className="hidden sm:flex w-11 h-11 rounded-full bg-gold hover:bg-chalk text-ink items-center justify-center shadow-lg transition-transform active:scale-95 shrink-0"
                    >
                      <ChevronRight size={20} />
                    </button>

                    {/* Next Peeking Slide (Desktop) */}
                    <button
                      type="button"
                      onClick={() => setActiveIntl(nextIdx)}
                      aria-label={`View next slide: ${nextItem.title}`}
                      className="hidden lg:block relative w-1/5 aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 opacity-45 hover:opacity-75 transition-all shrink-0 cursor-pointer"
                    >
                      <Image
                        src={nextItem.src}
                        alt=""
                        fill
                        sizes="20vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-ink/35" />
                    </button>
                  </>
                );
              })()}
            </div>

            {/* Centered Caption, Mobile Controls, Slide Dots & CTA */}
            <div className="mt-8 max-w-2xl mx-auto text-center space-y-4">
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIntl(
                      (activeIntl - 1 + INTERNATIONAL_MOMENTS.length) %
                        INTERNATIONAL_MOMENTS.length
                    )
                  }
                  aria-label="Previous slide"
                  className="sm:hidden w-9 h-9 rounded-full bg-gold text-ink flex items-center justify-center"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="flex items-center gap-2">
                  {INTERNATIONAL_MOMENTS.map((item, idx) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setActiveIntl(idx)}
                      aria-label={`Go to slide ${idx + 1}: ${item.title}`}
                      className={`h-2 rounded-full transition-all ${
                        activeIntl === idx
                          ? 'w-8 bg-gold'
                          : 'w-2 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIntl((activeIntl + 1) % INTERNATIONAL_MOMENTS.length)
                  }
                  aria-label="Next slide"
                  className="sm:hidden w-9 h-9 rounded-full bg-gold text-ink flex items-center justify-center"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <h3 className="display text-3xl sm:text-4xl uppercase text-white">
                {currentIntl.title}
              </h3>
              <p className="text-sm sm:text-base text-chalk/80 font-sans leading-relaxed">
                {currentIntl.caption}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    trackCtaClick({
                      ctaText: 'Enquire About International Tours',
                      ctaType: 'international_tour_cta',
                      ctaLocation: 'home_international_section',
                      destinationUrl: '#enquiry-modal',
                    });
                    openEnquiry(
                      'register',
                      'international',
                      'International Tournament Selection Trials'
                    );
                  }}
                  className={buttonClass('gold', '!py-3.5 !px-8 text-xs')}
                >
                  Enquire About International Pathways <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6 — GIRLS' FOOTBALL
          ("MORE OPPORTUNITIES. MORE CONFIDENCE. MORE GIRLS IN THE GAME.")
          ========================================================================= */}
      <section className="py-24 lg:py-32 bg-chalk text-ink border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <span className="eyebrow text-gold-deep">05 / Girls&apos; Football Development</span>
              <h2 className="display text-4xl sm:text-5xl lg:text-6xl uppercase text-ink">
                More Opportunities. More Confidence.{' '}
                <span className="accent font-serif italic text-gold-deep normal-case block mt-1">
                  More Girls In The Game.
                </span>
              </h2>
              <p className="text-base sm:text-lg text-muted font-sans leading-relaxed">
                Girls&apos; football at Aurium is not a side activity—it is a core pillar of our academy. Our dedicated <strong className="text-ink">Girls Development Programme (Ages 6–16)</strong> delivers equal coaching quality, structured match exposure, and a welcoming environment where girls play with courage and ambition.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-white border border-ink/10">
                  <div className="font-mono text-xs font-bold uppercase tracking-widest text-gold-deep mb-1">
                    Equal Coaching Standard
                  </div>
                  <p className="text-sm text-muted font-sans">
                    Full technical, tactical, and physical development curriculum led by committed academy coaches.
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-ink/10">
                  <div className="font-mono text-xs font-bold uppercase tracking-widest text-gold-deep mb-1">
                    Proven Pathway
                  </div>
                  <p className="text-sm text-muted font-sans">
                    From first-time beginners in Kathmandu to representing Nepal at the Dana Cup U14 Girls Quarter-Finals.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    trackCtaClick({
                      ctaText: 'Book Girls Football Trial',
                      ctaType: 'girls_football_cta',
                      ctaLocation: 'home_girls_section',
                      destinationUrl: '#enquiry-modal',
                    });
                    openEnquiry('register', 'academy', 'Girls Development (Ages 6–16)');
                  }}
                  className={buttonClass('ink', '!py-4 !px-8 text-xs')}
                >
                  Book a Girls&apos; Trial Session <ArrowRight size={14} />
                </button>
                <Link
                  href="/programs/girls-development"
                  className={buttonClass('outline-ink', '!py-4 !px-7 text-xs')}
                >
                  View Girls&apos; Programme
                </Link>
              </div>
            </Reveal>

            {/* Asymmetric Dual-Photograph Composition (Landscape + 4:5 Portrait) */}
            <Reveal delayMs={120} className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4 items-end">
                <div className="col-span-7 relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border border-ink/10 bg-ink">
                  <Image
                    src="/images/curated/girls-editorial.webp"
                    alt="Aurium Sports U14 girls footballer dribbling past defenders during international tournament play"
                    fill
                    sizes="(max-width: 1024px) 60vw, 30vw"
                    className="object-cover object-top"
                  />
                </div>
                <div className="col-span-5 space-y-4">
                  <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-ink/10 bg-ink">
                    <Image
                      src="/images/curated/girls-celebration.webp"
                      alt="Two Aurium Sports girls teammates celebrating joyfully together on the football pitch"
                      fill
                      sizes="(max-width: 1024px) 40vw, 20vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="p-5 rounded-3xl bg-ink text-chalk space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">
                      Ages 6–16 • Open to Beginners
                    </span>
                    <div className="display text-2xl uppercase text-white">
                      Confidence On &amp; Off The Pitch
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7 — SPORTS FOR MENTAL HEALTH ("STRONGER MINDS. STRONGER PLAYERS.")
          ========================================================================= */}
      <section className="py-24 lg:py-32 bg-[#0E221C] text-chalk relative overflow-hidden border-b border-white/10">
        <PitchLinesBackdrop className="text-chalk" opacity={0.05} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Dual Human Connection Photographs */}
            <Reveal className="lg:col-span-6 space-y-4">
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
                <Image
                  src="/images/curated/mental-health-bond.webp"
                  alt="Two smiling Aurium Sports players sharing a joyful moment of friendship and belonging on the pitch"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[50%_25%]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                <div className="sm:col-span-7 relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/15">
                  <Image
                    src="/images/curated/mental-health-circle.webp"
                    alt="Two young Aurium players stretching and talking together calmly on the turf"
                    fill
                    sizes="(max-width: 1024px) 100vw, 30vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="sm:col-span-5 p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
                  <HeartHandshake size={24} className="text-gold" />
                  <div>
                    <div className="display text-xl uppercase text-white">
                      Belonging First
                    </div>
                    <p className="text-xs text-chalk/70 font-sans mt-1">
                      Encouragement, inclusion, and positive coaching in every session.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Editorial Copy + B.U.S.T. Routine */}
            <Reveal delayMs={100} className="lg:col-span-6 space-y-6">
              <span className="eyebrow text-gold">06 / Sports For Mental Health</span>
              <h2 className="display text-4xl sm:text-5xl lg:text-6xl uppercase text-white">
                Stronger Minds.{' '}
                <span className="accent font-serif italic text-gold normal-case block sm:inline">
                  Stronger Players.
                </span>
              </h2>
              <p className="text-base sm:text-lg text-chalk/85 font-sans leading-relaxed">
                Structured team sport gives children a healthy outlet for movement, emotional regulation, friendship, and self-belief. Every Aurium session weaves our <strong className="text-gold">B.U.S.T.</strong> routine into pitch habits so young people feel supported, heard, and energized.
              </p>

              <div className="grid grid-cols-2 gap-3.5 pt-2">
                {bust.map((b) => (
                  <div
                    key={b.letter}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3.5"
                  >
                    <span className="w-11 h-11 rounded-xl bg-gold text-ink flex items-center justify-center display text-2xl shrink-0">
                      {b.letter}
                    </span>
                    <div>
                      <div className="font-bold text-xs sm:text-sm uppercase tracking-wider text-white">
                        {b.word}
                      </div>
                      <div className="text-[11px] text-chalk/65 font-sans">
                        Daily Session Habit
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-ink/50 border border-white/10 text-xs text-chalk/70 font-sans leading-relaxed flex items-start gap-3">
                <ShieldCheck size={16} className="text-gold shrink-0 mt-0.5" />
                <span>
                  Our Sports for Mental Health initiative promotes holistic youth wellbeing through positive coaching and community belonging; it is a developmental programme and does not replace professional clinical or medical care.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/mental-health"
                  className={buttonClass('gold', '!py-3.5 !px-7 text-xs')}
                >
                  Explore Sports for Mental Health <ArrowRight size={14} />
                </Link>
                <button
                  type="button"
                  onClick={() => openEnquiry('inquiry', 'sports-mental-health')}
                  className={buttonClass('outline-chalk', '!py-3.5 !px-6 text-xs')}
                >
                  School Wellbeing Workshops
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8 — COACHING & METHODOLOGY ("DEVELOPMENT IS NEVER ACCIDENTAL.")
          ========================================================================= */}
      <section className="py-24 lg:py-32 bg-white text-ink border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-6 space-y-5">
              <span className="eyebrow text-gold-deep">07 / Coaching &amp; Methodology</span>
              <h2 className="display text-4xl sm:text-5xl lg:text-6xl uppercase text-ink">
                Development Is{' '}
                <span className="accent font-serif italic text-gold-deep normal-case block sm:inline">
                  Never Accidental.
                </span>
              </h2>
              <p className="text-base sm:text-lg text-muted font-sans leading-relaxed">
                Every Aurium session follows a deliberate six-phase coaching flow and a periodized 3-day weekly microcycle—ensuring children progress safely without burnout or chaotic unguided scrimmages.
              </p>

              {/* 6-Phase Session Structure */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {SESSION_PHASES.map((step) => (
                  <div
                    key={step.num}
                    className="p-4 rounded-2xl bg-chalk border border-ink/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="display text-xl uppercase text-ink">
                        {step.phase}
                      </span>
                      <span className="font-mono text-xs font-bold text-gold-deep">
                        {step.num}
                      </span>
                    </div>
                    <p className="text-xs text-muted font-sans leading-relaxed">
                      {step.summary}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delayMs={120} className="lg:col-span-6 space-y-6">
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-ink/10 shadow-xl bg-ink">
                <Image
                  src="/images/curated/coaching-methodology.webp"
                  alt="Aurium Sports coach instructing young footballers during a structured warm-up and activation circle on Kathmandu turf"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">
                    Kathmandu Turf Session
                  </span>
                  <div className="display text-xl uppercase">
                    Structured Coaching In Action
                  </div>
                </div>
              </div>

              {/* Periodized 3-Day Weekly Microcycle */}
              <div className="rounded-3xl bg-ink text-chalk p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-gold font-bold">
                    Weekly 3-Day Microcycle
                  </span>
                  <span className="text-[11px] font-mono text-chalk/65">
                    90-Min Core Sessions
                  </span>
                </div>
                <div className="space-y-3">
                  {weeklyPlan.map((d) => (
                    <div
                      key={d.day}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div>
                        <span className="font-display text-lg uppercase text-gold mr-2">
                          {d.day}
                        </span>
                        <span className="text-xs font-semibold text-white">
                          {d.focus}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {d.blocks.slice(0, 4).map((b) => (
                          <span
                            key={b}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-ink text-chalk/75 border border-white/10"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 9 — COMMUNITY & STORIES ("THE AURIUM EXPERIENCE.")
          ========================================================================= */}
      <section className="py-24 lg:py-32 bg-chalk text-ink border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <span className="eyebrow text-gold-deep">08 / Community &amp; Stories</span>
              <h2 className="display text-4xl sm:text-5xl lg:text-6xl uppercase text-ink">
                The Aurium{' '}
                <span className="accent font-serif italic text-gold-deep normal-case">
                  Experience.
                </span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-muted max-w-md font-sans leading-relaxed">
              Real moments from our Kathmandu camps, specialist goalkeeper sessions, partner schools, and international tournaments. Click any photograph to inspect full-screen.
            </p>
          </Reveal>

          {/* Editorial Mixed-Format Gallery Mosaic */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {COMMUNITY_GALLERY.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`group relative rounded-3xl overflow-hidden bg-ink border border-ink/10 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold ${item.span} ${item.aspect}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />
                <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-ink/70 text-chalk flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                  <Maximize2 size={15} />
                </div>
                <div className="absolute bottom-5 left-5 right-5">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">
                    {item.label}
                  </span>
                  <div className="display text-2xl text-white uppercase mt-0.5">
                    {item.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Parent & Partner Testimonials (Left-to-Right Scroll) */}
      <CoachingRemarksAndTestimonials />

      {/* Frequently Asked Questions (Preserves SEO & FAQPage Schema Alignment) */}
      <section className="py-24 bg-white text-ink border-b border-ink/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 text-gold-deep font-mono text-xs uppercase font-bold tracking-widest">
              <HelpCircle size={16} /> Parent &amp; School Guide
            </div>
            <h2 className="display text-4xl sm:text-5xl uppercase text-ink">
              Answers For Parents &amp; Schools.
            </h2>
            <p className="text-sm text-muted font-sans max-w-lg mx-auto">
              Everything you need to know about joining Aurium Sports, training locations across Kathmandu Valley, and our coaching standards.
            </p>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-ink/10 bg-chalk overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={isOpen}
                    className="w-full p-6 text-left flex items-center justify-between gap-4 font-display uppercase text-lg sm:text-xl text-ink hover:text-gold-deep transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-gold-deep transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-sm text-muted font-sans leading-relaxed border-t border-ink/5">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 10 — FINAL CTA ("YOUR CHILD'S JOURNEY STARTS HERE.")
          ========================================================================= */}
      <section className="py-24 lg:py-28 bg-ink text-chalk grain relative overflow-hidden">
        <PitchLinesBackdrop className="text-gold" opacity={0.05} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
          <div className="max-w-3xl space-y-4">
            <span className="eyebrow text-gold">Begin With Aurium</span>
            <h2 className="display text-4xl sm:text-6xl lg:text-7xl uppercase text-white">
              Your Child&apos;s Journey{' '}
              <span className="accent font-serif italic text-gold normal-case block sm:inline">
                Starts Here.
              </span>
            </h2>
            <p className="text-base sm:text-lg text-chalk/80 font-sans leading-relaxed max-w-2xl">
              Whether your child is taking their very first touches at age 3 or preparing for structured youth competition, our academy desk will guide you to the right cohort and training hub.
            </p>
          </div>

          {/* 4-Step Parent Conversion Pathway */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/programs"
              className="group p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-gold transition-all space-y-2"
            >
              <span className="font-mono text-xs text-gold font-bold">01</span>
              <div className="display text-xl uppercase text-white group-hover:text-gold transition-colors">
                Choose a Programme
              </div>
              <p className="text-xs text-chalk/70 font-sans">
                Compare all 7 age-group and specialist pathways (Ages 3–16).
              </p>
            </Link>

            <Link
              href="/schedule"
              className="group p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-gold transition-all space-y-2"
            >
              <span className="font-mono text-xs text-gold font-bold flex items-center gap-1.5">
                02 <MapPin size={12} />
              </span>
              <div className="display text-xl uppercase text-white group-hover:text-gold transition-colors">
                Find Your Hub
              </div>
              <p className="text-xs text-chalk/70 font-sans">
                5 verified branches across Sinamangal, Shantinagar, Sirutar, Nikoshera &amp; Budhanilkantha.
              </p>
            </Link>

            <Link
              href="/schedule"
              className="group p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-gold transition-all space-y-2"
            >
              <span className="font-mono text-xs text-gold font-bold flex items-center gap-1.5">
                03 <Calendar size={12} />
              </span>
              <div className="display text-xl uppercase text-white group-hover:text-gold transition-colors">
                Review Schedules
              </div>
              <p className="text-xs text-chalk/70 font-sans">
                Check morning, afternoon, and weekend slots for your child&apos;s age group.
              </p>
            </Link>

            <button
              type="button"
              onClick={() => {
                trackCtaClick({
                  ctaText: 'Book a Trial',
                  ctaType: 'academy_enrollment_cta',
                  ctaLocation: 'home_final_cta_card',
                  destinationUrl: '#enquiry-modal',
                });
                openEnquiry('register', 'academy');
              }}
              className="group text-left p-6 rounded-2xl bg-gold text-ink hover:bg-chalk transition-all space-y-2 shadow-xl"
            >
              <span className="font-mono text-xs font-bold">04 • START NOW</span>
              <div className="display text-xl uppercase flex items-center justify-between">
                <span>Book a Trial</span>
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </div>
              <p className="text-xs text-ink/80 font-sans">
                Submit a quick online trial enquiry and hear directly from our coordinators.
              </p>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                trackCtaClick({
                  ctaText: 'Book a Trial Session',
                  ctaType: 'academy_enrollment_cta',
                  ctaLocation: 'home_bottom_banner',
                  destinationUrl: '#enquiry-modal',
                });
                openEnquiry('register', 'academy');
              }}
              className={buttonClass('gold', '!py-4 !px-8 text-xs')}
            >
              Book a Trial Session <ArrowRight size={15} />
            </button>

            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('home_bottom_banner')}
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs uppercase tracking-wider px-6 py-4 rounded-full transition-colors"
            >
              <MessageCircle size={16} /> WhatsApp ({site.phones[0]})
            </a>

            <Link
              href="/contact"
              className={buttonClass('outline-chalk', '!py-4 !px-7 text-xs')}
            >
              Schools &amp; Institutional Enquiries
            </Link>
          </div>
        </div>
      </section>

      {/* Accessible Gallery Lightbox Modal */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={COMMUNITY_GALLERY[lightboxIdx].title}
          className="fixed inset-0 z-[70] bg-ink/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-5xl w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-chalk">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-gold">
                  {COMMUNITY_GALLERY[lightboxIdx].label} • {lightboxIdx + 1} /{' '}
                  {COMMUNITY_GALLERY.length}
                </span>
                <h3 className="display text-2xl uppercase text-white">
                  {COMMUNITY_GALLERY[lightboxIdx].title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close gallery lightbox"
                className="p-2.5 rounded-full bg-white/10 hover:bg-gold hover:text-ink text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-ink-2 border border-white/15">
              <Image
                src={COMMUNITY_GALLERY[lightboxIdx].src}
                alt={COMMUNITY_GALLERY[lightboxIdx].alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-chalk/80 font-sans">
                {COMMUNITY_GALLERY[lightboxIdx].alt}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous photograph"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + COMMUNITY_GALLERY.length) % COMMUNITY_GALLERY.length
                    )
                  }
                  className="p-2.5 rounded-full bg-white/10 hover:bg-gold hover:text-ink text-white transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Next photograph"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % COMMUNITY_GALLERY.length)
                  }
                  className="p-2.5 rounded-full bg-white/10 hover:bg-gold hover:text-ink text-white transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
