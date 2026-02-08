import { authenticateRequest, errorResponse, successResponse } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { UsersService } from "@/lib/x-api/users";

export async function GET(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const url = new URL(request.url);
    const query = url.searchParams.get("q");
    if (!query) return errorResponse("Query parameter 'q' is required");

    const usersService = new UsersService(client);
    const result = await usersService.searchUsers(query);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "User search failed";
    return errorResponse(message, 500);
  }
}
