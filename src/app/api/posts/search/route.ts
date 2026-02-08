import { authenticateRequest, errorResponse, successResponse, logActivity } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { PostsService } from "@/lib/x-api/posts";

export async function GET(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const url = new URL(request.url);
    const query = url.searchParams.get("q");
    if (!query) return errorResponse("Query parameter 'q' is required");

    const postsService = new PostsService(client);
    const result = await postsService.searchPosts({
      query,
      max_results: parseInt(url.searchParams.get("max_results") || "10"),
      next_token: url.searchParams.get("next_token") || undefined,
      sort_order: (url.searchParams.get("sort_order") as "recency" | "relevancy") || undefined,
    });

    await logActivity(user.id, "search_posts", `Query: ${query}`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Search failed";
    return errorResponse(message, 500);
  }
}
