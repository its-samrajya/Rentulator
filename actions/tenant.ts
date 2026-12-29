"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { parseInput } from "@/lib/parseInput";
import {
  createTenantSchema,
  tenantIdSchema,
  updateTenantRoomsSchema,
} from "@/types/adminSchemas";
import { ActionResult, fail, okMessage } from "@/lib/result";

export const createTenant = async (input: {
  name: string;
  phone: string;
  email?: string;
  moveInDate: Date;
  roomId?: string;
}): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const data = parseInput(createTenantSchema, input);
    await prisma.tenant.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        ...(data.roomId && {
          occupancies: {
            create: {
              roomId: data.roomId,
              moveInDate: data.moveInDate,
            },
          },
        }),
      },
    });
    revalidatePath("/admin/tenants");
    return okMessage("Tenant created successfully.");
  } catch (error) {
    return handleError(error);
  }
};

export async function updateTenantRooms(
  tenantIdInput: string,
  updatedPhoneInput: string,
  roomIdsInput: string[],
  moveInDateInput: Date | null,
) {
  try {
    await requireAdmin();
    const { tenantId, updatedPhone, roomIds, moveInDate } = parseInput(
      updateTenantRoomsSchema,
      {
        tenantId: tenantIdInput,
        updatedPhone: updatedPhoneInput,
        roomIds: roomIdsInput,
        moveInDate: moveInDateInput,
      },
    );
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
      return fail("Move-in date is required when adding new rooms");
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
          return fail(
            `Room ${conflict.roomNumber} shares a meter with a room you're assigning, but belongs to a different tenant. All rooms on a shared meter must move together.`,
          );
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
    return okMessage("Tenant rooms updated");
  } catch (error) {
    return handleError(error);
  }
}

export const removeTenant = async (tenantIdInput: string) => {
  try {
    await requireAdmin();
    const tenantId = parseInput(tenantIdSchema, tenantIdInput);
    await prisma.occupancy.updateMany({
      where: { tenantId: tenantId, moveOutDate: null },
      data: {
        moveOutDate: new Date(),
      },
    });
    revalidatePath("/admin/tenants");
    return okMessage("Tenant removed from all rooms");
  } catch (error) {
    return handleError(error);
  }
};
