import { prisma } from "@/lib/prisma";
import { collectorSchema } from "@/lib/validations";
import { handlePrismaError } from "@/lib/services/prisma-errors";
import { z } from "zod";

export async function listCollectors(centerId?: number, search?: string) {
  return prisma.collector.findMany({
    where: {
      AND: [
        centerId ? { centerId } : {},
        search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { phone: { contains: search, mode: "insensitive" } },
              ],
            }
          : {},
      ],
    },
    include: { center: true },
    orderBy: { collectorId: "asc" },
  });
}

export async function getCollector(id: number) {
  const collector = await prisma.collector.findUnique({
    where: { collectorId: id },
    include: { center: true, requests: { take: 20, orderBy: { requestDate: "desc" } } },
  });
  if (!collector) handlePrismaError({ code: "P2025" }, "Collector not found");
  return collector;
}

export async function createCollector(input: z.infer<typeof collectorSchema>) {
  const data = collectorSchema.parse(input);
  try {
    return await prisma.collector.create({
      data,
      include: { center: true },
    });
  } catch (error) {
    handlePrismaError(error, "Collector not found", "Conflict", "Invalid collection center");
  }
}

export async function updateCollector(id: number, input: z.infer<typeof collectorSchema>) {
  const data = collectorSchema.parse(input);
  try {
    return await prisma.collector.update({
      where: { collectorId: id },
      data,
      include: { center: true },
    });
  } catch (error) {
    handlePrismaError(error, "Collector not found", "Conflict", "Invalid collection center");
  }
}

export async function deleteCollector(id: number) {
  try {
    await prisma.collector.delete({ where: { collectorId: id } });
  } catch (error) {
    handlePrismaError(
      error,
      "Collector not found",
      "Conflict",
      "Cannot delete collector with assigned requests",
    );
  }
}
