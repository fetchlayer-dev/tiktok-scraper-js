// Exact view, like, comment, share and save counts for one video,
// next to the rounded figures TikTok shows.
//
//   FETCHLAYER_API_KEY=... npx tsx examples/exact-counts.ts [videoUrlOrId]
import { FetchLayerTikTok } from '../src';

const tiktok = new FetchLayerTikTok({ apiKey: process.env.FETCHLAYER_API_KEY ?? '' });

const video = process.argv[2] ?? 'https://www.tiktok.com/@khaby.lame/video/6979606181463526661';

const { video: v, notes } = await tiktok.getVideo({
  video,
  include: ['exactStats'],
  // Give the exact counts room to be filled.
  timeoutMs: 60_000,
});

if (!v.exactStats) {
  // Not filled this time: the response is still a 200, with a note. Ask again shortly.
  console.log('exactStats not filled yet:', notes.join(' '));
} else {
  const fields = ['playCount', 'diggCount', 'commentCount', 'shareCount', 'collectCount'] as const;
  console.table(
    fields.map((field) => ({
      field,
      rounded: v.stats[field],
      exact: v.exactStats?.[field],
      wasRounded: v.roundedStats.includes(field),
    })),
  );
}
