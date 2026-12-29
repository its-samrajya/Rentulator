import "server-only";
import { cache } from "react";
import { auth } from "@/auth";

// Shares one user lookup between all the checks of a single page load
const getSession = cache(() => auth());

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
    this.name = "ForbiddenError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export async function requireAuth() {
  const session = await getSession();

  if (!session?.user) {
    throw new UnauthorizedError();
  }

  return session.user;
}

export async function requireAdmin() {
  const user = await requireAuth();

  if (user.role !== "ADMIN") {
    throw new ForbiddenError();
  }

  return user;
}
