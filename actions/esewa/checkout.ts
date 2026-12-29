"use server";

import getCurrentTenant from "@/lib/auth/currentTenant";
import { requireAuth, ValidationError } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { generateEsewaSignature } from "@/lib/esewa/generateEsewaSignature";
import prisma from "@/lib/prisma";
import { ok } from "@/lib/result";
import { getRemaining } from "@/utils/getInvoiceUtils";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

const invoiceIdSchema = z.string().min(1);

function validateEnvironmentVariables() {
  const requiredEnvVars = [
    "NEXT_PUBLIC_BASE_URL",
    "ESEWA_MERCHANT_CODE",
    "ESEWA_SECRET_KEY",
  ];
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Missing environment variable: ${envVar}`);
    }
  }
}

async function getPayableInvoice(invoiceId: string) {
  const parsedId = invoiceIdSchema.safeParse(invoiceId);
  if (!parsedId.success) throw new ValidationError("Invoice not found.");

  const tenant = await getCurrentTenant();
  if (!tenant) throw new ValidationError("Invoice not found.");

  const invoice = await prisma.invoice.findFirst({
    where: { id: parsedId.data, tenantId: tenant.id },
    select: {
      id: true,
      totalAmount: true,
      status: true,
      payments: { select: { amount: true } },
    },
  });
  if (!invoice) throw new ValidationError("Invoice not found.");

  const remaining = getRemaining(invoice);
  if (invoice.status === "PAID" || remaining === 0) {
    throw new ValidationError("This invoice is already paid.");
  }

  return { id: invoice.id, remaining };
}

export async function createEsewaCheckoutSession(invoiceId: string) {
  try {
    await requireAuth();
    validateEnvironmentVariables();

    const invoice = await getPayableInvoice(invoiceId);
    const amount = invoice.remaining.toString();
    const transactionUuid = `${invoice.id}-${Date.now()}-${uuidv4()}`;

    const esewaConfig = {
      product_delivery_charge: "0",
      product_service_charge: "0",
      product_code: process.env.ESEWA_MERCHANT_CODE!,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success`,
      failure_url: `${process.env.NEXT_PUBLIC_BASE_URL}`,
      tax_amount: "0",
      total_amount: amount,
      transaction_uuid: transactionUuid,
    };

    const signatureString = `total_amount=${esewaConfig.total_amount},transaction_uuid=${esewaConfig.transaction_uuid},product_code=${esewaConfig.product_code}`;

    const esewaSignature = generateEsewaSignature(
      process.env.ESEWA_SECRET_KEY!,
      signatureString,
    );

    await prisma.paymentIntent.create({
      data: {
        transactionUuid,
        invoiceId: invoice.id,
        amount: invoice.remaining,
      },
    });

    return ok({ amount, esewaConfig: { ...esewaConfig, esewaSignature } });
  } catch (error) {
    return handleError(error);
  }
}
