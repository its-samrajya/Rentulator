import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";
import NepaliDate from "nepali-datetime";
import {
  getCurrentNepaliYearMonth,
  getNepaliMonthDateRange,
} from "@/utils/nepaliDate";

export const getInvoices = async () => {
  await requireAdmin();
  const invoices = await prisma.invoice.findMany({
    include: {
      tenant: {
        include: {
          occupancies: {
            where: { moveOutDate: null },
            include: {
              room: true,
            },
          },
        },
      },
      payments: true,
    },
  });
  return invoices;
};

export const getAttentionInvoices = async () => {
  await requireAdmin();
  return await prisma.invoice.findMany({
    where: { status: { in: ["PENDING", "PARTIAL"] } },
    orderBy: { dueDate: "asc" },
    include: {
      tenant: { select: { name: true } },
      payments: { select: { amount: true } },
    },
  });
};

export const getInvoicesByFilter = async (
  nepaliYear: number,
  nepaliMonth: number,
) => {
  await requireAdmin();
  const { start, end } = getNepaliMonthDateRange(nepaliYear, nepaliMonth);
  const invoices = await prisma.invoice.findMany({
    where: {
      electricBill: {
        some: {
          toDate: {
            gte: start,
            lt: end,
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      tenant: {
        include: {
          occupancies: {
            where: { moveOutDate: null },
            include: {
              room: true,
            },
          },
        },
      },
      payments: true,
      electricBill: {
        include: {
          electricMeter: true,
        },
      },
    },
  });
  return invoices;
};

export const getInvoiceFilterYears = async (): Promise<number[]> => {
  await requireAdmin();
  const currentYear = getCurrentNepaliYearMonth().year;
  const minBill = await prisma.electricBill.aggregate({
    _min: { toDate: true },
  });
  if (!minBill._min.toDate) {
    return [currentYear];
  }
  const minYear = new NepaliDate(minBill._min.toDate).getYear();
  const years: number[] = [];
  for (let year = currentYear; year >= Math.min(minYear, currentYear); year--) {
    years.push(year);
  }
  return years;
};

export const getUnpaidInvoicesByTenantId = async (tenantId: string) => {
  const unpaidInvoices = await prisma.invoice.findMany({
    where: {
      tenantId,
      status: { in: ["PENDING", "PARTIAL"] },
    },
    include: {
      payments: { select: { amount: true } },
      electricBill: {
        include: {
          electricMeter: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return unpaidInvoices;
};
export const getSkippedUnpaidInvoicesByTenantId = async (tenantId: string) => {
  const unpaidInvoices = await prisma.invoice.findMany({
    where: {
      tenantId,
      status: { in: ["PENDING", "PARTIAL"] },
    },
    include: {
      payments: { select: { amount: true } },
      electricBill: {
        include: {
          electricMeter: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip: 1,
  });
  return unpaidInvoices;
};

export const getPaidInvoicesByTenantId = async (tenantId: string) => {
  const paidInvoices = await prisma.invoice.findMany({
    where: { tenantId, status: "PAID" },
    include: {
      electricBill: {
        include: {
          electricMeter: true,
        },
      },
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return paidInvoices;
};

export const getPendingInvoicesForPayment = async () => {
  await requireAdmin();
  const invoice = await prisma.invoice.findMany({
    where: { status: { in: ["PENDING", "PARTIAL"] } },
    include: { tenant: true, payments: true },
    orderBy: { dueDate: "asc" },
  });

  return invoice.map((invoice) => {
    const paid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
    return {
      id: invoice.id,
      tenantName: invoice.tenant.name,
      remaining: invoice.totalAmount - paid,
    };
  });
};
