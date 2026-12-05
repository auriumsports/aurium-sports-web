import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { readCmsStore, writeCmsStore } from "@/lib/cms/cms-repo";

const trackSchema = z.object({
  event: z.enum([
    "ad_impression",
    "ad_click",
    "popup_impression",
    "popup_click",
    "popup_dismiss",
    "campaign_cta_click",
    "attributed_lead",
  ]),
  campaignId: z.string().min(2).max(80),
  placementCode: z.string().max(40).default("PLACEMENT_A"),
  device: z.enum(["desktop", "mobile"]).default("desktop"),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid tracking event." }, { status: 400 });
  }

  const store = readCmsStore();
  const campaign = store.campaigns.find((c) => c.id === parsed.data.campaignId);
  const notice = store.notices.find((n) => n.id === parsed.data.campaignId);
  const campaignName = campaign?.name || notice?.title || parsed.data.campaignId;

  const today = new Date().toISOString().slice(0, 10);
  const key = `${parsed.data.campaignId}|${parsed.data.placementCode}|${today}|${parsed.data.device}`;

  let bucket = store.analytics.find((a) => a.key === key);
  if (!bucket) {
    bucket = {
      key,
      campaignId: parsed.data.campaignId,
      campaignName,
      placementCode: parsed.data.placementCode,
      date: today,
      device: parsed.data.device,
      impressions: 0,
      clicks: 0,
      ctaClicks: 0,
      popupDismissals: 0,
      attributedLeads: 0,
    };
    store.analytics.push(bucket);
  }

  switch (parsed.data.event) {
    case "ad_impression":
    case "popup_impression":
      bucket.impressions += 1;
      break;
    case "ad_click":
    case "popup_click":
      bucket.clicks += 1;
      break;
    case "campaign_cta_click":
      bucket.ctaClicks += 1;
      break;
    case "popup_dismiss":
      bucket.popupDismissals += 1;
      break;
    case "attributed_lead":
      // Strictly called ONLY after verified server form submission
      bucket.attributedLeads += 1;
      break;
  }

  writeCmsStore(store);
  return NextResponse.json({ ok: true });
}
