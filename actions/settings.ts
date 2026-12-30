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
  landlordName: string;
  landlordPhone: string;
}): Promise<ActionResult> => {
  try {
    await requireAdmin();
    const { electricRate, dueDate, landlordName, landlordPhone } = parseInput(
      updateSettingsSchema,
      input,
    );
    const data = {
      electricRate,
      dueDate,
      landlordName: landlordName || null,
      landlordPhone: landlordPhone || null,
    };

    const existingSettings = await prisma.setting.findFirst();

    if (existingSettings) {
      await prisma.setting.update({
        where: { id: existingSettings.id },
        data,
      });
    } else {
      await prisma.setting.create({ data });
    }

    revalidatePath("/admin/settings");

    return okMessage("Settings saved");
  } catch (error) {
    return handleError(error);
  }
};
