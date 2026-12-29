"use server";
import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { parseInput } from "@/lib/parseInput";
import { updateSettingsSchema } from "@/types/adminSchemas";
import prisma from "@/lib/prisma";
import { ActionResult, okMessage } from "@/lib/result";
import { revalidatePath } from "next/cache";

export const updateSettings = async (input: {
  electricRate: number;
  dueDate: number;
}): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const { electricRate, dueDate } = parseInput(updateSettingsSchema, input);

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
