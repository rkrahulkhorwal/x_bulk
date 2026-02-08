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
    const username = url.searchParams.get("username");
    const userId = url.searchParams.get("user_id");
    const usernames = url.searchParams.get("usernames");
    const userIds = url.searchParams.get("user_ids");

    const usersService = new UsersService(client);
    let result;

    if (username) {
      result = await usersService.getUserByUsername(username);
    } else if (userId) {
      result = await usersService.getUserById(userId);
    } else if (usernames) {
      result = await usersService.getUsersByUsernames(usernames.split(","));
    } else if (userIds) {
      result = await usersService.getUsersByIds(userIds.split(","));
    } else {
      return errorResponse("Provide username, user_id, usernames, or user_ids");
    }

    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "User lookup failed";
    return errorResponse(message, 500);
  }
}
