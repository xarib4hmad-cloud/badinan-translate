import { ApiError } from './api';
import type { UiDictionary } from './i18n';

export function mapApiErrorToKey(err: unknown): keyof UiDictionary {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return 'timeout';
  }
  if (err instanceof ApiError) {
    if (err.message === 'api_key' || err.status === 401 || err.status === 403) {
      return 'apiKey';
    }
    if (err.message === 'quota') return 'quota';
    if (err.message === 'busy' || err.status === 503) return 'busy';
    if (err.message === 'rate' || err.status === 429) return 'rate';
    if (
      err.message === 'timeout' ||
      [502, 504].includes(err.status)
    ) {
      return 'timeout';
    }
    if (err.message === 'bad_image') return 'imageType';
    if (err.message === 'too_large') return 'imageSize';
    if (err.message === 'too_many_words') return 'tooLong';
    if (err.message === 'bad_input') return 'empty';
    return 'server';
  }
  if (err instanceof TypeError) return 'network';
  return 'server';
}
