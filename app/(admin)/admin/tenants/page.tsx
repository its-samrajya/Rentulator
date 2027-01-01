import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import TenantList from "./_components/TenantList";
import { TenantForm } from "./_components/TenantForm";
import { getVacantRooms } from "@/lib/queries/room";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tenants",
};

const AdminTenants = async () => {
  const rooms = await getVacantRooms();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Property"
        title="Tenants"
        description="Manage tenants and their room assignments"
      >
        <TenantForm rooms={rooms} />
      </PageHeader>
      <TenantList />
    </PageContainer>
  );
};

export default AdminTenants;
