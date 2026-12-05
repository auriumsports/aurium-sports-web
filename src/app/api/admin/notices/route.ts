import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import {
  NoticeItem,
  effectiveStatus,
  readCmsStore,
  slugifyText,
  writeCmsStore,
} from "@/lib/cms/cms-repo";
import { extractRequestMeta, logAuditEvent } from "@/lib/cms/audit";

const noticeSchema = z.object({
  title: z.string().min(3).max(200),
  summary: z.string().min(5).max(400),
  content: z.string().min(5).max(10000),
  category: z.string().min(1).max(80),
  coverImageUrl: z.string().max(500).optional().default(""),
  attachmentUrl: z.string().max(500).optional().default(""),
  ctaText: z.string().max(60).optional().default(""),
  ctaUrl: z.string().max(300).optional().default(""),
  priority: z.enum(["CRITICAL", "HIGH", "NORMAL", "LOW"]).default("NORMAL"),
  isUrgent: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  showInPopup: z.boolean().default(false),
  showInStrip: z.boolean().default(false),
  showInBanner: z.boolean().default(false),
  showOnBoard: z.boolean().default(true),
  targetPages: z.array(z.string()).default(["*"]),
  status: z
    .enum(["DRAFT", "PENDING_APPROVAL", "SCHEDULED", "PUBLISHED", "PAUSED", "EXPIRED", "ARCHIVED"])
    .default("DRAFT"),
  publishAt: z.string().nullable().optional().default(null),
  expireAt: z.string().nullable().optional().default(null),
  timezone: z.string().default("Asia/Kathmandu"),
});

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.NOTICES_VIEW);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const store = readCmsStore();
  const now = new Date();
  const notices = store.notices.map((n) => ({
    ...n,
    effectiveStatus: effectiveStatus(n.status, n.publishAt, n.expireAt, now),
  }));
  return NextResponse.json({
    notices,
    categories: store.noticeCategories,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.NOTICES_EDIT);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = noticeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid notice fields.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (
    (parsed.data.status === "PUBLISHED" || parsed.data.status === "SCHEDULED") &&
    !auth.user.permissions.includes(PERMISSIONS.NOTICES_PUBLISH)
  ) {
    return NextResponse.json(
      { error: "Forbidden: missing notices:publish permission." },
      { status: 403 }
    );
  }

  const store = readCmsStore();
  const nowIso = new Date().toISOString();
  const id = `ntc_${crypto.randomBytes(6).toString("hex")}`;
  const baseSlug = slugifyText(parsed.data.title) || id;
  const slug = store.notices.some((n) => n.slug === baseSlug)
    ? `${baseSlug}-${id.slice(-4)}`
    : baseSlug;

  const item: NoticeItem = {
    ...parsed.data,
    id,
    slug,
    authorEmail: auth.user.email,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.notices.unshift(item);
  writeCmsStore(store);

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: "NOTICE_CREATED",
    entityType: "Notice",
    entityId: item.id,
    summary: `Created notice "${item.title}" (${item.status})`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ notice: item }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.NOTICES_EDIT);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : null;
  if (!id) return NextResponse.json({ error: "Notice id required." }, { status: 400 });

  const store = readCmsStore();
  const idx = store.notices.findIndex((n) => n.id === id);
  if (idx === -1) return NextResponse.json({ error: "Notice not found." }, { status: 404 });

  const updated: NoticeItem = {
    ...store.notices[idx],
    ...body,
    id,
    updatedAt: new Date().toISOString(),
  };
  store.notices[idx] = updated;
  writeCmsStore(store);

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: "NOTICE_UPDATED",
    entityType: "Notice",
    entityId: updated.id,
    summary: `Updated notice "${updated.title}" -> ${updated.status}`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ notice: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.NOTICES_PUBLISH);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Notice id required." }, { status: 400 });

  const store = readCmsStore();
  const target = store.notices.find((n) => n.id === id);
  if (!target) return NextResponse.json({ error: "Notice not found." }, { status: 404 });

  store.notices = store.notices.filter((n) => n.id !== id);
  writeCmsStore(store);

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: "NOTICE_DELETED",
    entityType: "Notice",
    entityId: id,
    summary: `Deleted notice "${target.title}"`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ ok: true });
}
