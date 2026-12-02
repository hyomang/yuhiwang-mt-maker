import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { enforceSubmissionRateLimit, hashClientIp } from './_lib/rateLimit.js';
import { getSupabaseAdmin, HttpError, STORAGE_BUCKET } from './_lib/supabase.js';
import {
  validateCharacterConfig,
  validateNickname,
  validatePngDataUrlOrBase64,
} from './_lib/validation.js';

function getClientIp(req: VercelRequest): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: '허용되지 않은 HTTP 메서드입니다.' });
    return;
  }

  try {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

    const nickResult = validateNickname(body.nickname);
    if (!nickResult.ok) {
      res.status(400).json({ error: nickResult.error });
      return;
    }

    const configResult = validateCharacterConfig(body.config);
    if (!configResult.ok) {
      res.status(400).json({ error: configResult.error });
      return;
    }

    const pngResult = validatePngDataUrlOrBase64(body.imageBase64);
    if (!pngResult.ok) {
      res.status(400).json({ error: pngResult.error });
      return;
    }

    const rawIdempotency = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : '';
    const idempotencyKey =
      rawIdempotency.length >= 8 && rawIdempotency.length <= 128 ? rawIdempotency : null;

    const supabase = getSupabaseAdmin();

    // Prevent duplicate submissions from rapid clicks or network retries
    if (idempotencyKey) {
      const { data: existing } = await supabase
        .from('submissions')
        .select('id, nickname, image_path, created_at')
        .eq('idempotency_key', idempotencyKey)
        .maybeSingle();

      if (existing) {
        res.status(200).json({ submission: existing, deduplicated: true });
        return;
      }
    }

    const clientHash = hashClientIp(getClientIp(req));
    await enforceSubmissionRateLimit(supabase, clientHash);

    const submissionId = crypto.randomUUID();
    const imagePath = `submissions/${submissionId}.png`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(imagePath, pngResult.buffer, {
        contentType: 'image/png',
        upsert: false,
        cacheControl: '31536000',
      });

    if (uploadError) {
      throw new HttpError(502, `이미지 저장에 실패했습니다: ${uploadError.message}`);
    }

    const { data: inserted, error: insertError } = await supabase
      .from('submissions')
      .insert({
        id: submissionId,
        nickname: nickResult.value,
        config: configResult.value,
        image_path: imagePath,
        client_hash: clientHash,
        idempotency_key: idempotencyKey,
      })
      .select('id, nickname, image_path, created_at')
      .single();

    if (insertError || !inserted) {
      // Rollback uploaded file if DB insert fails
      await supabase.storage.from(STORAGE_BUCKET).remove([imagePath]);
      throw new HttpError(
        502,
        `제출 데이터 저장에 실패했습니다: ${insertError?.message || '알 수 없는 오류'}`,
      );
    }

    res.status(201).json({ submission: inserted, deduplicated: false });
  } catch (err) {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : '서버 오류가 발생했습니다.';
    res.status(500).json({ error: message });
  }
}
