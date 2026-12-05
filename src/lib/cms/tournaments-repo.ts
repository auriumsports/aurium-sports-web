import fs from "fs";
import path from "path";
import seedData from "@/data/global-tournaments-seed.json";
import { getPrisma, isDatabaseConfigured } from "./prisma";

export interface TournamentCostItem {
  type: string;
  desc: string;
  amount: number | null;
  currency: string;
  unit: string;
  included: string;
  excluded: string;
  year: number;
  verification: string;
}

export interface TournamentRecord {
  id: string; // e.g. TRN-0001
  slug: string;
  name: string;
  altName: string;
  organizer: string;
  orgType: string;
  website: string;
  regUrl: string;
  country: string;
  city: string;
  region: string;
  sport: string;
  format: string;
  category: string;
  status: "A" | "B" | "C" | "D" | "E";
  statusLabel: string;
  evidence: string;
  email: string;
  phone: string;
  ages: string;
  genders: string;
  hasGirls: boolean;
  recurrence: string;
  minMatches: number;
  ed2026: { start: string; end: string; status: string };
  ed2027: { start: string; end: string; regClose: string; status: string };
  timezone: string;
  costs: TournamentCostItem[];
  score: number;
  scoreBreakdown: {
    age: number;
    eligibility: number;
    affordability: number;
    quality: number;
    travel: number;
    matches: number;
    girls: number;
    credibility: number;
  };
  rationale: string;
  rules: { ball: string; duration: string; surface: string; subs: string; status: string };
  itinerary: { airport: string; days: string; opening: string; notes: string };
  // Publishing control — strictly private (false) by default until Admin explicitly posts!
  isPublishedToPublic: boolean;
  isFeatured: boolean;
  publishedAt: string | null;
  publicNote?: string;
}

interface LocalCmsState {
  publishedMap: Record<
    string,
    { isPublishedToPublic: boolean; isFeatured: boolean; publishedAt: string | null; publicNote?: string }
  >;
  updatedAt: string;
}

const STATE_FILE = path.join(process.cwd(), "data", "cms-tournaments-state.json");
const TMP_STATE_FILE = "/tmp/cms-tournaments-state.json";

export function toSlug(name: string, id: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || id.toLowerCase()}`;
}

function readLocalState(): LocalCmsState {
  for (const candidate of [STATE_FILE, TMP_STATE_FILE]) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ candidate)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ candidate, "utf-8");
        return JSON.parse(raw) as LocalCmsState;
      }
    } catch {
      // continue to fallback
    }
  }
  return { publishedMap: {}, updatedAt: new Date().toISOString() };
}

function writeLocalState(state: LocalCmsState): void {
  const serialized = JSON.stringify(state, null, 2);
  try {
    const dir = path.dirname(STATE_FILE);
    if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) {
      fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
    }
    fs.writeFileSync(/*turbopackIgnore: true*/ STATE_FILE, serialized, "utf-8");
    return;
  } catch {
    try {
      fs.writeFileSync(/*turbopackIgnore: true*/ TMP_STATE_FILE, serialized, "utf-8");
    } catch (e) {
      console.warn("Unable to write local CMS tournament state:", e);
    }
  }
}

type RawSeedItem = (typeof seedData)["tournaments"][number];

function buildBaseSeedRecords(): TournamentRecord[] {
  return (seedData.tournaments as RawSeedItem[]).map((t) => ({
    ...t,
    slug: toSlug(t.name, t.id),
    status: (t.status as "A" | "B") || "A",
    isPublishedToPublic: false,
    isFeatured: false,
    publishedAt: null,
  }));
}

export async function getAllAdminTournaments(): Promise<TournamentRecord[]> {
  const base = buildBaseSeedRecords();

  // Merge Supabase PostgreSQL publish flags if connected
  if (isDatabaseConfigured()) {
    try {
      const prisma = getPrisma();
      const dbRows = await prisma.tournament.findMany({
        select: {
          tournamentCode: true,
          publishStatus: true,
          isFeatured: true,
          updatedAt: true,
          description: true,
        },
      });
      if (dbRows.length > 0) {
        const byCode = new Map(dbRows.map((r) => [r.tournamentCode, r]));
        return base.map((item) => {
          const row = byCode.get(item.id);
          if (!row) return item;
          return {
            ...item,
            isPublishedToPublic: row.publishStatus === "PUBLISHED",
            isFeatured: row.isFeatured,
            publishedAt: row.publishStatus === "PUBLISHED" ? row.updatedAt.toISOString() : null,
            publicNote: row.description || undefined,
          };
        });
      }
    } catch (err) {
      console.warn("DB tournament read fell back to local state:", err);
    }
  }

  // Merge local JSON state
  const state = readLocalState();
  return base.map((item) => {
    const ov = state.publishedMap[item.id];
    if (!ov) return item;
    return {
      ...item,
      isPublishedToPublic: ov.isPublishedToPublic,
      isFeatured: ov.isFeatured,
      publishedAt: ov.publishedAt,
      publicNote: ov.publicNote,
    };
  });
}

export async function setTournamentPublicVisibility(params: {
  tournamentId: string;
  isPublishedToPublic: boolean;
  isFeatured?: boolean;
  publicNote?: string;
}): Promise<TournamentRecord | null> {
  const all = await getAllAdminTournaments();
  const target = all.find((t) => t.id === params.tournamentId);
  if (!target) return null;

  const nowIso = params.isPublishedToPublic ? new Date().toISOString() : null;
  const nextFeatured = params.isFeatured ?? target.isFeatured;

  // Persist to Supabase PostgreSQL if configured
  if (isDatabaseConfigured()) {
    try {
      const prisma = getPrisma();
      await prisma.tournament.upsert({
        where: { tournamentCode: target.id },
        update: {
          publishStatus: params.isPublishedToPublic ? "PUBLISHED" : "DRAFT",
          isFeatured: nextFeatured,
          description: params.publicNote ?? target.publicNote ?? null,
        },
        create: {
          tournamentCode: target.id,
          name: target.name,
          slug: target.slug,
          altName: target.altName,
          organizer: target.organizer,
          organizerType: target.orgType,
          country: target.country,
          city: target.city,
          regionMacro: target.region,
          sport: target.sport === "Futsal" ? "FUTSAL" : "FOOTBALL",
          playingFormat: target.format,
          tournamentCategory: target.category,
          ageRangeLabel: target.ages,
          genderLabel: target.genders,
          recurrence: target.recurrence,
          minGuaranteedMatches: target.minMatches,
          websiteUrl: target.website,
          registrationUrl: target.regUrl,
          contactEmail: target.email,
          contactPhone: target.phone,
          classification: target.status,
          suitabilityScore: target.score,
          suitabilityBreakdown: target.scoreBreakdown,
          suitabilityRationale: target.rationale,
          publishStatus: params.isPublishedToPublic ? "PUBLISHED" : "DRAFT",
          isFeatured: nextFeatured,
          description: params.publicNote ?? null,
        },
      });
    } catch (err) {
      console.warn("DB publish update failed, saving to local state:", err);
    }
  }

  // Also persist in local state file for immediate consistency
  const state = readLocalState();
  state.publishedMap[target.id] = {
    isPublishedToPublic: params.isPublishedToPublic,
    isFeatured: nextFeatured,
    publishedAt: nowIso,
    publicNote: params.publicNote ?? target.publicNote,
  };
  state.updatedAt = new Date().toISOString();
  writeLocalState(state);

  return {
    ...target,
    isPublishedToPublic: params.isPublishedToPublic,
    isFeatured: nextFeatured,
    publishedAt: nowIso,
    publicNote: params.publicNote ?? target.publicNote,
  };
}

/**
 * STRICT PUBLIC QUERY:
 * Returns ONLY tournaments explicitly approved & published by Admin (`isPublishedToPublic === true`),
 * with internal suitability/research rationale stripped out.
 */
export async function getPublishedPublicTournaments() {
  const all = await getAllAdminTournaments();
  return all
    .filter((t) => t.isPublishedToPublic && (t.status === "A" || t.status === "B"))
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || (a.ed2027.start || "9999").localeCompare(b.ed2027.start || "9999"))
    .map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      organizer: t.organizer,
      country: t.country,
      city: t.city,
      region: t.region,
      sport: t.sport,
      format: t.format,
      category: t.category,
      ages: t.ages,
      genders: t.genders,
      hasGirls: t.hasGirls,
      minMatches: t.minMatches,
      ed2027: t.ed2027,
      ed2026: t.ed2026,
      website: t.website,
      costs: t.costs.filter((c) => c.amount !== null),
      itinerary: { airport: t.itinerary.airport, days: t.itinerary.days, opening: t.itinerary.opening },
      isFeatured: t.isFeatured,
      publicNote: t.publicNote || null,
    }));
}
