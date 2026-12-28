import bcrypt from "bcryptjs";
import { getUserByEmail } from "@/utils/authUtils";
import {
  clearPasswordAttempts,
  getClientIp,
  limitPasswordAttempt,
  refundIpAttempt,
} from "./rateLimit";

type User = NonNullable<Awaited<ReturnType<typeof getUserByEmail>>>;
type CredentialsResult =
  | { status: "valid"; user: User }
  | { status: "invalid" }
  | { status: "limited"; waitSeconds: number };

// Used by both the login form and Auth.js's own endpoint, so neither skips the limits
export async function checkCredentials(
  email: string,
  password: string,
  headers: Headers,
): Promise<CredentialsResult> {
  const safeEmail = email.toLowerCase();
  const ip = getClientIp(headers);

  const waitSeconds = await limitPasswordAttempt(safeEmail, ip);
  if (waitSeconds > 0) return { status: "limited", waitSeconds };

  const user = await getUserByEmail(safeEmail);
  if (!user?.password) return { status: "invalid" };
  if (!(await bcrypt.compare(password, user.password)))
    return { status: "invalid" };

  await clearPasswordAttempts(safeEmail, ip);
  await refundIpAttempt(safeEmail, ip);
  return { status: "valid", user };
}
