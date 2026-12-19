// A hashtag's exact view and video totals, and its top videos.
//
//   FETCHLAYER_API_KEY=... npx tsx examples/hashtag-videos.ts [hashtag]
import { FetchLayerTikTok } from '../src';

const tiktok = new FetchLayerTikTok({ apiKey: process.env.FETCHLAYER_API_KEY ?? '' });

const { hashtag, videos } = await tiktok.getHashtagVideos({
  hashtag: process.argv[2] ?? 'booktok',
  limit: 10,
});

console.log(`#${hashtag.name}: ${hashtag.viewCount?.toLocaleString('en-US')} views, ${hashtag.videoCount?.toLocaleString('en-US')} videos`);
for (const v of videos) {
  console.log(`${String(v.stats.playCount).padStart(12)}  @${v.author.uniqueId}  ${v.url}`);
}
