import { getInvoicesByFilter } from "@/lib/queries/invoice";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { FileText } from "lucide-react";
import InvoiceTable from "./InvoiceTable";
import { NEPALI_MONTH_NAMES } from "@/utils/nepaliDate";

interface Props {
  year: number;
  month: number;
  filter?: React.ReactNode;
}

const InvoiceList = async ({ year, month, filter }: Props) => {
  const invoices = await getInvoicesByFilter(year, month);
  const monthName = NEPALI_MONTH_NAMES[month - 1];

  return (
    <SectionCard>
      <SectionHeader
        title={`${monthName} ${year}`}
        description={`${invoices.length} ${invoices.length === 1 ? "invoice" : "invoices"}`}
        action={filter}
      />
      {invoices.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-14 text-center text-sm text-muted-foreground">
          <FileText className="size-5" aria-hidden="true" />
          <p>No invoices found for {monthName}.</p>
        </div>
      ) : (
        <InvoiceTable invoices={invoices} />
      )}
    </SectionCard>
  );
};

export default InvoiceList;
