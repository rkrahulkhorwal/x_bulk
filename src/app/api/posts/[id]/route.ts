import { authenticateRequest, errorResponse, successResponse, logActivity } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";

// Get a single post
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const { id } = await params;
    const postsService = new PostsService(client);
    const result = await postsService.getPost(id);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get post";
    return errorResponse(message, 500);
  }
}

// Delete a post
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const { id } = await params;
    const postsService = new PostsService(client);
    const result = await postsService.deletePost(id);
    await logActivity(user.id, "delete_post", `Post ID: ${id}`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete post";
    return errorResponse(message, 500);
  }
}
