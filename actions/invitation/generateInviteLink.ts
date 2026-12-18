"use server";
import { requireAdmin } from "@/lib/auth/guards";
import { handleError } from "@/lib/auth/handleError";
import prisma from "@/lib/prisma";
import { ActionResult, ok } from "@/lib/result";
import crypto from "crypto";
import { revalidatePath } from "next/cache";
export const generateInviteLink = async (
  tenantId: string,
): Promise<ActionResult<{ link: string }>> => {
  try {
    await requireAdmin();
    const token = crypto.randomBytes(24).toString("hex");
    const expirty = new Date(Date.now() + 1000 * 60 * 60 * 24 * 3);

    await prisma.tenant.update({
      where: {
        id: tenantId,
      },
      data: {
        inviteToken: token,
        inviteTokenExpiry: expirty,
      },
    });
    revalidatePath("/admin/tenants");
    return ok(
      {
        link: `${process.env.NEXT_PUBLIC_BASE_URL}/claim/${token}`,
      },
      "Invitation link generated successfully",
    );
  } catch (error) {
    return handleError(error);
  }
};
