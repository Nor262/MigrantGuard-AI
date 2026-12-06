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

