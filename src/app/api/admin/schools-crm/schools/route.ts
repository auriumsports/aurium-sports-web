import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import {
  computeNepalCoverage,
  getAllSchools,
  readCrmState,
  uid,
  writeCrmState,
} from '@/lib/schools-crm/store';
import type { SchoolRecord } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const province = searchParams.get('province') || 'ALL';
  const district = searchParams.get('district') || 'ALL';
  const category = searchParams.get('category') || 'ALL';
  const level = searchParams.get('level') || 'ALL';
  const contact = searchParams.get('contact') || 'ALL';
  const stage = searchParams.get('stage') || 'ALL';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(100, Math.max(10, Number(searchParams.get('limit') || 50)));

  const state = readCrmState();
  const allSchools = getAllSchools(state);

  const filtered = allSchools.filter((s) => {
    if (province !== 'ALL' && s.province !== province) return false;
    if (district !== 'ALL' && s.district !== district) return false;
    if (category !== 'ALL' && s.ownership_type !== category) return false;
    if (level !== 'ALL' && !(s.education_levels || []).includes(level)) return false;
    if (stage !== 'ALL' && s.outreach_stage !== stage) return false;

    if (contact === 'HAS_EMAIL' && !s.official_email) return false;
    if (contact === 'HAS_PHONE' && !s.official_phone) return false;
    if (contact === 'VERIFIED' && s.verification_status !== 'VERIFIED_OFFICIAL') return false;
    if (contact === 'NO_EMAIL' && Boolean(s.official_email)) return false;

    if (q) {
      const hay = `${s.official_name} ${s.nepali_name || ''} ${s.municipality} ${s.district} ${s.province} ${s.official_email || ''} ${s.official_phone || ''} ${s.school_code}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return NextResponse.json({
    items,
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json().catch(() => ({}))) as Partial<SchoolRecord>;
  if (!body.official_name || !body.province || !body.district || !body.municipality) {
    return NextResponse.json(
      { error: 'official_name, province, district, and municipality are required.' },
      { status: 400 }
    );
  }

  const state = readCrmState();
  const now = new Date().toISOString();
  const lat =
    body.latitude !== undefined && body.latitude !== null && String(body.latitude) !== ''
      ? Number(body.latitude)
      : null;
  const lng =
    body.longitude !== undefined && body.longitude !== null && String(body.longitude) !== ''
      ? Number(body.longitude)
      : null;

  const school: SchoolRecord = {
    id: uid('sch'),
    school_code:
      body.school_code || `NP-CUSTOM-${Date.now().toString(36).toUpperCase()}`,
    official_name: String(body.official_name).trim(),
    alternate_name: body.alternate_name || null,
    nepali_name: body.nepali_name || null,
    operational_status: body.operational_status || 'active',
    province: body.province,
    district: body.district,
    municipality: String(body.municipality).trim(),
    municipality_type: body.municipality_type || 'municipality',
    ward_number: body.ward_number || null,
    locality: body.locality || null,
    postal_address: body.postal_address || null,
    latitude: lat,
    longitude: lng,
    coord_precision:
      body.coord_precision || (lat && lng ? 'approximate_geocoded' : 'unknown'),
    google_maps_url:
      lat && lng
        ? `https://www.google.com/maps?q=${lat},${lng}`
        : body.google_maps_url || null,
    ownership_type: body.ownership_type || 'institutional_private',
    education_levels: Array.isArray(body.education_levels)
      ? body.education_levels
      : ['secondary'],
    grade_range: body.grade_range || '1-12',
    curriculum: body.curriculum || 'National (NEB/CDC)',
    official_phone: body.official_phone || null,
    official_email: body.official_email || null,
    official_website: body.official_website || null,
    facebook_url: body.facebook_url || null,
    instagram_url: body.instagram_url || null,
    contact_person_name: body.contact_person_name || null,
    contact_person_role: body.contact_person_role || null,
    contact_person_email: body.contact_person_email || null,
    source_name: body.source_name || 'Aurium Admin Manual Entry',
    source_url: body.source_url || null,
    source_type: body.source_type || 'manual',
    verification_status: body.verification_status || 'PARTIALLY_VERIFIED',
    email_verified: Boolean(body.email_verified),
    outreach_stage: body.outreach_stage || 'READY_FOR_OUTREACH',
    priority: body.priority || 'MEDIUM',
    priority_reason: body.priority_reason || null,
    tags: Array.isArray(body.tags) ? body.tags : [],
    do_not_contact: Boolean(body.do_not_contact),
    opted_out: Boolean(body.opted_out),
    internal_notes: body.internal_notes || '',
    next_followup_at: body.next_followup_at || null,
    created_at: now,
    updated_at: now,
  };

  state.customSchools.unshift(school);
  writeCrmState(state);

  return NextResponse.json(
    { school, coverage: computeNepalCoverage(getAllSchools(state)) },
    { status: 201 }
  );
}
