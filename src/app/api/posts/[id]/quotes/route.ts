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
    const result = await postsService.getQuoteTweets(id);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get quotes";
    return errorResponse(message, 500);
  }
}
