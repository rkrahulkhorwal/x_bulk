import { authenticateRequest, errorResponse } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { StreamingService } from "@/lib/x-api/streaming";

export async function GET(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const streamingService = new StreamingService(client);
    const stream = await streamingService.getFilteredStream();

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        stream.on("data", (tweet) => {
          const data = JSON.stringify(tweet) + "\n";
          controller.enqueue(encoder.encode(`data: ${data}\n`));
        });

        stream.on("error", (err) => {
          const errorData = JSON.stringify({ error: err.message });
          controller.enqueue(encoder.encode(`data: ${errorData}\n`));
        });

        stream.on("close", () => {
          controller.close();
        });

        // Keep-alive
        const keepAlive = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(": keep-alive\n\n"));
          } catch {
            clearInterval(keepAlive);
          }
        }, 15000);
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to connect to stream";
    return errorResponse(message, 500);
  }
}
