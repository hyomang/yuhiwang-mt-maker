import JSZip from 'jszip';
import type { SubmissionRecord } from '../types/character';
import { fetchAdminImageBlob } from './api';

export function sanitizeFilenameBase(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, '_');
  return cleaned || 'character';
}

/**
 * Resolves PNG filenames for all submissions:
 * - Unique nicknames -> "닉네임.png"
 * - Duplicate nicknames -> "닉네임_<shortId>.png" so files never overwrite each other
 */
export function buildSubmissionFilenameMap(submissions: SubmissionRecord[]): Map<string, string> {
  const counts = new Map<string, number>();
  for (const s of submissions) {
    const base = sanitizeFilenameBase(s.nickname);
    counts.set(base, (counts.get(base) || 0) + 1);
  }

  const used = new Set<string>();
  const map = new Map<string, string>();

  for (const s of submissions) {
    const base = sanitizeFilenameBase(s.nickname);
    const hasDuplicate = (counts.get(base) || 0) > 1;
    let filename = hasDuplicate ? `${base}_${s.id.slice(0, 6)}.png` : `${base}.png`;
    if (used.has(filename)) {
      filename = `${base}_${s.id.slice(0, 8)}.png`;
    }
    used.add(filename);
    map.set(s.id, filename);
  }

  return map;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function escapeCsvCell(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export function buildSubmissionsCsv(
  submissions: SubmissionRecord[],
  filenameMap: Map<string, string>,
): string {
  const header = ['제출ID', '이름/닉네임', '제출일시', 'PNG파일명', '이미지저장경로', '커스터마이징JSON'];
  const rows = submissions.map((s) => [
    s.id,
    s.nickname,
    new Date(s.created_at).toLocaleString('ko-KR'),
    filenameMap.get(s.id) || `${sanitizeFilenameBase(s.nickname)}.png`,
    s.image_path,
    JSON.stringify(s.config),
  ]);

  const lines = [header, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  // UTF-8 BOM for clean Korean display in Excel
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadSubmissionsCsv(submissions: SubmissionRecord[]): void {
  const filenameMap = buildSubmissionFilenameMap(submissions);
  const csv = buildSubmissionsCsv(submissions, filenameMap);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerBlobDownload(blob, `yuhiwang_mt_submissions_${dateTag}.csv`);
}

export async function downloadSubmissionsZip(
  accessToken: string,
  submissions: SubmissionRecord[],
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  const zip = new JSZip();
  const filenameMap = buildSubmissionFilenameMap(submissions);
  const imagesFolder = zip.folder('characters');

  let completed = 0;
  for (const s of submissions) {
    const filename = filenameMap.get(s.id) || `${sanitizeFilenameBase(s.nickname)}.png`;
    const blob = await fetchAdminImageBlob(accessToken, s.image_path);
    imagesFolder?.file(filename, blob);
    completed += 1;
    onProgress?.(completed, submissions.length);
  }

  const csv = buildSubmissionsCsv(submissions, filenameMap);
  zip.file('submissions.csv', csv);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerBlobDownload(zipBlob, `yuhiwang_mt_characters_${dateTag}.zip`);
}
