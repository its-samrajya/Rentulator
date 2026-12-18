"use server";
import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import prisma from "@/lib/prisma";
import { ActionResult, fail, okMessage } from "@/lib/result";
import { revalidatePath } from "next/cache";

export const updateSettings = async (data: {
  electricRate: number;
  dueDate: number;
}): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const { electricRate, dueDate } = data;
    if (!Number.isInteger(electricRate) || electricRate <= 0) {
      return fail("Invalid rate");
    }
    if (!Number.isInteger(dueDate) || dueDate < 1 || dueDate > 30) {
      return fail("Invalid date");
    }

    const existingSettings = await prisma.setting.findFirst();

    if (existingSettings) {
      await prisma.setting.update({
        where: { id: existingSettings.id },
        data: {
          electricRate,
          dueDate,
        },
      });
    } else {
      await prisma.setting.create({
        data: { electricRate, dueDate },
      });
    }

    revalidatePath("/admin/settings");

    return okMessage("Settings saved");
  } catch (error) {
    return handleError(error);
  }
};
