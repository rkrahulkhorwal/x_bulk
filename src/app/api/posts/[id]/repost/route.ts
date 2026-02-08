import { authenticateRequest, errorResponse, successResponse, logActivity } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";
import { UsersService } from "@/lib/x-api/users";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const { id } = await params;
    const usersService = new UsersService(client);
    const me = await usersService.getMe();
    const postsService = new PostsService(client);
    const result = await postsService.repost(me.data.id, id);
    await logActivity(user.id, "repost", `Post ID: ${id}`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to repost";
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
    const usersService = new UsersService(client);
    const me = await usersService.getMe();
    const postsService = new PostsService(client);
    const result = await postsService.undoRepost(me.data.id, id);
    await logActivity(user.id, "undo_repost", `Post ID: ${id}`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to undo repost";
    return errorResponse(message, 500);
  }
}
