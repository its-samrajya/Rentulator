import { z } from "zod";
import { ValidationError } from "./auth/guards";

// TypeScript types are gone at runtime, so server actions must check what they receive
export function parseInput<T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(
      result.error.issues[0]?.message ?? "Invalid input",
    );
  }
  return result.data;
}
