import { cn } from "@/lib/utils";

export type StatusTone = "pending" | "paid" | "overdue" | "neutral";

const toneStyles: Record<StatusTone, string> = {
  pending: "border-warning-border bg-warning-soft text-warning",
  paid: "border-success-border bg-success-soft text-success",
  overdue: "border-danger-border bg-danger-soft text-danger",
  neutral: "border-border bg-muted text-muted-foreground",
};

export function StatusBadge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        toneStyles[tone],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full bg-current"
      />
      {children}
    </span>
  );
}

/** One wording and colour for an invoice's status, used on every page */
export function InvoiceStatusBadge({
  status,
  isOverdue = false,
}: {
  status: string;
  isOverdue?: boolean;
}) {
  if (status === "PAID") return <StatusBadge tone="paid">Paid</StatusBadge>;

  const tone = isOverdue ? "overdue" : "pending";
  if (status === "PARTIAL")
    return <StatusBadge tone={tone}>Partly paid</StatusBadge>;
  if (status === "PENDING")
    return (
      <StatusBadge tone={tone}>{isOverdue ? "Overdue" : "Pending"}</StatusBadge>
    );
  return <StatusBadge>{status}</StatusBadge>;
}
