import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Metadata } from "next";
import RoomList from "./_components/RoomList";

export const metadata: Metadata = {
  title: "Rooms",
};

const AdminRooms = async () => {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Property"
        title="Rooms"
        description="See which rooms are free and edit rent or meters"
      />
      <RoomList />
    </PageContainer>
  );
};

export default AdminRooms;
