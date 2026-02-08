// X API Types

export interface XPost {
  id: string;
  text: string;
  author_id: string;
  created_at: string;
  conversation_id?: string;
  in_reply_to_user_id?: string;
  referenced_tweets?: ReferencedTweet[];
  attachments?: {
    media_keys?: string[];
    poll_ids?: string[];
  };
  public_metrics?: PostMetrics;
  non_public_metrics?: {
    impression_count: number;
    url_link_clicks: number;
    user_profile_clicks: number;
  };
  organic_metrics?: PostMetrics;
  edit_history_tweet_ids?: string[];
  lang?: string;
  source?: string;
  reply_settings?: "everyone" | "mentionedUsers" | "following";
}

export interface ReferencedTweet {
  type: "retweeted" | "quoted" | "replied_to";
  id: string;
}

export interface PostMetrics {
  retweet_count: number;
  reply_count: number;
  like_count: number;
  quote_count: number;
  bookmark_count?: number;
  impression_count?: number;
}

export interface XUser {
  id: string;
  name: string;
  username: string;
  created_at?: string;
  description?: string;
  location?: string;
  url?: string;
  profile_image_url?: string;
  verified?: boolean;
  verified_type?: string;
  public_metrics?: UserMetrics;
  protected?: boolean;
  pinned_tweet_id?: string;
}

export interface UserMetrics {
  followers_count: number;
  following_count: number;
  tweet_count: number;
  listed_count: number;
  like_count?: number;
}

export interface Timeline {
  data: XPost[];
  includes?: {
    users?: XUser[];
    tweets?: XPost[];
    media?: MediaObject[];
  };
  meta?: {
    next_token?: string;
    previous_token?: string;
    result_count: number;
    newest_id?: string;
    oldest_id?: string;
  };
}

export interface MediaObject {
  media_key: string;
  type: "photo" | "video" | "animated_gif";
  url?: string;
  preview_image_url?: string;
  width?: number;
  height?: number;
}

export interface StreamRule {
  id?: string;
  value: string;
  tag?: string;
}

export interface SearchParams {
  query: string;
  max_results?: number;
  next_token?: string;
  start_time?: string;
  end_time?: string;
  sort_order?: "recency" | "relevancy";
}

export interface PublishPostParams {
  text: string;
  reply?: { in_reply_to_tweet_id: string };
  quote_tweet_id?: string;
  media?: { media_ids: string[] };
  poll?: { options: string[]; duration_minutes: number };
  reply_settings?: "everyone" | "mentionedUsers" | "following";
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: Record<string, unknown>;
}

export interface DashboardStats {
  totalPosts: number;
  totalImpressions: number;
  totalLikes: number;
  totalReposts: number;
  totalReplies: number;
  totalBookmarks: number;
  followersCount: number;
  followingCount: number;
}

export interface SaaSUser {
  id: string;
  email: string;
  name: string;
  xApiKey?: string;
  xApiSecret?: string;
  xAccessToken?: string;
  xAccessTokenSecret?: string;
  xBearerToken?: string;
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
}
