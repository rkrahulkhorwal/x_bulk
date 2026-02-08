import { TwitterApi } from "twitter-api-v2";
import { USER_FIELDS } from "./client";

export class UsersService {
  constructor(private client: TwitterApi) {}

  // Look up user by ID
  async getUserById(userId: string) {
    const result = await this.client.v2.user(userId, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Look up user by username
  async getUserByUsername(username: string) {
    const result = await this.client.v2.userByUsername(username, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Look up multiple users by IDs
  async getUsersByIds(userIds: string[]) {
    const result = await this.client.v2.users(userIds, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Look up multiple users by usernames
  async getUsersByUsernames(usernames: string[]) {
    const result = await this.client.v2.usersByUsernames(usernames, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Search users
  async searchUsers(query: string) {
    const result = await this.client.v1.searchUsers(query);
    return result;
  }

  // Get authenticated user (me)
  async getMe() {
    const result = await this.client.v2.me({
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Follow a user
  async followUser(sourceUserId: string, targetUserId: string) {
    const result = await this.client.v2.follow(sourceUserId, targetUserId);
    return result;
  }

  // Unfollow a user
  async unfollowUser(sourceUserId: string, targetUserId: string) {
    const result = await this.client.v2.unfollow(sourceUserId, targetUserId);
    return result;
  }

  // Get followers
  async getFollowers(userId: string, maxResults = 100, paginationToken?: string) {
    const result = await this.client.v2.followers(userId, {
      "user.fields": USER_FIELDS.join(","),
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return result;
  }

  // Get following
  async getFollowing(userId: string, maxResults = 100, paginationToken?: string) {
    const result = await this.client.v2.following(userId, {
      "user.fields": USER_FIELDS.join(","),
      max_results: maxResults,
      pagination_token: paginationToken,
    });
    return result;
  }

  // Mute a user
  async muteUser(sourceUserId: string, targetUserId: string) {
    const result = await this.client.v2.mute(sourceUserId, targetUserId);
    return result;
  }

  // Unmute a user
  async unmuteUser(sourceUserId: string, targetUserId: string) {
    const result = await this.client.v2.unmute(sourceUserId, targetUserId);
    return result;
  }

  // Get muted users
  async getMutedUsers(userId: string) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await (this.client.v2 as any).listMutedUsers(userId, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Block a user
  async blockUser(sourceUserId: string, targetUserId: string) {
    const result = await this.client.v2.block(sourceUserId, targetUserId);
    return result;
  }

  // Unblock a user
  async unblockUser(sourceUserId: string, targetUserId: string) {
    const result = await this.client.v2.unblock(sourceUserId, targetUserId);
    return result;
  }

  // Get blocked users
  async getBlockedUsers(userId: string) {
    const result = await this.client.v2.userBlockingUsers(userId, {
      "user.fields": USER_FIELDS.join(","),
    });
    return result;
  }

  // Get user's liked tweets
  async getUserLikes(userId: string, maxResults = 10) {
    const result = await this.client.v2.userLikedTweets(userId, {
      max_results: maxResults,
    });
    return result;
  }
}
