import { z } from "zod";

export const requestStatuses = [
  "PENDING",
  "ASSIGNED",
  "COLLECTED",
  "PROCESSING",
  "COMPLETED",
  "CANCELLED",
] as const;

export const customerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(160),
  phone: z.string().trim().min(7, "Phone is required").max(30),
  address: z.string().trim().min(3, "Address is required").max(300),
});

export const centerSchema = z.object({
  centerName: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(200),
  contact: z.string().trim().min(1).max(120),
});

export const collectorSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(7).max(30),
  centerId: z.coerce.number().int().positive(),
});

export const categorySchema = z.object({
  categoryName: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
});

export const facilitySchema = z.object({
  facilityName: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(200),
  contact: z.string().trim().min(1).max(120),
});

export const requestItemInputSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().nonnegative("Quantity must be >= 0"),
  weight: z.coerce.number().nonnegative("Weight must be >= 0"),
});

export const collectionRequestCreateSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  requestDate: z.coerce.date().optional(),
  items: z.array(requestItemInputSchema).min(1, "At least one item is required"),
});

export const assignRequestSchema = z.object({
  centerId: z.coerce.number().int().positive(),
  collectorId: z.coerce.number().int().positive(),
});

export const updateRequestStatusSchema = z.object({
  status: z.enum(requestStatuses),
  centerId: z.coerce.number().int().positive().optional().nullable(),
  collectorId: z.coerce.number().int().positive().optional().nullable(),
});

export const requestItemSchema = requestItemInputSchema.extend({
  requestId: z.coerce.number().int().positive(),
});

export const recyclingRecordSchema = z.object({
  itemId: z.coerce.number().int().positive(),
  facilityId: z.coerce.number().int().positive(),
  processingDate: z.coerce.date(),
  recoveredWeight: z.coerce.number().nonnegative("Recovered weight must be >= 0"),
});

export const disposalRecordSchema = z.object({
  recordId: z.coerce.number().int().positive(),
  disposalMethod: z.string().trim().min(1).max(120),
  disposalDate: z.coerce.date(),
});

export const loginSchema = z.object({
  password: z.string().min(1, "Password is required"),
});
