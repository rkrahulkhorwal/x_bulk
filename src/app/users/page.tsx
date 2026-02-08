"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import UserCard from "@/components/users/UserCard";
import { useAuth } from "@/hooks/useAuth";
import { Users, Search, UserX, VolumeX, ShieldOff } from "lucide-react";

type Tab = "search" | "followers" | "following" | "muted" | "blocked";

export default function UsersPage() {
  const { hasXCredentials } = useAuth();
  const [tab, setTab] = useState<Tab>("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<"username" | "query">("username");
  const [users, setUsers] = useState<
    {
      id: string;
      name: string;
      username: string;
      description?: string;
      profile_image_url?: string;
      verified?: boolean;
      verified_type?: string;
      public_metrics?: { followers_count: number; following_count: number; tweet_count: number; listed_count: number };
      protected?: boolean;
      location?: string;
      created_at?: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [xUserId, setXUserId] = useState<string | null>(null);

  useEffect(() => {
    if (hasXCredentials) {
      fetchMe();
    }
  }, [hasXCredentials]);

  useEffect(() => {
    if (xUserId && tab !== "search") {
      fetchUserList();
    }
  }, [tab, xUserId]);

  const fetchMe = async () => {
    try {
      const res = await fetch("/api/users/me");
      if (res.ok) {
        const data = await res.json();
        setXUserId(data.data?.data?.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserList = async () => {
    if (!xUserId) return;
    setLoading(true);
    try {
      let res;
      switch (tab) {
        case "followers":
          res = await fetch(`/api/users/${xUserId}/followers?type=followers`);
          break;
        case "following":
          res = await fetch(`/api/users/${xUserId}/followers?type=following`);
          break;
        case "muted":
          res = await fetch("/api/users/muted");
          break;
        case "blocked":
          res = await fetch("/api/users/blocked");
          break;
      }
      if (res?.ok) {
        const data = await res.json();
        setUsers(data.data?.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      let res;
      if (searchType === "username") {
        res = await fetch(
          `/api/users/lookup?username=${encodeURIComponent(searchQuery)}`
        );
      } else {
        res = await fetch(
          `/api/users/search?q=${encodeURIComponent(searchQuery)}`
        );
      }
      if (res.ok) {
        const data = await res.json();
        const found = data.data?.data;
        if (Array.isArray(found)) {
          setUsers(found);
        } else if (found) {
          setUsers([found]);
        } else {
          setUsers([]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId: string) => {
    await fetch(`/api/users/${userId}/follow`, { method: "POST" });
  };

  const handleUnfollow = async (userId: string) => {
    await fetch(`/api/users/${userId}/follow`, { method: "DELETE" });
  };

  const handleMute = async (userId: string) => {
    await fetch(`/api/users/${userId}/mute`, { method: "POST" });
  };

  const handleUnmute = async (userId: string) => {
    await fetch(`/api/users/${userId}/mute`, { method: "DELETE" });
    if (tab === "muted") {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    }
  };

  const handleBlock = async (userId: string) => {
    await fetch(`/api/users/${userId}/block`, { method: "POST" });
  };

  const handleUnblock = async (userId: string) => {
    await fetch(`/api/users/${userId}/block`, { method: "DELETE" });
    if (tab === "blocked") {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "search", label: "Search" },
    { key: "followers", label: "Followers" },
    { key: "following", label: "Following" },
    { key: "muted", label: "Muted" },
    { key: "blocked", label: "Blocked" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-gray-400 text-sm mt-1">
            Look up profiles, manage follows, mutes, and blocks
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {tabs.map((t) => (
            <Button
              key={t.key}
              variant={tab === t.key ? "primary" : "ghost"}
              size="sm"
              onClick={() => {
                setTab(t.key);
                setUsers([]);
              }}
            >
              {t.label}
            </Button>
          ))}
        </div>

        {/* Search */}
        {tab === "search" && (
          <Card>
            <CardContent className="py-4">
              <form onSubmit={handleSearch} className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder={
                      searchType === "username"
                        ? "Enter username (without @)"
                        : "Search users..."
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    disabled={loading || !searchQuery.trim()}
                  >
                    <Search className="h-4 w-4" />
                    {loading ? "Searching..." : "Search"}
                  </Button>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-xs text-gray-400">Search by:</span>
                  <Button
                    type="button"
                    variant={searchType === "username" ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => setSearchType("username")}
                  >
                    Username
                  </Button>
                  <Button
                    type="button"
                    variant={searchType === "query" ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => setSearchType("query")}
                  >
                    Keyword
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Users List */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          </div>
        ) : users.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map((u) => (
              <UserCard
                key={u.id}
                user={u}
                onFollow={handleFollow}
                onUnfollow={handleUnfollow}
                onMute={handleMute}
                onUnmute={handleUnmute}
                onBlock={handleBlock}
                onUnblock={handleUnblock}
                isMuted={tab === "muted"}
                isBlocked={tab === "blocked"}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent>
              <EmptyState
                icon={
                  tab === "muted"
                    ? VolumeX
                    : tab === "blocked"
                      ? ShieldOff
                      : Users
                }
                title={
                  tab === "search"
                    ? "Search for users"
                    : tab === "muted"
                      ? "No muted users"
                      : tab === "blocked"
                        ? "No blocked users"
                        : `No ${tab} found`
                }
                description={
                  tab === "search"
                    ? "Look up X users by username or search keywords."
                    : `Your ${tab} list will appear here.`
                }
              />
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
