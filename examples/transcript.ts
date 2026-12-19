// The transcript TikTok publishes for a video, with timed segments.
//
//   FETCHLAYER_API_KEY=... npx tsx examples/transcript.ts [videoUrlOrId]
import { FetchLayerTikTok } from '../src';

const tiktok = new FetchLayerTikTok({ apiKey: process.env.FETCHLAYER_API_KEY ?? '' });

const { transcript, notes } = await tiktok.getTranscript({
  video: process.argv[2] ?? 'https://www.tiktok.com/@laurynchayce/video/7567121744457125150',
});

if (!transcript.available) {
  // A normal 200: this video has no published transcript. Don't retry.
  console.log(notes.join(' '));
} else {
  for (const track of transcript.tracks) {
    console.log(`\n[${track.language}${track.isOriginalLanguage ? ', original' : ''}]`);
    for (const s of track.segments.slice(0, 5)) {
      console.log(`${s.start.toFixed(2)}s  ${s.text}`);
    }
  }
}
