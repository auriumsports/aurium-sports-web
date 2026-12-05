import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/cms/auth";
import { isDatabaseConfigured } from "@/lib/cms/prisma";
import { isSupabaseStorageConfigured } from "@/lib/cms/supabase";

export async function GET() {
  const databaseConfigured = isDatabaseConfigured();
  const storageConfigured = isSupabaseStorageConfigured();
  const user = await getSessionUser();

  return NextResponse.json({
    authenticated: Boolean(user),
    user,
    system: {
      databaseConfigured,
      storageConfigured,
      searchProvider: process.env.TOURNAMENT_SEARCH_PROVIDER || "none",
    },
  });
}
