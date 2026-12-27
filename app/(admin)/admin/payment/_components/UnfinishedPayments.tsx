import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getUnfinishedPayments } from "@/lib/queries/paymentIntent";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { Clock } from "lucide-react";
import { CheckPaymentButton } from "./CheckPaymentButton";

const headClass =
  "h-10 px-3 text-xs font-semibold uppercase tracking-wide text-slate-500";

const UnfinishedPayments = async () => {
  const attempts = await getUnfinishedPayments();
  if (attempts.length === 0) return null;

  return (
    <Card className="mb-6 border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Clock className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Unfinished eSewa payments
          </h2>
          <p className="text-xs text-slate-400">
            The tenant started paying, but the payment was never confirmed.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="border-slate-200 hover:bg-transparent">
              <TableHead className={headClass}>Date</TableHead>
              <TableHead className={headClass}>Tenant</TableHead>
              <TableHead className={`${headClass} text-right`}>
                Amount
              </TableHead>
              <TableHead className={headClass}>eSewa status</TableHead>
              <TableHead className={`${headClass} text-right`}>
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attempts.map((attempt) => (
              <TableRow
                key={attempt.id}
                className="border-slate-100 transition-colors hover:bg-slate-50/70"
              >
                <TableCell className="px-3 py-3 font-medium text-slate-900">
                  {formatNepaliDate(attempt.createdAt)}
                </TableCell>
                <TableCell className="px-3 py-3 text-slate-700">
                  {attempt.invoice.tenant.name}
                </TableCell>
                <TableCell className="px-3 py-3 text-right font-medium text-slate-900">
                  {attempt.amount}
                </TableCell>
                <TableCell className="px-3 py-3 text-slate-600">
                  {attempt.esewaStatus ?? "Not checked"}
                </TableCell>
                <TableCell className="px-3 py-3 text-right">
                  <CheckPaymentButton intentId={attempt.id} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};

export default UnfinishedPayments;
