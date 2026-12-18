"use server";

import prisma from "@/lib/prisma";
import { generateInvoice } from "./generateInvoice";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import { okMessage } from "@/lib/result";
import { handleError } from "@/lib/auth/handleError";

export const generateAllInvoice = async () => {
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
    for (const tenant of tenants) {
      await generateInvoice({ tenantId: tenant.id });
    }
    revalidatePath("/admin/invoice");
    revalidatePath("/");
    return okMessage("All invoice generated successfully");
  } catch (error) {
    return handleError(error);
  }
};
