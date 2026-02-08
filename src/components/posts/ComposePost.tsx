"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Input } from "@/components/ui/Input";
import { Send } from "lucide-react";

interface ComposePostProps {
  onPublish: (params: {
    text: string;
    reply?: { in_reply_to_tweet_id: string };
    quote_tweet_id?: string;
  }) => void;
  loading?: boolean;
  replyTo?: string;
  quoteTo?: string;
  onCancelReply?: () => void;
  onCancelQuote?: () => void;
}

export default function ComposePost({
  onPublish,
  loading,
  replyTo,
  quoteTo,
  onCancelReply,
  onCancelQuote,
}: ComposePostProps) {
  const [text, setText] = useState("");
  const [replyToId, setReplyToId] = useState(replyTo || "");
  const [quoteId, setQuoteId] = useState(quoteTo || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const params: {
      text: string;
      reply?: { in_reply_to_tweet_id: string };
      quote_tweet_id?: string;
    } = { text };

    if (replyToId) {
      params.reply = { in_reply_to_tweet_id: replyToId };
    }
    if (quoteId) {
      params.quote_tweet_id = quoteId;
    }

    onPublish(params);
    setText("");
    setReplyToId("");
    setQuoteId("");
  };

  const charCount = text.length;
  const maxChars = 280;

  return (
    <Card>
      <CardHeader>
        <h3 className="text-sm font-semibold text-white">Compose Post</h3>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {(replyTo || replyToId) && (
            <div className="flex items-center gap-2">
              <Input
                placeholder="Reply to Post ID"
                value={replyToId}
                onChange={(e) => setReplyToId(e.target.value)}
                className="flex-1"
              />
              {onCancelReply && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setReplyToId("");
                    onCancelReply();
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          )}

          {(quoteTo || quoteId) && (
            <div className="flex items-center gap-2">
              <Input
                placeholder="Quote Post ID"
                value={quoteId}
                onChange={(e) => setQuoteId(e.target.value)}
                className="flex-1"
              />
              {onCancelQuote && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setQuoteId("");
                    onCancelQuote();
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          )}

          <Textarea
            placeholder="What's happening?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
          />

          <div className="flex items-center justify-between">
            <span
              className={`text-xs ${
                charCount > maxChars ? "text-red-400" : "text-gray-400"
              }`}
            >
              {charCount}/{maxChars}
            </span>
            <Button
              type="submit"
              disabled={!text.trim() || charCount > maxChars || loading}
            >
              <Send className="h-4 w-4" />
              {loading ? "Publishing..." : "Publish"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
