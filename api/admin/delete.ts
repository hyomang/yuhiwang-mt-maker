import type { VercelRequest, VercelResponse } from '@vercel/node';
import { HttpError, STORAGE_BUCKET, verifyAdminRequest } from '../_lib/supabase.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'DELETE' && req.method !== 'POST') {
    res.status(405).json({ error: '허용되지 않은 HTTP 메서드입니다.' });
    return;
  }

  try {
    const { supabase } = await verifyAdminRequest(req.headers.authorization);

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const id =
      typeof req.query.id === 'string'
        ? req.query.id
        : typeof body.id === 'string'
          ? body.id
          : '';

    if (!UUID_RE.test(id)) {
      throw new HttpError(400, '유효하지 않은 제출 ID입니다.');
    }

    const { data: existing, error: fetchErr } = await supabase
      .from('submissions')
      .select('id, image_path')
      .eq('id', id)
      .maybeSingle();

    if (fetchErr) {
      throw new HttpError(502, `제출 내역 확인 실패: ${fetchErr.message}`);
    }
    if (!existing) {
      throw new HttpError(404, '해당 제출물을 찾을 수 없습니다.');
    }

    if (existing.image_path) {
      const { error: storageErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([existing.image_path]);
      if (storageErr) {
        throw new HttpError(502, `이미지 파일 삭제 실패: ${storageErr.message}`);
      }
    }

    const { error: deleteErr } = await supabase.from('submissions').delete().eq('id', id);
    if (deleteErr) {
      throw new HttpError(502, `데이터베이스 삭제 실패: ${deleteErr.message}`);
    }

    res.status(200).json({ deletedId: id });
  } catch (err) {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : '서버 오류가 발생했습니다.';
    res.status(500).json({ error: message });
  }
}
