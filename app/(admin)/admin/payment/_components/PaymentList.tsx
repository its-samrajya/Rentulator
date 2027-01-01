import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { Printer } from "lucide-react";
import Link from "next/link";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { resolveMonthYear } from "@/utils/month";
import { getPaymentsByMonth } from "@/lib/queries/payment";

const PaymentList = async ({
  month,
  year,
  filter,
}: {
  month?: string;
  year?: string;
  filter?: React.ReactNode;
}) => {
  const payments = await getPaymentsByMonth({ month, year });

  const { m, y } = resolveMonthYear(month, year);
  const monthLabel = new Date(y, m, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <SectionCard>
      <SectionHeader
        title={`Payments · ${monthLabel}`}
        description={`${payments.length} ${payments.length === 1 ? "record" : "records"}${month || year ? " · filtered" : ""}`}
        action={filter}
      />

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                Date
              </TableHead>
              <TableHead>
                Tenant
              </TableHead>
              <TableHead>
                Floor
              </TableHead>
              <TableHead>
                Room
              </TableHead>
              <TableHead>
                Method
              </TableHead>
              <TableHead className="text-right">
                Amount (Rs.)
              </TableHead>
              <TableHead className="text-center">
                Receipt
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-muted-foreground"
                >
                  No payments recorded for this period.
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => (
                <TableRow
                  key={payment.id}

                >
                  <TableCell className="font-medium tabular-nums">
                    {formatNepaliDate(payment.paidAt)}
                  </TableCell>
                  <TableCell>
                    {payment.invoice.tenant.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {[
                      ...new Set(
                        payment.invoice.tenant.occupancies.map(
                          (occupancy) => occupancy.room.floor,
                        ),
                      ),
                    ].join(",")}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {[
                      ...new Set(
                        payment.invoice.tenant.occupancies.map(
                          (occupancy) => occupancy.room.roomNumber,
                        ),
                      ),
                    ].join(",")}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {payment.note}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {payment.amount}
                  </TableCell>
                  <TableCell className="py-2 text-center">
                    <Button
                      className="h-8 w-8 cursor-pointer"
                      size="icon"
                      variant="ghost"
                      asChild
                    >
                      <Link
                        href={`/admin/payment/receipt/${payment.id}`}
                        target="_blank"
                        aria-label="Open receipt"
                      >
                        <Printer className="size-4" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
    </SectionCard>
  );
};

export default PaymentList;
