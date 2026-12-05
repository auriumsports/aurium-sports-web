import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser } from "@/lib/cms/auth";
import { extractRequestMeta, logAuditEvent } from "@/lib/cms/audit";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  const meta = extractRequestMeta(req);
  if (user) {
    await logAuditEvent({
      actorId: user.id,
      actorEmail: user.email,
      action: "AUTH_LOGOUT",
      entityType: "User",
      entityId: user.id,
      summary: "Admin signed out",
      ...meta,
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
