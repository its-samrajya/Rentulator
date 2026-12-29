"use server";

import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { parseInput } from "@/lib/parseInput";
import { meterIdSchema, meterNumberSchema } from "@/types/adminSchemas";
import prisma from "@/lib/prisma";
import { ActionResult, fail, okMessage } from "@/lib/result";
import { revalidatePath } from "next/cache";

export const createMeter = async (
  meterNumberInput: string,
): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const meterNumber = parseInput(meterNumberSchema, meterNumberInput);
    await prisma.electricMeter.create({
      data: {
        meterNumber,
      },
    });
    revalidatePath("/admin/meters");
    return okMessage("Meter is created successfully.");
  } catch (error) {
    return handleError(error);
  }
};

export const removeMeter = async (
  meterIdInput: string,
): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const meterId = parseInput(meterIdSchema, meterIdInput);
    const roomUsingMeter = await prisma.room.findMany({
      where: { meterId },
      select: { roomNumber: true },
    });
    if (roomUsingMeter.length > 0) {
      const roomList = roomUsingMeter.map((room) => room.roomNumber).join(", ");
      return fail(
        `Can't delete this meter — it's still assigned to room(s) ${roomList}. Reassign those rooms to a different meter first.`,
      );
    }
    await prisma.electricMeter.delete({ where: { id: meterId } });
    revalidatePath("/admin/meters");
    return okMessage("Meter deleted successfully.");
  } catch (error) {
    return handleError(error);
  }
};
