"use server";

import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { parseInput } from "@/lib/parseInput";
import { updateRoomSchema } from "@/types/adminSchemas";
import prisma from "@/lib/prisma";
import { ActionResult, okMessage } from "@/lib/result";
import { revalidatePath } from "next/cache";

export const updateRoomDetails = async (
  roomIdInput: string,
  priceInput: number,
  meterIdInput: string,
): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const { roomId, price, meterId } = parseInput(updateRoomSchema, {
      roomId: roomIdInput,
      price: priceInput,
      meterId: meterIdInput,
    });
    await prisma.room.update({
      where: { id: roomId },
      data: { price, meterId },
    });
    revalidatePath("/admin/rooms");
    return okMessage("Room updated");
  } catch (error) {
    return handleError(error);
  }
};
