import { getPrisma } from '@/lib/cms/prisma';
import { getFreshGoogleAccessToken } from './oauth';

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
