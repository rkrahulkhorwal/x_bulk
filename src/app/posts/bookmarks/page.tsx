"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import PostCard from "@/components/posts/PostCard";
import { useAuth } from "@/hooks/useAuth";
import { Bookmark, RefreshCw } from "lucide-react";

export default function BookmarksPage() {
  const { hasXCredentials } = useAuth();
  const [posts, setPosts] = useState<
    { id: string; text: string; author_id?: string; created_at?: string; public_metrics?: { retweet_count: number; reply_count: number; like_count: number; quote_count: number }; referenced_tweets?: { type: string; id: string }[] }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [paginationToken, setPaginationToken] = useState<string | null>(null);

  useEffect(() => {
    if (hasXCredentials) fetchBookmarks();
    else setLoading(false);
  }, [hasXCredentials]);

  const fetchBookmarks = async (token?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ max_results: "20" });
      if (token) params.set("pagination_token", token);

      const res = await fetch(`/api/posts/bookmarks?${params}`);
      if (res.ok) {
        const data = await res.json();
        const newPosts = data.data?.data || [];
        if (token) {
          setPosts((prev) => [...prev, ...newPosts]);
        } else {
          setPosts(newPosts);
        }
        setPaginationToken(data.data?.meta?.next_token || null);
      }
    } catch (err) {
      console.error("Bookmarks fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBookmark = async (postId: string) => {
    await fetch(`/api/posts/${postId}/bookmark`, { method: "DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Bookmarks</h1>
            <p className="text-gray-400 text-sm mt-1">
              Your saved posts for later
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fetchBookmarks()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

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
                onBookmark={handleRemoveBookmark}
                onLike={(id) => fetch(`/api/posts/${id}/like`, { method: "POST" })}
                onRepost={(id) => fetch(`/api/posts/${id}/repost`, { method: "POST" })}
              />
            ))}
            {paginationToken && (
              <div className="text-center py-4">
                <Button
                  variant="secondary"
                  onClick={() => fetchBookmarks(paginationToken)}
                  disabled={loading}
                >
                  Load More
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Card>
            <CardContent>
              <EmptyState
                icon={Bookmark}
                title="No bookmarks"
                description="Posts you bookmark will appear here."
              />
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
