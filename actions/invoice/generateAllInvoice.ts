"use server";

import prisma from "@/lib/prisma";
import { generateInvoice } from "./generateInvoice";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import { ActionResult, fail, ok } from "@/lib/result";
import { handleError } from "@/lib/auth/handleError";

interface GenerateAllResult {
  created: number;
  failed: { tenantId: string; name: string; reason: string }[];
}

export const generateAllInvoice = async (): Promise<
  ActionResult<GenerateAllResult>
> => {
  try {
    await requireAdmin();
    const tenants = await prisma.tenant.findMany({
      where: {
        occupancies: {
          some: {
            moveOutDate: null,
            room: {
              electricMeter: {
                electricBill: {
                  some: {
                    invoiceId: null,
                  },
                },
              },
            },
          },
        },
      },
    });
    if (tenants.length === 0) return fail("No pending bills to invoice");

    let created = 0;
    const failed: GenerateAllResult["failed"] = [];
    // generateInvoice returns its failures instead of throwing them
    for (const tenant of tenants) {
      const result = await generateInvoice({ tenantId: tenant.id });
      if (result.success) created += result.data.created;

      const reason = result.success
        ? result.data.problem
        : (result.message ?? "Unknown error");
      if (reason) {
        failed.push({ tenantId: tenant.id, name: tenant.name, reason });
      }
    }
    revalidatePath("/admin/invoice");
    revalidatePath("/");

    if (created === 0 && failed.length === 0) {
      return fail("No pending bills to invoice");
    }

    const createdText = `${created} ${created === 1 ? "invoice" : "invoices"} created`;
    return ok(
      { created, failed },
      failed.length === 0
        ? createdText
        : `${createdText}, ${failed.length} ${failed.length === 1 ? "needs" : "need"} attention`,
    );
  } catch (error) {
    return handleError(error);
  }
};
