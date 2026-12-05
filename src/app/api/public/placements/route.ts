import { NextRequest, NextResponse } from "next/server";
import { resolveActivePublicPlacements } from "@/lib/cms/cms-repo";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pagePath = searchParams.get("path") || "/";
  const resolved = resolveActivePublicPlacements(pagePath);
  return NextResponse.json(resolved);
}
