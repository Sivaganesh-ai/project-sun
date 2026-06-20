import { cookies } from "next/headers";
import jwt, { JwtPayload } from "jsonwebtoken";

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";

export { AUTH_COOKIE_NAME };

export type AuthRole = "admin" | "member";

export type AuthTokenPayload = JwtPayload & {
  userId: string;
  email: string;
  role: AuthRole;
};

type SignAuthTokenPayload = {
  userId: string;
  email: string;
  role: AuthRole;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("Please define JWT_SECRET in .env.local");
  }

  return secret;
}

export function signAuthToken(payload: SignAuthTokenPayload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: "7d",
  });
}

export function verifyAuthToken(token: string) {
  try {
    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded === "string") {
      return null;
    }

    if (
      typeof decoded.userId !== "string" ||
      typeof decoded.email !== "string" ||
      (decoded.role !== "admin" && decoded.role !== "member")
    ) {
      return null;
    }

    return decoded as AuthTokenPayload;
  } catch {
    return null;
  }
}

export async function getAuthPayload() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifyAuthToken(token);
}
