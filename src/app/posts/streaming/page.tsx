"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import PostCard from "@/components/posts/PostCard";
import { Radio, Play, Square, Plus, Trash2 } from "lucide-react";

interface StreamRule {
  id?: string;
  value: string;
  tag?: string;
}

export default function StreamingPage() {
  const [rules, setRules] = useState<StreamRule[]>([]);
  const [newRuleValue, setNewRuleValue] = useState("");
  const [newRuleTag, setNewRuleTag] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamPosts, setStreamPosts] = useState<
    { id: string; text: string; author_id?: string; created_at?: string; public_metrics?: { retweet_count: number; reply_count: number; like_count: number; quote_count: number } }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    fetchRules();
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const fetchRules = async () => {
    try {
      const res = await fetch("/api/streaming/rules");
      if (res.ok) {
        const data = await res.json();
        setRules(data.data?.data || []);
      }
    } catch (err) {
      console.error("Fetch rules error:", err);
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleValue.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/streaming/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rules: [{ value: newRuleValue, tag: newRuleTag || undefined }],
        }),
      });
      if (res.ok) {
        setNewRuleValue("");
        setNewRuleTag("");
        fetchRules();
      }
    } catch (err) {
      console.error("Add rule error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRules = async (ruleIds?: string[]) => {
    try {
      await fetch("/api/streaming/rules", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ruleIds }),
      });
      fetchRules();
    } catch (err) {
      console.error("Delete rules error:", err);
    }
  };

  const startStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const evtSource = new EventSource("/api/streaming/connect");
    eventSourceRef.current = evtSource;
    setIsStreaming(true);

    evtSource.onmessage = (event) => {
      try {
        const tweet = JSON.parse(event.data);
        if (tweet.data) {
          setStreamPosts((prev) => [tweet.data, ...prev].slice(0, 100));
        }
      } catch {
        // ignore parse errors
      }
    };

    evtSource.onerror = () => {
      setIsStreaming(false);
      evtSource.close();
    };
  }, []);

  const stopStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Filtered Streaming
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Real-time posts matching your filter rules
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isStreaming ? (
              <Badge variant="success">Live</Badge>
            ) : (
              <Badge variant="default">Disconnected</Badge>
            )}
            {isStreaming ? (
              <Button variant="danger" size="sm" onClick={stopStream}>
                <Square className="h-4 w-4" /> Stop
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={startStream}
                disabled={rules.length === 0}
              >
                <Play className="h-4 w-4" /> Start Stream
              </Button>
            )}
          </div>
        </div>

        {/* Stream Rules */}
        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold text-white">Stream Rules</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddRule} className="flex gap-2">
              <Input
                placeholder="Rule value (e.g., #coding lang:en)"
                value={newRuleValue}
                onChange={(e) => setNewRuleValue(e.target.value)}
                className="flex-1"
              />
              <Input
                placeholder="Tag (optional)"
                value={newRuleTag}
                onChange={(e) => setNewRuleTag(e.target.value)}
                className="w-32"
              />
              <Button type="submit" disabled={loading || !newRuleValue.trim()}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </form>

            {rules.length > 0 ? (
              <div className="space-y-2">
                {rules.map((rule) => (
                  <div
                    key={rule.id || rule.value}
                    className="flex items-center justify-between p-3 bg-gray-800 rounded-lg"
                  >
                    <div>
                      <code className="text-sm text-blue-400">
                        {rule.value}
                      </code>
                      {rule.tag && (
                        <Badge variant="default" className="ml-2">
                          {rule.tag}
                        </Badge>
                      )}
                    </div>
                    {rule.id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteRules([rule.id!])}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteRules()}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete All Rules
                </Button>
              </div>
            ) : (
              <p className="text-xs text-gray-400">
                No stream rules configured. Add rules above to start filtering.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Stream Feed */}
        <Card>
          <CardHeader>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Radio className="h-4 w-4" />
              Live Feed
              {streamPosts.length > 0 && (
                <Badge variant="info">{streamPosts.length} posts</Badge>
              )}
            </h3>
          </CardHeader>
          <CardContent className="space-y-3">
            {streamPosts.length > 0 ? (
              streamPosts.map((post) => (
                <PostCard key={post.id} post={post} showActions={false} />
              ))
            ) : (
              <EmptyState
                icon={Radio}
                title={
                  isStreaming
                    ? "Waiting for posts..."
                    : "Stream not connected"
                }
                description={
                  isStreaming
                    ? "Posts matching your rules will appear here in real-time."
                    : "Add rules and start the stream to see live posts."
                }
              />
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
