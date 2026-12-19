// Types for the FetchLayer TikTok API (https://api.fetchlayer.dev/tiktok).
// Field names come from live responses and the published OpenAPI spec
// (https://fetchlayer.dev/documentation/tiktok). Fields the spec marks
// optional, or that came back null live, are typed `T | null`. Every object
// keeps an index signature, so a field added to the API later stays reachable
// before this package is updated.

export type TikTokEndpoint =
  | 'user-profile'
  | 'user-videos'
  | 'video-detail'
  | 'search-videos'
  | 'hashtag-videos'
  | 'comments'
  | 'video-transcript'
  | 'resolve-url';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

// ---------------------------------------------------------------------------
// Client options
// ---------------------------------------------------------------------------

export interface FetchLayerClientOptions {
  /** Your FetchLayer API key. Get one at https://fetchlayer.dev/signin. */
  apiKey: string;
  /** Defaults to https://api.fetchlayer.dev/tiktok. */
  baseUrl?: string;
  /** A custom fetch implementation, e.g. for tests or older runtimes. */
  fetch?: typeof globalThis.fetch;
  userAgent?: string;
  /**
   * Client-side time limit per request, in milliseconds. Defaults to 150000.
   * Keep it above any `timeoutMs` you send to the API, so the API answers first.
   */
  timeoutMs?: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
}

// ---------------------------------------------------------------------------
// Request parameters
// ---------------------------------------------------------------------------

export type ResponseFormat = 'json' | 'markdown';
export type VideoSort = 'latest' | 'popular' | 'oldest';
export type ListInclude = 'createdRegion' | 'exactStats';

interface BaseParams {
  /** json (default) or markdown. */
  format?: ResponseFormat;
  /** Time limit for the whole request on the API side, 1000–120000 ms. */
  timeoutMs?: number;
}

interface PagingParams {
  /** Pages to fetch in one request, up to 20, or -1 for the maximum. Defaults to 1. */
  pages?: number;
  /** Pass a previous response's `nextCursor` back unchanged, with the same request. */
  cursor?: string;
}

/** Name an account with exactly one of username, userId or secUid. */
export type AccountRef =
  | { username: string; userId?: never; secUid?: never }
  | { userId: string; username?: never; secUid?: never }
  | { secUid: string; username?: never; userId?: never };

export type UserProfileParams = AccountRef & BaseParams;

export type UserVideosParams = AccountRef &
  BaseParams &
  PagingParams & {
    /** Up to 500, or -1 for the maximum. Defaults to 30. */
    limit?: number;
    sort?: VideoSort;
    /** ["exactStats"] adds exact counts per video; ["createdRegion"] fills createdRegion. */
    include?: ListInclude[];
  };

export interface VideoDetailParams extends BaseParams {
  /** A numeric video id or a full video URL (short share links are rejected). */
  video: string;
  /** ["exactStats"] adds exact view, like, comment, share and save counts. */
  include?: 'exactStats'[];
}

export interface SearchVideosParams extends BaseParams, PagingParams {
  query: string;
  limit?: number;
  include?: ListInclude[];
}

export type HashtagRef =
  | { hashtag: string; hashtagId?: never }
  | { hashtagId: string; hashtag?: never };

export type HashtagVideosParams = HashtagRef &
  BaseParams &
  PagingParams & {
    limit?: number;
    include?: ListInclude[];
    /** "new" on the first poll, then each response's `nextPollState`. */
    pollState?: string;
    /** Also add posts a search for the hashtag finds (marked source: "search"). */
    includeSearch?: boolean;
    /** Only posts carrying the hashtag in their own caption. */
    requireHashtag?: boolean;
    /** Unix seconds or an ISO 8601 date-time. */
    since?: number | string;
    /** Ids you already have (up to 2000); they are left out. */
    knownIds?: string[];
    lastPollAt?: number | string;
    /** "12h", "7d", "4w" or seconds. */
    within?: number | string;
  };

export interface CommentsParams extends BaseParams, PagingParams {
  video: string;
  /** Up to 500, or -1 for the maximum. Defaults to 30. */
  limit?: number;
}

export interface VideoTranscriptParams extends BaseParams {
  video: string;
}

export interface ResolveUrlParams extends BaseParams {
  url: string;
}

// ---------------------------------------------------------------------------
// Response types
// ---------------------------------------------------------------------------

export interface MissingField {
  field: string;
  count?: number;
  reason?: string;
  [key: string]: unknown;
}

/** Fields present on every response. */
export interface BaseResponse {
  /** Always "tiktok". */
  transport: string;
  /** Caveats you can act on, in plain English. */
  notes: string[];
  pagesFetched: number;
  /** Fields that could not be filled, with how many and why. */
  missing?: MissingField[];
  /** false when some requested field was not filled. */
  complete?: boolean;
  [key: string]: unknown;
}

export interface PagedResponse extends BaseResponse {
  hasMore: boolean;
  /** Pass back as `cursor` to continue. null when the list is done. */
  nextCursor: string | null;
  /** Why the list stopped: limit, pages, time, interrupted, end or cut_short. */
  stopReason?: string | null;
}

/** Counts as TikTok shows them. Views, likes, comments and shares can be rounded: see `roundedStats`. */
export interface TikTokVideoStats {
  playCount: number | null;
  diggCount: number | null;
  commentCount: number | null;
  shareCount: number | null;
  collectCount: number | null;
  repostCount: number | null;
  [key: string]: unknown;
}

/** Exact whole-number counts, filled with include: ["exactStats"]. */
export interface TikTokExactStats {
  playCount: number | null;
  diggCount: number | null;
  commentCount: number | null;
  shareCount: number | null;
  collectCount: number | null;
  [key: string]: unknown;
}

export interface TikTokVideoAuthor {
  id: string;
  uniqueId: string | null;
  nickname: string | null;
  avatarUrl: string | null;
  signature: string | null;
  verified: boolean | null;
  privateAccount: boolean | null;
  profileUrl: string | null;
  secUid: string | null;
  [key: string]: unknown;
}

export interface TikTokMusic {
  id: string | null;
  title: string | null;
  authorName: string | null;
  durationSeconds: number | null;
  original: boolean | null;
  coverUrl: string | null;
  playUrl: string | null;
  url: string | null;
  [key: string]: unknown;
}

export interface TikTokAsset {
  /** "video" for a clip, "image" for each frame of a photo post. */
  kind: 'video' | 'image' | string;
  url: string | null;
  width: number | null;
  height: number | null;
  /** A FetchLayer link to the asset that keeps working after TikTok's own link expires. */
  downloadUrl: string | null;
  [key: string]: unknown;
}

export interface TikTokHashtagDetail {
  id: string | null;
  name: string;
  /** The tag as written in the caption, e.g. "#BookTok". */
  text: string;
  /** UTF-16 offsets into `description`; end is exclusive. */
  start: number;
  end: number;
  [key: string]: unknown;
}

export interface TikTokMentionedUser {
  text: string | null;
  start: number | null;
  end: number | null;
  username?: string | null;
  secUid?: string | null;
  /** null when resolved; "account_unavailable" or "not_published" otherwise. */
  unresolved: string | null;
  [key: string]: unknown;
}

export interface TikTokCommercialSignals {
  adLabelVersion: number | null;
  brandOrganicType: number | null;
  isECVideo: number | null;
  adAuthorization: boolean | null;
  anchorTypes: number[];
  [key: string]: unknown;
}

export interface TikTokVideo {
  id: string;
  url: string;
  /** The caption. */
  description: string;
  createdAt: string;
  durationSeconds: number | null;
  isPhotoPost: boolean;
  coverUrl: string | null;
  assets: TikTokAsset[];
  stats: TikTokVideoStats;
  /** Which keys of `stats` TikTok rounded. Empty means every count is exact. */
  roundedStats: string[];
  author: TikTokVideoAuthor;
  music: TikTokMusic | null;
  hashtags: string[];
  mentions: string[];
  mentionedUsers: TikTokMentionedUser[];
  hashtagDetails: TikTokHashtagDetail[];
  /** TikTok runs or ran the post as an ad. */
  isAd: boolean;
  isPaidPartnership: boolean;
  isShoppable: boolean;
  commercialSignals: TikTokCommercialSignals;
  products: JsonObject[];
  /** Two-letter region the post was made in. Filled by getVideo; on lists only with include ["createdRegion"]. */
  createdRegion: string | null;
  language: string | null;
  isPinned: boolean | null;
  /** Present with include ["exactStats"]; null when not filled (see `notes`). */
  exactStats?: TikTokExactStats | null;
  isAdsNative?: boolean | null;
  /** 0 none, 1 paid partnership, 7 commission; other codes as sent. */
  brandedContentType?: number | null;
  /** Region the account is registered in (with exactStats). */
  accountRegion?: string | null;
  missingFields?: string[];
  /** hashtag-videos only. */
  source?: string;
  newlyPublished?: boolean | null;
  [key: string]: unknown;
}

export interface TikTokProfileStats {
  followerCount: number | null;
  followingCount: number | null;
  /** Total likes across the account's videos. */
  heartCount: number | null;
  videoCount: number | null;
  friendCount: number | null;
  [key: string]: unknown;
}

export interface TikTokPostingRegion {
  code: string;
  basis: string;
  videosSampled: number;
  videosWithRegion: number;
  share: number;
  computedAt: string;
  [key: string]: unknown;
}

export interface TikTokProfile {
  id: string;
  uniqueId: string;
  nickname: string | null;
  url: string;
  /** The bio. */
  signature: string | null;
  avatarUrl: string | null;
  verified: boolean | null;
  privateAccount: boolean | null;
  createdAt: string | null;
  /** A two-letter region code when TikTok publishes one; often null. */
  region: string | null;
  isOrganization: boolean | null;
  stats: TikTokProfileStats;
  roundedStats: string[];
  secUid: string | null;
  bioLink: string | null;
  postingRegion: TikTokPostingRegion | null;
  [key: string]: unknown;
}

export interface TikTokCommentAuthor {
  id: string;
  uniqueId: string | null;
  nickname: string | null;
  avatarUrl: string | null;
  signature: string | null;
  verified: boolean | null;
  privateAccount: boolean | null;
  profileUrl: string | null;
  secUid: string | null;
  [key: string]: unknown;
}

export interface TikTokComment {
  id: string;
  text: string;
  createdAt: string;
  likeCount: number | null;
  /** How many replies exist; `replies` holds only those TikTok shows alongside it. */
  replyCount: number | null;
  isAuthor: boolean | null;
  likedByAuthor: boolean | null;
  pinned: boolean | null;
  author: TikTokCommentAuthor;
  replies: TikTokComment[];
  [key: string]: unknown;
}

export interface TikTokHashtag {
  id: string;
  name: string;
  url: string;
  description: string | null;
  coverUrl: string | null;
  viewCount: number | null;
  videoCount: number | null;
  roundedStats?: string[];
  [key: string]: unknown;
}

export interface TikTokTranscriptSegment {
  /** Seconds from the start. */
  start: number;
  end: number;
  text: string;
  [key: string]: unknown;
}

export interface TikTokTranscriptTrack {
  /** BCP-47, e.g. "en-US". */
  language: string;
  isOriginalLanguage: boolean;
  isAutoGenerated: boolean;
  source: string;
  text: string;
  segments: TikTokTranscriptSegment[];
  [key: string]: unknown;
}

export interface TikTokTranscript {
  available: boolean;
  originalLanguage: string | null;
  durationSeconds: number | null;
  tracks: TikTokTranscriptTrack[];
  [key: string]: unknown;
}

export interface UserProfileResponse extends BaseResponse {
  profile: TikTokProfile;
}

export interface UserVideosResponse extends PagedResponse {
  profile: TikTokProfile;
  sort: VideoSort;
  videos: TikTokVideo[];
  videoCount: number;
}

export interface VideoDetailResponse extends BaseResponse {
  video: TikTokVideo;
}

export interface SearchVideosResponse extends PagedResponse {
  query: string;
  videos: TikTokVideo[];
  videoCount: number;
}

export interface HashtagIncremental {
  scannedCount: number;
  excludedCount: number;
  excludedOffTopicCount?: number;
  excludedOlderCount?: number;
  olderFloorAt?: string | null;
  newlyPublishedCount?: number;
  newlyAppearedCount?: number;
  bySource?: JsonObject;
  [key: string]: unknown;
}

export interface HashtagVideosResponse extends PagedResponse {
  hashtag: TikTokHashtag;
  videos: TikTokVideo[];
  videoCount: number;
  /** Credits this request is billed. */
  credits?: number;
  incremental?: HashtagIncremental | null;
  nextPollState?: string | null;
}

export interface CommentsResponse extends PagedResponse {
  videoId: string;
  comments: TikTokComment[];
  commentCount: number;
  /** The comment total TikTok publishes for the video. */
  totalCount: number | null;
}

export interface VideoTranscriptResponse extends BaseResponse {
  videoId: string;
  videoUrl: string;
  transcript: TikTokTranscript;
}

export interface ResolveUrlResponse extends BaseResponse {
  kind: 'video' | 'user' | 'hashtag' | 'music' | 'search' | 'unknown';
  canonicalUrl: string | null;
  videoId: string | null;
  username: string | null;
  hashtagName: string | null;
  musicId: string | null;
  query: string | null;
}

/** The error body the API sends with a non-2xx status. */
export interface ApiErrorBody {
  error?: string;
  code?: string;
  retryable?: boolean;
  requestId?: string;
  missing?: unknown;
  [key: string]: unknown;
}
