import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";

export const getAllRoomsCount = async () => {
  await requireAdmin();
  return await prisma.room.count();
};

export const getOccupiedRoomsCount = async () => {
  await requireAdmin();
  return await prisma.room.count({
    where: { occupancies: { some: { moveOutDate: null } } },
  });
};

export const getVacantRooms = async () => {
  await requireAdmin();
  return await prisma.room.findMany({
    where: { occupancies: { none: { moveOutDate: null } } },
    select: { id: true, roomNumber: true, floor: true },
  });
};

export const getAllRooms = async () => {
  await requireAdmin();
  return await prisma.room.findMany({
    include: {
      electricMeter: true,
      occupancies: true,
    },
    orderBy: {
      roomNumber: "asc",
    },
  });
};
