"use server";

import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { settlePaymentIntent } from "@/lib/esewa/settlePaymentIntent";
import prisma from "@/lib/prisma";
import { ActionResult, fail, okMessage } from "@/lib/result";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const intentIdSchema = z.string().min(1);

export const checkEsewaPayment = async (
  intentId: string,
): Promise<ActionResult> => {
  try {
    await requireAdmin();

    const parsedId = intentIdSchema.safeParse(intentId);
    if (!parsedId.success) return fail("Payment attempt not found.");

    const intent = await prisma.paymentIntent.findUnique({
      where: { id: parsedId.data },
      select: { transactionUuid: true },
    });
    if (!intent) return fail("Payment attempt not found.");

    const status = await settlePaymentIntent(intent.transactionUuid);
    revalidatePath("/admin/payment");

    if (status === "COMPLETED") {
      return okMessage("Payment confirmed and recorded.");
    }
    if (status === "FAILED") {
      return okMessage("eSewa has no payment for this attempt.");
    }
    return fail("eSewa hasn't confirmed this payment yet. Try again later.");
  } catch (error) {
    return handleError(error);
  }
};
