import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SectionCard, SectionHeader } from "@/components/shared/section-card";
import { MeterTableRow } from "./MeterTableRow";
import { onlyGetAllMeters } from "@/lib/queries/meter";

const MetersList = async () => {
  const meters = await onlyGetAllMeters();
  return (
    <SectionCard>
      <SectionHeader
        title="All meters"
        description={`${meters.length} ${meters.length === 1 ? "meter" : "meters"} total`}
      />

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                Meter
              </TableHead>
              <TableHead>
                Installed on
              </TableHead>
              <TableHead className="text-right">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {meters.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={3}
                  className="py-12 text-center text-muted-foreground"
                >
                  No meters yet. Add meters to get started.
                </TableCell>
              </TableRow>
            ) : (
              meters.map((meter) => (
                <MeterTableRow key={meter.id} meter={meter} />
              ))
            )}
          </TableBody>
        </Table>
    </SectionCard>
  );
};

export default MetersList;
