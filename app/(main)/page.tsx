import type { Metadata } from "next";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { getUnpaidInvoicesByTenantId } from "@/lib/queries/invoice";
import Info from "./_components/Info";
import RentDetails from "./_components/RentDetails";
import { redirect } from "next/navigation";
import UnpaidInvoices from "./_components/UnpaidInvoices";
import { getRecentPaymentByTenant } from "@/lib/queries/payment";
import { getLandlordContact } from "@/lib/queries/setting";
import { getRemaining } from "@/utils/getInvoiceUtils";

export const metadata: Metadata = {
  title: "Dashboard",
};

const Home = async () => {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");
  const tenant = await prisma.tenant.findUnique({
    where: { userId },
    include: {
      occupancies: {
        where: { moveOutDate: null },
        include: { room: true },
      },
    },
  });
  if (!tenant)
    return (
      <p className="mt-6 text-center text-base sm:text-lg text-gray-500">
        You are not authorized
      </p>
    );

  const unpaidInvoices = await getUnpaidInvoicesByTenantId(tenant.id);
  const totalPendingAmount = unpaidInvoices.reduce(
    (sum, invoice) => sum + getRemaining(invoice),
    0,
  );

  const getRecentPayments = await getRecentPaymentByTenant(tenant.id);
  const landlord = await getLandlordContact();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <Info
        session={session}
        tenant={tenant}
        unpaidInvoices={unpaidInvoices}
        totalPendingAmount={totalPendingAmount}
      />
      <RentDetails
        unpaidInvoices={unpaidInvoices}
        tenant={tenant}
        payments={getRecentPayments}
        landlord={landlord}
      />
      <UnpaidInvoices tenantId={tenant.id} />
    </div>
  );
};

export default Home;
