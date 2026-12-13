import { afterAll, describe, expect, it } from "vitest";
import { PrismaClient, RequestStatus } from "@prisma/client";
import { createCustomer } from "@/lib/services/customers";
import {
  assignRequest,
  createRequest,
  updateRequestStatus,
} from "@/lib/services/requests";
import { createRecyclingRecord } from "@/lib/services/recycling";
import { createDisposalRecord } from "@/lib/services/disposal";
import { getDashboardStats } from "@/lib/services/dashboard";

const prisma = new PrismaClient();
const stamp = Date.now();

describe("end-to-end collection to disposal workflow", () => {
  let customerId: number;
  let centerId: number;
  let collectorId: number;
  let categoryId: number;
  let facilityId: number;
  let requestId: number;
  let itemId: number;

  afterAll(async () => {
    if (requestId) {
      await prisma.disposalRecord.deleteMany({
        where: { recycling: { item: { requestId } } },
      });
      await prisma.recyclingRecord.deleteMany({
        where: { item: { requestId } },
      });
      await prisma.requestItem.deleteMany({ where: { requestId } });
      await prisma.collectionRequest.deleteMany({ where: { requestId } });
    }
    if (collectorId) {
      await prisma.collector.deleteMany({ where: { collectorId } });
    }
    if (centerId) {
      await prisma.collectionCenter.deleteMany({ where: { centerId } });
    }
    if (categoryId) {
      await prisma.wasteCategory.deleteMany({ where: { categoryId } });
    }
    if (facilityId) {
      await prisma.recyclingFacility.deleteMany({ where: { facilityId } });
    }
    if (customerId) {
      await prisma.customer.deleteMany({ where: { customerId } });
    }
    await prisma.$disconnect();
  });

  it("runs the full operational lifecycle", async () => {
    const before = await getDashboardStats();

    const customer = await createCustomer({
      name: `E2E User ${stamp}`,
      email: `e2e-${stamp}@example.com`,
      phone: "+91-91234-56789",
      address: "E2E Street",
    });
    customerId = customer.customerId;

    const center = await prisma.collectionCenter.create({
      data: {
        centerName: `E2E Center ${stamp}`,
        location: "E2E City",
        contact: "e2e-contact",
      },
    });
    centerId = center.centerId;

    const collector = await prisma.collector.create({
      data: {
        name: `E2E Collector ${stamp}`,
        phone: "99999",
        centerId,
      },
    });
    collectorId = collector.collectorId;

    const category = await prisma.wasteCategory.create({
      data: {
        categoryName: `E2E Category ${stamp}`,
        description: "E2E category",
      },
    });
    categoryId = category.categoryId;

    const facility = await prisma.recyclingFacility.create({
      data: {
        facilityName: `E2E Facility ${stamp}`,
        location: "E2E Plant",
        contact: "facility",
      },
    });
    facilityId = facility.facilityId;

    const request = await createRequest({
      customerId,
      items: [{ categoryId, quantity: 3, weight: 2.5 }],
    });
    requestId = request.requestId;
    itemId = request.items[0].itemId;
    expect(request.status).toBe(RequestStatus.PENDING);

    const assigned = await assignRequest(requestId, { centerId, collectorId });
    expect(assigned.status).toBe(RequestStatus.ASSIGNED);

    const collected = await updateRequestStatus(requestId, {
      status: RequestStatus.COLLECTED,
    });
    expect(collected.status).toBe(RequestStatus.COLLECTED);

    const recycling = await createRecyclingRecord({
      itemId,
      facilityId,
      processingDate: new Date(),
      recoveredWeight: 1.7,
    });
    expect(recycling.recordId).toBeTruthy();

    const disposal = await createDisposalRecord({
      recordId: recycling.recordId,
      disposalMethod: "Certified shredding",
      disposalDate: new Date(),
    });
    expect(disposal.disposalId).toBeTruthy();

    const completed = await updateRequestStatus(requestId, {
      status: RequestStatus.COMPLETED,
    });
    expect(completed.status).toBe(RequestStatus.COMPLETED);

    const after = await getDashboardStats();
    expect(after.totals.customers).toBeGreaterThanOrEqual(before.totals.customers);
    expect(after.totals.requests).toBeGreaterThanOrEqual(before.totals.requests);
    expect(after.totals.disposals).toBeGreaterThanOrEqual(before.totals.disposals);
  });
});
