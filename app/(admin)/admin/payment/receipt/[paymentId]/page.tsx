import { getPaymentReceipt } from "@/lib/queries/payment";
import PrintButton from "../../_components/PrintButton";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { Metadata } from "next";

interface Props {
  params: Promise<{
    paymentId: string;
  }>;
}

export const metadata: Metadata = {
  title: "Receipt",
};

const ReceiptPage = async ({ params }: Props) => {
  const { paymentId } = await params;
  const payment = await getPaymentReceipt(paymentId);
  if (!payment) return (
      <p className="px-4 py-16 text-center text-muted-foreground">
        Receipt not found
      </p>
    );
  const tenant = payment.invoice.tenant;
  const rooms = tenant.occupancies.map((o) => o.room);
  return (
    <div className="mx-auto my-6 w-[calc(100%-2rem)] max-w-md rounded-xl border bg-card p-6 sm:my-10 sm:p-8 print:m-0 print:w-full print:max-w-none print:border-none print:p-0">
      <div className="mb-6 border-b pb-6">
        <p className="eyebrow mb-2">Rentulator</p>
        <h1 className="text-2xl font-semibold tracking-[-0.04em]">
          Payment Receipt
        </h1>
        <p className="mt-1 font-mono text-[13px] text-muted-foreground">
          Id: {payment.id.slice(0, 8).toUpperCase()}
        </p>
      </div>

      <div className="flex flex-col gap-3 text-sm">
        <div className="flex justify-between gap-6">
          <span className="text-muted-foreground">Tenant</span>
          <span className="text-right font-medium">{tenant.name}</span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-muted-foreground">Property</span>
          <span className="text-right font-medium">
            {rooms
              .map((room) => `Room ${room.roomNumber} — ${room.floor}`)
              .join(", ") || "—"}
          </span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-muted-foreground">Date</span>
          <span className="text-right font-medium">
            {formatNepaliDate(payment.paidAt)}
          </span>
        </div>
        <div className="flex justify-between gap-6">
          <span className="text-muted-foreground">Method</span>
          <span className="text-right font-medium">{payment.note ?? "—"}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between border-t pt-4">
          <span className="font-semibold">Amount Paid</span>
          <span className="text-xl font-semibold tabular-nums">Rs. {payment.amount}</span>
        </div>
      </div>

      <PrintButton />
    </div>
  );
};
export default ReceiptPage;
