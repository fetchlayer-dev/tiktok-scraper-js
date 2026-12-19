// Read a video's comments, following nextCursor with a hard page cap.
//
//   FETCHLAYER_API_KEY=... npx tsx examples/comments.ts [videoUrlOrId]
import { FetchLayerTikTok, type TikTokComment } from '../src';

const tiktok = new FetchLayerTikTok({ apiKey: process.env.FETCHLAYER_API_KEY ?? '' });

const video = process.argv[2] ?? '6979606181463526661';
const seen = new Map<string, TikTokComment>();

// Each page is one billed request: maxPages caps the spend.
for await (const page of tiktok.paginate(tiktok.getComments, { video, limit: 30 }, { maxPages: 2 })) {
  // TikTok ranks comments afresh per request, so de-duplicate on id.
  for (const c of page.comments) seen.set(c.id, c);
  console.log(`page: ${page.commentCount} comments, ${page.totalCount} on the video in total`);
}

for (const c of [...seen.values()].sort((a, b) => (b.likeCount ?? 0) - (a.likeCount ?? 0)).slice(0, 10)) {
  console.log(`${String(c.likeCount).padStart(7)} likes  @${c.author.uniqueId}: ${c.text}`);
}
