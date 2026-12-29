import { formatNepaliDate } from "./nepaliDate";

export const getPaidAmount = (invoice: { payments: { amount: number }[] }) =>
  invoice.payments.reduce((sum, payment) => sum + payment.amount, 0);

export const getRemaining = (invoice: {
  totalAmount: number;
  payments: { amount: number }[];
}) => Math.max(invoice.totalAmount - getPaidAmount(invoice), 0);

export const getInvoiceMeta = (invoice: {
  totalAmount: number;
  dueDate: Date;
  payments: { amount: number }[];
}) => {
  const due = getRemaining(invoice);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLate = Math.floor(
    (today.getTime() - new Date(invoice.dueDate).getTime()) / 86400000,
  );
  return { due, daysLate, isOverdue: daysLate > 0 };
};

// Uses the latest bill, because an invoice can also carry an older leftover bill
export const getInvoiceMonth = (invoice: {
  electricBill: { toDate: Date }[];
}) => {
  if (invoice.electricBill.length === 0) return "—";
  const latest = Math.max(
    ...invoice.electricBill.map((bill) => new Date(bill.toDate).getTime()),
  );
  return formatNepaliDate(new Date(latest), "MMMM");
};
