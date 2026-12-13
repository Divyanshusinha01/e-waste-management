import { Prisma, RequestStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/api";
import {
  assignRequestSchema,
  collectionRequestCreateSchema,
  requestItemSchema,
  updateRequestStatusSchema,
} from "@/lib/validations";
import {
  assertCollectorMatchesCenter,
  assertStatusTransition,
} from "@/lib/services/workflow";
import { handlePrismaError } from "@/lib/services/prisma-errors";
import { z } from "zod";

const requestInclude = {
  customer: true,
  center: true,
  collector: true,
  items: {
    include: {
      category: true,
      recycling: { include: { facility: true, disposal: true } },
    },
  },
} satisfies Prisma.CollectionRequestInclude;

export async function listRequests(filters: {
  status?: RequestStatus;
  customerId?: number;
  centerId?: number;
  search?: string;
}) {
  return prisma.collectionRequest.findMany({
    where: {
      AND: [
        filters.status ? { status: filters.status } : {},
        filters.customerId ? { customerId: filters.customerId } : {},
        filters.centerId ? { centerId: filters.centerId } : {},
        filters.search
          ? {
              OR: [
                { customer: { name: { contains: filters.search, mode: "insensitive" } } },
                { customer: { email: { contains: filters.search, mode: "insensitive" } } },
              ],
            }
          : {},
      ],
    },
    include: {
      customer: true,
      center: true,
      collector: true,
      _count: { select: { items: true } },
    },
    orderBy: { requestDate: "desc" },
  });
}

export async function getRequest(id: number) {
  const request = await prisma.collectionRequest.findUnique({
    where: { requestId: id },
    include: requestInclude,
  });
  if (!request) throw new AppError("Collection request not found", 404);
  return request;
}

export async function createRequest(
  input: z.infer<typeof collectionRequestCreateSchema>,
) {
  const data = collectionRequestCreateSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({
      where: { customerId: data.customerId },
    });
    if (!customer) throw new AppError("Customer not found", 404);

    for (const item of data.items) {
      const category = await tx.wasteCategory.findUnique({
        where: { categoryId: item.categoryId },
      });
      if (!category) {
        throw new AppError(`Waste category ${item.categoryId} not found`, 404);
      }
    }

    return tx.collectionRequest.create({
      data: {
        customerId: data.customerId,
        requestDate: data.requestDate ?? new Date(),
        status: RequestStatus.PENDING,
        items: {
          create: data.items.map((item) => ({
            categoryId: item.categoryId,
            quantity: item.quantity,
            weight: item.weight,
          })),
        },
      },
      include: requestInclude,
    });
  });
}

export async function assignRequest(
  id: number,
  input: z.infer<typeof assignRequestSchema>,
) {
  const data = assignRequestSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const request = await tx.collectionRequest.findUnique({
      where: { requestId: id },
    });
    if (!request) throw new AppError("Collection request not found", 404);
    assertStatusTransition(request.status, RequestStatus.ASSIGNED);

    const collector = await tx.collector.findUnique({
      where: { collectorId: data.collectorId },
    });
    if (!collector) throw new AppError("Collector not found", 404);

    const center = await tx.collectionCenter.findUnique({
      where: { centerId: data.centerId },
    });
    if (!center) throw new AppError("Collection center not found", 404);

    assertCollectorMatchesCenter(collector.centerId, data.centerId);

    return tx.collectionRequest.update({
      where: { requestId: id },
      data: {
        centerId: data.centerId,
        collectorId: data.collectorId,
        status: RequestStatus.ASSIGNED,
      },
      include: requestInclude,
    });
  });
}

export async function updateRequestStatus(
  id: number,
  input: z.infer<typeof updateRequestStatusSchema>,
) {
  const data = updateRequestStatusSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const request = await tx.collectionRequest.findUnique({
      where: { requestId: id },
    });
    if (!request) throw new AppError("Collection request not found", 404);
    assertStatusTransition(request.status, data.status);

    if (data.status === RequestStatus.ASSIGNED) {
      const centerId = data.centerId ?? request.centerId;
      const collectorId = data.collectorId ?? request.collectorId;
      if (!centerId || !collectorId) {
        throw new AppError("Center and collector are required for ASSIGNED", 400);
      }
      const collector = await tx.collector.findUnique({
        where: { collectorId },
      });
      if (!collector) throw new AppError("Collector not found", 404);
      assertCollectorMatchesCenter(collector.centerId, centerId);

      return tx.collectionRequest.update({
        where: { requestId: id },
        data: { status: data.status, centerId, collectorId },
        include: requestInclude,
      });
    }

    return tx.collectionRequest.update({
      where: { requestId: id },
      data: { status: data.status },
      include: requestInclude,
    });
  });
}

export async function addRequestItem(input: z.infer<typeof requestItemSchema>) {
  const data = requestItemSchema.parse(input);
  try {
    return await prisma.requestItem.create({
      data: {
        requestId: data.requestId,
        categoryId: data.categoryId,
        quantity: data.quantity,
        weight: data.weight,
      },
      include: { category: true },
    });
  } catch (error) {
    handlePrismaError(error, "Request item not found", "Conflict", "Invalid request or category");
  }
}

export async function deleteRequest(id: number) {
  try {
    await prisma.collectionRequest.delete({ where: { requestId: id } });
  } catch (error) {
    handlePrismaError(
      error,
      "Collection request not found",
      "Conflict",
      "Cannot delete request with recycling history",
    );
  }
}

export async function listRequestItems(requestId?: number) {
  return prisma.requestItem.findMany({
    where: requestId ? { requestId } : undefined,
    include: {
      category: true,
      request: { include: { customer: true } },
      recycling: true,
    },
    orderBy: { itemId: "desc" },
  });
}
