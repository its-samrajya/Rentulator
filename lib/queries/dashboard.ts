import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";
import {
  getCurrentNepaliYearMonth,
  getNepaliMonthDateRange,
} from "@/utils/nepaliDate";

// to calculate total amount (expected) that will be receiving in the month for admin dashboard
export const getTotalExpectedCurrentMonth = async () => {
  await requireAdmin();
  const { year, month } = getCurrentNepaliYearMonth();
  const { start, end } = getNepaliMonthDateRange(year, month);

  const invoices = await prisma.invoice.findMany({
    where: {
      dueDate: {
        gte: start,
        lt: end,
      },
    },
    select: { totalAmount: true, status: true },
  });
  return invoices;
};

// to calulate total collected amount for admin dashboard
export const getAllPaidInvoices = async () => {
  await requireAdmin();
  const { year, month } = getCurrentNepaliYearMonth();
  const { start, end } = getNepaliMonthDateRange(year, month);

  // const paidInvoices = await prisma.invoice.findMany({
  //   where: {
  //     status: "PAID",
  //     dueDate: {
  //       gte: startDate,
  //       lte: endDate,
  //     },
  //   },
  //   select: { totalAmount: true },
  // });
  const result = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: {
      paidAt: {
        gte: start,
        lt: end,
      },
    },
  });
  return result._sum.amount ?? 0;
};

//totalpendinginvoicesCount for stats.tsx
export const getTotalPendingInvoicesForStats = async () => {
  await requireAdmin();
  const invoices = await prisma.invoice.findMany({
    where: { status: { in: ["PENDING", "PARTIAL"] } },
    include: { payments: true },
  });
  return invoices.reduce((total, invoice) => {
    const paid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
    return total + (invoice.totalAmount - paid);
  }, 0);
};
