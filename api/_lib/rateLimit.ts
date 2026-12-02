import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { HttpError } from './supabase.js';

const recentMemoryHits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_SUBMISSIONS_PER_WINDOW = 6;
const MIN_COOLDOWN_MS = 5 * 1000; // 5 seconds

export function hashClientIp(rawIp: string): string {
  const salt = (process.env.SUPABASE_SERVICE_ROLE_KEY || 'yuhiwang-mt-salt').slice(0, 16);
  return crypto.createHash('sha256').update(`${salt}:${rawIp}`).digest('hex').slice(0, 32);
}

export async function enforceSubmissionRateLimit(
  supabase: SupabaseClient,
  clientHash: string,
): Promise<void> {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  // 1. In-memory burst check
  const prev = (recentMemoryHits.get(clientHash) || []).filter((t) => t > cutoff);
  if (prev.length > 0 && now - prev[prev.length - 1] < MIN_COOLDOWN_MS) {
    throw new HttpError(429, '너무 빠르게 반복 제출할 수 없습니다. 잠시 후 다시 시도해 주세요.');
  }
  if (prev.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    throw new HttpError(429, '짧은 시간 동안 너무 많은 제출이 감지되었습니다. 잠시 후 다시 시도해 주세요.');
  }

  // 2. Persistent DB check across serverless instances
  const sinceIso = new Date(cutoff).toISOString();
  const { count, error } = await supabase
    .from('submissions')
    .select('id', { count: 'exact', head: true })
    .eq('client_hash', clientHash)
    .gte('created_at', sinceIso);

  if (!error && typeof count === 'number' && count >= MAX_SUBMISSIONS_PER_WINDOW) {
    throw new HttpError(429, '짧은 시간 동안 너무 많은 제출이 감지되었습니다. 잠시 후 다시 시도해 주세요.');
  }

  prev.push(now);
  recentMemoryHits.set(clientHash, prev);
}
