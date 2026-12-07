import { getPrisma } from '@/lib/cms/prisma';
import { sha256Hex } from './crypto';
import { getFreshGoogleAccessToken } from './oauth';

export const AURIUM_MEDIA_FOLDER_ID =
  process.env.GOOGLE_DRIVE_MEDIA_FOLDER_ID?.trim() ||
  '12LQ1O_cyWSsPN-VmpdQA4-myNgpV1fa_';

export const DRIVE_TAXONOMY_FOLDERS = [
  '01_BRAND_ASSETS',
  '02_CAMPAIGNS',
  '03_IMAGE_LIBRARY',
  '04_VIDEO_LIBRARY',
  '05_AUDIO_LIBRARY',
  '06_EVENTS',
  '07_COMMUNITY_STORIES',
  '08_WEBSITE_MEDIA',
  '09_REPORTS_AND_ANALYTICS',
  '10_ARCHIVE',
] as const;

const ROOT_FOLDER_NAME = 'Aurium_Sports_AME_Vault';

interface DriveFileEntry {
  id: string;
  name: string;
  mimeType: string;
  sha256Checksum?: string;
  imageMediaMetadata?: { width?: number; height?: number };
  videoMediaMetadata?: { width?: number; height?: number; durationMillis?: string };
}

function getCanonicalSiteOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://www.auriumsports.com';
  return raw.replace(/\/$/, '');
}

async function findOrCreateDriveFolder(
  accessToken: string,
  name: string,
  parentId?: string
): Promise<string> {
  const qParts = [
    `name = '${name.replace(/'/g, "\\'")}'`,
    `mimeType = 'application/vnd.google-apps.folder'`,
    'trashed = false',
  ];
  if (parentId) qParts.push(`'${parentId}' in parents`);

  const listUrl = new URL('https://www.googleapis.com/drive/v3/files');
  listUrl.searchParams.set('q', qParts.join(' and '));
  listUrl.searchParams.set('fields', 'files(id,name)');
  listUrl.searchParams.set('supportsAllDrives', 'true');
  listUrl.searchParams.set('includeItemsFromAllDrives', 'true');

  const listRes = await fetch(listUrl.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const listData = (await listRes.json()) as {
    files?: Array<{ id: string; name: string }>;
  };
  if (listData.files?.[0]?.id) {
    return listData.files[0].id;
  }

  const createRes = await fetch(
    'https://www.googleapis.com/drive/v3/files?supportsAllDrives=true',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        mimeType: 'application/vnd.google-apps.folder',
        ...(parentId ? { parents: [parentId] } : {}),
      }),
    }
  );
  const created = (await createRes.json()) as { id?: string; error?: { message?: string } };
  if (!created.id) {
    throw new Error(created.error?.message || `Failed to create Drive folder ${name}`);
  }
  return created.id;
}

/**
 * Auto-bootstraps the standardized 10-folder Google Drive taxonomy.
 * Always passes `supportsAllDrives=true&includeItemsFromAllDrives=true`.
 */
export async function bootstrapGoogleDriveVault(): Promise<{
  ok: boolean;
  rootFolderId?: string;
  folders?: Record<string, string>;
  error?: string;
}> {
  const tokenInfo = await getFreshGoogleAccessToken('google_drive');
  if (!tokenInfo) {
    return {
      ok: false,
      error: 'Google Drive is not connected. Click Connect Google Drive in /admin/ame first.',
    };
  }

  const rootFolderId = await findOrCreateDriveFolder(
    tokenInfo.accessToken,
    ROOT_FOLDER_NAME
  );

  const folders: Record<string, string> = {};
  for (const folder of DRIVE_TAXONOMY_FOLDERS) {
    folders[folder] = await findOrCreateDriveFolder(
      tokenInfo.accessToken,
      folder,
      rootFolderId
    );
  }

  const prisma = getPrisma();
  await prisma.socialConnection.update({
    where: { platform: 'google_drive' },
    data: {
      externalAccountId: rootFolderId,
      metadata: { rootFolderId, folders },
    },
  });

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'drive-bootstrap',
      level: 'info',
      status: 'ok',
      message: `Bootstrapped 10-folder Google Drive Asset Vault (${ROOT_FOLDER_NAME}).`,
      details: { rootFolderId, folderCount: Object.keys(folders).length },
    },
  });

  return { ok: true, rootFolderId, folders };
}

async function listFolderChildren(
  accessToken: string,
  folderId: string
): Promise<DriveFileEntry[]> {
  const entries: DriveFileEntry[] = [];
  let pageToken: string | undefined;

  do {
    const url = new URL('https://www.googleapis.com/drive/v3/files');
    url.searchParams.set('q', `'${folderId}' in parents and trashed = false`);
    url.searchParams.set(
      'fields',
      'nextPageToken,files(id,name,mimeType,sha256Checksum,imageMediaMetadata(width,height),videoMediaMetadata(width,height,durationMillis))'
    );
    url.searchParams.set('pageSize', '200');
    url.searchParams.set('supportsAllDrives', 'true');
    url.searchParams.set('includeItemsFromAllDrives', 'true');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Drive list failed (${res.status}): ${errText.slice(0, 240)}`);
    }

    const data = (await res.json()) as {
      nextPageToken?: string;
      files?: DriveFileEntry[];
    };
    if (data.files) entries.push(...data.files);
    pageToken = data.nextPageToken;
  } while (pageToken);

  return entries;
}

function inferPlatformHint(mimeType: string, folderPath: string): string {
  const lower = folderPath.toLowerCase();
  if (mimeType.startsWith('video/')) {
    return 'video_reel';
  }
  if (lower.includes('dana cup') || lower.includes('international')) {
    return 'instagram_facebook_linkedin';
  }
  return 'instagram_facebook';
}

/**
 * Recursively syncs all image and video assets from the shared `Aurium Media`
 * Google Drive folder (`12LQ1O_cyWSsPN-VmpdQA4-myNgpV1fa_`) into `ame_drive_assets`.
 */
export async function syncAuriumMediaFromDrive(
  rootFolderId: string = AURIUM_MEDIA_FOLDER_ID
): Promise<{
  ok: boolean;
  rootFolderId: string;
  foldersScanned: number;
  synced: number;
  images: number;
  videos: number;
  error?: string;
}> {
  const tokenInfo = await getFreshGoogleAccessToken('google_drive');
  if (!tokenInfo) {
    return {
      ok: false,
      rootFolderId,
      foldersScanned: 0,
      synced: 0,
      images: 0,
      videos: 0,
      error:
        'Google Drive is not connected. Click Connect / Reconnect Google Drive in /admin/ame first.',
    };
  }

  const prisma = getPrisma();
  const origin = getCanonicalSiteOrigin();

  const queue: Array<{ id: string; path: string; depth: number }> = [
    { id: rootFolderId, path: 'Aurium Media', depth: 0 },
  ];
  const visitedFolders = new Set<string>();
  let foldersScanned = 0;
  let synced = 0;
  let images = 0;
  let videos = 0;

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visitedFolders.has(current.id) || current.depth > 4) continue;
    visitedFolders.add(current.id);
    foldersScanned++;

    const children = await listFolderChildren(tokenInfo.accessToken, current.id);
    for (const item of children) {
      if (item.mimeType === 'application/vnd.google-apps.folder') {
        const subPath =
          current.path === 'Aurium Media'
            ? item.name
            : `${current.path} / ${item.name}`;
        queue.push({ id: item.id, path: subPath, depth: current.depth + 1 });
        continue;
      }

      const isImage = item.mimeType.startsWith('image/');
      const isVideo = item.mimeType.startsWith('video/');
      if (!isImage && !isVideo) continue;

      const width =
        item.imageMediaMetadata?.width ?? item.videoMediaMetadata?.width ?? null;
      const height =
        item.imageMediaMetadata?.height ?? item.videoMediaMetadata?.height ?? null;
      const durationSec = item.videoMediaMetadata?.durationMillis
        ? Math.round((Number(item.videoMediaMetadata.durationMillis) / 1000) * 10) / 10
        : null;

      const publicUrl = `${origin}/api/ame/media/${item.id}`;
      const sha256 = item.sha256Checksum || sha256Hex(`${item.id}:${item.name}`);

      await prisma.ameDriveAsset.upsert({
        where: { driveFileId: item.id },
        update: {
          folderName: current.path,
          fileName: item.name,
          publicUrl,
          mimeType: item.mimeType,
          sha256,
          width,
          height,
          durationSec,
          platform: inferPlatformHint(item.mimeType, current.path),
          approvalState: 'approved',
        },
        create: {
          driveFileId: item.id,
          folderName: current.path,
          fileName: item.name,
          publicUrl,
          mimeType: item.mimeType,
          sha256,
          width,
          height,
          durationSec,
          platform: inferPlatformHint(item.mimeType, current.path),
          approvalState: 'approved',
        },
      });

      synced++;
      if (isImage) images++;
      if (isVideo) videos++;
    }
  }

  await prisma.ameAgentLog.create({
    data: {
      jobName: 'drive-sync',
      level: 'info',
      status: 'ok',
      message: `Synced ${synced} media assets (${images} images, ${videos} videos) from Aurium Media across ${foldersScanned} folders.`,
      details: { rootFolderId, foldersScanned, synced, images, videos },
    },
  });

  return {
    ok: true,
    rootFolderId,
    foldersScanned,
    synced,
    images,
    videos,
  };
}
