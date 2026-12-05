import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import {
  CampaignItem,
  WEBSITE_PLACEMENTS,
  effectiveStatus,
  readCmsStore,
  writeCmsStore,
} from "@/lib/cms/cms-repo";
import { extractRequestMeta, logAuditEvent } from "@/lib/cms/audit";

const campaignSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(160),
  referenceCode: z.string().max(60).optional(),
  category: z.string().min(1).max(80),
  objective: z.string().max(240).optional().default(""),
  shortDescription: z.string().max(300).optional().default(""),
  headline: z.string().min(2).max(180),
  subheadline: z.string().max(220).optional().default(""),
  supportingText: z.string().max(600).optional().default(""),
  ctaText: z.string().max(60).optional().default("Learn More"),
  ctaUrl: z.string().max(300).optional().default("/programs"),
  secondaryCtaText: z.string().max(60).optional().default(""),
  secondaryCtaUrl: z.string().max(300).optional().default(""),
  disclaimer: z.string().max(240).optional().default(""),
  targetAudience: z.string().max(120).optional().default("All Visitors"),
  priority: z.enum(["CRITICAL", "HIGH", "NORMAL", "LOW"]).default("NORMAL"),
  status: z
    .enum(["DRAFT", "PENDING_APPROVAL", "SCHEDULED", "PUBLISHED", "PAUSED", "EXPIRED", "ARCHIVED"])
    .default("DRAFT"),
  startAt: z.string().nullable().optional().default(null),
  endAt: z.string().nullable().optional().default(null),
  timezone: z.string().default("Asia/Kathmandu"),
  desktopImageUrl: z.string().max(500).optional().default(""),
  mobileImageUrl: z.string().max(500).optional().default(""),
  popupImageUrl: z.string().max(500).optional().default(""),
  placements: z.array(z.string()).default([]),
  targetPages: z.array(z.string()).default(["*"]),
  popupStyle: z
    .enum(["IMAGE_ONLY", "IMAGE_WITH_TEXT", "IMAGE_WITH_CTA", "TEXT_FIRST", "FULL_WIDTH", "COMPACT_MODAL"])
    .default("IMAGE_WITH_CTA"),
  popupDelaySec: z.number().int().min(1).max(60).default(4),
  popupFrequency: z
    .enum(["ONCE_PER_SESSION", "ONCE_PER_DAY", "ONCE_PER_CAMPAIGN", "EVERY_VISIT"])
    .default("ONCE_PER_DAY"),
  badgeText: z.string().max(40).optional().default(""),
});

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.CAMPAIGNS_VIEW);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const store = readCmsStore();
  const now = new Date();
  const campaigns = store.campaigns.map((c) => ({
    ...c,
    effectiveStatus: effectiveStatus(c.status, c.startAt, c.endAt, now),
  }));

  return NextResponse.json({
    campaigns,
    placements: WEBSITE_PLACEMENTS,
    categories: store.campaignCategories,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.CAMPAIGNS_EDIT);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = campaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid campaign fields.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Enforce publish permission if publishing/scheduling directly
  if (
    (parsed.data.status === "PUBLISHED" || parsed.data.status === "SCHEDULED") &&
    !auth.user.permissions.includes(PERMISSIONS.CAMPAIGNS_PUBLISH)
  ) {
    return NextResponse.json(
      { error: "You do not have permission to publish campaigns directly. Save as DRAFT or PENDING_APPROVAL." },
      { status: 403 }
    );
  }

  const store = readCmsStore();
  const nowIso = new Date().toISOString();
  const id = `cmp_${crypto.randomBytes(6).toString("hex")}`;
  const ref = parsed.data.referenceCode?.trim() || `CMP-${String(store.campaigns.length + 1).padStart(4, "0")}`;

  const item: CampaignItem = {
    ...parsed.data,
    id,
    referenceCode: ref,
    ownerEmail: auth.user.email,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.campaigns.unshift(item);
  writeCmsStore(store);

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: "CAMPAIGN_CREATED",
    entityType: "Campaign",
    entityId: item.id,
    summary: `Created campaign "${item.name}" (${item.status}) on ${item.placements.join(", ") || "no placements"}`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ campaign: item }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.CAMPAIGNS_EDIT);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : null;
  if (!id) {
    return NextResponse.json({ error: "Campaign id is required." }, { status: 400 });
  }

  const store = readCmsStore();
  const idx = store.campaigns.findIndex((c) => c.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  }

  const nextStatus = body.status ?? store.campaigns[idx].status;
  if (
    (nextStatus === "PUBLISHED" || nextStatus === "SCHEDULED" || nextStatus === "PAUSED") &&
    !auth.user.permissions.includes(PERMISSIONS.CAMPAIGNS_PUBLISH)
  ) {
    return NextResponse.json({ error: "Forbidden: missing campaigns:publish permission." }, { status: 403 });
  }

  const updated: CampaignItem = {
    ...store.campaigns[idx],
    ...body,
    id,
    updatedAt: new Date().toISOString(),
  };
  store.campaigns[idx] = updated;
  writeCmsStore(store);

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: "CAMPAIGN_UPDATED",
    entityType: "Campaign",
    entityId: updated.id,
    summary: `Updated campaign "${updated.name}" -> ${updated.status}`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ campaign: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.CAMPAIGNS_PUBLISH);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Campaign id required." }, { status: 400 });

  const store = readCmsStore();
  const target = store.campaigns.find((c) => c.id === id);
  if (!target) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });

  store.campaigns = store.campaigns.filter((c) => c.id !== id);
  writeCmsStore(store);

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: "CAMPAIGN_DELETED",
    entityType: "Campaign",
    entityId: id,
    summary: `Deleted campaign "${target.name}"`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ ok: true });
}
