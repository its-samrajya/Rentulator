import { z } from "zod";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores everything after this

const fitsBcrypt = (password: string) =>
  new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES;

const newPasswordRule = z
  .string()
  .min(
    MIN_PASSWORD_LENGTH,
    `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
  )
  .refine(fitsBcrypt, "Password is too long");

//for registering the tenants
export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(1, "Full name is required")
      .max(50, "Full name is too long"),
    email: z
      .email("Please enter a valid email address")
      .min(1, "Email can't be empty"),
    password: newPasswordRule,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password didn't match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z
    .email("Please enter a valid email address")
    .min(1, "Email can't be empty"),
  password: z
    .string()
    .min(1, "Password can't be empty")
    .refine(fitsBcrypt, "Password is too long"),
  code: z.optional(z.string()),
  // .refine((password) => /[a-z]/.test(password), {
  //   message: "Password should contain at least one lowerCase letter",
  // })
  // .refine((password) => /[A-Z]/.test(password), {
  //   message: "Password must contain at least one upperCase letter",
  // })
  // .refine((password) => /[0-9]/.test(password), {
  //   message: "Password must contain at least one number",
  // }),
});

export const resetSchema = z.object({
  email: z
    .email("Please enter a valid email address")
    .min(1, "Email can not be empty"),
});

export const newPasswordSchema = z
  .object({
    password: newPasswordRule,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password did not match",
    path: ["confirmPassword"],
  });
