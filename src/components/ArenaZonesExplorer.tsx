'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { trackCtaClick } from '@/lib/analytics';

const ARENA_ZONES = [
  {
    id: 'turf',
    code: 'ZONE 01',
    title: '7v7 Commercial Artificial Turf',
    metric: '130 ft × 95 ft',
    image: '/images/arena/aurium-arena-7v7-turf-masterplan-pasikot-kathmandu.png',
    imageAlt:
      'Aurium Arena 130 ft by 95 ft 7v7 artificial turf pitch architectural masterplan in Pasikot, Kathmandu',
    summary:
      'Full-dimension 7v7 commercial playing surface engineered for high-frequency daily academy cohorts, inter-school competitions, corporate leagues, and evening recreational bookings.',
    highlights: [
      'Positioned on a 22,352 sq.ft. integrated sports & hospitality footprint in Pasikot, Budhanilkantha',
      'Sized for 7v7 competitive football and modular cross-pitch youth training stations',
      'High-durability perimeter netting and structured drainage for year-round Kathmandu play',
      'Direct anchor demand from Aurium Sports academy cohorts and partner schools',
    ],
  },
  {
    id: 'grandstands',
    code: 'ZONE 02',
    title: 'Dual 3-Tier Spectator Grandstands',
    metric: '~260 Public Seats',
    image: '/images/arena/aurium-arena-spectator-seating-grandstand-plan.png',
    imageAlt:
      'Aurium Arena dual 3-tier public spectator grandstand architectural seating plan',
    summary:
      'Purpose-built spectator capacity designed to transform ordinary turf rentals into genuine matchday experiences for parents, school communities, and regional tournament finals.',
    highlights: [
      'Two 3-tier tiered grandstands providing unobstructed sightlines across the entire 7v7 pitch',
      'Accommodates ~260 seated spectators during school finals, corporate cups, and community events',
      'Clear circulation separating player technical zones from family and spectator seating',
      'Creates natural dwell-time synergy with the adjacent hospitality and viewing deck',
    ],
  },
  {
    id: 'restaurant',
    code: 'ZONE 03',
    title: 'Elevated Glass Restaurant & Viewing Deck',
    metric: '+4.5 ft Elevation',
    image: '/images/arena/aurium-arena-elevated-restaurant-viewing-deck-plan.png',
    imageAlt:
      'Aurium Arena elevated +4.5 ft glass-fronted restaurant and viewing deck architectural plan',
    summary:
      'A signature hospitality differentiator overlooking the pitch—giving parents, corporate guests, and local diners a climate-protected vantage point above match action.',
    highlights: [
      'Elevated +4.5 ft above pitch level with panoramic glass frontage across the playing field',
      'Serves parents waiting during academy sessions, weekend families, and tournament spectators',
      'Designed for independent F&B operator collaboration or integrated venue hospitality',
      'Supports private corporate matchday hosting, team briefings, and post-match awards',
    ],
  },
  {
    id: 'broadcast',
    code: 'ZONE 04',
    title: 'Roof-Mounted LED & 6-Camera Broadcast Rig',
    metric: '6-Camera Pre-Wired',
    image: '/images/arena/aurium-arena-7v7-turf-masterplan-pasikot-kathmandu.png',
    imageAlt:
      'Aurium Arena roof-mounted LED floodlighting and 6-camera broadcast pre-wired venue layout',
    summary:
      'Modern evening playability and media-ready infrastructure built into the venue shell so tournaments, leagues, and partner brands gain clean broadcast visibility.',
    highlights: [
      'Roof-mounted LED floodlighting engineered for glare-controlled evening corporate and league play',
      'Pre-wired 6-camera vantage architecture for livestreaming, match highlights, and tactical review',
      'Dedicated sponsor perimeter visibility and digital scoreboard integration readiness',
      'Enables repeatable tournament media assets for institutional and corporate partners',
    ],
  },
];

export function ArenaZonesExplorer() {
  const [activeId, setActiveId] = useState(ARENA_ZONES[0].id);
  const current = ARENA_ZONES.find((z) => z.id === activeId) || ARENA_ZONES[0];

  return (
    <section
      id="arena-zones"
      className="py-20 lg:py-24 bg-ink-2 border-b border-white/10 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-gold font-bold">
              <Layers size={14} /> Interactive Architectural Walkthrough
            </span>
            <h2 className="display text-4xl sm:text-5xl uppercase text-white">
              Explore The{' '}
              <span className="accent font-serif italic text-gold normal-case">
                Arena Zones.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-chalk/75 font-sans leading-relaxed">
              Inspect the four core commercial and operational components of the approved Pasikot venue concept. Detailed private documentation is shared strictly upon verified investor enquiry.
            </p>
          </div>

          <a
            href="#invest-form"
            onClick={() =>
              trackCtaClick({
                ctaText: 'Request Confidential Concept Dossier',
                ctaType: 'arena_investment_cta',
                ctaLocation: 'arena_zones_explorer',
                destinationUrl: '#invest-form',
              })
            }
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gold hover:bg-chalk text-ink font-bold text-xs uppercase tracking-[0.14em] transition-colors shrink-0"
          >
            Request Confidential Dossier <ArrowRight size={14} />
          </a>
        </div>

        {/* Zone Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ARENA_ZONES.map((zone) => {
            const active = zone.id === activeId;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setActiveId(zone.id)}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  active
                    ? 'bg-ink border-gold text-white shadow-xl'
                    : 'bg-white/[0.03] border-white/10 text-chalk/70 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">
                    {zone.code}
                  </span>
                  <span className="text-[10px] font-mono text-chalk/60">
                    {zone.metric}
                  </span>
                </div>
                <div className="display text-lg uppercase leading-snug">
                  {zone.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Zone Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-ink border border-white/15 p-6 sm:p-8 shadow-2xl">
          <div className="lg:col-span-7 relative aspect-[16/10] rounded-2xl overflow-hidden bg-ink-3 border border-white/10">
            <Image
              key={current.id}
              src={current.image}
              alt={current.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-ink/85 border border-gold/40 text-gold font-mono text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm">
              {current.code} • {current.metric}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-gold font-bold">
                Approved Venue Specification
              </span>
              <h3 className="display text-3xl uppercase text-white mt-1">
                {current.title}
              </h3>
              <p className="text-sm text-chalk/80 font-sans leading-relaxed mt-2">
                {current.summary}
              </p>
            </div>

            <ul className="space-y-2.5 pt-2 border-t border-white/10">
              {current.highlights.map((h) => (
                <li
                  key={h}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-chalk/85 font-sans leading-snug"
                >
                  <CheckCircle2 size={15} className="text-gold shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
