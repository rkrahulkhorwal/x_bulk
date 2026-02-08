import { authenticateRequest, errorResponse, successResponse, logActivity } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";

export async function PUT(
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
    const result = await postsService.hideReply(id);
    await logActivity(user.id, "hide_reply", `Post ID: ${id}`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to hide reply";
    return errorResponse(message, 500);
  }
}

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
    const result = await postsService.unhideReply(id);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to unhide reply";
    return errorResponse(message, 500);
  }
}
