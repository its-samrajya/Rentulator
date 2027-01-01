import { InvoiceStatusBadge } from "@/components/shared/status-badge";
import { TenantWithRooms, unpaidInvoicesType } from "@/lib/types";
import { getInvoiceMeta } from "@/utils/getInvoiceUtils";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { Session } from "next-auth";

type Props = {
  session: Session | null;
  tenant: TenantWithRooms;
  unpaidInvoices: unpaidInvoicesType;
  totalPendingAmount: number;
};

const Info = ({
  session,
  tenant,
  unpaidInvoices,
  totalPendingAmount,
}: Props) => {
  const hasPending = unpaidInvoices.length > 0;
  const isOverdue = unpaidInvoices.some(
    (invoice) => getInvoiceMeta(invoice).isOverdue,
  );
  const earliestDueDate = hasPending
    ? new Date(
        Math.min(
          ...unpaidInvoices.map((invoice) =>
            new Date(invoice.dueDate).getTime(),
          ),
        ),
      )
    : null;

  const floors = Array.from(
    new Set(tenant.occupancies.map((occupancy) => occupancy.room.floor)),
  ).join(", ");
  const rooms = tenant.occupancies
    .map((occupancy) => occupancy.room.roomNumber)
    .join(", ");

  const details = [
    {
      label: "Due date",
      value: earliestDueDate ? formatNepaliDate(earliestDueDate) : "—",
    },
    { label: "Room", value: rooms || "—" },
    { label: "Floor", value: floors || "—" },
  ];

  return (
    <section>
      <p className="eyebrow mb-2">Home</p>
      <h1 className="text-2xl leading-8 font-semibold tracking-[-0.04em] text-balance sm:text-[32px] sm:leading-10">
        Welcome {session?.user?.name?.split(" ")[0]}
      </h1>

      <div className="mt-6 grid overflow-hidden rounded-xl border bg-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground">Total amount due</p>
            <InvoiceStatusBadge
              status={hasPending ? "PENDING" : "PAID"}
              isOverdue={isOverdue}
            />
          </div>
          <p className="mt-2 text-4xl font-semibold tracking-[-0.05em] tabular-nums sm:text-5xl">
            <span className="mr-1.5 text-xl font-medium tracking-normal text-muted-foreground">
              Rs.
            </span>
            {totalPendingAmount.toLocaleString()}
          </p>
        </div>
        <dl className="grid grid-cols-3 divide-x border-t lg:border-t-0 lg:border-l">
          {details.map(({ label, value }) => (
            <div
              key={label}
              className="flex min-w-0 flex-col justify-center px-3 py-4 sm:px-6"
            >
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-sm font-medium break-words tabular-nums sm:text-base">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Info;
