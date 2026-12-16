"use server";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const updateSettings = async (data: {
  electricRate: number;
  dueDate: number;
}) => {
  const { electricRate, dueDate } = data;
  if (!Number.isInteger(electricRate) || electricRate <= 0) {
    return { success: false, message: "Invalid rate" };
  }
  if (!Number.isInteger(dueDate) || dueDate < 1 || dueDate > 30) {
    return { success: false, message: "Invalid date" };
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

  return { success: true, message: "Settings saved" };
};
