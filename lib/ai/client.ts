import { GoogleGenAI } from '@google/genai';

export type AiModelId = 'gemini-3.5-flash-lite' | 'gemini-helium';

export type AiErrorCode =
  | 'missing_key'
  | 'invalid_key'
  | 'quota_exceeded'
  | 'timeout'
  | 'not_found'
  | 'upstream_error';

export class AiServiceError extends Error {
  readonly code: AiErrorCode;
  readonly status?: number;
  readonly retryable: boolean;

  constructor(code: AiErrorCode, message: string, status?: number, retryable = false) {
    super(message);
    this.name = 'AiServiceError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

export interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  timeoutMs?: number;
}

const DEFAULT_RETRY: Required<RetryOptions> = {
  maxRetries: 2,
  baseDelayMs: 450,
  timeoutMs: 14_000,
};

let cachedClient: { keyHash: string; client: GoogleGenAI } | null = null;

/**
 * Check if server-side GEMINI_API_KEY is configured and usable.
 */
export function hasConfiguredGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length >= 10);
}

/**
 * Shared server-side GoogleGenAI singleton with required User-Agent header.
 */
export function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY' || key.length < 10) {
    return null;
  }
  const keyHash = `${key.length}:${key.slice(0, 4)}:${key.slice(-4)}`;
  if (!cachedClient || cachedClient.keyHash !== keyHash) {
    cachedClient = {
      keyHash,
      client: new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      }),
    };
  }
  return cachedClient.client;
}

/**
 * Classify raw upstream SDK / network errors into actionable AiServiceError codes.
 */
export function classifyAiError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) return err;

  const rawMsg = err instanceof Error ? err.message : String(err ?? 'Unknown AI error');
  const lower = rawMsg.toLowerCase();
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : undefined;

  if (lower.includes('timeout') || lower.includes('aborted') || status === 408 || status === 504) {
    return new AiServiceError(
      'timeout',
      'Yêu cầu tới dịch vụ AI vượt quá thời gian chờ. Vui lòng thử lại.',
      status ?? 504,
      true
    );
  }
  if (
    status === 401 ||
    status === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid')
  ) {
    return new AiServiceError(
      'invalid_key',
      'Khóa GEMINI_API_KEY không hợp lệ hoặc bị từ chối. Hãy kiểm tra trong Settings > Secrets.',
      status ?? 403,
      false
    );
  }
  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return new AiServiceError(
      'quota_exceeded',
      'Hạn mức gọi Gemini API tạm thời đạt ngưỡng (429). Vui lòng thử lại sau hoặc kiểm tra gói khóa API.',
      429,
      true
    );
  }
  if (status === 404 || lower.includes('not_found')) {
    return new AiServiceError(
      'not_found',
      'Không tìm thấy mô hình AI được yêu cầu trên máy chủ.',
      404,
      false
    );
  }
  const retryable =
    (status !== undefined && status >= 500) ||
    lower.includes('econnreset') ||
    lower.includes('fetch failed') ||
    lower.includes('network') ||
    lower.includes('unavailable');

  return new AiServiceError(
    'upstream_error',
    'Dịch vụ diễn đạt AI tạm thời gặp sự cố kết nối.',
    status ?? 502,
    retryable
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Execute an async Gemini SDK operation with bounded timeout + exponential backoff retry.
 */
export async function executeWithRetryAndTimeout<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const cfg = { ...DEFAULT_RETRY, ...options };
  let lastError: AiServiceError | null = null;

  for (let attempt = 0; attempt <= cfg.maxRetries; attempt += 1) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new AiServiceError(
              'timeout',
              `AI request timed out after ${cfg.timeoutMs}ms`,
              504,
              true
            )
          );
        }, cfg.timeoutMs);
      });

      const result = await Promise.race([operation(attempt), timeoutPromise]);
      if (timer) clearTimeout(timer);
      return result;
    } catch (err) {
      if (timer) clearTimeout(timer);
      const classified = classifyAiError(err);
      lastError = classified;
      if (!classified.retryable || attempt >= cfg.maxRetries) {
        throw classified;
      }
      const jitter = Math.floor(Math.random() * 140);
      const backoff = cfg.baseDelayMs * Math.pow(2, attempt) + jitter;
      await sleep(backoff);
    }
  }

  throw lastError ?? new AiServiceError('upstream_error', 'AI operation failed', 502, false);
}

/**
 * Rough token count estimator (~4 chars per token for Latin, ~2 for CJK/Indic/SEA scripts)
 * used when upstream usage metadata is omitted.
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  const nonAscii = (text.match(/[^\x00-\x7F]/g) ?? []).length;
  const ascii = text.length - nonAscii;
  return Math.max(1, Math.ceil(ascii / 4 + nonAscii / 2));
}

/**
 * Estimated USD cost per 1M tokens (approximate standard pricing for telemetry dashboards).
 */
export function estimateModelCostUsd(
  model: AiModelId | 'deterministic' | 'cache',
  inputTokens: number,
  outputTokens: number
): number {
  if (model === 'deterministic' || model === 'cache') return 0;
  const rates: Record<AiModelId, { inPerM: number; outPerM: number }> = {
    'gemini-3.5-flash-lite': { inPerM: 0.075, outPerM: 0.3 },
    'gemini-helium': { inPerM: 0.25, outPerM: 1.0 },
  };
  const r = rates[model];
  const usd = (inputTokens * r.inPerM + outputTokens * r.outPerM) / 1_000_000;
  return Number(usd.toFixed(6));
}
