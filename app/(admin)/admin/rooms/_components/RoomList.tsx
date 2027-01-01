import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { getAllRooms, getAllRoomsCount } from "@/lib/queries/room";
import { RoomTableRow } from "./RoomTableRow";
import { onlyGetAllMeters } from "@/lib/queries/meter";

const RoomList = async () => {
  const allRooms = await getAllRooms();
  const getRoomsCount = await getAllRoomsCount();
  const meters = await onlyGetAllMeters();
  return (
    <SectionCard>
      <SectionHeader
        title="All rooms"
        description={`${getRoomsCount} rooms total`}
      />

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                Room
              </TableHead>
              <TableHead>
                Floor
              </TableHead>
              <TableHead className="text-right">
                Rent (Rs.)
              </TableHead>
              <TableHead>
                Status
              </TableHead>
              <TableHead>
                Meter
              </TableHead>
              <TableHead>
                Last Updated
              </TableHead>
              <TableHead className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allRooms.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-muted-foreground"
                >
                  No Rooms yet. Add rooms to get started.
                </TableCell>
              </TableRow>
            ) : (
              allRooms.map((room) => (
                <RoomTableRow key={room.id} room={room} meters={meters} />
              ))
            )}
          </TableBody>
        </Table>
    </SectionCard>
  );
};

export default RoomList;
