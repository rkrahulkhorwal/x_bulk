import { authenticateRequest, errorResponse, successResponse } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { UsersService } from "@/lib/x-api/users";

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
    const url = new URL(request.url);
    const type = url.searchParams.get("type") || "followers";
    const maxResults = parseInt(url.searchParams.get("max_results") || "100");
    const paginationToken = url.searchParams.get("pagination_token") || undefined;

    const usersService = new UsersService(client);
    let result;

    if (type === "following") {
      result = await usersService.getFollowing(id, maxResults, paginationToken);
    } else {
      result = await usersService.getFollowers(id, maxResults, paginationToken);
    }

    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get followers";
    return errorResponse(message, 500);
  }
}
