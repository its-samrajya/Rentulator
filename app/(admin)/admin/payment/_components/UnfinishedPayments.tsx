import { SectionCard, SectionHeader } from "@/components/shared/section-card";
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
import { CheckPaymentButton } from "./CheckPaymentButton";

const UnfinishedPayments = async () => {
  const attempts = await getUnfinishedPayments();
  if (attempts.length === 0) return null;

  return (
    <SectionCard className="mb-4">
      <SectionHeader
        title="Unfinished eSewa payments"
        description="The tenant started paying, but the payment was never confirmed."
      />

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Tenant</TableHead>
              <TableHead className="text-right">
                Amount
              </TableHead>
              <TableHead>eSewa status</TableHead>
              <TableHead className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attempts.map((attempt) => (
              <TableRow
                key={attempt.id}

              >
                <TableCell className="font-medium tabular-nums">
                  {formatNepaliDate(attempt.createdAt)}
                </TableCell>
                <TableCell>
                  {attempt.invoice.tenant.name}
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">
                  {attempt.amount}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {attempt.esewaStatus ?? "Not checked"}
                </TableCell>
                <TableCell className="py-2 text-right">
                  <CheckPaymentButton intentId={attempt.id} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
    </SectionCard>
  );
};

export default UnfinishedPayments;
