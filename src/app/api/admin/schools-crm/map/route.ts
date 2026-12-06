import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import { getAllSchools, readCrmState } from '@/lib/schools-crm/store';
import type { MapSchoolPoint } from '@/lib/schools-crm/types';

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
  const maxPoints = Math.min(2000, Number(searchParams.get('limit') || 1000));

  const state = readCrmState();
  const schools = getAllSchools(state);

  const points: MapSchoolPoint[] = [];
  let totalMatchedWithCoords = 0;

  for (const s of schools) {
    if (s.latitude === null || s.longitude === null) continue;
    if (province !== 'ALL' && s.province !== province) continue;
    if (district !== 'ALL' && s.district !== district) continue;
    if (category !== 'ALL' && s.ownership_type !== category) continue;
    if (level !== 'ALL' && !(s.education_levels || []).includes(level)) continue;
    if (stage !== 'ALL' && s.outreach_stage !== stage) continue;
    if (contact === 'HAS_EMAIL' && !s.official_email) continue;
    if (contact === 'HAS_PHONE' && !s.official_phone) continue;
    if (contact === 'VERIFIED' && s.verification_status !== 'VERIFIED_OFFICIAL') continue;
    if (contact === 'NO_EMAIL' && Boolean(s.official_email)) continue;

    if (q) {
      const hay = `${s.official_name} ${s.municipality} ${s.district} ${s.province}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }

    totalMatchedWithCoords++;
    if (points.length < maxPoints) {
      points.push({
        id: s.id,
        name: s.official_name,
        lat: s.latitude,
        lng: s.longitude,
        province: s.province,
        district: s.district,
        municipality: s.municipality,
        category: s.ownership_type,
        stage: s.outreach_stage,
        email: s.official_email,
        phone: s.official_phone,
      });
    }
  }

  return NextResponse.json({
    points,
    totalMatchedWithCoords,
    truncated: totalMatchedWithCoords > points.length,
  });
}
