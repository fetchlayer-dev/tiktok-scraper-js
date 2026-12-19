export interface FetchLayerErrorOptions {
  status: number;
  statusText: string;
  body?: unknown;
  retryAfterSeconds?: number | null;
}

/** Thrown for any non-2xx response from the FetchLayer API. */
export class FetchLayerError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly body?: unknown;
  /** Machine-readable error code from the API, e.g. "invalid_input" or "time_limit". */
  readonly code: string | null;
  /** true when the same request may succeed if sent again later. */
  readonly retryable: boolean;
  /** Quote this when contacting support. */
  readonly requestId: string | null;
  /** Seconds to wait before retrying, from the Retry-After header. */
  readonly retryAfterSeconds: number | null;

  constructor(message: string, options: FetchLayerErrorOptions) {
    super(message);
    this.name = 'FetchLayerError';
    this.status = options.status;
    this.statusText = options.statusText;
    this.body = options.body;
    const body = (options.body && typeof options.body === 'object' ? options.body : {}) as Record<string, unknown>;
    this.code = typeof body.code === 'string' ? body.code : null;
    this.retryable = typeof body.retryable === 'boolean' ? body.retryable : options.status === 503;
    this.requestId = typeof body.requestId === 'string' ? body.requestId : null;
    this.retryAfterSeconds = options.retryAfterSeconds ?? null;
  }
}
