import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { MediaAssetItem, readCmsStore, writeCmsStore } from "@/lib/cms/cms-repo";
import {
  ALLOWED_MEDIA_MIMES,
  MAX_MEDIA_SIZE_BYTES,
  getStorageBucketName,
  getSupabaseAdmin,
  isSupabaseStorageConfigured,
} from "@/lib/cms/supabase";
import { extractRequestMeta, logAuditEvent } from "@/lib/cms/audit";

function getAssetUsages(url: string) {
  const store = readCmsStore();
  const refs: string[] = [];
  for (const c of store.campaigns) {
    if ([c.desktopImageUrl, c.mobileImageUrl, c.popupImageUrl].includes(url)) {
      refs.push(`Campaign: ${c.name}`);
    }
  }
  for (const n of store.notices) {
    if ([n.coverImageUrl, n.attachmentUrl].includes(url)) {
      refs.push(`Notice: ${n.title}`);
    }
  }
  return refs;
}

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.MEDIA_VIEW);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const store = readCmsStore();
  const mediaWithUsage = store.media.map((m) => ({
    ...m,
    usages: getAssetUsages(m.url),
  }));

  return NextResponse.json({
    storageMode: isSupabaseStorageConfigured() ? "supabase" : "local",
    media: mediaWithUsage,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.MEDIA_UPLOAD);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (!ALLOWED_MEDIA_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type (${file.type}). Allowed: WebP, JPEG, PNG, SVG, MP4, PDF.` },
        { status: 400 }
      );
    }
    if (file.size > MAX_MEDIA_SIZE_BYTES) {
      return NextResponse.json({ error: "File exceeds 15 MB limit." }, { status: 400 });
    }

    const altText = String(formData.get("altText") || "").slice(0, 200);
    const caption = String(formData.get("caption") || "").slice(0, 300);
    const category = String(formData.get("category") || "General").slice(0, 80);
    const tagsRaw = String(formData.get("tags") || "");
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);

    const ext = path.extname(file.name) || ".bin";
    const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext.toLowerCase()}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    let publicUrl = "";

    if (isSupabaseStorageConfigured()) {
      const supabase = getSupabaseAdmin();
      const bucket = getStorageBucketName();
      const storagePath = `cms/${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(storagePath, buffer, { contentType: file.type, upsert: false });
      if (uploadErr) {
        return NextResponse.json(
          { error: `Supabase Storage upload failed: ${uploadErr.message}` },
          { status: 500 }
        );
      }
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(storagePath);
      publicUrl = pub.publicUrl;
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "cms");
      fs.mkdirSync(/*turbopackIgnore: true*/ uploadDir, { recursive: true });
      fs.writeFileSync(/*turbopackIgnore: true*/ path.join(uploadDir, safeName), buffer);
      publicUrl = `/uploads/cms/${safeName}`;
    }

    const kind: MediaAssetItem["kind"] = file.type.startsWith("video/")
      ? "VIDEO"
      : file.type === "application/pdf"
      ? "DOCUMENT"
      : "IMAGE";

    const asset: MediaAssetItem = {
      id: `med_${crypto.randomBytes(6).toString("hex")}`,
      filename: file.name,
      url: publicUrl,
      mimeType: file.type,
      kind,
      sizeBytes: file.size,
      category,
      tags,
      altText: altText || file.name,
      caption,
      uploadedBy: auth.user.email,
      createdAt: new Date().toISOString(),
    };

    const store = readCmsStore();
    store.media.unshift(asset);
    writeCmsStore(store);

    await logAuditEvent({
      actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
      actorEmail: auth.user.email,
      action: "MEDIA_UPLOADED",
      entityType: "MediaAsset",
      entityId: asset.id,
      summary: `Uploaded ${asset.filename} (${Math.round(asset.sizeBytes / 1024)} KB)`,
      ...extractRequestMeta(req),
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("Media upload error:", err);
    return NextResponse.json({ error: "Failed to upload media file." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.MEDIA_DELETE);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const force = searchParams.get("force") === "true";
  if (!id) return NextResponse.json({ error: "Media id required." }, { status: 400 });

  const store = readCmsStore();
  const asset = store.media.find((m) => m.id === id);
  if (!asset) return NextResponse.json({ error: "Media asset not found." }, { status: 404 });

  const usages = getAssetUsages(asset.url);
  if (usages.length > 0 && !force) {
    return NextResponse.json(
      {
        error: `This asset is currently used by: ${usages.join(", ")}. Remove it from those items before deleting.`,
        usages,
      },
      { status: 409 }
    );
  }

  store.media = store.media.filter((m) => m.id !== id);
  writeCmsStore(store);

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: "MEDIA_DELETED",
    entityType: "MediaAsset",
    entityId: id,
    summary: `Deleted media asset ${asset.filename}`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ ok: true });
}
