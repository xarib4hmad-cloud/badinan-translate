import {
  splitTextIntoChunks,
  type TranslateMode,
  type TranslationStyle,
  type UiLang,
} from './badini';

export interface ImagePayload {
  mimeType: string;
  data: string;
  name: string;
  previewUrl: string;
}

export interface TranslateRequestPayload {
  mode: TranslateMode;
  text?: string;
  translation?: string;
  from: string;
  to: string;
  style?: TranslationStyle;
  ui?: UiLang;
  image?: { mimeType: string; data: string };
}

export interface TranslateResponsePayload {
  translation: string;
  noText: boolean;
  reviewed?: boolean;
}

export class ApiError extends Error {
  status: number;
  constructor(code: string, status: number) {
    super(code);
    this.status = status;
  }
}

const REQUEST_TIMEOUT_MS = 27000;
const CHUNK_PARALLEL = 3;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function callApi(
  payload: TranslateRequestPayload
): Promise<TranslateResponsePayload> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    let data: (TranslateResponsePayload & { error?: string }) | null = null;
    try {
      data = (await res.json()) as TranslateResponsePayload & { error?: string };
    } catch {
      data = null;
    }
    if (!res.ok || !data) {
      const code =
        data?.error ||
        (res.status === 502 || res.status === 504 ? 'timeout' : 'server');
      throw new ApiError(code, res.status);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export async function callApiWithRetry(
  payload: TranslateRequestPayload,
  tries = 2
): Promise<TranslateResponsePayload> {
  for (let i = 0; ; i++) {
    try {
      return await callApi(payload);
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      const msg = err instanceof Error ? err.message : '';
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const retryable =
        msg === 'timeout' ||
        msg === 'rate' ||
        msg === 'server' ||
        [429, 500, 502, 503, 504].includes(status);

      if (i >= tries - 1 || !retryable || isAbort) {
        throw err;
      }
      await sleep(900 * (i + 1));
    }
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, idx: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  let failed = false;

  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (!failed) {
        const idx = next++;
        if (idx >= items.length) return;
        try {
          results[idx] = await fn(items[idx], idx);
        } catch (err) {
          failed = true;
          throw err;
        }
      }
    }
  );
  await Promise.all(workers);
  return results;
}

export async function runChunkedRequest(
  base: Omit<TranslateRequestPayload, 'text'>,
  text: string,
  onProgress?: (done: number, total: number) => void
): Promise<TranslateResponsePayload> {
  const segs = splitTextIntoChunks(text);
  if (segs.length <= 1) {
    return callApiWithRetry({ ...base, text });
  }

  let done = 0;
  onProgress?.(0, segs.length);
  const results = await mapWithConcurrency(
    segs,
    CHUNK_PARALLEL,
    async (seg) => {
      const data = await callApiWithRetry({ ...base, text: seg.t });
      done += 1;
      onProgress?.(done, segs.length);
      return data;
    }
  );

  const translation = results
    .map((r, i) => (r.translation || '') + segs[i].sep)
    .join('')
    .trim();

  return {
    translation,
    noText: !translation,
    reviewed: results.every((r) => Boolean(r.reviewed)),
  };
}
