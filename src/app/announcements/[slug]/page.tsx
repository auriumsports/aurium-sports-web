import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { isLiveAt, readCmsStore } from '@/lib/cms/cms-repo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = readCmsStore();
  const notice = store.notices.find((n) => n.slug === slug && isLiveAt(n.status, n.publishAt, n.expireAt));
  if (!notice) {
    return { title: 'Notice Not Found | Aurium Sports' };
  }
  return {
    title: `${notice.title} | Aurium Sports Announcements`,
    description: notice.summary,
    alternates: { canonical: `/announcements/${notice.slug}` },
    openGraph: {
      title: notice.title,
      description: notice.summary,
      images: notice.coverImageUrl ? [notice.coverImageUrl] : ['/images/hero-himalaya.jpg'],
    },
  };
}

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = readCmsStore();
  const notice = store.notices.find((n) => n.slug === slug && isLiveAt(n.status, n.publishAt, n.expireAt));

  if (!notice) {
    notFound();
  }

  return (
    <article className="min-h-screen bg-[#F5F4EF] py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <Link
          href="/announcements"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B6470] hover:text-[#0B1210]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> All Official Announcements
        </Link>

        <div className="bg-white rounded-2xl border border-[#E5E3DB] overflow-hidden shadow-xs">
          {notice.coverImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={notice.coverImageUrl}
              alt={notice.title}
              className="w-full h-64 sm:h-80 object-cover"
            />
          )}

          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-[#FEF8DF] text-[#9A7100] font-bold uppercase tracking-wider text-[11px]">
                {notice.category}
              </span>
              {notice.isUrgent && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 font-bold text-[11px]">
                  <AlertTriangle className="w-3 h-3" /> Urgent Notice
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[#5B6470]">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(notice.publishAt || notice.createdAt).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0B1210] leading-tight">
              {notice.title}
            </h1>

            <p className="text-base text-[#374151] font-medium leading-relaxed border-l-4 border-[#FBC108] pl-4">
              {notice.summary}
            </p>

            <div className="prose prose-sm max-w-none text-[#1F2937] whitespace-pre-line leading-relaxed pt-2">
              {notice.content}
            </div>

            {notice.ctaText && notice.ctaUrl && (
              <div className="pt-4 border-t border-[#E5E3DB]">
                <Link
                  href={notice.ctaUrl}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B1210] text-[#FBC108] text-xs font-extrabold uppercase tracking-wider hover:bg-[#1A2A22] transition"
                >
                  <span>{notice.ctaText}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
