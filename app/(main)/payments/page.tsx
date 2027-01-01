import type { Metadata } from "next";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import getCurrentTenant from "@/lib/auth/currentTenant";
import { getPaymentsByTenant } from "@/lib/queries/payment";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { ArrowDownLeft, Receipt } from "lucide-react";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "Payments",
};

export default async function HistoryPage() {
  const tenantId = await getCurrentTenant();
  if (!tenantId)
    return (
      <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-center text-base text-muted-foreground sm:text-lg">
          You are not authorized
        </p>
      </div>
    );

  const payments = await getPaymentsByTenant(tenantId.id);
  if (!payments) {
    return (
      <PageContainer>
        <EmptyState icon={Receipt} title="No History" />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Billing"
        title="Payments"
        description="Every payment you have made"
      />

      <SectionCard>
        <div className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  Date
                </TableHead>
                <TableHead className="text-right">
                  Amount (Rs.)
                </TableHead>
                <TableHead className="text-right">
                  Method
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow
                  key={payment.id}

                >
                  <TableCell className="px-4 py-4 font-medium whitespace-nowrap">
                    {formatNepaliDate(payment.paidAt)}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-right font-medium tabular-nums">
                    {payment.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-right whitespace-normal text-muted-foreground">
                    {payment.note || "online"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:[&>article:last-child:nth-child(odd)]:col-span-2 sm:p-5 lg:hidden">
          {payments.map((payment) => (
            <article
              key={payment.id}
              className="flex flex-col rounded-lg border bg-card p-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                  <ArrowDownLeft className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {formatNepaliDate(payment.paidAt)}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    Method: {payment.note || "online"}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                  {payment.amount.toLocaleString()}
                </p>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>
    </PageContainer>
  );
}
