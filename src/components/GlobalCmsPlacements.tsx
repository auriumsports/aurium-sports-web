'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, AlertTriangle, ArrowRight } from 'lucide-react';
import type { PopupFrequency, PopupStyle } from '@/lib/cms/cms-types';

interface ResolvedNoticeStrip {
  source: 'notice' | 'campaign';
  id: string;
  text: string;
  ctaText: string;
  ctaUrl: string;
  isUrgent: boolean;
}

interface ResolvedPopup {
  source: 'notice' | 'campaign';
  id: string;
  headline: string;
  subheadline: string;
  body: string;
  imageUrl: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  delaySec: number;
  frequency: PopupFrequency;
  style: PopupStyle;
  isUrgent: boolean;
}

function getDeviceType(): 'desktop' | 'mobile' {
  if (typeof window === 'undefined') return 'desktop';
  return window.innerWidth < 768 ? 'mobile' : 'desktop';
}

function trackCmsEvent(
  event: 'ad_impression' | 'ad_click' | 'popup_impression' | 'popup_click' | 'popup_dismiss' | 'campaign_cta_click',
  campaignId: string,
  placementCode: string
) {
  try {
    const device = getDeviceType();
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', event, {
        campaign_id: campaignId,
        placement_id: placementCode,
        device_category: device,
      });
    }
    fetch('/api/public/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, campaignId, placementCode, device }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // non-blocking analytics
  }
}

function shouldShowPopup(id: string, frequency: PopupFrequency): boolean {
  if (frequency === 'EVERY_VISIT') return true;
  try {
    const storageKey = `aurium_popup_seen_${id}`;
    if (frequency === 'ONCE_PER_SESSION') {
      return !sessionStorage.getItem(storageKey);
    }
    const stored = localStorage.getItem(storageKey);
    if (!stored) return true;
    if (frequency === 'ONCE_PER_CAMPAIGN') return false;
    // ONCE_PER_DAY
    const lastMs = Number(stored);
    return Number.isNaN(lastMs) || Date.now() - lastMs > 24 * 60 * 60 * 1000;
  } catch {
    return true;
  }
}

function markPopupSeen(id: string, frequency: PopupFrequency) {
  try {
    const storageKey = `aurium_popup_seen_${id}`;
    if (frequency === 'ONCE_PER_SESSION') {
      sessionStorage.setItem(storageKey, String(Date.now()));
    } else {
      localStorage.setItem(storageKey, String(Date.now()));
    }
  } catch {
    // storage unavailable
  }
}

export function GlobalCmsPlacements() {
  const pathname = usePathname();
  const [strip, setStrip] = useState<ResolvedNoticeStrip | null>(null);
  const [stripDismissed, setStripDismissed] = useState(false);
  const [popup, setPopup] = useState<ResolvedPopup | null>(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isExcluded =
    !pathname || pathname.startsWith('/admin') || pathname.startsWith('/aic-titans-cup');

  useEffect(() => {
    if (isExcluded) return;
    let active = true;

    fetch(`/api/public/placements?path=${encodeURIComponent(pathname)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;

        if (data.noticeStrip) {
          setStrip(data.noticeStrip);
          trackCmsEvent('ad_impression', data.noticeStrip.id, 'PLACEMENT_E');
        } else {
          setStrip(null);
        }

        const p: ResolvedPopup | null = data.activePopup || null;
        if (p && shouldShowPopup(p.id, p.frequency)) {
          setPopup(p);
          const delayMs = Math.max(1, p.delaySec || 4) * 1000;
          timerRef.current = setTimeout(() => {
            if (!active) return;
            setPopupOpen(true);
            markPopupSeen(p.id, p.frequency);
            trackCmsEvent('popup_impression', p.id, 'PLACEMENT_B');
          }, delayMs);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isExcluded, pathname]);

  if (isExcluded) return null;

  return (
    <>
      {/* Placement E: Global Website Notice Strip */}
      {strip && !stripDismissed && (
        <div
          className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-lg z-40 rounded-xl shadow-xl border px-4 py-3 flex items-center justify-between gap-3 ${
            strip.isUrgent
              ? 'bg-[#991B1B] text-white border-red-400/40'
              : 'bg-[#0B1210] text-white border-[#FBC108]/40'
          }`}
          role="region"
          aria-label="Official Notice"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {strip.isUrgent && <AlertTriangle className="w-4 h-4 text-[#FBC108] shrink-0" />}
            <span className="text-xs font-semibold truncate">{strip.text}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={strip.ctaUrl || '/announcements'}
              onClick={() => trackCmsEvent('ad_click', strip.id, 'PLACEMENT_E')}
              className="px-2.5 py-1 rounded-md bg-[#FBC108] text-[#0B1210] text-[11px] font-extrabold whitespace-nowrap"
            >
              {strip.ctaText}
            </Link>
            <button
              type="button"
              onClick={() => setStripDismissed(true)}
              aria-label="Dismiss announcement"
              className="p-1 rounded text-white/70 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Placement B: Single Priority-Resolved Delayed Popup */}
      {popup && popupOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={popup.headline}
          onClick={() => {
            setPopupOpen(false);
            trackCmsEvent('popup_dismiss', popup.id, 'PLACEMENT_B');
          }}
        >
          <div
            className="relative bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#E5E3DB]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setPopupOpen(false);
                trackCmsEvent('popup_dismiss', popup.id, 'PLACEMENT_B');
              }}
              aria-label="Close announcement"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#0B1210]/80 text-white flex items-center justify-center hover:bg-[#0B1210]"
            >
              <X className="w-4 h-4" />
            </button>

            {popup.imageUrl && popup.style !== 'TEXT_FIRST' && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={popup.imageUrl}
                alt={popup.headline}
                className="w-full h-56 object-cover bg-[#0B1210]"
              />
            )}

            <div className="p-6 space-y-3">
              {popup.subheadline && (
                <div
                  className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${
                    popup.isUrgent ? 'text-red-700' : 'text-[#B58500]'
                  }`}
                >
                  {popup.subheadline}
                </div>
              )}
              <h2 className="text-xl font-extrabold text-[#0B1210] leading-tight">
                {popup.headline}
              </h2>
              {popup.body && (
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">{popup.body}</p>
              )}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <Link
                  href={popup.ctaUrl || '/announcements'}
                  onClick={() => {
                    trackCmsEvent('popup_click', popup.id, 'PLACEMENT_B');
                    setPopupOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0B1210] hover:bg-[#1A2A22] text-[#FBC108] text-xs font-extrabold transition"
                >
                  <span>{popup.ctaText || 'Learn More'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                {popup.secondaryCtaText && popup.secondaryCtaUrl && (
                  <Link
                    href={popup.secondaryCtaUrl}
                    onClick={() => setPopupOpen(false)}
                    className="px-4 py-2.5 rounded-lg border border-[#D4D1C7] text-xs font-bold text-[#0B1210]"
                  >
                    {popup.secondaryCtaText}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
