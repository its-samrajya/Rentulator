"use client";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getInvoicesByMonthType } from "@/lib/types";
import InvoiceTableRow from "./InvoiceTableRow";

interface Props {
  invoices: getInvoicesByMonthType[];
}

const InvoiceTable = ({ invoices }: Props) => {
  return (
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            <TableHead>
              Tenant
            </TableHead>
            <TableHead>
              Month
            </TableHead>
            <TableHead className="text-right">
              Amount
            </TableHead>
            <TableHead>
              Status
            </TableHead>
            <TableHead>
              Due Date
            </TableHead>
            <TableHead className="text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <InvoiceTableRow key={invoice.id} invoice={invoice} />
          ))}
        </TableBody>
      </Table>
  );
};

export default InvoiceTable;
