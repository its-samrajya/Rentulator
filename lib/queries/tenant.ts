import prisma from "../prisma";

export const getTenants = async () => {
  const tenant = await prisma.tenant.findMany({
    include: {
      invoices: {
        orderBy: {
          createdAt: "desc",
        },
      },
      occupancies: {
        where: { moveOutDate: null },
        include: {
          room: true,
        },
      },
    },
  });
  return tenant;
};

export const getAllTenantForAdmin = async () => {
  return await prisma.tenant.findMany({
    include: {
      occupancies: {
        where: { moveOutDate: null },
        include: {
          room: {
            include: {
              electricMeter: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};
