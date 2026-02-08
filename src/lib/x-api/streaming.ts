import { TwitterApi } from "twitter-api-v2";
import type { StreamRule } from "@/types";

export class StreamingService {
  constructor(private client: TwitterApi) {}

  // Get current stream rules
  async getRules() {
    const rules = await this.client.v2.streamRules();
    return rules;
  }

  // Add stream rules
  async addRules(rules: StreamRule[]) {
    const result = await this.client.v2.updateStreamRules({
      add: rules.map((r) => ({ value: r.value, tag: r.tag })),
    });
    return result;
  }

  // Delete stream rules by IDs
  async deleteRules(ruleIds: string[]) {
    const result = await this.client.v2.updateStreamRules({
      delete: { ids: ruleIds },
    });
    return result;
  }

  // Delete all rules
  async deleteAllRules() {
    const currentRules = await this.getRules();
    if (currentRules.data && currentRules.data.length > 0) {
      const ids = currentRules.data.map((r) => r.id);
      return this.deleteRules(ids);
    }
    return { meta: { summary: { deleted: 0 } } };
  }

  // Get filtered stream (returns an async iterator)
  async getFilteredStream() {
    const stream = await this.client.v2.searchStream({
      "tweet.fields": [
        "id",
        "text",
        "author_id",
        "created_at",
        "public_metrics",
        "source",
        "lang",
      ],
      "user.fields": [
        "id",
        "name",
        "username",
        "profile_image_url",
        "verified",
      ],
      expansions: ["author_id"],
    });

    // Enable auto-reconnect
    stream.autoReconnect = true;
    stream.autoReconnectRetries = 5;

    return stream;
  }
}
