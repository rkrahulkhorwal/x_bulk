"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  Heart,
  Repeat2,
  MessageCircle,
  Bookmark,
  BarChart3,
  Eye,
  EyeOff,
  Quote,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface PostCardProps {
  post: {
    id: string;
    text: string;
    author_id?: string;
    created_at?: string;
    public_metrics?: {
      retweet_count: number;
      reply_count: number;
      like_count: number;
      quote_count: number;
      bookmark_count?: number;
      impression_count?: number;
    };
    referenced_tweets?: { type: string; id: string }[];
  };
  author?: {
    name: string;
    username: string;
    profile_image_url?: string;
    verified?: boolean;
  };
  onLike?: (id: string) => void;
  onRepost?: (id: string) => void;
  onBookmark?: (id: string) => void;
  onHideReply?: (id: string) => void;
  onViewMetrics?: (id: string) => void;
  onQuote?: (id: string) => void;
  showActions?: boolean;
}

export default function PostCard({
  post,
  author,
  onLike,
  onRepost,
  onBookmark,
  onHideReply,
  onViewMetrics,
  onQuote,
  showActions = true,
}: PostCardProps) {
  const metrics = post.public_metrics;
  const isRetweet = post.referenced_tweets?.some((r) => r.type === "retweeted");
  const isQuote = post.referenced_tweets?.some((r) => r.type === "quoted");
  const isReply = post.referenced_tweets?.some((r) => r.type === "replied_to");

  return (
    <Card className="hover:border-gray-700 transition-colors">
      <div className="p-4">
        {/* Post type badge */}
        {(isRetweet || isQuote || isReply) && (
          <div className="mb-2">
            {isRetweet && <Badge variant="info">Repost</Badge>}
            {isQuote && <Badge variant="info">Quote</Badge>}
            {isReply && <Badge variant="default">Reply</Badge>}
          </div>
        )}

        {/* Author info */}
        {author && (
          <div className="flex items-center gap-3 mb-3">
            {author.profile_image_url && (
              <img
                src={author.profile_image_url}
                alt={author.name}
                className="h-10 w-10 rounded-full"
              />
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-white">
                  {author.name}
                </span>
                {author.verified && (
                  <Badge variant="info">Verified</Badge>
                )}
              </div>
              <span className="text-xs text-gray-400">@{author.username}</span>
            </div>
            {post.created_at && (
              <span className="text-xs text-gray-500 ml-auto">
                {formatDistanceToNow(new Date(post.created_at), {
                  addSuffix: true,
                })}
              </span>
            )}
          </div>
        )}

        {/* Post text */}
        <p className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
          {post.text}
        </p>

        {/* Metrics */}
        {metrics && (
          <div className="flex items-center gap-5 mt-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {metrics.reply_count.toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Repeat2 className="h-3.5 w-3.5" />
              {metrics.retweet_count.toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Heart className="h-3.5 w-3.5" />
              {metrics.like_count.toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Quote className="h-3.5 w-3.5" />
              {metrics.quote_count.toLocaleString()}
            </span>
            {metrics.impression_count !== undefined && (
              <span className="flex items-center gap-1">
                <BarChart3 className="h-3.5 w-3.5" />
                {metrics.impression_count.toLocaleString()}
              </span>
            )}
            {metrics.bookmark_count !== undefined && (
              <span className="flex items-center gap-1">
                <Bookmark className="h-3.5 w-3.5" />
                {metrics.bookmark_count.toLocaleString()}
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-800">
            {onLike && (
              <Button variant="ghost" size="sm" onClick={() => onLike(post.id)}>
                <Heart className="h-3.5 w-3.5" /> Like
              </Button>
            )}
            {onRepost && (
              <Button variant="ghost" size="sm" onClick={() => onRepost(post.id)}>
                <Repeat2 className="h-3.5 w-3.5" /> Repost
              </Button>
            )}
            {onBookmark && (
              <Button variant="ghost" size="sm" onClick={() => onBookmark(post.id)}>
                <Bookmark className="h-3.5 w-3.5" /> Bookmark
              </Button>
            )}
            {onQuote && (
              <Button variant="ghost" size="sm" onClick={() => onQuote(post.id)}>
                <Quote className="h-3.5 w-3.5" /> Quote
              </Button>
            )}
            {onHideReply && (
              <Button variant="ghost" size="sm" onClick={() => onHideReply(post.id)}>
                <EyeOff className="h-3.5 w-3.5" /> Hide
              </Button>
            )}
            {onViewMetrics && (
              <Button variant="ghost" size="sm" onClick={() => onViewMetrics(post.id)}>
                <Eye className="h-3.5 w-3.5" /> Metrics
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
