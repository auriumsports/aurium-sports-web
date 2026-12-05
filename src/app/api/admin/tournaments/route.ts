import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { getAllAdminTournaments } from "@/lib/cms/tournaments-repo";

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.TOURNAMENTS_VIEW);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const tournaments = await getAllAdminTournaments();
  const publishedCount = tournaments.filter((t) => t.isPublishedToPublic).length;

  return NextResponse.json({
    total: tournaments.length,
    publishedCount,
    privateCount: tournaments.length - publishedCount,
    tournaments,
  });
}
