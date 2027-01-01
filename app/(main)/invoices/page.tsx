import type { Metadata } from "next";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import getCurrentTenant from "@/lib/auth/currentTenant";
import { getPaidInvoicesByTenantId } from "@/lib/queries/invoice";
import { getInvoiceMonth } from "@/utils/getInvoiceUtils";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { LayoutList } from "lucide-react";
import { Fragment } from "react";
import { PageContainer } from "@/components/shared/page-container";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { InvoiceStatusBadge } from "@/components/shared/status-badge";

export const metadata: Metadata = {
  title: "Invoices",
};

const InvoicesPage = async () => {
  const tenantId = await getCurrentTenant();
  if (!tenantId)
    return (
      <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-center text-base text-muted-foreground sm:text-lg">
          You are not authorized
        </p>
      </div>
    );

  const paidInvoices = await getPaidInvoicesByTenantId(tenantId.id);

  if (paidInvoices.length === 0) {
    return (
      <PageContainer>
        <PageHeader eyebrow="Billing" title="Paid Invoices" />
        <EmptyState
          icon={LayoutList}
          title="No paid invoices yet"
          description="Invoices appear here after you have paid them in full."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Billing"
        title="Paid Invoices"
        description="Invoices you have paid in full"
      />

      <SectionCard>
        <div className="hidden lg:block">
          <Table>
            <TableCaption className="sr-only">
              A list of your paid invoices.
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
                  Paid on
                </TableHead>
                <TableHead className="text-right">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paidInvoices.map((invoice) => (
                <Fragment key={invoice.id}>
                  <TableRow>
                    <TableCell className="px-4 py-4 font-medium text-foreground">
                      {getInvoiceMonth(invoice)}
                    </TableCell>
                    <TableCell className="px-4 py-4 text-right text-sm font-semibold tabular-nums">
                      Rs. {invoice.totalAmount.toLocaleString()}
                    </TableCell>
                    <TableCell className="px-4 py-4 text-right text-sm text-muted-foreground">
                      {formatNepaliDate(invoice.payments[0]?.paidAt)}
                    </TableCell>
                    <TableCell className="px-4 py-4 text-right">
                      <InvoiceStatusBadge status={invoice.status} />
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
                    </TableRow>
                  ))}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:[&>article:last-child:nth-child(odd)]:col-span-2 sm:p-5 lg:hidden">
          {paidInvoices.map((invoice) => (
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
                    Paid on: {formatNepaliDate(invoice.payments[0]?.paidAt)}
                  </p>
                </div>
                <InvoiceStatusBadge status={invoice.status} />
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-3 rounded-lg bg-muted px-3 py-2">
                <span className="text-xs text-muted-foreground">Total</span>
                <span className="text-lg font-semibold tracking-[-0.02em] tabular-nums">
                  Rs. {invoice.totalAmount.toLocaleString()}
                </span>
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
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </SectionCard>
    </PageContainer>
  );
};

export default InvoicesPage;
