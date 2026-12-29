import {
  formatNepaliDate,
  getNepaliDueDate,
  getNepaliMonthDateRange,
  getNepaliYearMonth,
} from "@/utils/nepaliDate";

interface PlanInput {
  dueDay: number;
  // Rooms the tenant lives in now
  occupancies: {
    moveInDate: Date;
    room: {
      price: number;
      electricMeter: { id: string; meterNumber: string };
    };
  }[];
  unbilledBills: {
    id: string;
    meterId: string;
    toDate: Date;
    totalAmount: number;
  }[];
  lastReadingByMeter: Map<string, Date>;
  // Months this tenant already has an invoice for, such as "2083-09"
  invoicedMonths: Set<string>;
}

export interface PlannedInvoice {
  billingMonth: string;
  dueDate: Date;
  totalAmount: number;
  billIds: string[];
}

export const getBillingMonth = (date: Date) => {
  const { year, month } = getNepaliYearMonth(date);
  return `${year}-${String(month).padStart(2, "0")}`;
};

// Decides which invoices to create: one per month, each with that month's rent
export const planInvoices = ({
  dueDay,
  occupancies,
  unbilledBills,
  lastReadingByMeter,
  invoicedMonths,
}: PlanInput): { invoices: PlannedInvoice[]; problem: string | null } => {
  // Bills from before the tenant moved in belong to someone else
  const bills = unbilledBills
    .filter((bill) =>
      occupancies.some(
        ({ moveInDate, room }) =>
          room.electricMeter.id === bill.meterId && moveInDate < bill.toDate,
      ),
    )
    .sort((a, b) => a.toDate.getTime() - b.toDate.getTime());

  const billsByMonth = new Map<string, typeof bills>();
  for (const bill of bills) {
    const key = getBillingMonth(bill.toDate);
    billsByMonth.set(key, [...(billsByMonth.get(key) ?? []), bill]);
  }

  const invoices: PlannedInvoice[] = [];
  // Bills of an already invoiced month wait for the next invoice, without rent
  let carried: typeof bills = [];

  for (const [billingMonth, monthBills] of billsByMonth) {
    if (invoicedMonths.has(billingMonth)) {
      carried.push(...monthBills);
      continue;
    }

    const { year, month } = getNepaliYearMonth(monthBills[0].toDate);
    const { start, end } = getNepaliMonthDateRange(year, month);
    const monthOccupancies = occupancies.filter((o) => o.moveInDate < end);

    // A later reading also covers this month's units
    const unreadMeters = new Set(
      monthOccupancies
        .map((o) => o.room.electricMeter)
        .filter((meter) => {
          const lastReading = lastReadingByMeter.get(meter.id);
          return !lastReading || lastReading < start;
        })
        .map((meter) => meter.meterNumber),
    );
    if (unreadMeters.size > 0) {
      return {
        invoices,
        problem: `No reading for ${formatNepaliDate(start, "MMMM YYYY")} on meter ${[...unreadMeters].join(", ")}`,
      };
    }

    const invoiceBills = [...carried, ...monthBills];
    carried = [];
    const rent = monthOccupancies.reduce((sum, o) => sum + o.room.price, 0);
    const electricity = invoiceBills.reduce((sum, b) => sum + b.totalAmount, 0);

    invoices.push({
      billingMonth,
      dueDate: getNepaliDueDate(year, month, dueDay),
      totalAmount: rent + electricity,
      billIds: invoiceBills.map((bill) => bill.id),
    });
  }

  if (carried.length > 0) {
    const label = formatNepaliDate(
      carried[carried.length - 1].toDate,
      "MMMM YYYY",
    );
    return {
      invoices,
      problem: `${label} is already invoiced. The extra electric bill will be added to the next month's invoice`,
    };
  }

  return { invoices, problem: null };
};
