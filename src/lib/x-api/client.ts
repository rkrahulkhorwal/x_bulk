import { TwitterApi } from "twitter-api-v2";

export interface XApiCredentials {
  appKey: string;
  appSecret: string;
  accessToken: string;
  accessSecret: string;
  bearerToken?: string;
}

export function createXClient(credentials: XApiCredentials): TwitterApi {
  return new TwitterApi({
    appKey: credentials.appKey,
    appSecret: credentials.appSecret,
    accessToken: credentials.accessToken,
    accessSecret: credentials.accessSecret,
  });
}

export function createXBearerClient(bearerToken: string): TwitterApi {
  return new TwitterApi(bearerToken);
}

export const POST_FIELDS = [
  "id",
  "text",
  "author_id",
  "created_at",
  "conversation_id",
  "in_reply_to_user_id",
  "referenced_tweets",
  "attachments",
  "public_metrics",
  "non_public_metrics",
  "organic_metrics",
  "edit_history_tweet_ids",
  "lang",
  "source",
  "reply_settings",
] as const;

export const USER_FIELDS = [
  "id",
  "name",
  "username",
  "created_at",
  "description",
  "location",
  "url",
  "profile_image_url",
  "verified",
  "verified_type",
  "public_metrics",
  "protected",
  "pinned_tweet_id",
] as const;

export const MEDIA_FIELDS = [
  "media_key",
  "type",
  "url",
  "preview_image_url",
  "width",
  "height",
  "duration_ms",
  "alt_text",
] as const;

export const EXPANSIONS = [
  "author_id",
  "referenced_tweets.id",
  "referenced_tweets.id.author_id",
  "attachments.media_keys",
  "in_reply_to_user_id",
] as const;
