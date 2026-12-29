"use server";

import {
  getClientIp,
  limitResetRequest,
  tooManyAttempts,
} from "@/lib/auth/rateLimit";
import { sendPasswordResetEmail } from "@/lib/mail";
import { generatePasswordResetToken } from "@/lib/token";
import { resetSchema } from "@/types/authTypes";
import { getUserByEmail } from "@/utils/authUtils";
import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";

type resetProps = z.infer<typeof resetSchema>;
type ResetResponse =
  | { success: false; error: string }
  | { success: true; message: string };
const resetAction = async (values: resetProps): Promise<ResetResponse> => {
  const validatedFields = resetSchema.safeParse(values);
  if (!validatedFields.success)
    return { success: false, error: "Please provide a valid email address" };
  const email = validatedFields.data.email.toLowerCase();

  const waitSeconds = await limitResetRequest(
    email,
    getClientIp(await headers()),
  );
  if (waitSeconds > 0)
    return { success: false, error: tooManyAttempts(waitSeconds) };

  after(async () => {
    const existingUser = await getUserByEmail(email);
    if (!existingUser) return;

    const passwordResetToken = await generatePasswordResetToken(email);
    await sendPasswordResetEmail(
      passwordResetToken.email,
      passwordResetToken.token,
    );
  });

  return {
    success: true,
    message: "If an account exists for this email, we sent a reset link to it.",
  };
};
export default resetAction;
