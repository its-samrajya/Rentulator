import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";

export const getPaymentsByMonth = async ({
  month,
  year,
}: {
  month?: string;
  year?: string;
}) => {
  await requireAdmin();
  const now = new Date();

  const m = month !== undefined ? Number(month) : now.getMonth();
  const y = year !== undefined ? Number(year) : now.getFullYear();

  const payments = await prisma.payment.findMany({
    where: {
      paidAt: {
        gte: new Date(y, m, 1),
        lt: new Date(y, m + 1, 1),
      },
    },
    orderBy: { paidAt: "desc" },
    include: {
      invoice: {
        include: {
          tenant: {
            include: {
              occupancies: {
                where: { moveOutDate: null },
                include: { room: true },
              },
            },
          },
        },
      },
    },
  });
  return payments;
};

export const getPaymentsByTenant = async (tenantId: string) => {
  const payments = await prisma.payment.findMany({
    where: {
      invoice: {
        tenantId: tenantId,
      },
    },
  });
  return payments;
};

export const getRecentPaymentByTenant = async (tenantId: string) => {
  return prisma.payment.findMany({
    where: {
      invoice: {
        tenantId: tenantId,
      },
    },
    take: 4,
    select: {
      id: true,
      amount: true,
      paidAt: true,
      note: true,
    },
  });
};

export const getAllPayments = async () => {
  await requireAdmin();
  const payment = await prisma.payment.findMany({
    include: {
      invoice: {
        include: {
          tenant: true,
        },
      },
    },
  });
  return payment;
};

export const getRecentPayments = async (limit = 8) => {
  await requireAdmin();
  return prisma.payment.findMany({
    orderBy: { paidAt: "desc" },
    take: limit,
    select: {
      id: true,
      amount: true,
      paidAt: true,
      note: true,
      invoice: {
        select: { tenant: { select: { name: true } } },
      },
    },
  });
};

export const getPaymentReceipt = async (paymentId: string) => {
  await requireAdmin();
  const payment = await prisma.payment.findUnique({
    where: {
      id: paymentId,
    },
    include: {
      invoice: {
        include: {
          tenant: {
            include: {
              occupancies: {
                where: { moveOutDate: null },
                include: { room: true },
              },
            },
          },
        },
      },
    },
  });
  return payment;
};
