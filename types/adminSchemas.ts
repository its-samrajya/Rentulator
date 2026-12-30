import { z } from "zod";

const MAX_INT = 2_147_483_647; // the largest number the database column can hold

const requiredText = (label: string, max: number) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} is too long`);

const id = (label: string) => requiredText(label, 100);

const wholeNumber = (label: string, min: number) =>
  z
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be ${min} or more`)
    .max(MAX_INT, `${label} is too large`);

const date = (label: string) => z.date(`${label} must be a valid date`);

const pastDate = (label: string) =>
  date(label).refine(
    (value) => value.getTime() <= Date.now(),
    `${label} can't be in the future`,
  );

const phone = z
  .string("Phone number must be text")
  .trim()
  .max(20, "Phone number is too long");

export const tenantIdSchema = id("Tenant");
export const meterIdSchema = id("Meter");
export const meterNumberSchema = requiredText("Meter number", 50);

export const createTenantSchema = z.object({
  name: requiredText("Name", 100),
  phone,
  email: z
    .email("Please enter a valid email address")
    .or(z.literal(""))
    .nullish(),
  moveInDate: date("Move-in date"), // may be in the future, for tenants added early
  roomId: id("Room").or(z.literal("")).nullish(),
});

export const updateTenantRoomsSchema = z.object({
  tenantId: tenantIdSchema,
  updatedPhone: phone,
  roomIds: z.array(id("Room"), "Rooms must be a list"),
  moveInDate: date("Move-in date").nullable(),
});

export const updateRoomSchema = z.object({
  roomId: id("Room"),
  price: wholeNumber("Price", 0),
  meterId: meterIdSchema,
});

export const createElectricBillSchema = z.object({
  meterId: meterIdSchema,
  readingDate: pastDate("Reading date"),
  currentReading: wholeNumber("Current reading", 0),
});

export const createPaymentSchema = z.object({
  invoiceId: id("Invoice"),
  amount: wholeNumber("Amount", 1),
  note: z
    .string("Method must be text")
    .max(200, "Method is too long")
    .nullish(),
  paidAt: pastDate("Payment date").nullish(),
});

export const generateInvoiceSchema = z.object({ tenantId: tenantIdSchema });

const landlordPhone = z
  .string("Landlord phone must be text")
  .transform((value) =>
    value.replace(/[\s-]/g, "").replace(/^(\+977|977)(?=\d{10}$)/, ""),
  )
  .refine(
    (value) => value === "" || /^9[78]\d{8}$/.test(value),
    "Enter a 10-digit mobile number starting with 97 or 98",
  );

export const updateSettingsSchema = z
  .object({
    electricRate: wholeNumber("Electric rate", 1),
    dueDate: wholeNumber("Due day", 1).max(29, "Due day must be 29 or less"),
    landlordName: z
      .string("Landlord name must be text")
      .trim()
      .max(100, "Landlord name is too long"),
    landlordPhone,
  })
  .refine(
    (data) => Boolean(data.landlordName) === Boolean(data.landlordPhone),
    "Fill in both the landlord name and phone, or leave both empty",
  );
