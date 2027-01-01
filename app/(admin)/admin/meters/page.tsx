import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import type { Metadata } from "next";
import { AddMeterForm } from "./_components/AddMeterForm";
import MetersList from "./_components/MetersList";

export const metadata: Metadata = {
  title: "Meters",
};

const AdminMeters = async () => {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Property"
        title="Meters"
        description="Electric meters connected to your rooms"
      >
        <AddMeterForm />
      </PageHeader>
      <MetersList />
    </PageContainer>
  );
};

export default AdminMeters;
