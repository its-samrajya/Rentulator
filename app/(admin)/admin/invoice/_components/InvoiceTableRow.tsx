"use client";
import { Fragment, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { InvoiceStatusBadge } from "@/components/shared/status-badge";
import { TableRow, TableCell } from "@/components/ui/table";
import { ChevronDown, ChevronUp, Share2 } from "lucide-react";
import { getInvoicesByMonthType } from "@/lib/types";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { getInvoiceMeta, getRemaining } from "@/utils/getInvoiceUtils";
import { toast } from "react-toastify";

interface Props {
  invoice: getInvoicesByMonthType;
}

const InvoiceTableRow = ({ invoice }: Props) => {
  const [expanded, setExpanded] = useState(false);

  const formatAmount = (amount: number) => `Rs. ${amount.toLocaleString()}`;

  const months = useMemo(
    () =>
      invoice.electricBill.length > 0
        ? [
            ...new Set(
              invoice.electricBill.map((bill) =>
                formatNepaliDate(bill.toDate, "MMMM"),
              ),
            ),
          ].join(", ")
        : "—",
    [invoice],
  );

  const rentAmount = invoice.tenant.occupancies.reduce(
    (sum, occupancy) => sum + occupancy.room.price,
    0,
  );
  const electricityAmount = invoice.electricBill.reduce(
    (sum, bill) => sum + bill.totalAmount,
    0,
  );
  const remainingAmount = getRemaining(invoice);
  const { isOverdue } = getInvoiceMeta(invoice);

  const handleRemind = (invoice: getInvoicesByMonthType) => {
    const phone = invoice.tenant.phone;
    if (!phone) {
      toast.error("This tenant does not have a phone number");
      return;
    }

    const electricityDetails = invoice.electricBill
      .map(
        (bill) => `Your rent invoice for month ${formatNepaliDate(bill.toDate, "MMMM")}is ready.

Electricity Details:
Meter: ${bill.electricMeter?.meterNumber ?? "N\A"}
previousReading: ${bill.previousReading},
currentReading: ${bill.currentReading},
unitsConsumed: ${bill.unitsConsumed},
Rate Per Unit: ${bill.ratePerUnit},
Electric Amount Payable: ${bill.totalAmount}
`,
      )
      .join("\n");

    const message = `Hi ${invoice.tenant.name},
${electricityDetails}
Total Payable Amount: Rs. ${getRemaining(invoice)}
Due Date: ${formatNepaliDate(invoice.dueDate)}

Please make the payment by the due date. Thank you.`;

    const whatsappUrl = `https://wa.me/977${invoice.tenant.phone}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");
  };

  return (
    <Fragment>
      <TableRow
        aria-expanded={expanded}
        className="cursor-pointer"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <TableCell>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-muted text-xs font-medium">
              {invoice.tenant.name.charAt(0).toUpperCase()}
            </div>
            <span className="font-medium">
              {invoice.tenant.name}
            </span>
          </div>
        </TableCell>

        <TableCell className="text-muted-foreground tabular-nums">{months}</TableCell>

        <TableCell className="text-right font-medium tabular-nums">
          {formatAmount(invoice.totalAmount)}
        </TableCell>

        <TableCell>
          <InvoiceStatusBadge status={invoice.status} isOverdue={isOverdue} />
        </TableCell>

        <TableCell className="text-muted-foreground tabular-nums">
          {formatNepaliDate(invoice.dueDate) || "not yet"}
        </TableCell>

        <TableCell className="py-2">
          <div className="flex items-center justify-end gap-1">
            <Button
              className="cursor-pointer"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remind ${invoice.tenant.name}`}
              title="Remind"
              onClick={(event) => {
                event.stopPropagation();
                handleRemind(invoice);
              }}
            >
              <Share2 className="h-4 w-4" />
            </Button>

            <Button
              className="cursor-pointer"
              variant="ghost"
              size="icon-sm"
              aria-label={expanded ? "Collapse details" : "Expand details"}
              title={expanded ? "Collapse" : "Expand"}
              onClick={(event) => {
                event.stopPropagation();
                setExpanded((prev) => !prev);
              }}
            >
              {expanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
        </TableCell>
      </TableRow>

      {expanded && (
        <TableRow className="bg-muted/40 hover:bg-muted/40">
          <TableCell
            colSpan={7}
            className="px-4 py-5 whitespace-normal align-top sm:px-6"
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                <div>
                  <h4 className="eyebrow">
                    Invoice Details
                  </h4>
                  <dl className="mt-3 overflow-hidden rounded-lg border bg-card">
                    <div className="flex items-center justify-between border-b px-4 py-2.5 last:border-b-0">
                      <dt className="text-sm text-muted-foreground">Rent</dt>
                      <dd className="text-sm font-medium tabular-nums">
                        {formatAmount(rentAmount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-b px-4 py-2.5 last:border-b-0">
                      <dt className="text-sm text-muted-foreground">Electricity</dt>
                      <dd className="text-sm font-medium tabular-nums">
                        {formatAmount(electricityAmount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-b px-4 py-2.5 last:border-b-0">
                      <dt className="text-sm font-medium">
                        Total
                      </dt>
                      <dd className="text-sm font-semibold tabular-nums">
                        {formatAmount(invoice.totalAmount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between px-4 py-2.5">
                      <dt className="text-sm text-muted-foreground">Due Date</dt>
                      <dd className="text-sm font-medium tabular-nums">
                        {formatNepaliDate(invoice.dueDate) || "not yet"}
                      </dd>
                    </div>
                  </dl>
                </div>

                {invoice.status === "PARTIAL" && (
                  <div>
                    <h4 className="eyebrow">
                      Payment
                    </h4>
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-warning-border bg-warning-soft px-4 py-2.5">
                      <span className="text-sm text-warning">
                        Remaining Amount
                      </span>
                      <span className="text-sm font-semibold text-warning tabular-nums">
                        {formatAmount(remainingAmount)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h4 className="eyebrow">
                  Electricity
                </h4>
                <div className="mt-3 space-y-3">
                  {invoice.electricBill.map((bill) => (
                    <div
                      key={bill.id}
                      className="rounded-lg border bg-card p-4"
                    >
                      <div className="mb-3">
                        <span className="font-mono text-[13px] font-medium">
                          {bill.electricMeter?.meterNumber ?? "N/A"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                        <div className="flex justify-between">
                          <span className="text-xs text-muted-foreground">
                            Current Reading
                          </span>
                          <span className="text-xs font-medium tabular-nums">
                            {bill.currentReading}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-muted-foreground">
                            Previous Reading
                          </span>
                          <span className="text-xs font-medium tabular-nums">
                            {bill.previousReading}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-muted-foreground">
                            Units Consumed
                          </span>
                          <span className="text-xs font-medium tabular-nums">
                            {bill.unitsConsumed}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-muted-foreground">
                            Rate Per Unit
                          </span>
                          <span className="text-xs font-medium tabular-nums">
                            Rs.{bill.ratePerUnit}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t pt-3">
                        <span className="text-xs text-muted-foreground">
                          Electric Amount
                        </span>
                        <span className="text-sm font-semibold tabular-nums">
                          {formatAmount(bill.totalAmount)}
                        </span>
                      </div>
                    </div>
                  ))}

                  {invoice.electricBill.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No electricity bills attached to this invoice.
                    </p>
                  )}
                </div>
              </div>
            </div>

          </TableCell>
        </TableRow>
      )}
    </Fragment>
  );
};

export default InvoiceTableRow;
