import { requireAdmin, requireAuth } from "../auth/guards";
import prisma from "../prisma";

export const getSettings = async () => {
  await requireAdmin();
  return await prisma.setting.findFirst();
};

export const getLandlordContact = async () => {
  await requireAuth();
  const setting = await prisma.setting.findFirst({
    select: { landlordName: true, landlordPhone: true },
  });
  if (!setting?.landlordName || !setting.landlordPhone) return null;
  return { name: setting.landlordName, phone: setting.landlordPhone };
};
