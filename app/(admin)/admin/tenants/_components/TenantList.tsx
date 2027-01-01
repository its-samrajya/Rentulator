import { getAllTenantForAdmin } from "@/lib/queries/tenant";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { TenantTableRow } from "./TenantTableRow";
import { getAllRoomsWithOccupancy } from "@/lib/queries/occupancy";

const TenantList = async () => {
  const tenants = await getAllTenantForAdmin();
  const allRooms = await getAllRoomsWithOccupancy();

  return (
    <SectionCard>
      <SectionHeader
        title="All tenants"
        description={`${tenants.length} ${tenants.length === 1 ? "tenant" : "tenants"} total`}
      />

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                Name
              </TableHead>
              <TableHead>
                Status
              </TableHead>
              <TableHead>
                Phone
              </TableHead>
              <TableHead>
                Floor
              </TableHead>
              <TableHead>
                Room
              </TableHead>
              <TableHead>
                Meter
              </TableHead>
              <TableHead className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tenants.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-muted-foreground"
                >
                  No tenants yet. Add your first tenant to get started.
                </TableCell>
              </TableRow>
            ) : (
              tenants.map((tenant) => (
                <TenantTableRow
                  key={tenant.id}
                  tenant={tenant}
                  allRooms={allRooms}
                />
              ))
            )}
          </TableBody>
        </Table>
    </SectionCard>
  );
};

export default TenantList;
