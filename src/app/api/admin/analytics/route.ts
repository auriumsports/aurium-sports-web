import { NextRequest, NextResponse } from "next/server";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { readCmsStore } from "@/lib/cms/cms-repo";

export async function GET(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.ANALYTICS_VIEW);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const campaignId = searchParams.get("campaignId") || "";
  const placementCode = searchParams.get("placementCode") || "";
  const device = searchParams.get("device") || "";

  const store = readCmsStore();
  const filtered = store.analytics.filter((row) => {
    if (campaignId && row.campaignId !== campaignId) return false;
    if (placementCode && row.placementCode !== placementCode) return false;
    if (device && row.device !== device) return false;
    return true;
  });

  // Aggregate by campaign
  const byCampaign = new Map<
    string,
    {
      campaignId: string;
      campaignName: string;
      impressions: number;
      clicks: number;
      ctaClicks: number;
      popupDismissals: number;
      attributedLeads: number;
      ctr: number;
    }
  >();

  for (const r of filtered) {
    const prev = byCampaign.get(r.campaignId) || {
      campaignId: r.campaignId,
      campaignName: r.campaignName,
      impressions: 0,
      clicks: 0,
      ctaClicks: 0,
      popupDismissals: 0,
      attributedLeads: 0,
      ctr: 0,
    };
    prev.impressions += r.impressions;
    prev.clicks += r.clicks;
    prev.ctaClicks += r.ctaClicks;
    prev.popupDismissals += r.popupDismissals;
    prev.attributedLeads += r.attributedLeads;
    prev.ctr = prev.impressions > 0 ? Number((((prev.clicks + prev.ctaClicks) / prev.impressions) * 100).toFixed(2)) : 0;
    byCampaign.set(r.campaignId, prev);
  }

  return NextResponse.json({
    summary: Array.from(byCampaign.values()).sort((a, b) => b.impressions - a.impressions),
    rows: filtered,
  });
}
