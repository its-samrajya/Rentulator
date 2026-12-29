import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";

export const getAllRoomsWithOccupancy = async () => {
  await requireAdmin();
  return await prisma.room.findMany({
    include: {
      occupancies: {
        where: {
          moveOutDate: null,
        },
        select: { tenantId: true },
      },
    },
  });
};
