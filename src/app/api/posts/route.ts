import { authenticateRequest, errorResponse, successResponse, logActivity } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";

// Publish a new post
export async function POST(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const body = await request.json();
    const postsService = new PostsService(client);
    const result = await postsService.publishPost(body);
    await logActivity(user.id, "publish_post", `Post ID: ${result.data.id}`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to publish post";
    return errorResponse(message, 500);
  }
}
