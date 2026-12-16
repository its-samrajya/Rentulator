import prisma from "../prisma";
import NepaliDate from "nepali-datetime";

// to calculate total amount (expected) that will be receiving in the month for admin dashboard
export const getTotalExpectedCurrentMonth = async () => {
  const today = new NepaliDate(new Date());
  const year = today.getYear();
  const month = today.getMonth();

  const startDate = new NepaliDate(year, month, 1).getDateObject();

  let nextMonth = month + 1;
  let nextYear = year;

  if (nextMonth > 12) {
    nextMonth = 1;
    nextYear++;
  }

  const endDate = new NepaliDate(nextYear, nextMonth, 1).getDateObject();

  const invoices = await prisma.invoice.findMany({
    where: {
      dueDate: {
        gte: startDate,
        lte: endDate,
      },
    },
    select: { totalAmount: true, status: true },
  });
  return invoices;
};

// to calulate total collected amount for admin dashboard
export const getAllPaidInvoices = async () => {
  const today = new NepaliDate(new Date());
  const year = today.getYear();
  const month = today.getMonth();

  const startDate = new NepaliDate(year, month, 1).getDateObject();

  let nextMonth = month + 1;
  let nextYear = year;

  if (nextMonth > 12) {
    nextMonth = 1;
    nextYear++;
  }

  const endDate = new NepaliDate(nextYear, nextMonth, 1).getDateObject();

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
        gte: startDate,
        lt: endDate,
      },
    },
  });
  return result._sum.amount ?? 0;
};

//totalpendinginvoicesCount for stats.tsx
export const getTotalPendingInvoicesForStats = async () => {
  const invoices = await prisma.invoice.findMany({
    where: { status: { in: ["PENDING", "PARTIAL"] } },
    include: { payments: true },
  });
  return invoices.reduce((total, invoice) => {
    const paid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
    return total + (invoice.totalAmount - paid);
  }, 0);
};
