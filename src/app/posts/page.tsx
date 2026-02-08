"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import PostCard from "@/components/posts/PostCard";
import ComposePost from "@/components/posts/ComposePost";
import MetricsModal from "@/components/posts/MetricsModal";
import { useAuth } from "@/hooks/useAuth";
import { FileText, RefreshCw } from "lucide-react";

export default function PostsPage() {
  const { hasXCredentials } = useAuth();
  const [posts, setPosts] = useState<
    { id: string; text: string; author_id?: string; created_at?: string; public_metrics?: { retweet_count: number; reply_count: number; like_count: number; quote_count: number; impression_count?: number; bookmark_count?: number }; referenced_tweets?: { type: string; id: string }[] }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [tab, setTab] = useState<"timeline" | "mentions">("timeline");
  const [quotePostId, setQuotePostId] = useState<string | undefined>();
  const [metricsPostId, setMetricsPostId] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<{
    metrics: { retweet_count: number; reply_count: number; like_count: number; quote_count: number; bookmark_count?: number; impression_count?: number } | null;
    likingUsers?: { name: string; username: string }[];
    retweeters?: { name: string; username: string }[];
  } | null>(null);
  const [paginationToken, setPaginationToken] = useState<string | null>(null);

  useEffect(() => {
    if (hasXCredentials) {
      fetchPosts();
    } else {
      setLoading(false);
    }
  }, [hasXCredentials, tab]);

  const fetchPosts = async (token?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type: tab,
        max_results: "20",
      });
      if (token) params.set("pagination_token", token);

      const res = await fetch(`/api/posts/timeline?${params}`);
      if (res.ok) {
        const data = await res.json();
        const newPosts = data.data?.data || data.data?.tweets || [];
        if (token) {
          setPosts((prev) => [...prev, ...newPosts]);
        } else {
          setPosts(newPosts);
        }
        setPaginationToken(data.data?.meta?.next_token || null);
      }
    } catch (err) {
      console.error("Fetch posts error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (params: {
    text: string;
    reply?: { in_reply_to_tweet_id: string };
    quote_tweet_id?: string;
  }) => {
    setPublishing(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        setQuotePostId(undefined);
        fetchPosts();
      }
    } catch (err) {
      console.error("Publish error:", err);
    } finally {
      setPublishing(false);
    }
  };

  const handleLike = async (postId: string) => {
    await fetch(`/api/posts/${postId}/like`, { method: "POST" });
  };

  const handleRepost = async (postId: string) => {
    await fetch(`/api/posts/${postId}/repost`, { method: "POST" });
  };

  const handleBookmark = async (postId: string) => {
    await fetch(`/api/posts/${postId}/bookmark`, { method: "POST" });
  };

  const handleHideReply = async (postId: string) => {
    await fetch(`/api/posts/${postId}/hide-reply`, { method: "PUT" });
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Posts</h1>
            <p className="text-gray-400 text-sm mt-1">
              Manage your timeline, publish posts, and track engagement
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fetchPosts()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {hasXCredentials && (
          <ComposePost
            onPublish={handlePublish}
            loading={publishing}
            quoteTo={quotePostId}
            onCancelQuote={() => setQuotePostId(undefined)}
          />
        )}

        {/* Tabs */}
        <div className="flex gap-2">
          <Button
            variant={tab === "timeline" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setTab("timeline")}
          >
            Timeline
          </Button>
          <Button
            variant={tab === "mentions" ? "primary" : "ghost"}
            size="sm"
            onClick={() => setTab("mentions")}
          >
            Mentions
          </Button>
        </div>

        {/* Posts */}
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
                onLike={handleLike}
                onRepost={handleRepost}
                onBookmark={handleBookmark}
                onHideReply={handleHideReply}
                onViewMetrics={handleViewMetrics}
                onQuote={(id) => setQuotePostId(id)}
              />
            ))}

            {paginationToken && (
              <div className="text-center py-4">
                <Button
                  variant="secondary"
                  onClick={() => fetchPosts(paginationToken)}
                  disabled={loading}
                >
                  {loading ? "Loading..." : "Load More"}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Card>
            <CardContent>
              <EmptyState
                icon={FileText}
                title="No posts yet"
                description="Your timeline posts will appear here. Compose a post above to get started."
              />
            </CardContent>
          </Card>
        )}

        {/* Metrics Modal */}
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
