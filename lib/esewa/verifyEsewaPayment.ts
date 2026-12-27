import { PaymentStatus } from "@/app/generated/prisma/enums";
import { z } from "zod";
import prisma from "../prisma";

const callbackSchema = z.object({
  status: z.literal("COMPLETE"),
  transaction_uuid: z.string().regex(/^[a-z0-9]+-\d+-[0-9a-f-]{36}$/),
});

export async function verifyEsewaPayment(data: string): Promise<boolean> {
  const verifyBaseUrl = process.env.ESEWA_VERIFY_URL;
  const merchantCode = process.env.ESEWA_MERCHANT_CODE;
  if (!verifyBaseUrl || !merchantCode) {
    console.error(
      "[verifyEsewaPayment] FAILED: ESEWA_VERIFY_URL or ESEWA_MERCHANT_CODE is not set",
    );
    return false;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(data, "base64").toString("utf-8"));
  } catch {
    console.log("[verifyEsewaPayment] FAILED at decode");
    return false;
  }

  const callback = callbackSchema.safeParse(payload);
  if (!callback.success) {
    console.log("[verifyEsewaPayment] FAILED: invalid callback payload");
    return false;
  }

  const transactionUuid = callback.data.transaction_uuid;
  const invoiceId = transactionUuid.split("-")[0];
  console.log("[verifyEsewaPayment] recovered invoiceId:", invoiceId);

  // 1. to confirm invoice exists and isn't already paid
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
  });
  console.log("[verifyEsewaPayment] invoice lookup result:", invoice);

  if (!invoice || invoice.status === PaymentStatus.PAID) {
    console.log(
      "[verifyEsewaPayment] FAILED: invoice missing or already paid. invoice:",
      invoice,
    );
    return false;
  }

  // 2. to prevent replay — this transaction_uuid must not already be recorded
  const existing = await prisma.payment.findUnique({
    where: { esewaTransactionUuid: transactionUuid },
  });
  if (existing) {
    console.log(
      "[verifyEsewaPayment] FAILED: transaction_uuid already used:",
      transactionUuid,
      existing,
    );
    return false;
  }

  // 3. to call eSewa's status-check API to confirm authenticity
  // URLSearchParams encodes each value, so none can add an extra parameter
  const verifyUrl = new URL(verifyBaseUrl);
  verifyUrl.search = new URLSearchParams({
    product_code: merchantCode,
    total_amount: String(invoice.totalAmount),
    transaction_uuid: transactionUuid,
  }).toString();
  console.log("[verifyEsewaPayment] calling verifyUrl:", verifyUrl.href);

  const verifyResponse = await fetch(verifyUrl);
  console.log(
    "[verifyEsewaPayment] verifyResponse.status:",
    verifyResponse.status,
  );

  if (!verifyResponse.ok) {
    const text = await verifyResponse.text();
    console.log(
      "[verifyEsewaPayment] FAILED: verifyResponse not ok. body:",
      text,
    );
    return false;
  }

  const verifyResult = await verifyResponse.json();
  console.log("[verifyEsewaPayment] verifyResult:", verifyResult);

  if (
    verifyResult.status !== "COMPLETE" ||
    verifyResult.transaction_uuid !== transactionUuid ||
    verifyResult.product_code !== merchantCode // the money must have reached us
  ) {
    console.log(
      "[verifyEsewaPayment] FAILED: verifyResult mismatch:",
      verifyResult,
    );
    return false;
  }

  // 4. to confirm amount matches the invoice, not just what eSewa echoes back
  if (Number(verifyResult.total_amount) !== invoice.totalAmount) {
    console.log(
      "[verifyEsewaPayment] FAILED: amount mismatch. expected:",
      invoice.totalAmount,
      "received:",
      verifyResult.total_amount,
    );
    return false;
  }

  // 5. to record the payment and mark invoice paid
  await prisma.$transaction([
    prisma.payment.create({
      data: {
        invoiceId: invoice.id,
        amount: invoice.totalAmount,
        esewaTransactionUuid: transactionUuid,
        esewaRefId: verifyResult.ref_id ?? null,
      },
    }),
    prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: PaymentStatus.PAID },
    }),
  ]);

  console.log(
    "[verifyEsewaPayment] SUCCESS: payment recorded for invoice:",
    invoice.id,
  );
  return true;
}
