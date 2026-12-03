'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { playerProgrammes } from '@/data/programmes';
import { trainingSchedule } from '@/data/schedule';
import { useEnquiry } from './EnquiryContext';
import { trackCtaClick } from '@/lib/analytics';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

type AgeBracket = '3-5' | '6-8' | '9-12' | '13-16';
type TrackFocus = 'all-round' | 'girls' | 'goalkeeper';
type ValleyArea = 'All' | 'Kathmandu Central' | 'Lalitpur' | 'Bhaktapur';

const AGE_OPTIONS: { key: AgeBracket; label: string; sub: string }[] = [
  { key: '3-5', label: 'Ages 3–5', sub: 'Early Years' },
  { key: '6-8', label: 'Ages 6–8', sub: 'Academy Prep' },
  { key: '9-12', label: 'Ages 9–12', sub: 'Foundation' },
  { key: '13-16', label: 'Ages 13–16', sub: 'Youth Dev' },
];

const FOCUS_OPTIONS: { key: TrackFocus; label: string }[] = [
  { key: 'all-round', label: 'All-Round Football' },
  { key: 'girls', label: "Girls' Football" },
  { key: 'goalkeeper', label: 'Goalkeeper Lab' },
];

const AREA_OPTIONS: ValleyArea[] = [
  'All',
  'Kathmandu Central',
  'Lalitpur',
  'Bhaktapur',
];

const FIRST_TRIAL_STEPS = [
  {
    num: '01',
    title: 'Arrive 10 Mins Early',
    text: 'Bring comfortable sportswear, turf shoes or trainers, shin guards, and a labelled water bottle. We provide all balls and equipment.',
  },
  {
    num: '02',
    title: 'B.U.S.T. Welcome & Session',
    text: 'Our coaches greet your child, introduce teammates, and guide them through mindful breathing, dynamic warm-ups, skill drills, and fun small-sided games.',
  },
  {
    num: '03',
    title: 'Coach Feedback & Placement',
    text: 'After cooldown, you receive clear feedback on the best age cohort, weekly timings, and term options—with zero pressure to commit on the spot.',
  },
];

export function CohortFinder() {
  const { openEnquiry } = useEnquiry();
  const [age, setAge] = useState<AgeBracket>('6-8');
  const [focus, setFocus] = useState<TrackFocus>('all-round');
  const [area, setArea] = useState<ValleyArea>('All');

  const matchedProgramme = useMemo(() => {
    if (focus === 'girls' && age !== '3-5') {
      return playerProgrammes.find((p) => p.id === 'girls-development') || playerProgrammes[0];
    }
    if (focus === 'goalkeeper' && age !== '3-5') {
      return playerProgrammes.find((p) => p.id === 'goalkeeper-academy') || playerProgrammes[0];
    }
    const idMap: Record<AgeBracket, string> = {
      '3-5': 'little-ballers',
      '6-8': 'academy-prep',
      '9-12': 'foundation-squads',
      '13-16': 'youth-development',
    };
    return playerProgrammes.find((p) => p.id === idMap[age]) || playerProgrammes[0];
  }, [age, focus]);

  const matchingSlots = useMemo(() => {
    const byProgramme = trainingSchedule.filter((slot) => {
      if (matchedProgramme.id === 'little-ballers') return slot.ageGroup.includes('Little Ballers');
      if (matchedProgramme.id === 'academy-prep') return slot.ageGroup.includes('Academy Prep');
      if (matchedProgramme.id === 'foundation-squads') return slot.ageGroup.includes('Foundation');
      if (matchedProgramme.id === 'youth-development') return slot.ageGroup.includes('Youth Development');
      if (matchedProgramme.id === 'girls-development') return slot.ageGroup.includes('Girls');
      if (matchedProgramme.id === 'goalkeeper-academy') return slot.ageGroup.includes('Goalkeeper');
      return true;
    });
    if (area === 'All') return byProgramme.slice(0, 3);
    const filtered = byProgramme.filter((s) => s.locationArea === area);
    return (filtered.length > 0 ? filtered : byProgramme).slice(0, 3);
  }, [matchedProgramme, area]);

  const isAreaFallback =
    area !== 'All' &&
    !matchingSlots.some((s) => s.locationArea === area);

  return (
    <section
      id="cohort-finder"
      className="py-20 bg-white text-ink border-b border-ink/10 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Interactive Selector */}
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-2">
              <span className="eyebrow text-gold-deep">Interactive Parent Tool</span>
              <h2 className="display text-4xl sm:text-5xl uppercase text-ink">
                Find Your Child&apos;s{' '}
                <span className="accent font-serif italic text-gold-deep normal-case">
                  Ideal Cohort.
                </span>
              </h2>
              <p className="text-sm text-muted font-sans leading-relaxed">
                Select your child&apos;s age, training focus, and preferred Kathmandu Valley area to see their recommended programme and available weekly timings.
              </p>
            </div>

            {/* Step 1: Age */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted font-bold block">
                1. Child&apos;s Age Group
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {AGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setAge(opt.key);
                      if (opt.key === '3-5') setFocus('all-round');
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      age === opt.key
                        ? 'bg-ink text-white border-ink shadow-lg'
                        : 'bg-chalk text-ink border-ink/10 hover:border-ink/40'
                    }`}
                  >
                    <span
                      className={`display text-xl block ${
                        age === opt.key ? 'text-gold' : 'text-ink'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span
                      className={`text-[11px] font-sans ${
                        age === opt.key ? 'text-chalk/70' : 'text-muted'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Focus */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted font-bold block">
                2. Pathway Focus
              </label>
              <div className="flex flex-wrap gap-2">
                {FOCUS_OPTIONS.map((opt) => {
                  const disabled = age === '3-5' && opt.key !== 'all-round';
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={disabled}
                      onClick={() => setFocus(opt.key)}
                      className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all ${
                        focus === opt.key
                          ? 'bg-gold text-ink border-gold shadow-sm'
                          : disabled
                          ? 'bg-chalk/50 text-muted/40 border-ink/5 cursor-not-allowed'
                          : 'bg-chalk text-ink border-ink/10 hover:border-ink/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {age === '3-5' && (
                <p className="text-[11px] text-muted font-sans">
                  Boys and girls ages 3–5 start together in our joyful Little Ballers foundation group.
                </p>
              )}
            </div>

            {/* Step 3: Area */}
            <div className="space-y-2.5">
              <label className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted font-bold block">
                3. Preferred Kathmandu Valley Area
              </label>
              <div className="flex flex-wrap gap-2">
                {AREA_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setArea(opt)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                      area === opt
                        ? 'bg-ink text-gold border-ink'
                        : 'bg-white text-ink/80 border-ink/15 hover:border-ink'
                    }`}
                  >
                    {opt === 'All' ? 'All Valley Hubs' : opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Matched Recommendation Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-ink text-chalk border border-white/10 overflow-hidden shadow-2xl">
              <div className="relative h-56 w-full bg-ink-2">
                <Image
                  src={matchedProgramme.image}
                  alt={matchedProgramme.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-top opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold text-ink font-mono text-[10px] font-bold uppercase tracking-wider">
                    <Sparkles size={11} /> Recommended Match
                  </span>
                  <span className="px-3 py-1 rounded-full bg-ink/80 border border-white/15 text-chalk font-mono text-[10px] uppercase">
                    {matchedProgramme.ageBadge}
                  </span>
                </div>
                <div className="absolute bottom-4 left-6 right-6">
                  <h3 className="display text-3xl sm:text-4xl uppercase text-white">
                    {matchedProgramme.name}
                  </h3>
                  <p className="text-xs sm:text-sm font-serif italic text-gold mt-0.5">
                    {matchedProgramme.tagline}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-chalk/80 pb-4 border-b border-white/10">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} className="text-gold" /> {matchedProgramme.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={14} className="text-gold" /> {matchedProgramme.frequency}
                  </span>
                </div>

                {/* Matching Timings */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold font-bold">
                      Available Weekly Slots
                    </span>
                    {isAreaFallback && (
                      <span className="text-[10px] font-sans text-chalk/60">
                        Nearest active hubs shown
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {matchingSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <MapPin size={12} className="text-gold shrink-0" />
                            <span>{slot.venueName}</span>
                          </div>
                          <div className="text-[11px] text-chalk/70 font-sans mt-0.5">
                            {slot.days.join(', ')} • {slot.timing}
                          </div>
                        </div>
                        <a
                          href={`https://maps.google.com/?q=${encodeURIComponent(slot.mapQuery)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-mono uppercase tracking-wider text-gold hover:underline shrink-0"
                        >
                          Map →
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      trackCtaClick({
                        ctaText: `Book Trial — ${matchedProgramme.name}`,
                        ctaType: 'cohort_finder_trial_cta',
                        ctaLocation: 'cohort_finder',
                        destinationUrl: '#enquiry-modal',
                      });
                      openEnquiry('register', 'academy', matchedProgramme.enquiryOption);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-gold hover:bg-chalk text-ink font-bold text-xs uppercase tracking-[0.14em] transition-colors"
                  >
                    Book a Trial for {matchedProgramme.name} <ArrowRight size={14} />
                  </button>
                  <Link
                    href={`/programs/${matchedProgramme.id}`}
                    className="py-3.5 px-5 rounded-full border border-white/20 hover:border-gold text-chalk hover:text-gold text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Full Syllabus
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* "What Happens at Your First Trial?" 3-Step Parent Reassurance Strip */}
        <div className="rounded-3xl bg-chalk border border-ink/10 p-7 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-ink/10 pb-5">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-gold-deep font-bold flex items-center gap-1.5">
                <ShieldCheck size={14} /> First-Time Parent Guide
              </span>
              <h3 className="display text-3xl sm:text-4xl uppercase text-ink mt-1">
                What Happens At Your First Trial?
              </h3>
            </div>
            <span className="text-xs text-muted font-sans flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-gold-deep" /> Complete beginners welcome in every age group
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIRST_TRIAL_STEPS.map((s) => (
              <div key={s.num} className="space-y-2">
                <span className="font-mono text-xs font-bold tracking-widest text-gold-deep">
                  STEP {s.num}
                </span>
                <h4 className="display text-2xl uppercase text-ink">{s.title}</h4>
                <p className="text-sm text-muted font-sans leading-relaxed">
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
