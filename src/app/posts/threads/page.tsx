"use client";

import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import PostCard from "@/components/posts/PostCard";
import { MessageSquare, Search } from "lucide-react";

export default function ThreadsPage() {
  const [conversationId, setConversationId] = useState("");
  const [posts, setPosts] = useState<
    { id: string; text: string; author_id?: string; created_at?: string; public_metrics?: { retweet_count: number; reply_count: number; like_count: number; quote_count: number }; referenced_tweets?: { type: string; id: string }[] }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conversationId.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `/api/posts/thread?conversation_id=${conversationId}`
      );
      if (res.ok) {
        const data = await res.json();
        setPosts(data.data?.data || data.data?.tweets || []);
      }
    } catch (err) {
      console.error("Thread fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Threads</h1>
          <p className="text-gray-400 text-sm mt-1">
            View complete conversation threads by Post ID
          </p>
        </div>

        <Card>
          <CardContent className="py-4">
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                placeholder="Enter Post ID or Conversation ID"
                value={conversationId}
                onChange={(e) => setConversationId(e.target.value)}
                className="flex-1"
              />
              <Button
                type="submit"
                disabled={loading || !conversationId.trim()}
              >
                <Search className="h-4 w-4" />
                {loading ? "Loading..." : "Load Thread"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          </div>
        ) : posts.length > 0 ? (
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onHideReply={(id) =>
                  fetch(`/api/posts/${id}/hide-reply`, { method: "PUT" })
                }
              />
            ))}
          </div>
        ) : searched ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={MessageSquare}
                title="No thread found"
                description="No posts found for this conversation ID."
              />
            </CardContent>
          </Card>
        ) : null}
      </div>
    </AppLayout>
  );
}
