import { NextResponse } from "next/server";
import { verifyToken } from "./auth";
import { prisma } from "./db";

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function successResponse<T>(data: T, meta?: Record<string, unknown>) {
  return NextResponse.json({ success: true, data, meta });
}

export async function authenticateRequest(request: Request) {
  const token =
    request.headers.get("authorization")?.replace("Bearer ", "") ||
    parseCookies(request.headers.get("cookie") || "").auth_token;

  if (!token) {
    return { user: null, error: "Authentication required" };
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return { user: null, error: "Invalid or expired token" };
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
  });

  if (!user) {
    return { user: null, error: "User not found" };
  }

  return { user, error: null };
}

function parseCookies(cookieHeader: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  cookieHeader.split(";").forEach((cookie) => {
    const [name, ...rest] = cookie.trim().split("=");
    if (name) cookies[name] = rest.join("=");
  });
  return cookies;
}

export async function logActivity(userId: string, action: string, details?: string) {
  await prisma.activityLog.create({
    data: { userId, action, details },
  });
}
