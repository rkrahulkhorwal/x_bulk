import { authenticateRequest, errorResponse, successResponse } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";
import { UsersService } from "@/lib/x-api/users";

export async function GET(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const url = new URL(request.url);
    const type = url.searchParams.get("type") || "user";
    const userId = url.searchParams.get("user_id");
    const maxResults = parseInt(url.searchParams.get("max_results") || "10");
    const paginationToken = url.searchParams.get("pagination_token") || undefined;

    const postsService = new PostsService(client);
    const usersService = new UsersService(client);

    let targetUserId = userId;
    if (!targetUserId) {
      const me = await usersService.getMe();
      targetUserId = me.data.id;
    }

    let result;
    if (type === "mentions") {
      result = await postsService.getUserMentions(targetUserId, maxResults, paginationToken);
    } else {
      result = await postsService.getUserTimeline(targetUserId, maxResults, paginationToken);
    }

    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get timeline";
    return errorResponse(message, 500);
  }
}
