import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import Stats from "./_components/Stats";
import Reminder from "./_components/Reminder";
import RecentPayments from "./_components/RecentPayments";
import { ChartPieLabel } from "./_components/PieChart";
import { getAllRoomsCount, getOccupiedRoomsCount } from "@/lib/queries/room";

const Dashboard = async () => {
  const totalRooms = await getAllRoomsCount();
  const occupiedRooms = await getOccupiedRoomsCount();
  const vacantRooms = totalRooms - occupiedRooms;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Welcome back, here's what's happening today."
      />

      <Stats />

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Reminder />
        </div>
        <div className="grid min-w-0 gap-4">
          <ChartPieLabel occupied={occupiedRooms} vacant={vacantRooms} />
          <RecentPayments />
        </div>
      </div>
    </PageContainer>
  );
};

export default Dashboard;
