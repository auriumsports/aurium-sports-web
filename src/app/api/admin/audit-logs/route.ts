import { NextRequest, NextResponse } from "next/server";
import { requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { getPrisma } from "@/lib/cms/prisma";

export async function GET(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.AUDIT_VIEW);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const entityType = searchParams.get("entityType") || undefined;
  const limit = Math.min(Number(searchParams.get("limit") || 50), 200);

  const prisma = getPrisma();
  const logs = await prisma.auditLog.findMany({
    where: entityType ? { entityType } : undefined,
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return NextResponse.json({ logs });
}
