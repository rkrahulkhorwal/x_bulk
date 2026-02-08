"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  UserPlus,
  UserMinus,
  VolumeX,
  ShieldOff,
  Shield,
  Volume2,
} from "lucide-react";

interface UserCardProps {
  user: {
    id: string;
    name: string;
    username: string;
    description?: string;
    profile_image_url?: string;
    verified?: boolean;
    verified_type?: string;
    public_metrics?: {
      followers_count: number;
      following_count: number;
      tweet_count: number;
      listed_count: number;
    };
    protected?: boolean;
    location?: string;
    created_at?: string;
  };
  onFollow?: (id: string) => void;
  onUnfollow?: (id: string) => void;
  onMute?: (id: string) => void;
  onUnmute?: (id: string) => void;
  onBlock?: (id: string) => void;
  onUnblock?: (id: string) => void;
  showActions?: boolean;
  isMuted?: boolean;
  isBlocked?: boolean;
}

export default function UserCard({
  user,
  onFollow,
  onUnfollow,
  onMute,
  onUnmute,
  onBlock,
  onUnblock,
  showActions = true,
  isMuted = false,
  isBlocked = false,
}: UserCardProps) {
  return (
    <Card className="hover:border-gray-700 transition-colors">
      <div className="p-4">
        <div className="flex items-start gap-3">
          {user.profile_image_url && (
            <img
              src={user.profile_image_url}
              alt={user.name}
              className="h-12 w-12 rounded-full flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white truncate">
                {user.name}
              </h3>
              {user.verified && (
                <Badge variant="info">
                  {user.verified_type || "Verified"}
                </Badge>
              )}
              {user.protected && <Badge variant="warning">Protected</Badge>}
            </div>
            <p className="text-xs text-gray-400">@{user.username}</p>
            {user.description && (
              <p className="text-xs text-gray-300 mt-2 line-clamp-2">
                {user.description}
              </p>
            )}
            {user.location && (
              <p className="text-xs text-gray-500 mt-1">{user.location}</p>
            )}

            {user.public_metrics && (
              <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                <span>
                  <span className="text-white font-medium">
                    {user.public_metrics.followers_count.toLocaleString()}
                  </span>{" "}
                  followers
                </span>
                <span>
                  <span className="text-white font-medium">
                    {user.public_metrics.following_count.toLocaleString()}
                  </span>{" "}
                  following
                </span>
                <span>
                  <span className="text-white font-medium">
                    {user.public_metrics.tweet_count.toLocaleString()}
                  </span>{" "}
                  posts
                </span>
              </div>
            )}
          </div>
        </div>

        {showActions && (
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-800">
            {onFollow && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onFollow(user.id)}
              >
                <UserPlus className="h-3.5 w-3.5" /> Follow
              </Button>
            )}
            {onUnfollow && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onUnfollow(user.id)}
              >
                <UserMinus className="h-3.5 w-3.5" /> Unfollow
              </Button>
            )}
            {!isMuted && onMute && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onMute(user.id)}
              >
                <VolumeX className="h-3.5 w-3.5" /> Mute
              </Button>
            )}
            {isMuted && onUnmute && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onUnmute(user.id)}
              >
                <Volume2 className="h-3.5 w-3.5" /> Unmute
              </Button>
            )}
            {!isBlocked && onBlock && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => onBlock(user.id)}
              >
                <Shield className="h-3.5 w-3.5" /> Block
              </Button>
            )}
            {isBlocked && onUnblock && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => onUnblock(user.id)}
              >
                <ShieldOff className="h-3.5 w-3.5" /> Unblock
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
