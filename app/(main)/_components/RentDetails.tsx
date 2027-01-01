"use client";
import { createEsewaCheckoutSession } from "@/actions/esewa/checkout";
import { Button } from "@/components/ui/button";
import { submitToEsewa } from "@/lib/esewa/submitToEsewa";
import { TenantWithRooms, unpaidInvoicesType } from "@/lib/types";
import {
  getInvoiceMonth,
  getPaidAmount,
  getRemaining,
} from "@/utils/getInvoiceUtils";
import { formatNepaliDate } from "@/utils/nepaliDate";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import RecentPayments from "./RecentPayments";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";

const getInitials = (name: string) => {
  const words = name.split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => Array.from(word)[0].toUpperCase()).join("");
};

interface Props {
  unpaidInvoices: unpaidInvoicesType;
  tenant: TenantWithRooms;
  payments: {
    id: string;
    amount: number;
    paidAt: Date;
    note: string | null;
  }[];
  landlord: { name: string; phone: string } | null;
}

const RentDetails = ({ unpaidInvoices, tenant, payments, landlord }: Props) => {
  const [isPaying, setIsPaying] = useState(false);

  const latestInvoice = unpaidInvoices.at(0);
  const alreadyPaid = latestInvoice ? getPaidAmount(latestInvoice) : 0;

  const totalRent = tenant.occupancies.reduce(
    (sum, occupancy) => sum + occupancy.room.price,
    0,
  );

  const handlePay = async () => {
    if (!latestInvoice) return;
    setIsPaying(true);

    try {
      const result = await createEsewaCheckoutSession(latestInvoice.id);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(
        "Payment Initiated. Redirecting to eSewa payment gateway...",
      );
      submitToEsewa(result.data.amount, result.data.esewaConfig);
    } catch (error) {
      console.log("Payment error", error);
      toast.error("Payment Error");
    } finally {
      setIsPaying(false);
    }
  };

  const rowClass = "flex items-baseline justify-between gap-4 py-3 text-sm";

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
      <SectionCard>
        <SectionHeader
          title="Current Month Rent Details"
          description={
            latestInvoice ? `Month: ${getInvoiceMonth(latestInvoice)}` : undefined
          }
        />

        <div className="px-4 py-2 sm:px-6">
          <dl className="divide-y">
            <div className={rowClass}>
              <dt className="text-muted-foreground">Room Amount</dt>
              <dd className="font-medium tabular-nums">
                Rs. {totalRent.toLocaleString()}
              </dd>
            </div>

            {latestInvoice?.electricBill.map((bill) => (
              <div key={bill.id} className="py-3">
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <dt className="min-w-0 text-muted-foreground">
                    Electricity · Meter{" "}
                    <span className="font-mono text-[13px] break-all">
                      {bill.electricMeter?.meterNumber}
                    </span>
                  </dt>
                  <dd className="shrink-0 font-medium tabular-nums">
                    Rs. {bill.totalAmount.toLocaleString()}
                  </dd>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-muted p-3 sm:grid-cols-4">
                  {[
                    { label: "Previous Reading", value: bill.previousReading },
                    { label: "Current Reading", value: bill.currentReading },
                    { label: "Unit Consumed", value: bill.unitsConsumed },
                    { label: "Rate Per Unit", value: `Rs. ${bill.ratePerUnit}` },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="mt-0.5 text-sm font-medium tabular-nums">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {latestInvoice && (
              <>
                <div className={rowClass}>
                  <dt className="font-medium">Total Amount</dt>
                  <dd className="text-base font-semibold tabular-nums">
                    Rs. {latestInvoice.totalAmount.toLocaleString()}
                  </dd>
                </div>
                {alreadyPaid > 0 && (
                  <div className={rowClass}>
                    <dt className="text-muted-foreground">Already Paid</dt>
                    <dd className="font-medium tabular-nums">
                      Rs. {alreadyPaid.toLocaleString()}
                    </dd>
                  </div>
                )}
                <div className={rowClass}>
                  <dt className="text-muted-foreground">Due Date</dt>
                  <dd className="font-medium tabular-nums">
                    {latestInvoice.dueDate
                      ? formatNepaliDate(latestInvoice.dueDate)
                      : "—"}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </div>

        {latestInvoice ? (
          <div className="flex flex-col gap-4 border-t bg-muted/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">
                Recent balance to be paid
              </p>
              <p className="mt-0.5 text-2xl font-semibold tracking-[-0.04em] tabular-nums">
                Rs. {getRemaining(latestInvoice).toLocaleString()}
              </p>
            </div>
            <Button
              onClick={handlePay}
              size="lg"
              className="h-11 w-full px-8 sm:w-auto"
              disabled={isPaying}
            >
              {isPaying ? "Redirecting..." : "Pay now"}
            </Button>
          </div>
        ) : (
          <div className="border-t px-4 py-10 text-center sm:px-6">
            <p className="text-sm font-medium">No unpaid invoice right now</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              Your electricity bill and total will appear here once your
              landlord generates this month&apos;s invoice.
            </p>
          </div>
        )}
      </SectionCard>

      {/* Right column: Landlord Contact + Recent Payments stacked */}
      <div className="grid min-w-0 gap-4">
        {landlord && (
          <SectionCard>
            <SectionHeader title="Landlord Contact" />
            <div className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-muted text-sm font-medium">
                  {getInitials(landlord.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {landlord.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground tabular-nums">
                    +977 {landlord.phone}
                  </p>
                </div>
              </div>
              <Button variant="outline" asChild className="mt-4 h-10 w-full">
                <Link
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://wa.me/977${landlord.phone}`}
                >
                  Message on Whatsapp
                </Link>
              </Button>
            </div>
          </SectionCard>
        )}

        <RecentPayments payments={payments} />
      </div>
    </div>
  );
};

export default RentDetails;
