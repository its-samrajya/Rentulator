import { requireAdmin } from "../auth/guards";
import prisma from "../prisma";

export const getSettings = async () => {
  await requireAdmin();
  return await prisma.setting.findFirst();
};
