import {
  CircleAlert,
  CircleCheck,
  Receipt,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { formatNepaliDate } from "@/utils/nepaliDate";
import {
  getAllPaidInvoices,
  getTotalExpectedCurrentMonth,
  getTotalPendingInvoicesForStats,
} from "@/lib/queries/dashboard";

interface DataType {
  topLabel: string;
  amount: string;
  endLabel: string;
  icon: LucideIcon;
}

const Stats = async () => {
  const invoices = await getTotalExpectedCurrentMonth();
  const total =
    invoices.length === 0
      ? 0
      : invoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);

  const totalPaidInvoicesAmount = await getAllPaidInvoices();
  // const totalPaidInvoicesAmount =
  //   paidInvoices.length === 0
  //     ? 0
  //     : paidInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  //
  const numberOfUnpaidInvoices = invoices.filter(
    (invoice) => invoice.status === "PENDING" || invoice.status === "PARTIAL",
  ).length;

  const totalPending = await getTotalPendingInvoicesForStats();

  const monthLabel = formatNepaliDate(new Date(), "MMMM YYYY");

  const data: DataType[] = [
    {
      topLabel: "Total Expected",
      amount: `Rs. ${total.toLocaleString()}`,
      endLabel: `For ${monthLabel}`,
      icon: TrendingUp,
    },
    {
      topLabel: "Collected",
      amount: `Rs. ${totalPaidInvoicesAmount.toLocaleString()}`,
      endLabel: `For ${monthLabel}`,
      icon: CircleCheck,
    },
    {
      topLabel: "Pending / Overdue",
      amount: numberOfUnpaidInvoices.toString(),
      endLabel: `For ${monthLabel}`,
      icon: CircleAlert,
    },
    {
      topLabel: "Total Outstanding",
      amount: `Rs. ${totalPending.toLocaleString()}`,
      endLabel: "Pending Invoice Amount",
      icon: Receipt,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {data.map((item) => (
        <StatCard
          key={item.topLabel}
          label={item.topLabel}
          value={item.amount}
          hint={item.endLabel}
          icon={item.icon}
        />
      ))}
    </div>
  );
};

export default Stats;
