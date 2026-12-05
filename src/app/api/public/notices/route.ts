import { NextRequest, NextResponse } from "next/server";
import { isLiveAt, readCmsStore } from "@/lib/cms/cms-repo";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const store = readCmsStore();
  const now = new Date();

  const liveNotices = store.notices
    .filter((n) => n.showOnBoard && isLiveAt(n.status, n.publishAt, n.expireAt, now))
    .sort((a, b) => Number(b.isUrgent) - Number(a.isUrgent) || Number(b.isFeatured) - Number(a.isFeatured) || b.createdAt.localeCompare(a.createdAt));

  if (slug) {
    const match = liveNotices.find((n) => n.slug === slug);
    if (!match) return NextResponse.json({ error: "Notice not found." }, { status: 404 });
    return NextResponse.json({ notice: match });
  }

  return NextResponse.json({
    total: liveNotices.length,
    notices: liveNotices,
    categories: store.noticeCategories,
  });
}
