import type { Prisma } from "@/app/generated/prisma/client";
import type {
  getInvoicesByFilter,
  getUnpaidInvoicesByTenantId,
} from "./queries/invoice";
import type { getAllTenantForAdmin } from "./queries/tenant";
import type { getAllRoomsWithOccupancy } from "./queries/occupancy";
import type { getAllRooms } from "./queries/room";
import type { onlyGetAllMeters } from "./queries/meter";

export type meterWithTenant = Prisma.ElectricMeterGetPayload<{
  include: {
    rooms: {
      include: {
        occupancies: {
          include: { tenant: true };
        };
      };
    };
  };
}>;

export type unpaidInvoicesType = Awaited<
  ReturnType<typeof getUnpaidInvoicesByTenantId>
>;

export type TenantWithRooms = Prisma.TenantGetPayload<{
  include: {
    occupancies: {
      include: { room: true };
    };
  };
}>;

export type TenantForAdminType = Awaited<
  ReturnType<typeof getAllTenantForAdmin>
>[number];

export type getAllRoomsWithOccupancyType = Awaited<
  ReturnType<typeof getAllRoomsWithOccupancy>
>;

export type getAllRoomsType = Awaited<ReturnType<typeof getAllRooms>>[number];

export type onlyGetAllMetersType = Awaited<ReturnType<typeof onlyGetAllMeters>>;

export type getInvoicesByMonthType = Awaited<
  ReturnType<typeof getInvoicesByFilter>
>[number];
