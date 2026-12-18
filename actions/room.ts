"use server";

import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import prisma from "@/lib/prisma";
import { ActionResult, okMessage } from "@/lib/result";
import { revalidatePath } from "next/cache";

export const updateRoomDetails = async (
  roomId: string,
  price: number,
  meterId: string,
): Promise<ActionResult> => {
  try {
    await requireAdmin();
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
