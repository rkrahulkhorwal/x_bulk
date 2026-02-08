"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { X, Heart, Repeat2, MessageCircle, Eye, Bookmark, Quote } from "lucide-react";

interface MetricsModalProps {
  metrics: {
    retweet_count: number;
    reply_count: number;
    like_count: number;
    quote_count: number;
    bookmark_count?: number;
    impression_count?: number;
  } | null;
  likingUsers?: { name: string; username: string }[];
  retweeters?: { name: string; username: string }[];
  onClose: () => void;
}

export default function MetricsModal({
  metrics,
  likingUsers,
  retweeters,
  onClose,
}: MetricsModalProps) {
  if (!metrics) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Post Metrics</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {metrics.impression_count !== undefined && (
              <StatCard
                title="Impressions"
                value={metrics.impression_count}
                icon={Eye}
                color="cyan"
              />
            )}
            <StatCard
              title="Likes"
              value={metrics.like_count}
              icon={Heart}
              color="red"
            />
            <StatCard
              title="Reposts"
              value={metrics.retweet_count}
              icon={Repeat2}
              color="green"
            />
            <StatCard
              title="Replies"
              value={metrics.reply_count}
              icon={MessageCircle}
              color="blue"
            />
            <StatCard
              title="Quotes"
              value={metrics.quote_count}
              icon={Quote}
              color="purple"
            />
            {metrics.bookmark_count !== undefined && (
              <StatCard
                title="Bookmarks"
                value={metrics.bookmark_count}
                icon={Bookmark}
                color="orange"
              />
            )}
          </div>

          {likingUsers && likingUsers.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-2">
                Liked by ({likingUsers.length})
              </h3>
              <div className="space-y-1">
                {likingUsers.map((u) => (
                  <div
                    key={u.username}
                    className="text-xs text-gray-400 py-1"
                  >
                    <span className="text-white">{u.name}</span>{" "}
                    <span>@{u.username}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {retweeters && retweeters.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-2">
                Reposted by ({retweeters.length})
              </h3>
              <div className="space-y-1">
                {retweeters.map((u) => (
                  <div
                    key={u.username}
                    className="text-xs text-gray-400 py-1"
                  >
                    <span className="text-white">{u.name}</span>{" "}
                    <span>@{u.username}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
