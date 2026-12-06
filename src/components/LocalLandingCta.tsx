'use client';

import React from 'react';
import { useEnquiry } from './EnquiryContext';
import { site } from '@/data/site';
import { trackCtaClick, trackWhatsAppClick } from '@/lib/analytics';
import { MessageCircle, ArrowRight } from 'lucide-react';

interface LocalLandingCtaProps {
  enquiryKind: 'register' | 'partner' | 'inquiry';
  enquiryOption: string;
  whatsappText: string;
  pageSlug: string;
  primaryLabel?: string;
}

export function LocalLandingCta({
  enquiryKind,
  enquiryOption,
  whatsappText,
  pageSlug,
  primaryLabel,
}: LocalLandingCtaProps) {
  const { openEnquiry } = useEnquiry();
  const waHref = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(whatsappText)}`;
  const btnLabel =
    primaryLabel ||
    (enquiryKind === 'partner' ? 'Request School Partnership' : 'Book a Free Trial');

  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <button
        type="button"
        onClick={() => {
          trackCtaClick({
            ctaText: btnLabel,
            ctaType: enquiryKind,
            ctaLocation: `local_landing_${pageSlug}`,
          });
          openEnquiry(enquiryKind, undefined, enquiryOption);
        }}
        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold text-ink hover:bg-white font-bold text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95"
      >
        <span>{btnLabel}</span>
        <ArrowRight size={15} />
      </button>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsAppClick(`local_landing_${pageSlug}`)}
        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs uppercase tracking-widest transition-all shadow-md"
      >
        <MessageCircle size={15} />
        <span>WhatsApp +977-9828978044</span>
      </a>
    </div>
  );
}
