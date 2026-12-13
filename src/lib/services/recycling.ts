import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/api";
import { recyclingRecordSchema } from "@/lib/validations";
import { handlePrismaError } from "@/lib/services/prisma-errors";
import { RequestStatus } from "@prisma/client";
import { z } from "zod";

export async function listRecyclingRecords(filters?: {
  facilityId?: number;
  itemId?: number;
}) {
  return prisma.recyclingRecord.findMany({
    where: {
      AND: [
        filters?.facilityId ? { facilityId: filters.facilityId } : {},
        filters?.itemId ? { itemId: filters.itemId } : {},
      ],
    },
    include: {
      facility: true,
      disposal: true,
      item: {
        include: {
          category: true,
          request: { include: { customer: true } },
        },
      },
    },
    orderBy: { processingDate: "desc" },
  });
}

export async function getRecyclingRecord(id: number) {
  const record = await prisma.recyclingRecord.findUnique({
    where: { recordId: id },
    include: {
      facility: true,
      disposal: true,
      item: {
        include: {
          category: true,
          request: { include: { customer: true } },
        },
      },
    },
  });
  if (!record) throw new AppError("Recycling record not found", 404);
  return record;
}

export async function createRecyclingRecord(
  input: z.infer<typeof recyclingRecordSchema>,
) {
  const data = recyclingRecordSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const item = await tx.requestItem.findUnique({
      where: { itemId: data.itemId },
      include: { request: true },
    });
    if (!item) throw new AppError("Request item not found", 404);

    const facility = await tx.recyclingFacility.findUnique({
      where: { facilityId: data.facilityId },
    });
    if (!facility) throw new AppError("Recycling facility not found", 404);

    const record = await tx.recyclingRecord.create({
      data: {
        itemId: data.itemId,
        facilityId: data.facilityId,
        processingDate: data.processingDate,
        recoveredWeight: data.recoveredWeight,
      },
      include: {
        facility: true,
        item: { include: { category: true, request: true } },
        disposal: true,
      },
    });

    if (
      item.request.status === RequestStatus.COLLECTED ||
      item.request.status === RequestStatus.ASSIGNED
    ) {
      await tx.collectionRequest.update({
        where: { requestId: item.requestId },
        data: { status: RequestStatus.PROCESSING },
      });
    }

    return record;
  });
}

export async function deleteRecyclingRecord(id: number) {
  try {
    await prisma.recyclingRecord.delete({ where: { recordId: id } });
  } catch (error) {
    handlePrismaError(
      error,
      "Recycling record not found",
      "Conflict",
      "Cannot delete recycling record with disposal",
    );
  }
}
