import type { CharacterConfig, SubmissionRecord } from '../types/character';

export interface SubmitResponse {
  submission: {
    id: string;
    nickname: string;
    image_path: string;
    created_at: string;
  };
  deduplicated: boolean;
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    if (data?.error) return data.error;
  } catch {
    // Ignore non-JSON error body
  }
  return `${fallback} (HTTP ${res.status})`;
}

export async function submitCharacter(params: {
  nickname: string;
  config: CharacterConfig;
  imageBase64: string;
  idempotencyKey: string;
}): Promise<SubmitResponse> {
  let res: Response;
  try {
    res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error('네트워크 연결이 불안정하거나 서버에 접속할 수 없습니다.');
  }

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, '캐릭터 제출에 실패했습니다'));
  }

  return (await res.json()) as SubmitResponse;
}

export async function fetchAdminSubmissions(accessToken: string): Promise<{
  adminEmail: string | null;
  submissions: SubmissionRecord[];
}> {
  let res: Response;
  try {
    res = await fetch('/api/admin/submissions', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new Error('서버 연결에 실패했습니다.');
  }

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, '제출 목록을 불러오지 못했습니다'));
  }

  return (await res.json()) as { adminEmail: string | null; submissions: SubmissionRecord[] };
}

export async function fetchAdminImageBlob(accessToken: string, imagePath: string): Promise<Blob> {
  let res: Response;
  try {
    res = await fetch(`/api/admin/image?path=${encodeURIComponent(imagePath)}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new Error('이미지 서버 연결에 실패했습니다.');
  }

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, '이미지를 다운로드하지 못했습니다'));
  }

  return await res.blob();
}

export async function deleteAdminSubmission(accessToken: string, id: string): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`/api/admin/delete?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new Error('서버 연결에 실패했습니다.');
  }

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, '제출물 삭제에 실패했습니다'));
  }
}
