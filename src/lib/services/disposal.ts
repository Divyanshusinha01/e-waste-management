import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/api";
import { disposalRecordSchema } from "@/lib/validations";
import { handlePrismaError } from "@/lib/services/prisma-errors";
import { z } from "zod";

export async function listDisposalRecords() {
  return prisma.disposalRecord.findMany({
    include: {
      recycling: {
        include: {
          facility: true,
          item: {
            include: {
              category: true,
              request: { include: { customer: true } },
            },
          },
        },
      },
    },
    orderBy: { disposalDate: "desc" },
  });
}

export async function getDisposalRecord(id: number) {
  const record = await prisma.disposalRecord.findUnique({
    where: { disposalId: id },
    include: {
      recycling: {
        include: {
          facility: true,
          item: { include: { category: true, request: true } },
        },
      },
    },
  });
  if (!record) throw new AppError("Disposal record not found", 404);
  return record;
}

export async function createDisposalRecord(
  input: z.infer<typeof disposalRecordSchema>,
) {
  const data = disposalRecordSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const recycling = await tx.recyclingRecord.findUnique({
      where: { recordId: data.recordId },
      include: { disposal: true },
    });
    if (!recycling) throw new AppError("Recycling record not found", 404);
    if (recycling.disposal) {
      throw new AppError(
        "A disposal record already exists for this recycling record",
        409,
      );
    }

    try {
      return await tx.disposalRecord.create({
        data: {
          recordId: data.recordId,
          disposalMethod: data.disposalMethod,
          disposalDate: data.disposalDate,
        },
        include: {
          recycling: {
            include: {
              facility: true,
              item: { include: { category: true } },
            },
          },
        },
      });
    } catch (error) {
      handlePrismaError(
        error,
        "Disposal record not found",
        "A disposal record already exists for this recycling record",
        "Invalid recycling record",
      );
    }
  });
}

export async function deleteDisposalRecord(id: number) {
  try {
    await prisma.disposalRecord.delete({ where: { disposalId: id } });
  } catch (error) {
    handlePrismaError(error, "Disposal record not found");
  }
}
