"use server";

import { requireAdmin, ValidationError } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import prisma from "@/lib/prisma";
import { okMessage } from "@/lib/result";

interface Props {
  meterId: string;
  readingDate: Date;
  currentReading: number;
}

export const createElectricBill = async ({
  meterId,
  readingDate,
  currentReading,
}: Props) => {
  try {
    await requireAdmin();
    return await prisma.$transaction(async (tx) => {
      const setting = await tx.setting.findFirst();
      if (!setting) throw new ValidationError("Settings not configured");

      const previousReading = await tx.electricReading.findFirst({
        where: { meterId, readingDate: { lt: readingDate } },
        orderBy: { readingDate: "desc" },
      });

      await tx.electricReading.create({
        data: {
          meterId,
          readingDate,
          currentReading,
        },
      });

      if (!previousReading)
        return okMessage(
          "First reading saved bill will be generated next month",
        );

      if (currentReading < previousReading.currentReading) {
        throw new ValidationError(
          `Current reading (${currentReading}) is less than previous reading (${previousReading.currentReading})`,
        );
      }

      const unitsConsumed = currentReading - previousReading.currentReading;
      const totalElectricAmount = unitsConsumed * setting.electricRate;

      await tx.electricBill.create({
        data: {
          meterId,
          unitsConsumed,
          totalAmount: totalElectricAmount,
          previousReading: previousReading.currentReading,
          currentReading,
          ratePerUnit: setting.electricRate,
          fromDate: previousReading.readingDate,
          toDate: readingDate,
        },
      });

      return okMessage("Bill created successfully");
    });
  } catch (error) {
    return handleError(error);
  }
};
