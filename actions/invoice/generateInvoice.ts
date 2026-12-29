"use server";

import { requireAdmin, ValidationError } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { getBillingMonth, planInvoices } from "@/lib/invoice/planInvoices";
import { parseInput } from "@/lib/parseInput";
import { generateInvoiceSchema } from "@/types/adminSchemas";
import prisma from "@/lib/prisma";
import { ActionResult, ok } from "@/lib/result";

interface Props {
  tenantId: string;
}

interface GenerateInvoiceResult {
  created: number;
  // Why some bills are still waiting, if any are
  problem: string | null;
}

export const generateInvoice = async (
  input: Props,
): Promise<ActionResult<GenerateInvoiceResult>> => {
  try {
    await requireAdmin();
    const { tenantId } = parseInput(generateInvoiceSchema, input);

    const result = await prisma.$transaction(
      async (tx) => {
        // A second request waits here, then finds nothing left to bill
        await tx.$queryRaw`SELECT id FROM "Tenant" WHERE id = ${tenantId} FOR UPDATE`;

        const setting = await tx.setting.findFirst();
        if (!setting) throw new ValidationError("Settings not configured");

        const tenant = await tx.tenant.findUnique({
          where: { id: tenantId },
          include: {
            occupancies: {
              where: { moveOutDate: null },
              include: { room: { include: { electricMeter: true } } },
            },
            invoices: {
              select: {
                billingMonth: true,
                electricBill: { select: { toDate: true } },
              },
            },
          },
        });
        if (!tenant) throw new ValidationError("Tenant not found");

        const meterIds = [
          ...new Set(tenant.occupancies.map((o) => o.room.meterId)),
        ];
        const unbilledBills = await tx.electricBill.findMany({
          where: { invoiceId: null, meterId: { in: meterIds } },
        });
        const lastReadings = await tx.electricReading.groupBy({
          by: ["meterId"],
          where: { meterId: { in: meterIds } },
          _max: { readingDate: true },
        });

        const { invoices, problem } = planInvoices({
          dueDay: setting.dueDate,
          occupancies: tenant.occupancies,
          unbilledBills,
          lastReadingByMeter: new Map(
            lastReadings.flatMap(({ meterId, _max }) =>
              _max.readingDate ? [[meterId, _max.readingDate] as const] : [],
            ),
          ),
          invoicedMonths: new Set(
            tenant.invoices.flatMap((invoice) =>
              invoice.billingMonth
                ? [invoice.billingMonth]
                : invoice.electricBill.map((b) => getBillingMonth(b.toDate)),
            ),
          ),
        });

        for (const { billIds, ...data } of invoices) {
          const invoice = await tx.invoice.create({
            data: { tenantId, ...data },
          });
          const { count } = await tx.electricBill.updateMany({
            where: { id: { in: billIds }, invoiceId: null },
            data: { invoiceId: invoice.id },
          });
          if (count !== billIds.length) {
            throw new ValidationError(
              "These bills were just invoiced. Please refresh the page",
            );
          }
        }

        return { created: invoices.length, problem };
      },
      { maxWait: 10_000, timeout: 20_000 },
    );

    return ok(result);
  } catch (error) {
    return handleError(error);
  }
};
