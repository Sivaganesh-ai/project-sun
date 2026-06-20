import { getAuthPayload } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export class ApiAuthError extends Error {
  status: number;

  constructor(message = "Unauthorized", status = 401) {
    super(message);
    this.name = "ApiAuthError";
    this.status = status;
  }
}

export async function requireApiUser() {
  const payload = await getAuthPayload();

  if (!payload) {
    throw new ApiAuthError();
  }

  await connectDB();

  const user = await User.findById(payload.userId).select(
    "_id name email avatar role"
  );

  if (!user) {
    throw new ApiAuthError("User account not found");
  }

  return user;
}

export function isApiAuthError(error: unknown): error is ApiAuthError {
  return error instanceof ApiAuthError;
}
