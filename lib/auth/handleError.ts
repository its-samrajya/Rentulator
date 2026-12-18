import { ActionFailure, fail } from "../result";
import {} from "../types";
import { UnauthorizedError, ForbiddenError, ValidationError } from "./guards";

export function handleError(error: unknown): ActionFailure {
  if (error instanceof UnauthorizedError) {
    return fail("Please log in to continue.");
  }
  if (error instanceof ForbiddenError) {
    return fail("You are not authorized to perform this action.");
  }
  if (error instanceof ValidationError) {
    return fail(error.message);
  }
  console.error("Server action failed:", error);
  return fail("Something went wrong. Please try again.");
}
