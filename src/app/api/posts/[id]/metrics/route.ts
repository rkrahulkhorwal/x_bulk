import { authenticateRequest, errorResponse, successResponse } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";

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

    const [post, likingUsers, retweeters] = await Promise.all([
      postsService.getPost(id),
      postsService.getLikingUsers(id).catch(() => ({ data: [] })),
      postsService.getRetweeters(id).catch(() => ({ data: [] })),
    ]);

    return successResponse({
      post: post.data,
      metrics: post.data?.public_metrics,
      likingUsers: likingUsers.data,
      retweeters: retweeters.data,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get metrics";
    return errorResponse(message, 500);
  }
}
