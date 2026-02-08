import { authenticateRequest, errorResponse, successResponse, logActivity } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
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
    const result = await usersService.blockUser(me.data.id, id);
    await logActivity(user.id, "block_user", `Target: ${id}`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to block";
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
    const result = await usersService.unblockUser(me.data.id, id);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to unblock";
    return errorResponse(message, 500);
  }
}
