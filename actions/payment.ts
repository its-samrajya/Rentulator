"use server";

import { requireAdmin, ValidationError } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { parseInput } from "@/lib/parseInput";
import { createPaymentSchema } from "@/types/adminSchemas";
import prisma from "@/lib/prisma";
import { ActionResult, okMessage } from "@/lib/result";
import { revalidatePath } from "next/cache";

export const createPayment = async (input: {
  invoiceId: string;
  amount: number;
  note?: string;
  paidAt?: Date;
}): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const data = parseInput(createPaymentSchema, input);

    await prisma.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM invoices WHERE id = ${data.invoiceId} FOR UPDATE`;

        const invoice = await tx.invoice.findUnique({
          where: { id: data.invoiceId },
          include: { payments: true },
        });

        if (!invoice) {
          throw new ValidationError("Invoice not found");
        }

        const alreadyPaid = invoice.payments.reduce(
          (sum, payment) => sum + payment.amount,
          0,
        );

        const remainingPayment = invoice.totalAmount - alreadyPaid;

        if (remainingPayment <= 0) {
          throw new ValidationError("This invoice is already fully paid.");
        }

        if (data.amount > remainingPayment) {
          throw new ValidationError(
            `Amount exceeds remaining balance of ${remainingPayment}`,
          );
        }

        await tx.payment.create({
          data: {
            invoiceId: data.invoiceId,
            amount: data.amount,
            note: data.note ?? null,
            paidAt: data.paidAt ?? new Date(),
          },
        });

        if (alreadyPaid + data.amount >= invoice.totalAmount) {
          await tx.invoice.update({
            where: { id: data.invoiceId },
            data: { status: "PAID" },
          });
        } else {
          await tx.invoice.update({
            where: { id: data.invoiceId },
            data: { status: "PARTIAL" },
          });
        }
      },
      { maxWait: 10_000, timeout: 20_000 },
    );

    revalidatePath("/admin/payment");
    return okMessage("Payment recorded successfully");
  } catch (error) {
    return handleError(error);
  }
};
