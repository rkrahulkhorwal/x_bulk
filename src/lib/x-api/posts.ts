import {
  TwitterApi,
  TweetV2,
  TweetSearchRecentV2Paginator,
} from "twitter-api-v2";
import {
  POST_FIELDS,
  USER_FIELDS,
  MEDIA_FIELDS,
  EXPANSIONS,
} from "./client";
import type { PublishPostParams, SearchParams } from "@/types";

export class PostsService {
  constructor(private client: TwitterApi) {}

  // Search posts
  async searchPosts(params: SearchParams) {
    const result = await this.client.v2.search(params.query, {
      "tweet.fields": POST_FIELDS.join(","),
      "user.fields": USER_FIELDS.join(","),
      "media.fields": MEDIA_FIELDS.join(","),
      expansions: EXPANSIONS.join(","),
      max_results: params.max_results || 10,
      next_token: params.next_token,
      start_time: params.start_time,
      end_time: params.end_time,
      sort_order: params.sort_order,
    });
    return this.formatPaginatedResult(result);
  }

  // Get single post
  async getPost(postId: string) {
    const result = await this.client.v2.singleTweet(postId, {
      "tweet.fields": POST_FIELDS.join(","),
      "user.fields": USER_FIELDS.join(","),
      "media.fields": MEDIA_FIELDS.join(","),
      expansions: EXPANSIONS.join(","),
    });
    return result;
  }

  // Publish a new post
  async publishPost(params: PublishPostParams) {
    const tweetParams: Record<string, unknown> = { text: params.text };
    if (params.reply) tweetParams.reply = params.reply;
    if (params.quote_tweet_id) tweetParams.quote_tweet_id = params.quote_tweet_id;
    if (params.media) tweetParams.media = params.media;
    if (params.poll) tweetParams.poll = params.poll;
    if (params.reply_settings) tweetParams.reply_settings = params.reply_settings;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await this.client.v2.tweet(tweetParams as any);
    return result;
  }

  // Delete a post
  async deletePost(postId: string) {
    const result = await this.client.v2.deleteTweet(postId);
    return result;
  }

  // Get user timeline
  async getUserTimeline(userId: string, maxResults = 10, paginationToken?: string) {
    const result = await this.client.v2.userTimeline(userId, {
      "tweet.fields": POST_FIELDS.join(","),
      "user.fields": USER_FIELDS.join(","),
      "media.fields": MEDIA_FIELDS.join(","),
      expansions: EXPANSIONS.join(","),
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return this.formatPaginatedResult(result);
  }

  // Get user mentions timeline
  async getUserMentions(userId: string, maxResults = 10, paginationToken?: string) {
    const result = await this.client.v2.userMentionTimeline(userId, {
      "tweet.fields": POST_FIELDS.join(","),
      "user.fields": USER_FIELDS.join(","),
      "media.fields": MEDIA_FIELDS.join(","),
      expansions: EXPANSIONS.join(","),
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return this.formatPaginatedResult(result);
  }

  // Get conversation thread
  async getThread(conversationId: string) {
    const result = await this.client.v2.search(
      `conversation_id:${conversationId}`,
      {
        "tweet.fields": POST_FIELDS.join(","),
        "user.fields": USER_FIELDS.join(","),
        expansions: EXPANSIONS.join(","),
        max_results: 100,
      }
    );
    return this.formatPaginatedResult(result);
  }

  // Bookmark a post
  async bookmarkPost(userId: string, postId: string) {
    const result = await this.client.v2.bookmark(postId);
    return result;
  }

  // Remove bookmark
  async removeBookmark(userId: string, postId: string) {
    const result = await this.client.v2.deleteBookmark(postId);
    return result;
  }

  // Get bookmarks
  async getBookmarks(maxResults = 10, paginationToken?: string) {
    const result = await this.client.v2.bookmarks({
      "tweet.fields": POST_FIELDS.join(","),
      "user.fields": USER_FIELDS.join(","),
      expansions: EXPANSIONS.join(","),
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return result;
  }

  // Repost (retweet)
  async repost(userId: string, postId: string) {
    const result = await this.client.v2.retweet(userId, postId);
    return result;
  }

  // Undo repost
  async undoRepost(userId: string, postId: string) {
    const result = await this.client.v2.unretweet(userId, postId);
    return result;
  }

  // Quote post
  async quotePost(text: string, quotedPostId: string) {
    const result = await this.client.v2.tweet({
      text,
      quote_tweet_id: quotedPostId,
    });
    return result;
  }

  // Like a post
  async likePost(userId: string, postId: string) {
    const result = await this.client.v2.like(userId, postId);
    return result;
  }

  // Unlike a post
  async unlikePost(userId: string, postId: string) {
    const result = await this.client.v2.unlike(userId, postId);
    return result;
  }

  // Hide a reply
  async hideReply(postId: string) {
    // hideReply requires (tweetId, hidden)
    const result = await this.client.v2.hideReply(postId, true);
    return result;
  }

  // Unhide a reply
  async unhideReply(postId: string) {
    const result = await this.client.v2.hideReply(postId, false);
    return result;
  }

  // Get post counts (search count)
  async getPostCounts(query: string, granularity: "minute" | "hour" | "day" = "day") {
    const result = await this.client.v2.tweetCountRecent(query, {
      granularity,
    });
    return result;
  }

  // Get liking users
  async getLikingUsers(postId: string) {
    const result = await this.client.v2.tweetLikedBy(postId, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Get retweeters
  async getRetweeters(postId: string) {
    const result = await this.client.v2.tweetRetweetedBy(postId, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Get quote tweets
  async getQuoteTweets(postId: string, maxResults = 10) {
    const result = await this.client.v2.quotes(postId, {
      "tweet.fields": POST_FIELDS.join(","),
      "user.fields": USER_FIELDS.join(","),
      expansions: EXPANSIONS.join(","),
      max_results: maxResults,
    });
    return result;
  }

  private formatPaginatedResult(result: TweetSearchRecentV2Paginator | { data: { data?: TweetV2[] }; includes?: unknown; meta?: unknown }) {
    if ("tweets" in result) {
      return {
        data: result.tweets,
        includes: result.includes,
        meta: result.meta,
      };
    }
    return result;
  }
}
