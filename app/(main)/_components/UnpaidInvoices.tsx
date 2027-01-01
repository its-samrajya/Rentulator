import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSkippedUnpaidInvoicesByTenantId } from "@/lib/queries/invoice";
import { LayoutList } from "lucide-react";
import { Fragment } from "react";
import { PayButton } from "./PayButton";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { InvoiceStatusBadge } from "@/components/shared/status-badge";
import { getInvoiceMeta, getInvoiceMonth, getRemaining } from "@/utils/getInvoiceUtils";
import { formatNepaliDate } from "@/utils/nepaliDate";

interface Props {
  tenantId: string;
}

const UnpaidInvoices = async ({ tenantId }: Props) => {
  const unpaidInvoices = await getSkippedUnpaidInvoicesByTenantId(tenantId);
  if (unpaidInvoices.length === 0) {
    return (
      <EmptyState
        icon={LayoutList}
        title="There are no unpaid invoices"
        className="mt-4"
      />
    );
  }
  return (
    <SectionCard className="mt-4">
      <SectionHeader
        title="Unpaid Invoices"
        description="Other invoices you still need to pay"
      />

      <div className="hidden lg:block">
        <Table>
          <TableCaption className="sr-only">
            A list of your unpaid invoices.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>
                Month
              </TableHead>
              <TableHead className="text-right">
                Total
              </TableHead>
              <TableHead className="text-right">
                Status
              </TableHead>
              <TableHead className="text-right">
                Due Date
              </TableHead>
              <TableHead className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {unpaidInvoices.map((invoice) => (
              <Fragment key={invoice.id}>
                <TableRow>
                  <TableCell className="px-4 py-4 font-medium text-foreground">
                    {getInvoiceMonth(invoice)}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-right text-sm font-medium tabular-nums">
                    Rs. {invoice.totalAmount.toLocaleString()}
                    {invoice.status === "PARTIAL" && (
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                        Rs. {getRemaining(invoice).toLocaleString()} remaining
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-right">
                    <InvoiceStatusBadge
                status={invoice.status}
                isOverdue={getInvoiceMeta(invoice).isOverdue}
              />
                  </TableCell>
                  <TableCell className="px-4 py-4 text-right text-sm text-muted-foreground">
                    {formatNepaliDate(invoice.dueDate, "MMMM YYYY")}
                  </TableCell>
                  <TableCell className="py-4 pr-5 pl-4 text-right">
                    <PayButton invoiceId={invoice.id} />
                  </TableCell>
                </TableRow>
                {invoice.electricBill.map((bill) => (
                  <TableRow
                    key={bill.id}
                    className="bg-muted/40 text-xs text-muted-foreground hover:bg-muted/40"
                  >
                    <TableCell className="py-2.5 pr-4 pl-8">
                      Meter:{" "}
                      <span className="font-mono text-foreground">
                        {bill.electricMeter?.meterNumber}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right whitespace-nowrap">
                      Prev:{" "}
                      <span className="text-foreground tabular-nums">
                        {bill.previousReading}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right whitespace-nowrap">
                      Curr:{" "}
                      <span className="text-foreground tabular-nums">
                        {bill.currentReading}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right whitespace-nowrap">
                      Units:{" "}
                      <span className="text-foreground tabular-nums">
                        {bill.unitsConsumed}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 pr-5 pl-4 text-right whitespace-nowrap">
                      Electric:{" "}
                      <span className="font-medium text-foreground tabular-nums">
                        {bill.totalAmount}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:hidden">
        {unpaidInvoices.map((invoice) => (
          <article
            key={invoice.id}
            className="flex flex-col rounded-lg border bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {getInvoiceMonth(invoice)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Due Date: {formatNepaliDate(invoice.dueDate, "MMMM YYYY")}
                </p>
              </div>
              <InvoiceStatusBadge
                status={invoice.status}
                isOverdue={getInvoiceMeta(invoice).isOverdue}
              />
            </div>

            <div className="mt-3 divide-y rounded-lg bg-muted p-3">
              {invoice.electricBill.map((bill) => (
                <div key={bill.id} className="py-2 first:pt-0 last:pb-0">
                  <p className="text-xs font-medium text-foreground">
                    Meter:{" "}
                    <span className="font-mono text-muted-foreground">
                      {bill.electricMeter?.meterNumber}
                    </span>
                  </p>
                  <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-muted-foreground">Prev:</span>
                      <span className="text-foreground tabular-nums">
                        {bill.previousReading}
                      </span>
                    </span>
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-muted-foreground">Curr:</span>
                      <span className="text-foreground tabular-nums">
                        {bill.currentReading}
                      </span>
                    </span>
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-muted-foreground">Units:</span>
                      <span className="text-foreground tabular-nums">
                        {bill.unitsConsumed}
                      </span>
                    </span>
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-muted-foreground">Electric:</span>
                      <span className="text-foreground tabular-nums">
                        {bill.totalAmount}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-lg font-semibold tracking-[-0.02em] tabular-nums">
                  Rs. {invoice.totalAmount.toLocaleString()}
                </p>
                {invoice.status === "PARTIAL" && (
                  <p className="text-xs text-muted-foreground">
                    Rs. {getRemaining(invoice).toLocaleString()} remaining
                  </p>
                )}
              </div>
              <PayButton invoiceId={invoice.id} />
            </div>
          </article>
        ))}
      </div>
    </SectionCard>
  );
};

export default UnpaidInvoices;
