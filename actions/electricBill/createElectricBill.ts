"use server";

import { requireAdmin, ValidationError } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import { parseInput } from "@/lib/parseInput";
import { createElectricBillSchema } from "@/types/adminSchemas";
import prisma from "@/lib/prisma";
import { okMessage } from "@/lib/result";
import { formatNepaliDate } from "@/utils/nepaliDate";

interface Props {
  meterId: string;
  readingDate: Date;
  currentReading: number;
}

export const createElectricBill = async (input: Props) => {
  try {
    await requireAdmin();
    const { meterId, readingDate, currentReading } = parseInput(
      createElectricBillSchema,
      input,
    );
    return await prisma.$transaction(
      async (tx) => {
        // Two readings for the same meter must not be saved at the same moment
        await tx.$queryRaw`SELECT id FROM "ElectricMeter" WHERE id = ${meterId} FOR UPDATE`;

        const setting = await tx.setting.findFirst();
        if (!setting) throw new ValidationError("Settings not configured");

        // A bill made from a late reading would charge the same units twice
        const newerReading = await tx.electricReading.findFirst({
          where: { meterId, readingDate: { gte: readingDate } },
          orderBy: { readingDate: "desc" },
        });
        if (newerReading) {
          throw new ValidationError(
            `This meter already has a reading for ${formatNepaliDate(newerReading.readingDate)}. Enter a later date`,
          );
        }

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
      },
      { maxWait: 10_000, timeout: 20_000 },
    );
  } catch (error) {
    return handleError(error);
  }
};
