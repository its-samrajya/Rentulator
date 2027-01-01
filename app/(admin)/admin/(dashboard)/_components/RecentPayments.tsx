import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { getRecentPayments } from "@/lib/queries/payment";
import { formatNepaliDate } from "@/utils/nepaliDate";
import Link from "next/link";

export default async function RecentPayments() {
  const payments = await getRecentPayments();

  return (
    <SectionCard>
      <SectionHeader
        title="Recent Payments"
        description="Latest transactions from tenants"
        action={
          <Link
            href="/admin/payment"
            className="text-sm font-medium text-link hover:underline"
          >
            View all
          </Link>
        }
      />

      {payments.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">
          No recent payments to show.
        </p>
      ) : (
        <ul className="max-h-100 divide-y overflow-y-auto">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="flex items-start justify-between gap-3 px-4 py-3 sm:px-6"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {payment.invoice.tenant.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatNepaliDate(payment.paidAt)}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-medium text-success tabular-nums">
                  + {payment.amount.toLocaleString()}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {payment.note || "online"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
