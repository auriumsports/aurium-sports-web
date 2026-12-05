import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { getPrisma, isDatabaseConfigured } from "@/lib/cms/prisma";
import { getAllAdminTournaments } from "@/lib/cms/tournaments-repo";

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.DASHBOARD_VIEW);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const allTournaments = await getAllAdminTournaments();
  const publishedTournaments = allTournaments.filter((t) => t.isPublishedToPublic).length;
  const now = new Date();
  const in90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const upcomingFromSeed = allTournaments
    .filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.ed2027.start))
    .map((t) => ({
      id: t.id,
      editionYear: 2027,
      startDate: t.ed2027.start,
      tournament: { name: t.name, country: t.country, city: t.city, sport: t.sport },
    }))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 6);

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      stats: {
        totalTournaments: allTournaments.length,
        publishedTournaments,
        upcomingEditions: allTournaments.filter((t) => t.ed2027.status === "Confirmed").length,
        pendingVerification: 16,
        approachingDeadlines: allTournaments.filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.ed2027.regClose)).length,
        activeCampaigns: 0,
        scheduledCampaigns: 0,
        expiredCampaigns: 0,
        activeNotices: 0,
        pendingApprovals: 0,
        totalImpressions: 0,
        bannerClicks: 0,
        ctaClicks: 0,
        popupDismissals: 0,
        attributedLeads: 0,
      },
      upcomingEditions: upcomingFromSeed,
      approachingDeadlines: [],
      recentAuditLogs: [],
    });
  }

  const prisma = getPrisma();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [
    pendingVerification,
    approachingDeadlinesCount,
    activeCampaigns,
    scheduledCampaigns,
    expiredCampaigns,
    activeNotices,
    pendingApprovals,
    analyticsAgg,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.tournament.count({ where: { classification: { in: ["C", "E"] } } }),
    prisma.tournamentEdition.count({
      where: { registrationCloseAt: { gte: now, lte: in30Days } },
    }),
    prisma.campaign.count({ where: { status: "PUBLISHED" } }),
    prisma.campaign.count({ where: { status: "SCHEDULED" } }),
    prisma.campaign.count({ where: { status: "EXPIRED" } }),
    prisma.notice.count({ where: { status: "PUBLISHED" } }),
    prisma.approvalRequest.count({ where: { status: "PENDING" } }),
    prisma.campaignAnalytic.aggregate({
      _sum: {
        impressions: true,
        clicks: true,
        ctaClicks: true,
        popupDismissals: true,
        attributedLeads: true,
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalTournaments: allTournaments.length,
      publishedTournaments,
      upcomingEditions: allTournaments.filter((t) => t.ed2027.status === "Confirmed").length,
      pendingVerification,
      approachingDeadlines: approachingDeadlinesCount,
      activeCampaigns,
      scheduledCampaigns,
      expiredCampaigns,
      activeNotices,
      pendingApprovals,
      totalImpressions: analyticsAgg._sum.impressions ?? 0,
      bannerClicks: analyticsAgg._sum.clicks ?? 0,
      ctaClicks: analyticsAgg._sum.ctaClicks ?? 0,
      popupDismissals: analyticsAgg._sum.popupDismissals ?? 0,
      attributedLeads: analyticsAgg._sum.attributedLeads ?? 0,
    },
    upcomingEditions: upcomingFromSeed.filter((e) => new Date(e.startDate) <= in90Days).length > 0
      ? upcomingFromSeed.filter((e) => new Date(e.startDate) <= in90Days)
      : upcomingFromSeed,
    approachingDeadlines: [],
    recentAuditLogs,
  });
}
