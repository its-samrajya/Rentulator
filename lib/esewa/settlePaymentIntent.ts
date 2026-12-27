import "server-only";
import {
  PaymentIntentStatus,
  PaymentStatus,
} from "@/app/generated/prisma/enums";
import { z } from "zod";
import prisma from "../prisma";

const ESEWA_TIMEOUT_MS = 10_000;

// A tenant may still be on eSewa's page, so a new attempt is never failed early
const MIN_AGE_TO_FAIL_MS = 30 * 60 * 1000;
const UNPAID_STATUSES = ["CANCELED", "NOT_FOUND", "FULL_REFUND"];

const esewaAnswerSchema = z.object({
  status: z.string(),
  product_code: z.string().nullish(),
  transaction_uuid: z.string().nullish(),
  total_amount: z.coerce.number().nullish(),
  ref_id: z.string().nullish(),
});

export type SettleResult = PaymentIntentStatus | "UNKNOWN";

async function askEsewa(transactionUuid: string, amount: number) {
  const verifyBaseUrl = process.env.ESEWA_VERIFY_URL;
  const merchantCode = process.env.ESEWA_MERCHANT_CODE;
  if (!verifyBaseUrl || !merchantCode) {
    console.error(
      "[settlePaymentIntent] ESEWA_VERIFY_URL or ESEWA_MERCHANT_CODE is not set",
    );
    return null;
  }

  try {
    const url = new URL(verifyBaseUrl);
    url.search = new URLSearchParams({
      product_code: merchantCode,
      total_amount: String(amount),
      transaction_uuid: transactionUuid,
    }).toString();

    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(ESEWA_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(
        "[settlePaymentIntent] eSewa responded with",
        response.status,
      );
      return null;
    }

    const answer = esewaAnswerSchema.parse(await response.json());
    const isOurPayment =
      answer.product_code === merchantCode &&
      answer.transaction_uuid === transactionUuid &&
      answer.total_amount === amount;

    if (answer.status === "COMPLETE" && !isOurPayment) {
      console.error(
        "[settlePaymentIntent] eSewa's answer does not match attempt",
        transactionUuid,
      );
      return null;
    }
    return answer;
  } catch (error) {
    console.error("[settlePaymentIntent] eSewa check failed:", error);
    return null;
  }
}

export async function settlePaymentIntent(
  transactionUuid: string,
): Promise<SettleResult> {
  const intent = await prisma.paymentIntent.findUnique({
    where: { transactionUuid },
  });
  if (!intent) return "UNKNOWN";
  if (intent.status === PaymentIntentStatus.COMPLETED) return intent.status;

  const answer = await askEsewa(transactionUuid, intent.amount);
  if (!answer) return intent.status;

  if (answer.status !== "COMPLETE") {
    const isOldEnough =
      Date.now() - intent.createdAt.getTime() > MIN_AGE_TO_FAIL_MS;
    const status =
      isOldEnough && UNPAID_STATUSES.includes(answer.status)
        ? PaymentIntentStatus.FAILED
        : intent.status;

    // Skipped if another check completed the attempt meanwhile
    const { count } = await prisma.paymentIntent.updateMany({
      where: { id: intent.id, status: { not: PaymentIntentStatus.COMPLETED } },
      data: { status, esewaStatus: answer.status },
    });
    return count === 0 ? PaymentIntentStatus.COMPLETED : status;
  }

  await prisma.$transaction(
    async (tx) => {
      // Makes simultaneous checks wait their turn, so only one records the payment
      await tx.$queryRaw`SELECT id FROM invoices WHERE id = ${intent.invoiceId} FOR UPDATE`;

      const current = await tx.paymentIntent.findUniqueOrThrow({
        where: { id: intent.id },
      });
      if (current.status === PaymentIntentStatus.COMPLETED) return;

      await tx.payment.create({
        data: {
          invoiceId: intent.invoiceId,
          amount: intent.amount,
          esewaTransactionUuid: transactionUuid,
          esewaRefId: answer.ref_id ?? null,
        },
      });
      await tx.invoice.update({
        where: { id: intent.invoiceId },
        data: { status: PaymentStatus.PAID },
      });
      await tx.paymentIntent.update({
        where: { id: intent.id },
        data: {
          status: PaymentIntentStatus.COMPLETED,
          esewaStatus: answer.status,
          esewaRefId: answer.ref_id ?? null,
        },
      });
    },
    { maxWait: 10_000, timeout: 20_000 },
  );

  return PaymentIntentStatus.COMPLETED;
}
