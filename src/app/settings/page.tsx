"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/hooks/useAuth";
import { Settings, Save, CheckCircle, Key } from "lucide-react";

export default function SettingsPage() {
  const { user, refresh, hasXCredentials } = useAuth();
  const [xApiKey, setXApiKey] = useState("");
  const [xApiSecret, setXApiSecret] = useState("");
  const [xAccessToken, setXAccessToken] = useState("");
  const [xAccessTokenSecret, setXAccessTokenSecret] = useState("");
  const [xBearerToken, setXBearerToken] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setXApiKey(user.xApiKey || "");
      setXApiSecret(user.xApiSecret || "");
      setXAccessToken(user.xAccessToken || "");
      setXAccessTokenSecret(user.xAccessTokenSecret || "");
      setXBearerToken(user.xBearerToken || "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const res = await fetch("/api/auth/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          xApiKey: xApiKey || null,
          xApiSecret: xApiSecret || null,
          xAccessToken: xAccessToken || null,
          xAccessTokenSecret: xAccessTokenSecret || null,
          xBearerToken: xBearerToken || null,
        }),
      });

      if (res.ok) {
        setSaved(true);
        refresh();
        setTimeout(() => setSaved(false), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to save settings");
      }
    } catch {
      setError("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-gray-400 text-sm mt-1">
            Configure your X API credentials and account settings
          </p>
        </div>

        {/* Account Info */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Settings className="h-4 w-4" /> Account
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white">{user?.name}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>
              <Badge variant={user?.plan === "free" ? "default" : "success"}>
                {user?.plan || "free"} plan
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* X API Credentials */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Key className="h-4 w-4" /> X API Credentials
              </h2>
              {hasXCredentials && (
                <Badge variant="success">
                  <CheckCircle className="h-3 w-3 mr-1" /> Connected
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-900/30 border border-red-800 rounded-lg text-sm text-red-400">
                  {error}
                </div>
              )}

              {saved && (
                <div className="p-3 bg-green-900/30 border border-green-800 rounded-lg text-sm text-green-400">
                  Settings saved successfully.
                </div>
              )}

              <p className="text-xs text-gray-400">
                Enter your X Developer Portal API credentials. These are stored
                securely and used to interact with the X API on your behalf.
              </p>

              <Input
                label="API Key (Consumer Key)"
                type="password"
                value={xApiKey}
                onChange={(e) => setXApiKey(e.target.value)}
                placeholder="Enter your API key"
              />

              <Input
                label="API Secret (Consumer Secret)"
                type="password"
                value={xApiSecret}
                onChange={(e) => setXApiSecret(e.target.value)}
                placeholder="Enter your API secret"
              />

              <Input
                label="Access Token"
                type="password"
                value={xAccessToken}
                onChange={(e) => setXAccessToken(e.target.value)}
                placeholder="Enter your access token"
              />

              <Input
                label="Access Token Secret"
                type="password"
                value={xAccessTokenSecret}
                onChange={(e) => setXAccessTokenSecret(e.target.value)}
                placeholder="Enter your access token secret"
              />

              <Input
                label="Bearer Token (Optional)"
                type="password"
                value={xBearerToken}
                onChange={(e) => setXBearerToken(e.target.value)}
                placeholder="Enter your bearer token"
              />

              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Credentials"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Setup Guide */}
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-white">Setup Guide</h2>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-gray-300">
            <ol className="list-decimal list-inside space-y-2">
              <li>
                Go to the{" "}
                <span className="text-blue-400">X Developer Portal</span>{" "}
                (developer.x.com)
              </li>
              <li>Create a new project and app</li>
              <li>
                Generate API keys and access tokens with{" "}
                <strong>Read and Write</strong> permissions
              </li>
              <li>Copy the credentials into the fields above</li>
              <li>
                For streaming, enable the{" "}
                <strong>Filtered Stream</strong> endpoint in your app settings
              </li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
