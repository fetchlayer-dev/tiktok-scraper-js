import { FetchLayerError } from './errors';
import type {
  CommentsParams,
  CommentsResponse,
  FetchLayerClientOptions,
  HashtagVideosParams,
  HashtagVideosResponse,
  JsonObject,
  PagedResponse,
  RequestOptions,
  ResolveUrlParams,
  ResolveUrlResponse,
  SearchVideosParams,
  SearchVideosResponse,
  TikTokEndpoint,
  UserProfileParams,
  UserProfileResponse,
  UserVideosParams,
  UserVideosResponse,
  VideoDetailParams,
  VideoDetailResponse,
  VideoTranscriptParams,
  VideoTranscriptResponse,
} from './types';

const DEFAULT_BASE_URL = 'https://api.fetchlayer.dev/tiktok';
const DEFAULT_TIMEOUT_MS = 150_000;
const DEFAULT_MAX_RETRIES = 2;
const MAX_RETRY_DELAY_MS = 30_000;

export interface TikTokClientOptions extends FetchLayerClientOptions {
  /**
   * How many times a retryable error (a 503, or any error the API marks
   * `retryable: true`) is retried, waiting for Retry-After when given.
   * Defaults to 2. Set 0 to handle retries yourself.
   */
  maxRetries?: number;
}

export interface PaginateOptions extends RequestOptions {
  /** Hard cap on requests made; each page is billed. Defaults to 5. */
  maxPages?: number;
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function ensureFetch(fetchImpl?: typeof globalThis.fetch): typeof globalThis.fetch {
  const resolved = fetchImpl ?? globalThis.fetch;
  if (!resolved) {
    throw new Error('FetchLayer TikTok SDK requires a global fetch implementation or a custom fetch option.');
  }
  return resolved;
}

function mergeSignals(primary: AbortSignal, secondary?: AbortSignal): AbortSignal {
  if (!secondary) return primary;
  if (secondary.aborted) return secondary;
  const controller = new AbortController();
  const abort = () => controller.abort();
  primary.addEventListener('abort', abort, { once: true });
  secondary.addEventListener('abort', abort, { once: true });
  return controller.signal;
}

function buildMessage(status: number, statusText: string, body: unknown): string {
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if (typeof b.error === 'string') return b.error;
    if (typeof b.message === 'string') return b.message;
  }
  return `FetchLayer request failed with ${status} ${statusText}`;
}

function parseRetryAfter(value: string | null): number | null {
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds;
  const date = Date.parse(value);
  if (Number.isFinite(date)) return Math.max(0, Math.round((date - Date.now()) / 1000));
  return null;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error('Aborted'));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason ?? new Error('Aborted'));
      },
      { once: true },
    );
  });
}

export class FetchLayerTikTok {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly userAgent: string;
  readonly timeoutMs: number;
  readonly maxRetries: number;

  private readonly fetchImpl: typeof globalThis.fetch;

  constructor(options: TikTokClientOptions) {
    if (!options.apiKey?.trim()) {
      throw new Error('FetchLayer API key is required.');
    }
    this.apiKey = options.apiKey.trim();
    this.baseUrl = normalizeBaseUrl(options.baseUrl ?? DEFAULT_BASE_URL);
    this.fetchImpl = ensureFetch(options.fetch);
    this.userAgent = options.userAgent ?? '@fetchlayer/tiktok';
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.maxRetries = Math.max(0, options.maxRetries ?? DEFAULT_MAX_RETRIES);
  }

  /** Call any TikTok endpoint by name. Use it for fields or routes newer than this package. */
  async request<TResponse extends object = JsonObject>(
    endpoint: TikTokEndpoint | (string & {}),
    body: object = {},
    options: RequestOptions = {},
  ): Promise<TResponse> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.send<TResponse>(endpoint, body, options);
      } catch (error) {
        if (!(error instanceof FetchLayerError) || !error.retryable || attempt >= this.maxRetries) {
          throw error;
        }
        const delayMs =
          error.retryAfterSeconds !== null ? error.retryAfterSeconds * 1000 : 2 ** attempt * 2000;
        await sleep(Math.min(delayMs, MAX_RETRY_DELAY_MS), options.signal);
      }
    }
  }

  private async send<TResponse extends object>(
    endpoint: string,
    body: object,
    options: RequestOptions,
  ): Promise<TResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(`${this.baseUrl}/${endpoint}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': this.userAgent,
        },
        body: JSON.stringify(body),
        signal: mergeSignals(controller.signal, options.signal),
      });

      const contentType = response.headers.get('content-type') ?? '';
      const parsedBody = contentType.includes('application/json') ? await response.json() : await response.text();

      if (!response.ok) {
        throw new FetchLayerError(buildMessage(response.status, response.statusText, parsedBody), {
          status: response.status,
          statusText: response.statusText,
          body: parsedBody,
          retryAfterSeconds: parseRetryAfter(response.headers.get('retry-after')),
        });
      }

      if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
        return { data: parsedBody } as unknown as TResponse;
      }
      return parsedBody as TResponse;
    } finally {
      clearTimeout(timer);
    }
  }

  /** A public account's profile with exact follower, following, like and video counts. */
  getUserProfile(params: UserProfileParams, options?: RequestOptions) {
    return this.request<UserProfileResponse>('user-profile', params, options);
  }

  /** The videos an account has posted (latest, popular or oldest first), plus its profile. */
  getUserVideos(params: UserVideosParams, options?: RequestOptions) {
    return this.request<UserVideosResponse>('user-videos', params, options);
  }

  /** One video in full. Pass include: ['exactStats'] for exact counts. */
  getVideo(params: VideoDetailParams, options?: RequestOptions) {
    return this.request<VideoDetailResponse>('video-detail', params, options);
  }

  /** Search public videos for a term, in TikTok's own ranking. */
  searchVideos(params: SearchVideosParams, options?: RequestOptions) {
    return this.request<SearchVideosResponse>('search-videos', params, options);
  }

  /** Videos posted under a hashtag, plus the hashtag's exact view and video counts. */
  getHashtagVideos(params: HashtagVideosParams, options?: RequestOptions) {
    return this.request<HashtagVideosResponse>('hashtag-videos', params, options);
  }

  /** Public comments on a video. */
  getComments(params: CommentsParams, options?: RequestOptions) {
    return this.request<CommentsResponse>('comments', params, options);
  }

  /** The transcript TikTok publishes for a video, with timed segments. */
  getTranscript(params: VideoTranscriptParams, options?: RequestOptions) {
    return this.request<VideoTranscriptResponse>('video-transcript', params, options);
  }

  /** Turn any TikTok link into structured input. Free: costs no credit. */
  resolveUrl(params: ResolveUrlParams, options?: RequestOptions) {
    return this.request<ResolveUrlResponse>('resolve-url', params, options);
  }

  /**
   * Follow `nextCursor` page by page, yielding each response.
   * Stops at the end of the list or after `maxPages` requests (default 5).
   *
   * ```ts
   * for await (const page of tiktok.paginate(tiktok.getComments, { video: id })) { … }
   * ```
   */
  async *paginate<TParams extends object, TResponse extends PagedResponse>(
    method: (params: TParams, options?: RequestOptions) => Promise<TResponse>,
    params: TParams,
    options: PaginateOptions = {},
  ): AsyncGenerator<TResponse, void, undefined> {
    const maxPages = options.maxPages ?? 5;
    let cursor: string | undefined = (params as { cursor?: string }).cursor;
    for (let page = 0; page < maxPages; page++) {
      const response = await method.call(this, { ...params, ...(cursor ? { cursor } : {}) } as TParams, {
        signal: options.signal,
      });
      yield response;
      if (!response.hasMore || !response.nextCursor) return;
      cursor = response.nextCursor;
    }
  }
}

export function createTikTokClient(options: TikTokClientOptions): FetchLayerTikTok {
  return new FetchLayerTikTok(options);
}
