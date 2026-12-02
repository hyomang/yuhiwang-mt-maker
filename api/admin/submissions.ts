import type { VercelRequest, VercelResponse } from '@vercel/node';
import { HttpError, STORAGE_BUCKET, verifyAdminRequest } from '../_lib/supabase.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: '허용되지 않은 HTTP 메서드입니다.' });
    return;
  }

  try {
    const { supabase, user } = await verifyAdminRequest(req.headers.authorization);

    const { data: rows, error } = await supabase
      .from('submissions')
      .select('id, nickname, config, image_path, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw new HttpError(502, `제출 목록 조회에 실패했습니다: ${error.message}`);
    }

    const list = rows || [];
    const paths = list.map((r) => r.image_path).filter(Boolean);

    const signedUrlMap = new Map<string, string>();
    if (paths.length > 0) {
      const { data: signedData, error: signErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUrls(paths, 900); // 15 minutes

      if (!signErr && signedData) {
        for (const item of signedData) {
          if (item.path && item.signedUrl) {
            signedUrlMap.set(item.path, item.signedUrl);
          }
        }
      }
    }

    const submissions = list.map((row) => ({
      ...row,
      image_url: signedUrlMap.get(row.image_path) || null,
    }));

    res.status(200).json({
      adminEmail: user.email || null,
      submissions,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : '서버 오류가 발생했습니다.';
    res.status(500).json({ error: message });
  }
}
