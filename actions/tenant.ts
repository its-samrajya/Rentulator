"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";

export const createTenant = async (data: {
  name: string;
  phone: string;
  email?: string;
  moveInDate: Date;
  roomId?: string;
}) => {
  const tenant = await prisma.tenant.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      occupancies: data.roomId
        ? {
            create: {
              roomId: data.roomId,
              moveInDate: data.moveInDate,
            },
          }
        : undefined,
    },
  });
  revalidatePath("/admin/tenants");
  return tenant;
};

export async function updateTenantRooms(
  tenantId: string,
  updatedPhone: string,
  roomIds: string[],
  moveInDate: Date | null,
) {
  try {
    const currentOccupancies = await prisma.occupancy.findMany({
      where: { tenantId, moveOutDate: null },
      select: { id: true, roomId: true },
    });
    const currentRoomIds = currentOccupancies.map((o) => o.roomId);

    const roomsToRemove = currentOccupancies.filter(
      (o) => !roomIds.includes(o.roomId),
    );
    const roomIdsToAdd = roomIds.filter((id) => !currentRoomIds.includes(id));

    if (roomIdsToAdd.length > 0 && !moveInDate) {
      return {
        success: false,
        message: "Move-in date is required when adding new rooms",
      };
    }

    if (roomIdsToAdd.length > 0) {
      const newRooms = await prisma.room.findMany({
        where: { id: { in: roomIdsToAdd } },
        select: { id: true, meterId: true },
      });
      const meterIds = [...new Set(newRooms.map((r) => r.meterId))];

      const siblingRooms = await prisma.room.findMany({
        where: { meterId: { in: meterIds } },
        include: {
          occupancies: {
            where: { moveOutDate: null },
            select: { tenantId: true, roomId: true },
          },
        },
      });

      for (const meterId of meterIds) {
        const roomsOnMeter = siblingRooms.filter((r) => r.meterId === meterId);
        const conflict = roomsOnMeter.find((room) =>
          room.occupancies.some(
            (o) => o.tenantId !== tenantId && !roomIds.includes(room.id),
          ),
        );
        if (conflict) {
          return {
            success: false,
            message: `Room ${conflict.roomNumber} shares a meter with a room you're assigning, but belongs to a different tenant. All rooms on a shared meter must move together.`,
          };
        }
      }
    }

    await prisma.$transaction([
      prisma.tenant.update({
        where: { id: tenantId },
        data: { phone: updatedPhone },
      }),
      ...roomsToRemove.map((o) =>
        prisma.occupancy.update({
          where: { id: o.id },
          data: { moveOutDate: new Date() },
        }),
      ),
      ...roomIdsToAdd.map((roomId) =>
        prisma.occupancy.create({
          data: {
            tenantId,
            roomId,
            moveInDate: moveInDate as Date,
          },
        }),
      ),
    ]);

    revalidatePath("/admin/tenants");
    return { success: true, message: "Tenant rooms updated" };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Failed to update tenant rooms" };
  }
}

export const removeTenant = async (tenantId: string) => {
  try {
    await prisma.occupancy.updateMany({
      where: { tenantId: tenantId, moveOutDate: null },
      data: {
        moveOutDate: new Date(),
      },
    });
    revalidatePath("/admin/tenants");
    return { success: true, message: "Tenant removed from all rooms" };
  } catch (error) {
    console.log("Remove tenant occupancy error: ", error);
    return { success: false, message: "Failed to remove Tenant" };
  }
};
