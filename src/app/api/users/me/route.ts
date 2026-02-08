import { authenticateRequest, errorResponse, successResponse } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { UsersService } from "@/lib/x-api/users";

export async function GET(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const usersService = new UsersService(client);
    const result = await usersService.getMe();
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get user";
    return errorResponse(message, 500);
  }
}
