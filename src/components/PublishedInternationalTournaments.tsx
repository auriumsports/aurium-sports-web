'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Globe, ArrowUpRight, Sparkles } from 'lucide-react';
import { useEnquiry } from './EnquiryContext';
import { buttonClass } from '@/lib/ui';

interface PublicTournament {
  id: string;
  slug: string;
  name: string;
  organizer: string;
  country: string;
  city: string;
  region: string;
  sport: string;
  format: string;
  ages: string;
  genders: string;
  hasGirls: boolean;
  minMatches: number;
  ed2027: { start: string; end: string; regClose: string; status: string };
  ed2026: { start: string; end: string; status: string };
  website: string;
  costs: Array<{ type: string; amount: number | null; currency: string; unit: string }>;
  itinerary: { airport: string; days: string; opening: string };
  isFeatured: boolean;
  publicNote: string | null;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDateRange(start?: string, end?: string) {
  if (!start || !/^\d{4}-\d{2}-\d{2}$/.test(start)) return 'Dates To Be Announced';
  const [sy, sm, sd] = start.split('-').map(Number);
  if (!end || !/^\d{4}-\d{2}-\d{2}$/.test(end)) return `${SHORT_MONTHS[sm - 1]} ${sd}, ${sy}`;
  const [, em, ed] = end.split('-').map(Number);
  if (sm === em) return `${SHORT_MONTHS[sm - 1]} ${sd}–${ed}, ${sy}`;
  return `${SHORT_MONTHS[sm - 1]} ${sd} – ${SHORT_MONTHS[em - 1]} ${ed}, ${sy}`;
}

export function PublishedInternationalTournaments() {
  const { openEnquiry } = useEnquiry();
  const [items, setItems] = useState<PublicTournament[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/public/tournaments', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (active) setItems(d.tournaments || []);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Strictly hidden when Aurium Admin has not posted any international tournaments to public
  if (!loaded || items.length === 0) return null;

  return (
    <section className="py-20 bg-[#F5F4EF] text-ink border-y border-[#E5E3DB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="eyebrow text-gold-deep">Curated International Exposure</span>
            <h2 className="display text-3xl sm:text-5xl uppercase tracking-tight text-ink">
              Selected International Tournaments
            </h2>
            <p className="text-sm text-muted font-sans leading-relaxed">
              Verified international youth football &amp; futsal tournaments currently selected by the Aurium Sports Directorate for squad participation and tour enquiries.
            </p>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-white border border-[#E5E3DB] text-ink">
            {items.length} {items.length === 1 ? 'Tournament' : 'Tournaments'} Open
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((t) => {
            const firstCost = t.costs.find((c) => c.amount !== null);
            return (
              <article
                key={t.id}
                className="bg-white rounded-2xl border border-[#E5E3DB] p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#134E3A] bg-[#E8F5EE] px-2.5 py-1 rounded-full">
                      <Globe className="w-3 h-3" />
                      {t.region} · {t.sport}
                    </span>
                    {t.isFeatured && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FEF8DF] text-[#9A7100]">
                        <Sparkles className="w-3 h-3" /> Featured
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="display text-2xl uppercase tracking-tight text-ink leading-tight">
                      {t.name}
                    </h3>
                    <p className="text-xs text-muted mt-1 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gold-deep" />
                      {t.city}, {t.country}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E3DB] text-xs">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted font-semibold">
                        2027 Dates
                      </div>
                      <div className="font-bold text-ink mt-0.5 inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#134E3A]" />
                        {formatDateRange(t.ed2027.start, t.ed2027.end)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted font-semibold">
                        Categories
                      </div>
                      <div className="font-bold text-ink mt-0.5">
                        {t.ages} · {t.genders}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-[#F5F4EF] text-ink">{t.format}</span>
                    <span className="px-2 py-0.5 rounded bg-[#F5F4EF] text-ink">
                      Min {t.minMatches} matches
                    </span>
                    {firstCost && firstCost.amount !== null && (
                      <span className="px-2 py-0.5 rounded bg-[#E8F5EE] text-[#134E3A]">
                        {firstCost.currency} {Number(firstCost.amount).toLocaleString()}{' '}
                        {firstCost.unit === 'Per Person' ? '/ person' : '/ team'}
                      </span>
                    )}
                  </div>

                  {t.publicNote && (
                    <p className="text-xs text-muted leading-relaxed">{t.publicNote}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F0EFEA]">
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry('inquiry', 'international-tours', `International Tour Enquiry: ${t.name}`)
                    }
                    className={buttonClass('gold', '!py-2 !px-4 text-[11px] font-bold uppercase tracking-wider')}
                  >
                    Enquire With Aurium
                  </button>
                  {t.website?.startsWith('http') && (
                    <a
                      href={t.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
                    >
                      Official Site <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
