import crypto from "crypto";
import prisma from "../prisma";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const CLEANUP_CHANCE = 0.01;

type Limit = { key: string; max: number; windowSeconds: number };

// Keys are hashed so the table never holds emails or IP addresses
const hashKey = (key: string) =>
  crypto.createHash("sha256").update(key).digest("hex");

/**
 * Counts one attempt. Returns 0 if it is allowed, otherwise the seconds to wait.
 * Counting and reading happen in one query, so simultaneous attempts can't slip through.
 */
export async function consume({
  key,
  max,
  windowSeconds,
}: Limit): Promise<number> {
  const [row] = await prisma.$queryRaw<{ count: number; wait: number }[]>`
    INSERT INTO rate_limits AS r ("key", "count", "resetAt")
    VALUES (${hashKey(key)}, 1, now() + make_interval(secs => ${windowSeconds}::int))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN r."resetAt" <= now() THEN 1 ELSE r."count" + 1 END,
      "resetAt" = CASE WHEN r."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE r."resetAt" END
    RETURNING "count", CEIL(EXTRACT(EPOCH FROM "resetAt" - now()))::int AS "wait"`;

  if (Math.random() < CLEANUP_CHANCE) {
    await prisma.$executeRaw`DELETE FROM rate_limits WHERE "resetAt" <= now()`;
  }

  return row.count > max ? Math.max(row.wait, 1) : 0;
}

// Stops at the first limit reached, so a blocked attempt doesn't use up the later ones
async function consumeInOrder(limits: Limit[]): Promise<number> {
  for (const limit of limits) {
    const wait = await consume(limit);
    if (wait > 0) return wait;
  }
  return 0;
}

// The last address is added by the nearest proxy. Earlier ones can be faked by the visitor.
export const getClientIp = (headers: Headers) =>
  headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";

const passwordKeys = (email: string, ip: string) => ({
  ip: `password:ip:${ip}`,
  emailAndIp: `password:email-ip:${email}:${ip}`,
  email: `password:email:${email}`,
});

export function limitPasswordAttempt(email: string, ip: string) {
  const keys = passwordKeys(email, ip);
  return consumeInOrder([
    { key: keys.ip, max: 30, windowSeconds: 15 * MINUTE },
    { key: keys.emailAndIp, max: 5, windowSeconds: 15 * MINUTE },
    { key: keys.email, max: 30, windowSeconds: HOUR },
  ]);
}

export async function clearPasswordAttempts(email: string, ip: string) {
  const keys = passwordKeys(email, ip);
  await prisma.rateLimit.deleteMany({
    where: { key: { in: [hashKey(keys.emailAndIp), hashKey(keys.email)] } },
  });
}

// Gives back one attempt only. Clearing the IP count would let an attacker
// reset it by logging in to their own account.
export async function refundIpAttempt(email: string, ip: string) {
  await prisma.rateLimit.updateMany({
    where: { key: hashKey(passwordKeys(email, ip).ip), count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}

export const limitSignup = (ip: string) =>
  consume({ key: `signup:ip:${ip}`, max: 10, windowSeconds: HOUR });

export const limitResetRequest = (email: string, ip: string) =>
  consumeInOrder([
    { key: `reset:ip:${ip}`, max: 10, windowSeconds: HOUR },
    { key: `email:reset:${email}`, max: 3, windowSeconds: HOUR },
  ]);

export const limitVerificationEmail = (email: string) =>
  consume({ key: `email:verification:${email}`, max: 3, windowSeconds: HOUR });

export const limitTwoFactorEmail = (email: string) =>
  consume({ key: `email:two-factor:${email}`, max: 5, windowSeconds: HOUR });

export function tooManyAttempts(waitSeconds: number) {
  const minutes = Math.ceil(waitSeconds / MINUTE);
  return `Too many attempts. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}
