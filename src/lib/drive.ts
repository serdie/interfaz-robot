export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
}

export async function listDriveFiles(accessToken: string): Promise<DriveFile[]> {
  const fields = 'files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink)';
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?pageSize=15&orderBy=modifiedTime desc&fields=${encodeURIComponent(fields)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!res.ok) throw new Error(`Drive ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.files ?? [];
}

export async function driveUserInfo(accessToken: string): Promise<{ displayName?: string; emailAddress?: string }> {
  const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=user', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Drive ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.user ?? {};
}
