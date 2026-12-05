import { createClient, SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function getStorageBucketName(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || "aurium-media";
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase Storage is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const ALLOWED_MEDIA_MIMES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "video/mp4",
  "application/pdf",
]);

export const MAX_MEDIA_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
