import { authenticateRequest, errorResponse, successResponse, logActivity } from "@/lib/api-helpers";
import { getXClientForUser } from "@/lib/auth";
import { StreamingService } from "@/lib/x-api/streaming";
import { prisma } from "@/lib/db";

// Get current stream rules
export async function GET(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const streamingService = new StreamingService(client);
    const rules = await streamingService.getRules();
    return successResponse(rules);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get rules";
    return errorResponse(message, 500);
  }
}

// Add stream rules
export async function POST(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const { rules } = await request.json();
    if (!rules || !Array.isArray(rules)) {
      return errorResponse("rules array is required");
    }

    const streamingService = new StreamingService(client);
    const result = await streamingService.addRules(rules);

    // Save rules to database
    for (const rule of rules) {
      await prisma.streamRule.create({
        data: {
          value: rule.value,
          tag: rule.tag,
          userId: user.id,
        },
      });
    }

    await logActivity(user.id, "add_stream_rules", `${rules.length} rules added`);
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to add rules";
    return errorResponse(message, 500);
  }
}

// Delete stream rules
export async function DELETE(request: Request) {
  const { user, error } = await authenticateRequest(request);
  if (!user) return errorResponse(error!, 401);

  const client = await getXClientForUser(user.id);
  if (!client) return errorResponse("X API credentials not configured", 400);

  try {
    const { ruleIds } = await request.json();

    const streamingService = new StreamingService(client);
    let result;

    if (ruleIds && Array.isArray(ruleIds)) {
      result = await streamingService.deleteRules(ruleIds);
    } else {
      result = await streamingService.deleteAllRules();
    }

    await logActivity(user.id, "delete_stream_rules");
    return successResponse(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete rules";
    return errorResponse(message, 500);
  }
}
