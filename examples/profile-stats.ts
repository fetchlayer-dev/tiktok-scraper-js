// A public account's exact follower, following, like and video counts.
//
//   FETCHLAYER_API_KEY=... npx tsx examples/profile-stats.ts [username]
import { FetchLayerTikTok } from '../src';

const tiktok = new FetchLayerTikTok({ apiKey: process.env.FETCHLAYER_API_KEY ?? '' });

const { profile } = await tiktok.getUserProfile({ username: process.argv[2] ?? 'khaby.lame' });

console.log(`@${profile.uniqueId} (${profile.nickname})${profile.verified ? ' ✓' : ''}`);
console.log(`followers: ${profile.stats.followerCount?.toLocaleString('en-US')}`);
console.log(`likes:     ${profile.stats.heartCount?.toLocaleString('en-US')}`);
console.log(`videos:    ${profile.stats.videoCount?.toLocaleString('en-US')}`);
console.log(`following: ${profile.stats.followingCount?.toLocaleString('en-US')}`);
