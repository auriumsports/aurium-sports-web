import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { setTournamentPublicVisibility } from "@/lib/cms/tournaments-repo";
import { extractRequestMeta, logAuditEvent } from "@/lib/cms/audit";

const publishSchema = z.object({
  isPublishedToPublic: z.boolean(),
  isFeatured: z.boolean().optional(),
  publicNote: z.string().max(500).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(PERMISSIONS.TOURNAMENTS_PUBLISH);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = publishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid publish payload." }, { status: 400 });
  }

  const updated = await setTournamentPublicVisibility({
    tournamentId: id,
    isPublishedToPublic: parsed.data.isPublishedToPublic,
    isFeatured: parsed.data.isFeatured,
    publicNote: parsed.data.publicNote,
  });

  if (!updated) {
    return NextResponse.json({ error: "Tournament not found." }, { status: 404 });
  }

  await logAuditEvent({
    actorId: auth.user.id === "env-super-admin" ? null : auth.user.id,
    actorEmail: auth.user.email,
    action: parsed.data.isPublishedToPublic
      ? "TOURNAMENT_PUBLISHED_PUBLIC"
      : "TOURNAMENT_SET_PRIVATE",
    entityType: "Tournament",
    entityId: updated.id,
    summary: `${updated.name} (${updated.country}) -> ${
      parsed.data.isPublishedToPublic ? "PUBLIC on /tournaments" : "PRIVATE (Admin-only)"
    }`,
    ...extractRequestMeta(req),
  });

  return NextResponse.json({ tournament: updated });
}
