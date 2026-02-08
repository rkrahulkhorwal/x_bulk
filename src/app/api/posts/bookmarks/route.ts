import { authenticateRequest, errorResponse, successResponse } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";

export async function GET(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const url = new URL(request.url);
    const maxResults = parseInt(url.searchParams.get("max_results") || "10");
    const paginationToken = url.searchParams.get("pagination_token") || undefined;

    const postsService = new PostsService(client);
    const result = await postsService.getBookmarks(maxResults, paginationToken);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get bookmarks";
    return errorResponse(message, 500);
  }
}
