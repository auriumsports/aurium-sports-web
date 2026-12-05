import { NextResponse } from "next/server";
import { getPublishedPublicTournaments } from "@/lib/cms/tournaments-repo";

export async function GET() {
  const tournaments = await getPublishedPublicTournaments();
  return NextResponse.json({
    total: tournaments.length,
    tournaments,
  });
}
