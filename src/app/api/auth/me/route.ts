import { getCurrentUser } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/api-helpers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Not authenticated", 401);
  }
  return successResponse(user);
}
