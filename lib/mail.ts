import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// Resend's test sender delivers only to the Resend account's own email
const DEFAULT_SENDER = "onboarding@resend.dev";

type EmailContent = { to: string; subject: string; html: string };

function buildLink(path: string, token: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
  if (!baseUrl || !URL.canParse(baseUrl)) {
    throw new Error("NEXT_PUBLIC_BASE_URL is missing or not a valid address");
  }

  const link = new URL(path, baseUrl);
  if (process.env.NODE_ENV === "production" && link.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_BASE_URL must use https in production");
  }
  link.searchParams.set("token", token);
  return link.toString();
}

async function sendEmail(
  type: string,
  createContent: () => EmailContent,
): Promise<boolean> {
  try {
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || DEFAULT_SENDER,
      ...createContent(),
    });
    if (!error) return true;
    console.error(
      `Could not send ${type} email: ${error.name}: ${error.message}`,
    );
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown error";
    console.error(`Could not send ${type} email: ${reason}`);
  }
  return false;
}

export const sendVerificationEmail = (email: string, token: string) =>
  sendEmail("verification", () => ({
    to: email,
    subject: "Confirm your email",
    html: `<p>Click <a href="${buildLink("/new-verification", token)}">here</a> to confirm email.</p>`,
  }));

export const sendAccountExistsEmail = (email: string) =>
  sendEmail("account exists", () => ({
    to: email,
    subject: "You already have an account",
    html: `<p>Someone tried to sign up to Rentulator with this email, but it already has an account.</p>
<p>If this was you, log in instead. If you forgot your password, use "Forgot your password?" on the login page. If it wasn't you, you can ignore this email.</p>`,
  }));

export const sendPasswordResetEmail = (email: string, token: string) =>
  sendEmail("password reset", () => ({
    to: email,
    subject: "Reset your password",
    html: `<p>Click <a href="${buildLink("/new-password", token)}">here</a> to reset password.</p>`,
  }));

export const sendTwoFactorTokenEmail = (email: string, token: string) =>
  sendEmail("2FA", () => ({
    to: email,
    subject: "2FA Code",
    html: `<p>Your 2FA code: ${token}.</p>`,
  }));
