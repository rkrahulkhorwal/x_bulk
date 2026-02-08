"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import PostCard from "@/components/posts/PostCard";
import { useAuth } from "@/hooks/useAuth";
import {
  FileText,
  Eye,
  Heart,
  Repeat2,
  MessageCircle,
  Users,
  Bookmark,
  Settings,
  BarChart3,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user, hasXCredentials } = useAuth();
  const [xProfile, setXProfile] = useState<{
    name: string;
    username: string;
    profile_image_url?: string;
    public_metrics?: {
      followers_count: number;
      following_count: number;
      tweet_count: number;
      listed_count: number;
    };
  } | null>(null);
  const [recentPosts, setRecentPosts] = useState<
    { id: string; text: string; public_metrics?: { retweet_count: number; reply_count: number; like_count: number; quote_count: number; impression_count?: number } }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (hasXCredentials) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [hasXCredentials]);

  const fetchDashboardData = async () => {
    try {
      const [profileRes, timelineRes] = await Promise.all([
        fetch("/api/users/me"),
        fetch("/api/posts/timeline?max_results=5"),
      ]);

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setXProfile(profileData.data?.data);
      }

      if (timelineRes.ok) {
        const timelineData = await timelineRes.json();
        const posts = timelineData.data?.data || timelineData.data?.tweets || [];
        setRecentPosts(posts);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalImpressions = recentPosts.reduce(
    (sum, p) => sum + (p.public_metrics?.impression_count || 0),
    0
  );
  const totalLikes = recentPosts.reduce(
    (sum, p) => sum + (p.public_metrics?.like_count || 0),
    0
  );
  const totalReposts = recentPosts.reduce(
    (sum, p) => sum + (p.public_metrics?.retweet_count || 0),
    0
  );
  const totalReplies = recentPosts.reduce(
    (sum, p) => sum + (p.public_metrics?.reply_count || 0),
    0
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">
            Welcome back, {user?.name}
          </p>
        </div>

        {!hasXCredentials ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={Settings}
                title="Connect your X account"
                description="Add your X API credentials in Settings to start managing posts, users, and analytics."
                action={
                  <Link href="/settings">
                    <Button>
                      <Settings className="h-4 w-4" /> Go to Settings
                    </Button>
                  </Link>
                }
              />
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          </div>
        ) : (
          <>
            {/* X Profile Card */}
            {xProfile && (
              <Card>
                <CardContent className="py-5">
                  <div className="flex items-center gap-4">
                    {xProfile.profile_image_url && (
                      <img
                        src={xProfile.profile_image_url}
                        alt={xProfile.name}
                        className="h-16 w-16 rounded-full"
                      />
                    )}
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        {xProfile.name}
                      </h2>
                      <p className="text-sm text-gray-400">
                        @{xProfile.username}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard
                title="Posts"
                value={xProfile?.public_metrics?.tweet_count || 0}
                icon={FileText}
                color="blue"
              />
              <StatCard
                title="Followers"
                value={xProfile?.public_metrics?.followers_count || 0}
                icon={Users}
                color="purple"
              />
              <StatCard
                title="Impressions"
                value={totalImpressions}
                icon={Eye}
                color="cyan"
              />
              <StatCard
                title="Likes"
                value={totalLikes}
                icon={Heart}
                color="red"
              />
              <StatCard
                title="Reposts"
                value={totalReposts}
                icon={Repeat2}
                color="green"
              />
              <StatCard
                title="Replies"
                value={totalReplies}
                icon={MessageCircle}
                color="orange"
              />
            </div>

            {/* Recent Posts */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" /> Recent Posts
                </h2>
                <Link href="/posts">
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentPosts.length > 0 ? (
                  recentPosts.map((post) => (
                    <PostCard key={post.id} post={post} showActions={false} />
                  ))
                ) : (
                  <EmptyState
                    icon={FileText}
                    title="No recent posts"
                    description="Your recent posts will appear here."
                  />
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link href="/posts">
                <Card className="hover:border-blue-600 transition-colors cursor-pointer">
                  <CardContent className="py-4 text-center">
                    <FileText className="h-6 w-6 text-blue-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-white">
                      Manage Posts
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/posts/search">
                <Card className="hover:border-blue-600 transition-colors cursor-pointer">
                  <CardContent className="py-4 text-center">
                    <Bookmark className="h-6 w-6 text-green-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-white">
                      Search Posts
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/users">
                <Card className="hover:border-blue-600 transition-colors cursor-pointer">
                  <CardContent className="py-4 text-center">
                    <Users className="h-6 w-6 text-purple-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-white">
                      Manage Users
                    </p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/posts/streaming">
                <Card className="hover:border-blue-600 transition-colors cursor-pointer">
                  <CardContent className="py-4 text-center">
                    <Eye className="h-6 w-6 text-cyan-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-white">
                      Live Stream
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
