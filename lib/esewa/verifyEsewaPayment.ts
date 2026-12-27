import { z } from "zod";
import { settlePaymentIntent, SettleResult } from "./settlePaymentIntent";

const callbackSchema = z.object({
  status: z.literal("COMPLETE"),
  transaction_uuid: z.string().regex(/^[a-z0-9]+-\d+-[0-9a-f-]{36}$/),
});

export async function verifyEsewaPayment(data: string): Promise<SettleResult> {
  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(data, "base64").toString("utf-8"));
  } catch {
    return "UNKNOWN";
  }

  const callback = callbackSchema.safeParse(payload);
  if (!callback.success) return "UNKNOWN";

  return settlePaymentIntent(callback.data.transaction_uuid);
}
