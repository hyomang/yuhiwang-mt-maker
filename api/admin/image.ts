import type { VercelRequest, VercelResponse } from '@vercel/node';
import { HttpError, STORAGE_BUCKET, verifyAdminRequest } from '../_lib/supabase.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: '허용되지 않은 HTTP 메서드입니다.' });
    return;
  }

  try {
    const { supabase } = await verifyAdminRequest(req.headers.authorization);

    const rawPath = typeof req.query.path === 'string' ? req.query.path : '';
    if (!rawPath || !rawPath.startsWith('submissions/') || rawPath.includes('..') || !rawPath.endsWith('.png')) {
      throw new HttpError(400, '올바르지 않은 이미지 경로입니다.');
    }

    const { data, error } = await supabase.storage.from(STORAGE_BUCKET).download(rawPath);
    if (error || !data) {
      throw new HttpError(404, `이미지를 찾을 수 없습니다: ${error?.message || '없음'}`);
    }

    const arrayBuffer = await data.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.status(200).send(buffer);
  } catch (err) {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : '서버 오류가 발생했습니다.';
    res.status(500).json({ error: message });
  }
}
