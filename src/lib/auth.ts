import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-change-me";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded) return null;

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      email: true,
      name: true,
      plan: true,
      xApiKey: true,
      xApiSecret: true,
      xAccessToken: true,
      xAccessTokenSecret: true,
      xBearerToken: true,
      xUserId: true,
      createdAt: true,
    },
  });

  return user;
}

export async function getXClientForUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      xApiKey: true,
      xApiSecret: true,
      xAccessToken: true,
      xAccessTokenSecret: true,
      xBearerToken: true,
    },
  });

  if (!user?.xApiKey || !user?.xApiSecret || !user?.xAccessToken || !user?.xAccessTokenSecret) {
    return null;
  }

  const { createXClient } = await import("./x-api/client");
  return createXClient({
    appKey: user.xApiKey,
    appSecret: user.xApiSecret,
    accessToken: user.xAccessToken,
    accessSecret: user.xAccessTokenSecret,
    bearerToken: user.xBearerToken || undefined,
  });
}
