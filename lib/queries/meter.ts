import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";

export const getAllMeters = async () => {
  await requireAdmin();
  const meters = await prisma.electricMeter.findMany({
    include: {
      rooms: {
        include: {
          occupancies: {
            where: { moveOutDate: null },
            include: { tenant: true },
          },
        },
      },
    },
  });
  return meters;
};

export const onlyGetAllMeters = async () => {
  await requireAdmin();
  return await prisma.electricMeter.findMany({
    select: {
      id: true,
      meterNumber: true,
      createdAt: true,
    },
    orderBy: {
      meterNumber: "asc",
    },
  });
};
