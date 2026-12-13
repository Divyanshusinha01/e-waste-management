import { prisma } from "@/lib/prisma";
import { facilitySchema } from "@/lib/validations";
import { handlePrismaError } from "@/lib/services/prisma-errors";
import { z } from "zod";

export async function listFacilities(search?: string) {
  return prisma.recyclingFacility.findMany({
    where: search
      ? {
          OR: [
            { facilityName: { contains: search, mode: "insensitive" } },
            { location: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: { _count: { select: { records: true } } },
    orderBy: { facilityName: "asc" },
  });
}

export async function getFacility(id: number) {
  const facility = await prisma.recyclingFacility.findUnique({
    where: { facilityId: id },
    include: { records: { take: 20, orderBy: { processingDate: "desc" } } },
  });
  if (!facility) handlePrismaError({ code: "P2025" }, "Recycling facility not found");
  return facility;
}

export async function createFacility(input: z.infer<typeof facilitySchema>) {
  const data = facilitySchema.parse(input);
  try {
    return await prisma.recyclingFacility.create({ data });
  } catch (error) {
    handlePrismaError(error, "Recycling facility not found", "Facility name already exists");
  }
}

export async function updateFacility(id: number, input: z.infer<typeof facilitySchema>) {
  const data = facilitySchema.parse(input);
  try {
    return await prisma.recyclingFacility.update({ where: { facilityId: id }, data });
  } catch (error) {
    handlePrismaError(error, "Recycling facility not found", "Facility name already exists");
  }
}

export async function deleteFacility(id: number) {
  try {
    await prisma.recyclingFacility.delete({ where: { facilityId: id } });
  } catch (error) {
    handlePrismaError(
      error,
      "Recycling facility not found",
      "Facility name already exists",
      "Cannot delete facility with recycling records",
    );
  }
}
