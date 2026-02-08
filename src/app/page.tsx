"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import {
  FileText,
  Users,
  Radio,
  BarChart3,
  Search,
  Bookmark,
  MessageSquare,
  Shield,
  Zap,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Search Posts",
    description: "Search posts with advanced queries, hashtags, and filters",
  },
  {
    icon: FileText,
    title: "Publish & Manage",
    description: "Publish new posts, manage your timeline, and track engagement",
  },
  {
    icon: BarChart3,
    title: "Full Metrics",
    description: "Impressions, likes, reposts, replies, and bookmark counts",
  },
  {
    icon: MessageSquare,
    title: "Threads & Replies",
    description: "View conversation threads and manage reply visibility",
  },
  {
    icon: Bookmark,
    title: "Bookmarks",
    description: "Save and manage your bookmarked posts",
  },
  {
    icon: Radio,
    title: "Real-time Streaming",
    description: "Filtered streaming for live post monitoring",
  },
  {
    icon: Users,
    title: "User Management",
    description: "Look up profiles, manage follows, mutes, and blocks",
  },
  {
    icon: Shield,
    title: "Verification Status",
    description: "View verification status and detailed user data",
  },
  {
    icon: Zap,
    title: "Reposts & Quotes",
    description: "Handle reposts, undo reposts, and quote posts",
  },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">X Bulk Platform</h1>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="text-5xl font-bold text-white leading-tight">
          Manage X at Scale
        </h2>
        <p className="text-xl text-gray-400 mt-4 max-w-2xl mx-auto">
          The complete SaaS platform for X/Twitter management. Posts, users,
          streaming, analytics, and more - all powered by the X API.
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <Link href="/register">
            <Button size="lg">
              Start Free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary" size="lg">
              Sign In
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h3 className="text-2xl font-bold text-white text-center mb-12">
          Everything You Need
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors"
            >
              <div className="p-2.5 bg-blue-500/10 rounded-lg w-fit mb-4">
                <feature.icon className="h-5 w-5 text-blue-400" />
              </div>
              <h4 className="text-base font-semibold text-white mb-2">
                {feature.title}
              </h4>
              <p className="text-sm text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-500">
          X Bulk Platform - SaaS Management Suite for X/Twitter
        </div>
      </footer>
    </div>
  );
}
