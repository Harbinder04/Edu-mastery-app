import axios from 'axios';

const BASE_URL = (process.env.NEXT_PUBLIC_UPLOADER_URL || 'http://localhost:8080').replace(/\/+$/, '');
const CHUNK_SIZE = 5 * 1024 * 1024;
const PARALLEL_CHUNKS = 3;
export const MAX_VIDEO_SIZE = 5 * 1024 * 1024 * 1024;

export function retryable(error: unknown) {
  if (!axios.isAxiosError(error) || error.code === 'ERR_CANCELED') return false;
  const status = error.response?.status;
  return status === undefined || status === 408 || status === 429 || status >= 500;
}

async function retry<T>(operation: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    signal?.throwIfAborted();
    try {
      return await operation();
    } catch (error) {
      if (attempt === 2 || !retryable(error)) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * 2 ** attempt + Math.random() * 200));
    }
  }
}

export function createVideoUploader() {
  let token: string | undefined;
  let refreshAt = 0;
  let refreshing: Promise<string> | undefined;

  async function accessToken() {
    if (token && Date.now() < refreshAt) return token;
    if (!refreshing) {
      refreshing = axios.post<{ token: string; expiresIn: number }>('/api/upload-token', undefined, { timeout: 10_000 })
        .then(({ data }) => {
          token = data.token;
          refreshAt = Date.now() + (data.expiresIn - 60) * 1000;
          return token;
        })
        .finally(() => { refreshing = undefined; });
    }
    return refreshing;
  }

  async function post<T>(path: string, body: unknown, signal?: AbortSignal) {
    return retry(async () => {
      const bearer = await accessToken();
      return axios.post<T>(`${BASE_URL}/api/upload${path}`, body, {
        headers: { Authorization: `Bearer ${bearer}` }, timeout: 120_000, signal,
      });
    }, signal);
  }

  return {
    async initialize(file: File, signal: AbortSignal) {
      // Initialization is not idempotent. Do not retry it blindly on a lost response.
      const bearer = await accessToken();
      const { data } = await axios.post<{ uploadId: string }>(`${BASE_URL}/api/upload/initialize`,
        { filename: file.name, size: file.size }, {
          headers: { Authorization: `Bearer ${bearer}` }, timeout: 120_000, signal,
        });
      return data.uploadId;
    },
    async uploadChunks(file: File, uploadId: string, signal: AbortSignal) {
      const count = Math.ceil(file.size / CHUNK_SIZE);
      let next = 0;
      let failed = false;
      const workers = await Promise.allSettled(Array.from({ length: Math.min(count, PARALLEL_CHUNKS) }, async () => {
        try {
          while (!failed && next < count) {
            const index = next++;
            const offset = index * CHUNK_SIZE;
            const formData = new FormData();
            formData.append('uploadId', uploadId);
            formData.append('chunkIndex', String(index));
            formData.append('chunk', file.slice(offset, offset + CHUNK_SIZE));
            await post('', formData, signal);
          }
        } catch (error) {
          failed = true;
          throw error;
        }
      }));
      const failure = workers.find(result => result.status === 'rejected');
      if (failure) throw failure.reason;
    },
    complete(uploadId: string, details: { title: string; description: string; author: string }) {
      return post<{ course: string }>('/complete', { uploadId, ...details });
    },
    async abort(uploadId: string) {
      const bearer = await accessToken();
      await axios.post(`${BASE_URL}/api/upload/abort`, { uploadId }, {
        headers: { Authorization: `Bearer ${bearer}` }, timeout: 10_000,
      });
    },
  };
}
