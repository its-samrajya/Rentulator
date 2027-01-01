import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import type { Metadata } from "next";
import Filter from "./_components/InvoiceFilter";
import AddInvoiceButton from "./_components/InvoiceForm";
import { getAllMeters } from "@/lib/queries/meter";
import GenerateButton from "./_components/GenerateAllInvoiceButton";
import InvoiceList from "./_components/InvoiceList";
import { getPreviousNepaliYearMonth } from "@/utils/nepaliDate";
import { getInvoiceFilterYears } from "@/lib/queries/invoice";

interface Props {
  searchParams: Promise<{ year?: string; month?: string }>;
}

export const metadata: Metadata = {
  title: "Invoices",
};

const AdminInvoice = async ({ searchParams }: Props) => {
  const meters = await getAllMeters();
  const { year: rawYear, month: rawMonth } = await searchParams;
  const years = await getInvoiceFilterYears();
  const fallback = getPreviousNepaliYearMonth();

  const parsedYear = Number(rawYear);
  const parsedMonth = Number(rawMonth);

  const year =
    Number.isInteger(parsedYear) && years.includes(parsedYear)
      ? parsedYear
      : fallback.year;
  const month =
    Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth
      : fallback.month;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Billing"
        title="Invoice"
        description="Create tenant invoices"
      >
        <AddInvoiceButton meters={meters} />
        <GenerateButton />
      </PageHeader>
      <InvoiceList
        year={year}
        month={month}
        filter={<Filter years={years} year={year} month={month} />}
      />
    </PageContainer>
  );
};

export default AdminInvoice;
