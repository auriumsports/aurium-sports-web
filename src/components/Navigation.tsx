'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEnquiry } from './EnquiryContext';
import { site } from '@/data/site';
import { pathwayLinks, serviceGroups, primaryLinks } from '@/data/navigation';
import { Menu, X, ChevronDown, MessageCircle, ArrowRight, Calendar } from 'lucide-react';
import { trackWhatsAppClick, trackCtaClick } from '@/lib/analytics';

const CLOSE_DELAY_MS = 160;

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileProgrammesOpen, setMobileProgrammesOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const { openEnquiry } = useEnquiry();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the mega menu with Escape for keyboard users.
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [megaOpen]);

  // Reset menus on route change.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
    setMegaOpen(false);
    setMobileProgrammesOpen(false);
  }

  if (pathname?.startsWith('/aic-titans-cup') || pathname?.startsWith('/admin')) {
    return null;
  }

  // Hover intent: small delay prevents the panel flickering shut when moving the cursor into it.
  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const scheduleCloseMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), CLOSE_DELAY_MS);
  };

  const isHome = pathname === '/';
  const isTransparent = isHome && !scrolled && !mobileOpen && !megaOpen;
  const programmesActive =
    pathname.startsWith('/programs') || pathname.startsWith('/services');

  const bookTrial = (location: string) => {
    trackCtaClick({
      ctaText: 'Book a Trial',
      ctaType: 'academy_enrollment_cta',
      ctaLocation: location,
      destinationUrl: '#enquiry-modal',
    });
    setMegaOpen(false);
    setMobileOpen(false);
    openEnquiry('register', 'academy');
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isTransparent
            ? 'bg-gradient-to-b from-ink/80 via-ink/35 to-transparent py-5 border-b border-transparent'
            : 'bg-ink/95 backdrop-blur-xl py-3.5 shadow-2xl border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-lg p-1"
          >
            <div className="relative w-11 h-11 shrink-0 drop-shadow-[0_2px_8px_rgba(251,193,8,0.3)] transition-transform duration-300 group-hover:scale-105">
              <Image src="/images/logo-512.png" alt="Aurium Sports Crest" fill sizes="44px" className="object-contain" priority />
            </div>
            <div className="flex flex-col">
              <span className="font-display tracking-tight text-lg sm:text-xl md:text-2xl text-chalk leading-none whitespace-nowrap group-hover:text-gold transition-colors">
                AURIUM SPORTS
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.25em] text-gold font-bold font-sans mt-1 leading-none whitespace-nowrap">
                Kathmandu • Nepal
              </span>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
            <div onMouseEnter={openMega} onMouseLeave={scheduleCloseMega}>
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                aria-expanded={megaOpen}
                aria-controls="programmes-mega-menu"
                className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest transition-colors py-2 ${
                  programmesActive || megaOpen ? 'text-gold' : 'text-chalk/90 hover:text-gold'
                }`}
              >
                Programmes
                <ChevronDown size={14} className={`transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs font-bold uppercase tracking-widest transition-colors ${
                  pathname === link.href ? 'text-gold' : 'text-chalk/90 hover:text-gold'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA actions */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('header_navbar')}
              className="p-2.5 rounded-full bg-white/10 hover:bg-[#25D366] text-chalk transition-colors"
              title="Chat on WhatsApp"
              aria-label="Chat on WhatsApp"
            >
              <MessageCircle size={18} />
            </a>
            <button
              type="button"
              onClick={() => bookTrial('header_navbar')}
              className="group inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-gold hover:bg-chalk text-ink text-xs font-bold uppercase tracking-[0.14em] transition-all duration-300 shadow-lg shadow-gold/20 active:scale-[0.97]"
            >
              <span>Book a Trial</span>
              <span className="w-7 h-7 rounded-full bg-ink text-gold flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight size={14} />
              </span>
            </button>
          </div>

          {/* Mobile triggers */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => bookTrial('header_mobile')}
              className="sm:hidden px-3.5 py-1.5 bg-gold text-ink text-[10px] font-bold uppercase tracking-wider rounded-full whitespace-nowrap shadow-sm"
            >
              Book Trial
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 text-chalk hover:text-gold focus:outline-none"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {/* Desktop mega menu: four short columns instead of one long list */}
        {megaOpen && (
          <div
            id="programmes-mega-menu"
            onMouseEnter={openMega}
            onMouseLeave={scheduleCloseMega}
            className="hidden lg:block absolute left-0 right-0 top-full pt-3"
          >
            <div className="max-w-7xl mx-auto px-8">
              <div className="rounded-3xl bg-ink border border-white/15 shadow-2xl overflow-hidden grid grid-cols-12">
                {/* Column 1: age-based player pathways */}
                <div className="col-span-4 p-7 border-r border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold font-bold">
                      Player Pathways
                    </span>
                    <Link href="/programs" className="text-[11px] font-bold text-chalk/70 hover:text-gold">
                      Compare all →
                    </Link>
                  </div>
                  <ul className="space-y-0.5">
                    {pathwayLinks.map((p) => (
                      <li key={p.href}>
                        <Link
                          href={p.href}
                          className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-white/5 group transition-colors"
                        >
                          <span className="text-sm font-semibold text-chalk group-hover:text-gold transition-colors">
                            {p.label}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-chalk/60 px-2 py-0.5 rounded-full border border-white/10 whitespace-nowrap">
                            {p.note}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Column 2: grouped services in a 2x2 grid */}
                <div className="col-span-5 p-7 grid grid-cols-2 gap-x-6 gap-y-6">
                  {serviceGroups.map((group) => (
                    <div key={group.title}>
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold font-bold block mb-2.5">
                        {group.title}
                      </span>
                      <ul className="space-y-1.5">
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <Link href={link.href} className="block group">
                              <span className="text-[13px] font-semibold text-chalk group-hover:text-gold transition-colors">
                                {link.label}
                              </span>
                              {link.note && (
                                <span className="block text-[11px] text-chalk/50 leading-snug">{link.note}</span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Column 3: featured visual + quick actions */}
                <div className="col-span-3 relative min-h-[320px] bg-ink-2">
                  <Image
                    src="/images/curated/prog-girls.webp"
                    alt="Aurium Sports girls' development players in match action"
                    fill
                    sizes="320px"
                    className="object-cover object-top opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 space-y-3">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold font-bold">
                      New to Aurium?
                    </span>
                    <p className="display text-2xl uppercase text-white leading-tight">
                      Try a session before you join.
                    </p>
                    <button
                      type="button"
                      onClick={() => bookTrial('header_mega_menu')}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-gold hover:bg-chalk text-ink text-xs font-bold uppercase tracking-[0.14em] transition-colors"
                    >
                      Book a Trial <ArrowRight size={14} />
                    </button>
                    <Link
                      href="/schedule"
                      className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-chalk/80 hover:text-gold"
                    >
                      <Calendar size={13} /> Timings & Training Grounds
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile drawer: short primary list, programmes collapse into an accordion */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-ink pt-24 pb-8 px-6 overflow-y-auto flex flex-col justify-between lg:hidden">
          <nav className="space-y-1" aria-label="Mobile">
            <Link href="/" className="block py-3 display text-3xl uppercase text-chalk hover:text-gold border-b border-white/10">
              Home
            </Link>

            <div className="border-b border-white/10">
              <button
                type="button"
                onClick={() => setMobileProgrammesOpen((v) => !v)}
                aria-expanded={mobileProgrammesOpen}
                className="w-full flex items-center justify-between py-3 display text-3xl uppercase text-chalk hover:text-gold"
              >
                Programmes
                <ChevronDown size={22} className={`transition-transform ${mobileProgrammesOpen ? 'rotate-180 text-gold' : ''}`} />
              </button>

              {mobileProgrammesOpen && (
                <div className="pb-5 space-y-5">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold font-bold block mb-2">
                      Player Pathways
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {pathwayLinks.map((p) => (
                        <Link
                          key={p.href}
                          href={p.href}
                          className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-gold"
                        >
                          <span className="block text-sm font-semibold text-chalk leading-tight">{p.label}</span>
                          <span className="block text-[10px] font-mono text-chalk/60 mt-0.5">{p.note}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                    {serviceGroups.map((group) => (
                      <div key={group.title}>
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold font-bold block mb-1.5">
                          {group.title}
                        </span>
                        <ul className="space-y-1.5">
                          {group.links.map((link) => (
                            <li key={link.href}>
                              <Link href={link.href} className="text-sm text-chalk/85 hover:text-gold">
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block py-3 display text-3xl uppercase border-b border-white/10 hover:text-gold ${
                  pathname === link.href ? 'text-gold' : 'text-chalk'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <Link href="/schedule" className="flex items-center gap-2 pt-4 text-sm font-semibold text-chalk/80 hover:text-gold">
              <Calendar size={15} className="text-gold" /> Timings & Training Grounds
            </Link>
          </nav>

          <div className="pt-6 mt-6 border-t border-white/10 space-y-4">
            <button
              type="button"
              onClick={() => bookTrial('mobile_drawer')}
              className="w-full py-4 bg-gold text-ink font-bold uppercase tracking-wider text-sm rounded-full text-center"
            >
              Book a Trial
            </button>
            <div className="flex justify-between items-center text-xs text-chalk/60">
              <span>{site.phones[0]}</span>
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick('mobile_drawer')}
                className="text-gold font-bold flex items-center gap-1"
              >
                <MessageCircle size={14} /> WhatsApp Chat
              </a>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-gold">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
              <span className="text-white/20">•</span>
              <a href={site.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a>
              <span className="text-white/20">•</span>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
