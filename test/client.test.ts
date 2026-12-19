import { describe, expect, it, vi } from 'vitest';
import { FetchLayerError, FetchLayerTikTok } from '../src';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: new Headers({ 'content-type': 'application/json', ...headers }),
    json: async () => body,
    text: async () => JSON.stringify(body),
  };
}

describe('FetchLayerTikTok', () => {
  it('sends authenticated POST requests to the right endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const client = new FetchLayerTikTok({ apiKey: 'test_key', fetch: fetchMock as unknown as typeof fetch });

    await client.getVideo({ video: '6979606181463526661', include: ['exactStats'] });

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.fetchlayer.dev/tiktok/video-detail',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test_key',
          'Content-Type': 'application/json',
          'User-Agent': '@fetchlayer/tiktok',
        }),
        body: JSON.stringify({ video: '6979606181463526661', include: ['exactStats'] }),
      }),
    );
  });

  it('maps every helper to its endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const client = new FetchLayerTikTok({ apiKey: 'k', fetch: fetchMock as unknown as typeof fetch });

    await client.getUserProfile({ username: 'khaby.lame' });
    await client.getUserVideos({ username: 'khaby.lame', sort: 'popular' });
    await client.getVideo({ video: '1' });
    await client.searchVideos({ query: 'sourdough' });
    await client.getHashtagVideos({ hashtag: 'booktok' });
    await client.getComments({ video: '1' });
    await client.getTranscript({ video: '1' });
    await client.resolveUrl({ url: 'https://www.tiktok.com/@khaby.lame' });

    expect(fetchMock.mock.calls.map((c) => String(c[0]).split('/').pop())).toEqual([
      'user-profile',
      'user-videos',
      'video-detail',
      'search-videos',
      'hashtag-videos',
      'comments',
      'video-transcript',
      'resolve-url',
    ]);
  });

  it('throws FetchLayerError with code, retryable and requestId', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(
        { error: 'TikTok does not show this account publicly.', code: 'account_restricted', retryable: false, requestId: 'req_1' },
        403,
      ),
    );
    const client = new FetchLayerTikTok({ apiKey: 'k', fetch: fetchMock as unknown as typeof fetch });

    const error = await client.getUserProfile({ username: 'x' }).catch((e) => e);
    expect(error).toBeInstanceOf(FetchLayerError);
    expect(error).toMatchObject({ status: 403, code: 'account_restricted', retryable: false, requestId: 'req_1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('retries a retryable error after Retry-After', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'busy', code: 'time_limit', retryable: true }, 503, { 'retry-after': '0' }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    const client = new FetchLayerTikTok({ apiKey: 'k', fetch: fetchMock as unknown as typeof fetch });

    await expect(client.getVideo({ video: '1' })).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not retry when maxRetries is 0', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ error: 'busy', retryable: true }, 503, { 'retry-after': '0' }));
    const client = new FetchLayerTikTok({ apiKey: 'k', maxRetries: 0, fetch: fetchMock as unknown as typeof fetch });

    await expect(client.getVideo({ video: '1' })).rejects.toMatchObject({ status: 503, retryable: true, retryAfterSeconds: 0 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('paginates with nextCursor and respects maxPages', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ comments: [{ id: 'a' }], hasMore: true, nextCursor: 'c1' }))
      .mockResolvedValueOnce(jsonResponse({ comments: [{ id: 'b' }], hasMore: true, nextCursor: 'c2' }))
      .mockResolvedValueOnce(jsonResponse({ comments: [{ id: 'c' }], hasMore: false, nextCursor: null }));
    const client = new FetchLayerTikTok({ apiKey: 'k', fetch: fetchMock as unknown as typeof fetch });

    const pages = [];
    for await (const page of client.paginate(client.getComments, { video: '1' }, { maxPages: 2 })) pages.push(page);

    expect(pages).toHaveLength(2);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ video: '1', cursor: 'c1' });
  });

  it('requires an API key', () => {
    expect(() => new FetchLayerTikTok({ apiKey: ' ' })).toThrow('API key is required');
  });
});
