import { prisma } from "@/lib/db";
import { authenticateRequest, errorResponse, successResponse } from "@/lib/api-helpers";

export async function PUT(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  try {
    const body = await request.json();
    const {
      xApiKey,
      xApiSecret,
      xAccessToken,
      xAccessTokenSecret,
      xBearerToken,
    } = body;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(xApiKey !== undefined && { xApiKey }),
        ...(xApiSecret !== undefined && { xApiSecret }),
        ...(xAccessToken !== undefined && { xAccessToken }),
        ...(xAccessTokenSecret !== undefined && { xAccessTokenSecret }),
        ...(xBearerToken !== undefined && { xBearerToken }),
      },
    });

    return successResponse({ message: "Settings updated" });
  } catch (err) {
    return errorResponse("Failed to update settings", 500);
  }
}
