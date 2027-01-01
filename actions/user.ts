"use server";
import {
  getTwoFactorConfirmationByUserId,
  getTwoFactorTokenByEmail,
  getUserByEmail,
  getVerificationTokenByToken,
} from "@/utils/authUtils";
import { loginSchema, registerSchema } from "@/types/authTypes";
import { checkCredentials } from "@/lib/auth/checkCredentials";
import {
  getClientIp,
  limitSignup,
  limitTwoFactorEmail,
  limitVerificationEmail,
  tooManyAttempts,
} from "@/lib/auth/rateLimit";
import bcrypt from "bcryptjs";
import { signIn } from "@/auth";
import { z } from "zod";
import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { after } from "next/server";
import prisma from "@/lib/prisma";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { generateTwoFactorToken, generateVerificationToken } from "@/lib/token";
import {
  sendAccountExistsEmail,
  sendTwoFactorTokenEmail,
  sendVerificationEmail,
} from "@/lib/mail";

const MAX_CODE_ATTEMPTS = 5;
const EMAIL_NOT_SENT =
  "We couldn't send the email. Please try again later.";

//registerAction
type registerProps = z.infer<typeof registerSchema>;
type registerResponse =
  | { success: true; message: string }
  | { success: false; error: string };

export const registerAction = async (
  values: registerProps,
): Promise<registerResponse> => {
  const validatedFields = registerSchema.safeParse(values);
  if (!validatedFields.success)
    return {
      success: false,
      error: "Pleae provide valid registration details",
    };
  const { fullName, email, password } = validatedFields.data;
  const safeEmail = email.toLowerCase();

  const signupWait = await limitSignup(getClientIp(await headers()));
  if (signupWait > 0)
    return { success: false, error: tooManyAttempts(signupWait) };

  const emailWait = await limitVerificationEmail(safeEmail);
  if (emailWait > 0)
    return { success: false, error: tooManyAttempts(emailWait) };

  const hashedPassword = await bcrypt.hash(password, 10);
  // Creates nothing if the email already has an account
  const { count } = await prisma.user.createMany({
    data: [{ name: fullName, email: safeEmail, password: hashedPassword }],
    skipDuplicates: true,
  });

  // Only the owner of the email learns whether the account already existed
  after(async () => {
    if (count === 0) {
      await sendAccountExistsEmail(safeEmail);
      return;
    }
    const verificationToken = await generateVerificationToken(safeEmail);
    await sendVerificationEmail(
      verificationToken.email,
      verificationToken.token,
    );
  });

  return {
    success: true,
    message:
      "Check your email to continue. If you already have an account, log in instead.",
  };
};

//loginAction
type loginProps = z.infer<typeof loginSchema>;
type LoginResponse =
  | { success: true; message: string }
  | { success: false; error: string };
export const loginAction = async (
  values: loginProps,
): Promise<LoginResponse> => {
  const validatedFields = loginSchema.safeParse(values);
  if (!validatedFields.success)
    return { success: false, error: "Please provide valid login credentials" };
  const { email, password, code } = validatedFields.data;
  const result = await checkCredentials(email, password, await headers());
  if (result.status === "limited")
    return { success: false, error: tooManyAttempts(result.waitSeconds) };
  if (result.status === "invalid" || !result.user.email)
    return {
      success: false,
      error: "Incorrect email or password. Please try again",
    };

  const existingUser = { ...result.user, email: result.user.email };

  if (!existingUser.emailVerified) {
    const emailWait = await limitVerificationEmail(existingUser.email);
    if (emailWait > 0)
      return { success: false, error: tooManyAttempts(emailWait) };

    const verificationToken = await generateVerificationToken(
      existingUser.email,
    );
    const isSent = await sendVerificationEmail(
      verificationToken.email,
      verificationToken.token,
    );
    if (!isSent) return { success: false, error: EMAIL_NOT_SENT };
    return { success: true, message: "Confirmation email sent successfully" };
  }

  if (existingUser.isTwoFactorEnabled) {
    if (code) {
      const twoFactorToken = await getTwoFactorTokenByEmail(existingUser.email);
      if (!twoFactorToken) {
        return { success: false, error: "Invalid code" };
      }
      const hasExpired = new Date(twoFactorToken.expires) < new Date();
      if (hasExpired) {
        return { success: false, error: "Code expired" };
      }

      // Counted before comparing, so simultaneous guesses can't exceed the limit
      const counted = await prisma.twoFactorToken.updateMany({
        where: { id: twoFactorToken.id, attempts: { lt: MAX_CODE_ATTEMPTS } },
        data: { attempts: { increment: 1 } },
      });
      if (counted.count === 0) {
        return { success: false, error: "Invalid code" };
      }
      if (twoFactorToken.token !== code) {
        const deleted = await prisma.twoFactorToken.deleteMany({
          where: {
            id: twoFactorToken.id,
            attempts: { gte: MAX_CODE_ATTEMPTS },
          },
        });
        return {
          success: false,
          error:
            deleted.count > 0
              ? "Too many wrong codes. Refresh the page and log in again to get a new one."
              : "Invalid code",
        };
      }

      const used = await prisma.twoFactorToken.deleteMany({
        where: { id: twoFactorToken.id },
      });
      if (used.count === 0) {
        return { success: false, error: "Invalid code" };
      }
      const existingConfirmation = await getTwoFactorConfirmationByUserId(
        existingUser.id,
      );
      if (existingConfirmation) {
        await prisma.twoFactorConfirmation.delete({
          where: { id: existingConfirmation.id },
        });
      } // so the funda is twoFactorConfirmation is create and immediately deleted after using it for verify
      await prisma.twoFactorConfirmation.create({
        data: {
          userId: existingUser.id,
        },
      });
    } else {
      const emailWait = await limitTwoFactorEmail(existingUser.email);
      if (emailWait > 0)
        return { success: false, error: tooManyAttempts(emailWait) };

      const twoFactorToken = await generateTwoFactorToken(existingUser.email);
      const isSent = await sendTwoFactorTokenEmail(
        twoFactorToken.email,
        twoFactorToken.token,
      );
      if (!isSent) return { success: false, error: EMAIL_NOT_SENT };
      //@ts-ignore
      return { twoFactor: true };
    }
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: DEFAULT_LOGIN_REDIRECT,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return {
            success: false,
            error: "Login failed. Please check your credentials",
          };
        default:
          return {
            success: false,
            error: "An unexpected error occurred. Please try again later",
          };
      }
    }
    throw error; //so when succeeds the nextjs sends the redirect and redirect is treated as the error so it is catched by the catch but it doesn't match with ifconditions so throw error helps to redirect
  }

  return { success: true, message: "You have logged in successfully" };
};

//verification-action

type verificationResponse =
  | { success: true; message: string }
  | { success: false; error: string };

export async function verificationAction(
  token: string,
): Promise<verificationResponse> {
  const existingToken = await getVerificationTokenByToken(token);
  if (!existingToken) return { success: false, error: "Token does not exist" };

  const hasExpired = new Date(existingToken.expires) < new Date();
  if (hasExpired) return { success: false, error: "Token has expired" };

  const existingUser = await getUserByEmail(existingToken.email);
  if (!existingUser) return { success: false, error: "Email does not exist" };

  const isVerified = await prisma.$transaction(
    async (tx) => {
      const used = await tx.verificationToken.deleteMany({
        where: { id: existingToken.id },
      });
      if (used.count === 0) return false;

      await tx.user.update({
        where: { id: existingUser.id },
        data: {
          emailVerified: new Date(),
          email: existingToken.email,
        },
      });
      return true;
    },
    { maxWait: 10_000, timeout: 20_000 },
  );
  if (!isVerified) return { success: false, error: "Token does not exist" };

  return { success: true, message: "Email verified" };
}
