import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { getPendingInvoicesForPayment } from "@/lib/queries/invoice";
import FilterForm from "./_components/FilterForm";
import PaymentForm from "./_components/PaymentForm";
import PaymentList from "./_components/PaymentList";
import UnfinishedPayments from "./_components/UnfinishedPayments";
import { Metadata } from "next";

interface Props {
  searchParams: Promise<{ month?: string; year?: string }>;
}

export const metadata: Metadata = {
  title: "Payments",
};

const AdminPayment = async ({ searchParams }: Props) => {
  const { month, year } = await searchParams;
  const invoices = await getPendingInvoicesForPayment();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Billing"
        title="Payment History"
        description="Track and record tenant payments"
      >
        <PaymentForm invoices={invoices} />
      </PageHeader>
      <UnfinishedPayments />
      <PaymentList month={month} year={year} filter={<FilterForm />} />
    </PageContainer>
  );
};

export default AdminPayment;
