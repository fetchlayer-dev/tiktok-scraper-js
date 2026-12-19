# FetchLayer TikTok SDK for JavaScript & TypeScript

> TikTok API for videos, profiles, comments, hashtags and transcripts, with exact counts.

<p align="center">
<a href="https://fetchlayer.dev/tiktok-scraper-api">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/fetchlayer-dev/tiktok-scraper-js/main/assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/fetchlayer-dev/tiktok-scraper-js/main/assets/banner-light.svg">
  <img alt="FetchLayer for TikTok: exact counts, not rounded" src="https://raw.githubusercontent.com/fetchlayer-dev/tiktok-scraper-js/main/assets/banner.png" width="100%">
</picture>
</a>
</p>

<p align="center">
<a href="https://fetchlayer.dev/"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/requests.svg?theme=light"><img alt="FetchLayer Requests today (live)" src="https://fetchlayer.dev/api/badge/tile/requests.svg?theme=dark" width="200"></picture></a>&nbsp;
<a href="https://status.fetchlayer.dev/"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/uptime.svg?theme=light"><img alt="FetchLayer Uptime, 30 days (live)" src="https://fetchlayer.dev/api/badge/tile/uptime.svg?theme=dark" width="200"></picture></a>&nbsp;
<a href="https://fetchlayer.dev/mcp"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/mcp-tools.svg?theme=light"><img alt="FetchLayer MCP tools (live)" src="https://fetchlayer.dev/api/badge/tile/mcp-tools.svg?theme=dark" width="200"></picture></a>&nbsp;
<a href="https://fetchlayer.dev/documentation"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/platforms.svg?theme=light"><img alt="FetchLayer Platforms (live)" src="https://fetchlayer.dev/api/badge/tile/platforms.svg?theme=dark" width="200"></picture></a>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@fetchlayer/tiktok"><img alt="npm" src="https://img.shields.io/npm/v/@fetchlayer/tiktok"></a>&nbsp;
<a href="https://github.com/fetchlayer-dev/tiktok-scraper-js/blob/main/LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-blue"></a>&nbsp;
<a href="https://fetchlayer.dev/documentation/tiktok"><img alt="docs" src="https://img.shields.io/badge/docs-fetchlayer.dev-111"></a>&nbsp;
<a href="https://www.npmjs.com/package/@fetchlayer/tiktok"><img alt="types" src="https://img.shields.io/badge/types-TypeScript-3178c6"></a>
</p>

The official JavaScript & TypeScript SDK for the [FetchLayer](https://fetchlayer.dev/) TikTok API. FetchLayer is the public-data API for 41 platforms (Reddit, X/Twitter, TikTok, Instagram, YouTube, reviews, ad libraries and more), over REST or as an [MCP server](https://fetchlayer.dev/mcp) for AI agents.

Fetch TikTok data as typed JSON: profiles with exact follower and like counts, any account's videos, one video in full, keyword search, hashtag feeds, comments and transcripts. **Where TikTok shows `57.9M`, you get `57888273`.**

> **Open-source SDK, hosted API.** This package is MIT-licensed. The API needs a free [FetchLayer API key](https://fetchlayer.dev/signin): 30 free requests, no card.

---

## Exact counts vs rounded

TikTok rounds every big number it shows, sometimes up and sometimes down. FetchLayer gives you the whole number behind it. These are real figures from one live call (`getVideo` with `include: ['exactStats']`, 19 Dec 2026, a video by TikTok's own account, @tiktok):

| Metric | TikTok shows | FetchLayer returns | Rounding error |
| --- | ---: | ---: | ---: |
| Views | 57.9M | **57,888,273** | 11,727 too high |
| Likes | 6.2M | **6,211,092** | 11,092 too low |
| Comments | 246.9K | **246,920** | 20 too low |
| Shares | 456.6K | **456,561** | 39 too high |
| Saves | 218,385 | **218,385** | (already exact) |

Profiles and hashtags come back exact by default. From the same day:

| | Exact count |
| --- | ---: |
| @tiktok followers | **98,058,867** |
| @tiktok total likes | **473,051,395** |
| #booktok views | **574,366,796,927** |
| #booktok videos | **90,989,352** |

Counts are current: two calls a few minutes apart on another video returned 361,310,264 and then 361,310,293 views.

---

## Quick start

**Use it from your AI agent (no code):**

```bash
npx fetchlayer tiktok
```

This finds Claude Code, Codex, Cursor, VS Code, Antigravity, OpenCode and Hermes on your machine, signs you up free and adds the FetchLayer MCP server to each one. Then ask your agent something like *"How is @nasa doing on TikTok, and which of their recent videos did best?"*

**Use it from code:**

```bash
npm install @fetchlayer/tiktok
```

```ts
import { FetchLayerTikTok } from "@fetchlayer/tiktok";

const tiktok = new FetchLayerTikTok({ apiKey: process.env.FETCHLAYER_API_KEY! });

const { video } = await tiktok.getVideo({
  video: "https://www.tiktok.com/@tiktok/video/6856014780440874245",
  include: ["exactStats"],
  timeoutMs: 60_000,
});

console.log(video.stats.playCount);       // 57900000  (rounded, as TikTok shows it)
console.log(video.exactStats?.playCount); // 57888273  (exact)
```

## Get your API key

1. Go to [fetchlayer.dev/signin](https://fetchlayer.dev/signin) and sign in with your email.
2. Copy your API key from the dashboard.
3. `export FETCHLAYER_API_KEY=...`

30 free requests, no card. After that, pay-as-you-go at $1.99 per 1,000 requests.

---

## All methods

| Method | Endpoint | Returns |
| --- | --- | --- |
| `getUserProfile({ username })` | `user-profile` | Profile with exact follower, following, like, video and friend counts |
| `getUserVideos({ username, sort, limit })` | `user-videos` | An account's videos (`latest`, `popular` or `oldest`) plus its profile |
| `getVideo({ video, include })` | `video-detail` | One video in full; `include: ['exactStats']` adds exact counts |
| `searchVideos({ query, limit })` | `search-videos` | Videos for a search term, in TikTok's ranking |
| `getHashtagVideos({ hashtag, limit })` | `hashtag-videos` | A hashtag's exact view and video totals, plus its videos |
| `getComments({ video, limit })` | `comments` | Public comments with likes, reply counts and authors |
| `getTranscript({ video })` | `video-transcript` | Transcript tracks with timed segments |
| `resolveUrl({ url })` | `resolve-url` | Any TikTok link turned into ids (free, no credit) |
| `paginate(method, params, { maxPages })` | | Async iterator over `nextCursor` pages |
| `request(endpoint, body)` | any | Raw call, for anything newer than this package |

An account can be named by `username` (with or without `@`, or a profile URL), `userId` or `secUid`. A video can be a numeric id or a full URL. Short share links (`vm.tiktok.com`, `tiktok.com/t/…`) are rejected: open them first and pass the full URL.

---

## Examples

Runnable versions are in [`examples/`](examples). Run any of them with `FETCHLAYER_API_KEY=... npx tsx examples/<name>.ts`.

### Exact counts on a video

```ts
const { video, notes } = await tiktok.getVideo({ video: id, include: ["exactStats"], timeoutMs: 60_000 });

if (video.exactStats) {
  console.log(video.exactStats.playCount, video.exactStats.diggCount);
} else {
  console.log(notes); // not filled in time this call: still a 200, ask again shortly
}
```

`roundedStats` names which keys of `stats` TikTok rounded; an empty list means `stats` is already exact.

### Profile stats

```ts
const { profile } = await tiktok.getUserProfile({ username: "tiktok" });
console.log(profile.stats.followerCount); // 98058867
console.log(profile.stats.heartCount);    // 473051395
```

### Hashtag videos

```ts
const { hashtag, videos } = await tiktok.getHashtagVideos({ hashtag: "booktok", limit: 10 });
console.log(hashtag.viewCount, hashtag.videoCount); // 574366796927 90989352
for (const v of videos) console.log(v.stats.playCount, v.author.uniqueId, v.url);
```

### Comments, with a page cap

```ts
for await (const page of tiktok.paginate(tiktok.getComments, { video: id, limit: 30 }, { maxPages: 3 })) {
  for (const c of page.comments) console.log(c.likeCount, c.author.uniqueId, c.text);
}
```

TikTok ranks comments afresh for each request, so a later page can repeat a few: de-duplicate on `id`.

### Transcript

```ts
const { transcript } = await tiktok.getTranscript({ video: id });
if (transcript.available) {
  for (const s of transcript.tracks[0].segments) console.log(s.start, s.text);
}
```

Real output for a video on @tiktok (the transcript is TikTok's own, as published):

```
0.175s  Hi, everyone,
1.015s  it's show here.
1.935s  I'm the CEO of TikTok.
```

### Download a video

Each video has `assets`. A clip's `downloadUrl` returns the video as an MP4 without the watermark, and keeps working after TikTok's own link expires. Always use `downloadUrl`, not the asset's `url`. `downloadUrl` is `null` when the creator has turned downloads off. A photo post has one image asset per frame and no video file.

---

## Sample response

A real `getVideo` response with `include: ['exactStats']` (19 Dec 2026). Long signed URLs are shortened with `…`:

```json
{
  "transport": "tiktok",
  "notes": [],
  "pagesFetched": 1,
  "video": {
    "id": "6856014780440874245",
    "url": "https://www.tiktok.com/@tiktok/video/6856014780440874245",
    "description": "A message to the TikTok community.",
    "createdAt": "2020-08-01T13:59:00.000Z",
    "durationSeconds": 59,
    "isPhotoPost": false,
    "coverUrl": "https://p19-common-sign.tiktokcdn-us.com/tos-maliva-p-0068/5…",
    "assets": [
      {
        "kind": "video",
        "url": "https://v16-webapp-prime.us.tiktok.com/video/tos/useast5/tos…",
        "width": 576,
        "height": 1024,
        "downloadUrl": "https://api.fetchlayer.dev/tiktok/media?video=6856014780440874245"
      }
    ],
    "stats": {
      "playCount": 57900000,
      "diggCount": 6200000,
      "commentCount": 246900,
      "shareCount": 456600,
      "collectCount": 218385,
      "repostCount": 0
    },
    "roundedStats": ["playCount", "diggCount", "commentCount", "shareCount"],
    "author": {
      "id": "107955",
      "uniqueId": "tiktok",
      "nickname": "TikTok",
      "avatarUrl": "https://p16-common-sign.tiktokcdn-us.com/tos-useast5-avt-006…",
      "verified": true,
      "privateAccount": false,
      "profileUrl": "https://www.tiktok.com/@tiktok",
      "secUid": "MS4wLjABAAAAv7iSuuXDJGDvJkmH_vz1qkDZYo1apxgzaxdBSeIuPiM"
    },
    "music": {
      "id": "6856014814964239109",
      "title": "original sound",
      "authorName": "TikTok",
      "durationSeconds": 59,
      "original": true,
      "coverUrl": "https://p16-common-sign.tiktokcdn-us.com/tos-useast5-avt-006…",
      "playUrl": "https://v19.tiktokcdn-us.com/e31a35a407e6f889a7c0320ae6e6dc7…",
      "url": "https://www.tiktok.com/music/x-6856014814964239109"
    },
    "hashtags": [],
    "mentions": [],
    "mentionedUsers": [],
    "hashtagDetails": [],
    "isAd": false,
    "language": "en",
    "isPaidPartnership": false,
    "isShoppable": false,
    "commercialSignals": {
      "adLabelVersion": null,
      "brandOrganicType": null,
      "isECVideo": null,
      "adAuthorization": null,
      "anchorTypes": []
    },
    "createdRegion": "US",
    "isPinned": null,
    "exactStats": {
      "playCount": 57888273,
      "diggCount": 6211092,
      "commentCount": 246920,
      "shareCount": 456561,
      "collectCount": 218385
    },
    "isAdsNative": false,
    "brandedContentType": 0,
    "missingFields": []
  },
  "missing": [],
  "complete": true
}
```

---

## Every field

Every field below appeared in a live response. A `null` counter means TikTok did not publish that figure, not zero.

**Every response:** `transport`, `notes` (caveats you can act on), `pagesFetched`, `missing` (fields not filled, with count and reason), `complete`. Lists add `hasMore`, `nextCursor` and, on some routes, `stopReason`.

**Video** (`getVideo`, `getUserVideos`, `searchVideos`, `getHashtagVideos`)

| Field | What it is |
| --- | --- |
| `id`, `url` | Video id and its link |
| `description` | The caption |
| `createdAt` | ISO 8601 post time |
| `durationSeconds`, `isPhotoPost` | Length, and whether it is a photo carousel |
| `coverUrl`, `assets[]` | Cover image; one `video` asset per clip or one `image` per frame, each with `width`, `height` and `downloadUrl` |
| `stats` | `playCount`, `diggCount` (likes), `commentCount`, `shareCount`, `collectCount` (saves), `repostCount` |
| `roundedStats` | Which `stats` keys TikTok rounded; empty means exact |
| `exactStats` | With `include: ['exactStats']`: exact `playCount`, `diggCount`, `commentCount`, `shareCount`, `collectCount`; `null` with a note when not filled |
| `author` | `id`, `uniqueId`, `nickname`, `avatarUrl`, `signature`, `verified`, `privateAccount`, `profileUrl`, `secUid` |
| `music` | `id`, `title`, `authorName`, `durationSeconds`, `original`, `coverUrl`, `playUrl`, `url` |
| `hashtags`, `hashtagDetails` | Tag names, and each tag's `id`, `text` and UTF-16 `start`/`end` in the caption |
| `mentions`, `mentionedUsers` | Mentioned usernames, and each mention's position and `unresolved` reason |
| `isAd`, `isPaidPartnership`, `isShoppable` | TikTok runs it as an ad; TikTok's paid-partnership label; shoppable |
| `commercialSignals` | TikTok's raw values: `adLabelVersion`, `brandOrganicType`, `isECVideo`, `adAuthorization`, `anchorTypes` |
| `isAdsNative`, `brandedContentType` | With `exactStats`; `brandedContentType` is 0 none, 1 paid partnership, 7 commission |
| `products` | Products tagged on the post |
| `createdRegion` | Two-letter region the post was made in (on lists only with `include: ['createdRegion']`) |
| `language`, `isPinned` | Caption language; pinned on the profile |

**Profile** (`getUserProfile`, and `profile` on `getUserVideos`): `id`, `uniqueId`, `nickname`, `url`, `signature` (bio), `avatarUrl`, `verified`, `privateAccount`, `createdAt`, `isOrganization`, `bioLink`, `secUid`, `region`, `postingRegion` (the most common region among recent posts: `code`, `share`, `videosSampled`, `videosWithRegion`, `basis`, `computedAt`), and `stats` with exact `followerCount`, `followingCount`, `heartCount` (total likes), `videoCount`, `friendCount`.

**Hashtag:** `id`, `name`, `url`, `description`, `coverUrl`, and exact `viewCount` and `videoCount`. Responses also carry `credits`, `stopReason` and, when polling, `nextPollState` and `incremental`.

**Comment:** `id`, `text`, `createdAt`, `likeCount`, `replyCount`, `isAuthor`, `likedByAuthor`, `pinned`, `author`, `replies`. Responses add `videoId`, `commentCount` and `totalCount` (the total TikTok publishes for the video).

**Transcript:** `available`, `originalLanguage`, `durationSeconds`, and `tracks[]` with `language` (BCP-47), `isOriginalLanguage`, `isAutoGenerated`, `source`, `text` and `segments[]` (`start`, `end`, `text`).

**Resolved URL:** `kind` (`video`, `user`, `hashtag`, `music`, `search` or `unknown`), `canonicalUrl`, `videoId`, `username`, `hashtagName`, `musicId`, `query`.

Full reference: [fetchlayer.dev/documentation/tiktok](https://fetchlayer.dev/documentation/tiktok).

---

## Error handling

```ts
import { FetchLayerError } from "@fetchlayer/tiktok";

try {
  await tiktok.getUserProfile({ username: "someone" });
} catch (error) {
  if (error instanceof FetchLayerError) {
    console.log(error.status, error.code, error.retryable, error.requestId);
  }
}
```

Branch on `code` and `retryable`, not on the message. Retryable errors (such as `503 time_limit`) are retried automatically, twice by default, waiting for `Retry-After`. Set `maxRetries: 0` to handle them yourself. TikTok-specific codes:

| Status | code | Meaning |
| --- | --- | --- |
| 403 | `account_restricted` | TikTok does not show this account publicly. Not retryable. |
| 403 | `posts_unavailable` | TikTok is not showing this account's posts publicly right now. |
| 503 | `search_limited` | TikTok is limiting results for this query. Rephrase or narrow it; the same query gets the same answer. |
| 404 | `not_found` | The video, account or hashtag does not exist. |

## Configuration

```ts
new FetchLayerTikTok({
  apiKey: process.env.FETCHLAYER_API_KEY!, // required
  timeoutMs: 150_000,  // client-side limit per HTTP attempt; keep it above the API timeoutMs you send
  maxRetries: 2,       // retries for retryable errors
  baseUrl: "https://api.fetchlayer.dev/tiktok",
  fetch: customFetch,  // optional, for tests or older runtimes
});
```

Zero dependencies (native `fetch`), ESM + CommonJS, full TypeScript types, Node 18+.

---

## FAQ

**Are the counts really exact?**
Yes, as whole numbers. Profile counts (followers, following, likes, videos) and hashtag totals come back exact on every call. On videos, `stats` holds the counts TikTok publishes, which it rounds once they reach 10,000; `roundedStats` tells you which ones. Pass `include: ['exactStats']` to get the exact figures in `exactStats`, at no extra cost.

**Why is `exactStats` sometimes `null`?**
About 19 in 20 fill. When one can't be filled in time, the response is still a 200, with `exactStats: null` and a note saying so. Give it a larger `timeoutMs` (e.g. `60000`), or call `getVideo` for the posts you need. On list routes the fill shares the list's time budget, so don't expect every item to be filled by default.

**Do counts match what I see in the app?**
They are the counts TikTok shows to US viewers. TikTok serves slightly different counts to different regions, and counts change as a video earns views.

**Can I download videos?**
Yes: `assets[].downloadUrl` returns the clip as an MP4 without the watermark. It is `null` when the creator turned downloads off, and a removed video returns 404 or 410.

**Can I get every post in a hashtag, or search by date?**
No. TikTok lists a hashtag popular first, about 170–200 posts deep, and search has no date sort. Some search terms are limited by TikTok for everyone.

**Does every video have a transcript?**
About two thirds do. A video without one returns `available: false` with a note, not an error, and it is billed as one request.

**What about private accounts, follower lists or analytics?**
Only public TikTok data is returned. There are no follower lists, no analytics or audience data, and nothing that isn't public. A private account still returns its profile, but no videos.

**How much does it cost?**
One request per page, at $1.99 per 1,000 requests pay-as-you-go, with 30 free requests to start. `resolveUrl` is free. See [pricing](https://fetchlayer.dev/pricing).

**Are there rate limits?**
There are no fixed rate limits on the shared API. It adapts to demand, so requests may be slower when demand is high. Guaranteed throughput is available on dedicated enterprise plans.

---

## Using with AI agents and LLMs

Copy this into your agent's instructions or a coding assistant:

```ts
// npm i @fetchlayer/tiktok   ·   export FETCHLAYER_API_KEY=...   (free key: https://fetchlayer.dev/signin)
import { FetchLayerTikTok } from "@fetchlayer/tiktok";
const tiktok = new FetchLayerTikTok({ apiKey: process.env.FETCHLAYER_API_KEY! });
const { profile } = await tiktok.getUserProfile({ username: "nasa" });
console.log(profile.stats.followerCount, profile.stats.heartCount); // exact integers
```

Coding agents: see [AGENTS.md](AGENTS.md) and [llms.txt](llms.txt). Field names follow the [FetchLayer TikTok API reference](https://fetchlayer.dev/documentation/tiktok). Prefer no code? Run `npx fetchlayer tiktok`, or connect FetchLayer's [MCP server](https://fetchlayer.dev/mcp) to Claude, ChatGPT, Cursor or any MCP client and ask in plain English.

---

## Related SDKs

All official [FetchLayer](https://fetchlayer.dev/) SDKs live in the [fetchlayer-dev](https://github.com/fetchlayer-dev) organization:

- [@fetchlayer/reddit](https://github.com/fetchlayer-dev/reddit-scraper-js): Reddit (`npm i @fetchlayer/reddit`)
- [@fetchlayer/twitter](https://github.com/fetchlayer-dev/twitter-scraper-js): Twitter/X (`npm i @fetchlayer/twitter`)
- [@fetchlayer/youtube](https://github.com/fetchlayer-dev/youtube-scraper-js): YouTube comments & transcripts (`npm i @fetchlayer/youtube`)
- [@fetchlayer/appstore](https://github.com/fetchlayer-dev/appstore-scraper-js): App Store reviews (`npm i @fetchlayer/appstore`)
- [@fetchlayer/sdk](https://github.com/fetchlayer-dev/fetchlayer-js): every platform in one typed JavaScript & TypeScript client (`npm i @fetchlayer/sdk`)
- [fetchlayer-go](https://github.com/fetchlayer-dev/fetchlayer-go): the Go SDK, every platform
- [fetchlayer-python](https://github.com/fetchlayer-dev/fetchlayer-python): the Python SDK, every platform, sync and async (`pip install fetchlayer`)
- [fetchlayer-rust](https://github.com/fetchlayer-dev/fetchlayer-rust): the Rust SDK, every platform, async and blocking (`cargo add fetchlayer`)

All FetchLayer SDKs: https://github.com/fetchlayer-dev

See also: the [TikTok Ad Library API](https://fetchlayer.dev/tiktok-ad-library-api) for TikTok ads.

---

## Links

| | |
| --- | --- |
| **Get API key** | [fetchlayer.dev/signin](https://fetchlayer.dev/signin) |
| **TikTok API** | [FetchLayer TikTok scraper API](https://fetchlayer.dev/tiktok-scraper-api) |
| **Docs** | [fetchlayer.dev/documentation/tiktok](https://fetchlayer.dev/documentation/tiktok) |
| **Pricing** | [fetchlayer.dev/pricing](https://fetchlayer.dev/pricing) |
| **MCP server** | [fetchlayer.dev/mcp](https://fetchlayer.dev/mcp) |
| **Status** | [status.fetchlayer.dev](https://status.fetchlayer.dev/) |
| **Issues** | [GitHub Issues](https://github.com/fetchlayer-dev/tiktok-scraper-js/issues) |

---

## License

MIT. See [LICENSE](LICENSE).
