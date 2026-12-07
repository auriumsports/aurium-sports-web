import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/cms/prisma';
import { getFreshGoogleAccessToken } from '@/lib/ame/oauth';

export const dynamic = 'force-dynamic';

/**
 * Public HTTPS media proxy for synced `Aurium Media` Google Drive assets.
 * Only serves files registered and approved in `ame_drive_assets`, enabling
 * Instagram, Facebook, TikTok, YouTube, and LinkedIn APIs as well as the
 * AME Dashboard to fetch/preview Drive photos and videos directly.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ driveFileId: string }> }
) {
  const { driveFileId } = await context.params;
  if (!driveFileId || !/^[a-zA-Z0-9_-]{10,}$/.test(driveFileId)) {
    return NextResponse.json({ error: 'Invalid driveFileId' }, { status: 400 });
  }

  const prisma = getPrisma();
  const asset = await prisma.ameDriveAsset.findUnique({
    where: { driveFileId },
    select: { driveFileId: true, mimeType: true, fileName: true, approvalState: true },
  });

  if (!asset || asset.approvalState !== 'approved') {
    return NextResponse.json({ error: 'Media asset not found' }, { status: 404 });
  }

  const tokenInfo = await getFreshGoogleAccessToken('google_drive');
  if (!tokenInfo) {
    return NextResponse.json(
      { error: 'Google Drive connection unavailable' },
      { status: 503 }
    );
  }

  const driveUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    driveFileId
  )}?alt=media&supportsAllDrives=true`;

  const rangeHeader = req.headers.get('range');
  const upstream = await fetch(driveUrl, {
    headers: {
      Authorization: `Bearer ${tokenInfo.accessToken}`,
      ...(rangeHeader ? { Range: rangeHeader } : {}),
    },
    cache: 'no-store',
  });

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json(
      { error: `Upstream Drive fetch failed (${upstream.status})` },
      { status: upstream.status === 404 ? 404 : 502 }
    );
  }

  const headers = new Headers();
  headers.set(
    'Content-Type',
    upstream.headers.get('content-type') || asset.mimeType || 'application/octet-stream'
  );
  const contentLength = upstream.headers.get('content-length');
  if (contentLength) headers.set('Content-Length', contentLength);
  const contentRange = upstream.headers.get('content-range');
  if (contentRange) headers.set('Content-Range', contentRange);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  headers.set(
    'Content-Disposition',
    `inline; filename="${asset.fileName.replace(/"/g, '')}"`
  );

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers,
  });
}
