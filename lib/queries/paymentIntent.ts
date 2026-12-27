import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";

export const getUnfinishedPayments = async () => {
  await requireAdmin();
  return prisma.paymentIntent.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      amount: true,
      esewaStatus: true,
      createdAt: true,
      invoice: { select: { tenant: { select: { name: true } } } },
    },
  });
};
