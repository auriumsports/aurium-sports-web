import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/cms/auth';
import {
  computeNepalCoverage,
  getAllSchools,
  patchSchoolInState,
  readCrmState,
  writeCrmState,
} from '@/lib/schools-crm/store';
import type { SchoolRecord } from '@/lib/schools-crm/types';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const patch = (await req.json().catch(() => ({}))) as Partial<SchoolRecord>;
  const state = readCrmState();
  const updated = patchSchoolInState(state, id, patch);

  if (!updated) {
    return NextResponse.json({ error: 'School not found' }, { status: 404 });
  }

  writeCrmState(state);
  return NextResponse.json({
    school: updated,
    coverage: computeNepalCoverage(getAllSchools(state)),
  });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const state = readCrmState();
  if (!state.deletedSchoolIds.includes(id)) {
    state.deletedSchoolIds.push(id);
  }
  writeCrmState(state);

  return NextResponse.json({
    deleted: true,
    coverage: computeNepalCoverage(getAllSchools(state)),
  });
}
