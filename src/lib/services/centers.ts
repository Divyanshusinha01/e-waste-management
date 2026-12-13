import { prisma } from "@/lib/prisma";
import { centerSchema } from "@/lib/validations";
import { handlePrismaError } from "@/lib/services/prisma-errors";
import { z } from "zod";

export async function listCenters(search?: string) {
  return prisma.collectionCenter.findMany({
    where: search
      ? {
          OR: [
            { centerName: { contains: search, mode: "insensitive" } },
            { location: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: { _count: { select: { collectors: true, requests: true } } },
    orderBy: { centerId: "asc" },
  });
}

export async function getCenter(id: number) {
  const center = await prisma.collectionCenter.findUnique({
    where: { centerId: id },
    include: { collectors: true, requests: { take: 20, orderBy: { requestDate: "desc" } } },
  });
  if (!center) handlePrismaError({ code: "P2025" }, "Collection center not found");
  return center;
}

export async function createCenter(input: z.infer<typeof centerSchema>) {
  const data = centerSchema.parse(input);
  try {
    return await prisma.collectionCenter.create({ data });
  } catch (error) {
    handlePrismaError(error, "Collection center not found", "Center name already exists");
  }
}

export async function updateCenter(id: number, input: z.infer<typeof centerSchema>) {
  const data = centerSchema.parse(input);
  try {
    return await prisma.collectionCenter.update({ where: { centerId: id }, data });
  } catch (error) {
    handlePrismaError(error, "Collection center not found", "Center name already exists");
  }
}

export async function deleteCenter(id: number) {
  try {
    await prisma.collectionCenter.delete({ where: { centerId: id } });
  } catch (error) {
    handlePrismaError(
      error,
      "Collection center not found",
      "Center name already exists",
      "Cannot delete center with collectors or requests",
    );
  }
}
