"use client";

import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import PostCard from "@/components/posts/PostCard";
import MetricsModal from "@/components/posts/MetricsModal";
import { Search, BarChart3 } from "lucide-react";

export default function SearchPostsPage() {
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"recency" | "relevancy">("recency");
  const [posts, setPosts] = useState<
    { id: string; text: string; author_id?: string; created_at?: string; public_metrics?: { retweet_count: number; reply_count: number; like_count: number; quote_count: number; impression_count?: number; bookmark_count?: number }; referenced_tweets?: { type: string; id: string }[] }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [nextToken, setNextToken] = useState<string | null>(null);
  const [metricsPostId, setMetricsPostId] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<{
    metrics: { retweet_count: number; reply_count: number; like_count: number; quote_count: number; bookmark_count?: number; impression_count?: number } | null;
    likingUsers?: { name: string; username: string }[];
    retweeters?: { name: string; username: string }[];
  } | null>(null);
  const [counts, setCounts] = useState<{ start: string; end: string; tweet_count: number }[] | null>(null);

  const handleSearch = async (token?: string) => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);

    try {
      const params = new URLSearchParams({
        q: query,
        max_results: "20",
        sort_order: sortOrder,
      });
      if (token) params.set("next_token", token);

      const res = await fetch(`/api/posts/search?${params}`);
      if (res.ok) {
        const data = await res.json();
        const newPosts = data.data?.data || data.data?.tweets || [];
        if (token) {
          setPosts((prev) => [...prev, ...newPosts]);
        } else {
          setPosts(newPosts);
        }
        setNextToken(data.data?.meta?.next_token || null);
      }
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCounts = async () => {
    if (!query.trim()) return;
    try {
      const res = await fetch(
        `/api/posts/counts?q=${encodeURIComponent(query)}&granularity=day`
      );
      if (res.ok) {
        const data = await res.json();
        setCounts(data.data?.data || []);
      }
    } catch (err) {
      console.error("Counts error:", err);
    }
  };

  const handleViewMetrics = async (postId: string) => {
    setMetricsPostId(postId);
    try {
      const res = await fetch(`/api/posts/${postId}/metrics`);
      if (res.ok) {
        const data = await res.json();
        setMetrics({
          metrics: data.data?.metrics || null,
          likingUsers: data.data?.likingUsers,
          retweeters: data.data?.retweeters,
        });
      }
    } catch (err) {
      console.error("Metrics error:", err);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Search Posts</h1>
          <p className="text-gray-400 text-sm mt-1">
            Search for posts using keywords, hashtags, or advanced queries
          </p>
        </div>

        {/* Search Form */}
        <Card>
          <CardContent className="py-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="space-y-3"
            >
              <div className="flex gap-2">
                <Input
                  placeholder="Search posts... (e.g., #hashtag, from:username, keyword)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={loading || !query.trim()}>
                  <Search className="h-4 w-4" />
                  {loading ? "Searching..." : "Search"}
                </Button>
              </div>
              <div className="flex gap-2 items-center">
                <span className="text-xs text-gray-400">Sort by:</span>
                <Button
                  type="button"
                  variant={sortOrder === "recency" ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setSortOrder("recency")}
                >
                  Recent
                </Button>
                <Button
                  type="button"
                  variant={sortOrder === "relevancy" ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setSortOrder("relevancy")}
                >
                  Relevant
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleGetCounts}
                  disabled={!query.trim()}
                >
                  <BarChart3 className="h-3.5 w-3.5" /> Post Counts
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Counts */}
        {counts && counts.length > 0 && (
          <Card>
            <CardHeader>
              <h3 className="text-sm font-semibold text-white">
                Post Counts (Last 7 Days)
              </h3>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {counts.slice(-7).map((c, i) => (
                  <div key={i} className="text-center">
                    <div className="text-lg font-bold text-blue-400">
                      {c.tweet_count}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(c.start).toLocaleDateString("en", {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {loading && posts.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          </div>
        ) : posts.length > 0 ? (
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={(id) => fetch(`/api/posts/${id}/like`, { method: "POST" })}
                onRepost={(id) => fetch(`/api/posts/${id}/repost`, { method: "POST" })}
                onBookmark={(id) => fetch(`/api/posts/${id}/bookmark`, { method: "POST" })}
                onViewMetrics={handleViewMetrics}
              />
            ))}
            {nextToken && (
              <div className="text-center py-4">
                <Button
                  variant="secondary"
                  onClick={() => handleSearch(nextToken)}
                  disabled={loading}
                >
                  {loading ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}
          </div>
        ) : searched ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={Search}
                title="No posts found"
                description="Try different keywords or search terms."
              />
            </CardContent>
          </Card>
        ) : null}

        {metricsPostId && metrics && (
          <MetricsModal
            metrics={metrics.metrics}
            likingUsers={metrics.likingUsers}
            retweeters={metrics.retweeters}
            onClose={() => {
              setMetricsPostId(null);
              setMetrics(null);
            }}
          />
        )}
      </div>
    </AppLayout>
  );
}
