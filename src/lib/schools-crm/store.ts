import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import crypto from 'crypto';
import {
  ALL_NEPAL_PROVINCES,
  DEFAULT_AURIUM_CRM_SETTINGS,
  NEPAL_PROVINCES_AND_DISTRICTS,
  STARTER_AURIUM_CAMPAIGNS,
  type CrmCampaign,
  type CrmEvent,
  type CrmSettings,
  type CrmThread,
  type NepalCoverage,
  type SchoolRecord,
} from './types';

interface CrmStateFile {
  settings: CrmSettings;
  campaigns: CrmCampaign[];
  threads: CrmThread[];
  events: CrmEvent[];
  schoolPatches: Record<string, Partial<SchoolRecord>>;
  customSchools: SchoolRecord[];
  deletedSchoolIds: string[];
}

const BASE_GZ_PATH = path.join(
  process.cwd(),
  'src',
  'data',
  'schools-crm',
  'schools-base.json.gz'
);

const STATE_FILE = path.join(process.cwd(), 'data', 'schools-crm-state.json');
const TMP_STATE_FILE = path.join('/tmp', 'aurium-schools-crm-state.json');

let cachedBaseSchools: SchoolRecord[] | null = null;

export function uid(prefix = 'id'): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

function getBaseSchools(): SchoolRecord[] {
  if (cachedBaseSchools) return cachedBaseSchools;
  try {
    const gz = fs.readFileSync(BASE_GZ_PATH);
    const json = zlib.gunzipSync(gz).toString('utf-8');
    cachedBaseSchools = JSON.parse(json) as SchoolRecord[];
    return cachedBaseSchools;
  } catch (err) {
    console.error('[schools-crm] Failed to load schools-base.json.gz:', err);
    return [];
  }
}

function defaultState(): CrmStateFile {
  return {
    settings: { ...DEFAULT_AURIUM_CRM_SETTINGS },
    campaigns: [...STARTER_AURIUM_CAMPAIGNS],
    threads: [],
    events: [],
    schoolPatches: {},
    customSchools: [],
    deletedSchoolIds: [],
  };
}

export function readCrmState(): CrmStateFile {
  const candidates = [TMP_STATE_FILE, STATE_FILE];
  for (const file of candidates) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ file)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ file, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<CrmStateFile>;
        const def = defaultState();
        return {
          settings: {
            ...def.settings,
            ...(parsed.settings || {}),
            custom_stages:
              Array.isArray(parsed.settings?.custom_stages) &&
              parsed.settings.custom_stages.length > 0
                ? parsed.settings.custom_stages
                : def.settings.custom_stages,
          },
          campaigns: Array.isArray(parsed.campaigns)
            ? parsed.campaigns
            : def.campaigns,
          threads: Array.isArray(parsed.threads) ? parsed.threads : [],
          events: Array.isArray(parsed.events) ? parsed.events : [],
          schoolPatches: parsed.schoolPatches || {},
          customSchools: Array.isArray(parsed.customSchools)
            ? parsed.customSchools
            : [],
          deletedSchoolIds: Array.isArray(parsed.deletedSchoolIds)
            ? parsed.deletedSchoolIds
            : [],
        };
      }
    } catch {
      // try next candidate
    }
  }
  return defaultState();
}

export function writeCrmState(state: CrmStateFile): void {
  const payload = JSON.stringify(state);
  try {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    fs.writeFileSync(STATE_FILE, payload, 'utf-8');
  } catch {
    // Vercel serverless filesystem is read-only outside /tmp
  }
  try {
    fs.writeFileSync(TMP_STATE_FILE, payload, 'utf-8');
  } catch {
    // ignore
  }
}

export function getAllSchools(state?: CrmStateFile): SchoolRecord[] {
  const st = state || readCrmState();
  const base = getBaseSchools();
  const deleted = new Set(st.deletedSchoolIds);
  const patches = st.schoolPatches;

  const merged: SchoolRecord[] = [];
  for (const s of st.customSchools) {
    if (deleted.has(s.id)) continue;
    const p = patches[s.id];
    merged.push(p ? { ...s, ...p, id: s.id } : s);
  }
  for (const s of base) {
    if (deleted.has(s.id)) continue;
    const p = patches[s.id];
    merged.push(p ? { ...s, ...p, id: s.id } : s);
  }
  return merged;
}

export function findSchoolById(
  id: string,
  state?: CrmStateFile
): SchoolRecord | null {
  const st = state || readCrmState();
  if (st.deletedSchoolIds.includes(id)) return null;
  const custom = st.customSchools.find((s) => s.id === id);
  if (custom) {
    return st.schoolPatches[id]
      ? { ...custom, ...st.schoolPatches[id], id }
      : custom;
  }
  const base = getBaseSchools().find((s) => s.id === id);
  if (!base) return null;
  return st.schoolPatches[id] ? { ...base, ...st.schoolPatches[id], id } : base;
}

export function patchSchoolInState(
  state: CrmStateFile,
  schoolId: string,
  patch: Partial<SchoolRecord>
): SchoolRecord | null {
  const existing = findSchoolById(schoolId, state);
  if (!existing) return null;
  const now = new Date().toISOString();
  const mergedPatch: Partial<SchoolRecord> = {
    ...(state.schoolPatches[schoolId] || {}),
    ...patch,
    updated_at: now,
  };
  delete mergedPatch.id;
  state.schoolPatches[schoolId] = mergedPatch;
  return { ...existing, ...mergedPatch, id: schoolId };
}

const CONTACTED_STAGES = new Set([
  'EMAIL_SENT',
  'FOLLOW_UP_SENT',
  'DELIVERED',
  'OPENED',
  'CLICKED',
  'REPLIED',
  'INTERESTED',
  'MEETING_REQUESTED',
  'MEETING_SCHEDULED',
  'PROPOSAL_SENT',
  'APPLICATION_SUBMITTED',
  'OFFICIALLY_ONBOARDED',
]);

export function computeNepalCoverage(schools: SchoolRecord[]): NepalCoverage {
  const provincesWithData = new Set<string>();
  const districtsWithData = new Set<string>();
  const provMap = new Map<
    string,
    {
      districts: Set<string>;
      schoolCount: number;
      verifiedCount: number;
      withEmailCount: number;
      withPhoneCount: number;
      withCoordsCount: number;
    }
  >();

  for (const p of ALL_NEPAL_PROVINCES) {
    provMap.set(p, {
      districts: new Set(),
      schoolCount: 0,
      verifiedCount: 0,
      withEmailCount: 0,
      withPhoneCount: 0,
      withCoordsCount: 0,
    });
  }

  let verifiedOfficialCount = 0;
  let withOfficialEmailCount = 0;
  let withOfficialPhoneCount = 0;
  let withWebsiteCount = 0;
  let withMappedCoordsCount = 0;
  let contactedCount = 0;
  let sportsAcademiesCount = 0;

  for (const s of schools) {
    provincesWithData.add(s.province);
    districtsWithData.add(`${s.province}:${s.district}`);

    const isVerified = s.verification_status === 'VERIFIED_OFFICIAL';
    const hasEmail = Boolean(s.official_email);
    const hasPhone = Boolean(s.official_phone);
    const hasCoords = s.latitude !== null && s.longitude !== null;

    if (isVerified) verifiedOfficialCount++;
    if (hasEmail) withOfficialEmailCount++;
    if (hasPhone) withOfficialPhoneCount++;
    if (s.official_website) withWebsiteCount++;
    if (hasCoords) withMappedCoordsCount++;
    if (CONTACTED_STAGES.has(s.outreach_stage)) contactedCount++;
    if (s.ownership_type === 'sports_academy') sportsAcademiesCount++;

    const bucket = provMap.get(s.province);
    if (bucket) {
      bucket.districts.add(s.district);
      bucket.schoolCount++;
      if (isVerified) bucket.verifiedCount++;
      if (hasEmail) bucket.withEmailCount++;
      if (hasPhone) bucket.withPhoneCount++;
      if (hasCoords) bucket.withCoordsCount++;
    }
  }

  const totalDistricts = Object.values(NEPAL_PROVINCES_AND_DISTRICTS).reduce(
    (sum, list) => sum + list.length,
    0
  );

  return {
    totalProvinces: ALL_NEPAL_PROVINCES.length,
    coveredProvinces: provincesWithData.size,
    totalDistricts,
    coveredDistricts: districtsWithData.size,
    totalSchools: schools.length,
    verifiedOfficialCount,
    withOfficialEmailCount,
    withOfficialPhoneCount,
    withWebsiteCount,
    withMappedCoordsCount,
    contactedCount,
    sportsAcademiesCount,
    byProvince: ALL_NEPAL_PROVINCES.map((prov) => {
      const b = provMap.get(prov)!;
      return {
        province: prov,
        totalDistricts: NEPAL_PROVINCES_AND_DISTRICTS[prov].length,
        coveredDistricts: b.districts.size,
        schoolCount: b.schoolCount,
        verifiedCount: b.verifiedCount,
        withEmailCount: b.withEmailCount,
        withPhoneCount: b.withPhoneCount,
        withCoordsCount: b.withCoordsCount,
      };
    }),
  };
}
