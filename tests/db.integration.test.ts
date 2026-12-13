import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient, RequestStatus } from "@prisma/client";
import {
  assignRequest,
  createRequest,
} from "@/lib/services/requests";
import { createRecyclingRecord } from "@/lib/services/recycling";
import { createDisposalRecord } from "@/lib/services/disposal";
import { getDashboardStats, getReports } from "@/lib/services/dashboard";
import { AppError } from "@/lib/api";

const prisma = new PrismaClient();
const suffix = `test-${Date.now()}`;

describe("database integration", () => {
  let customerId: number;
  let centerId: number;
  let otherCenterId: number;
  let collectorId: number;
  let wrongCollectorId: number;
  let categoryId: number;
  let facilityId: number;
  let requestId: number;
  let itemId: number;
  let recordId: number;

  beforeAll(async () => {
    const customer = await prisma.customer.create({
      data: {
        name: `Integration ${suffix}`,
        email: `${suffix}@example.com`,
        phone: "+91-91111-00000",
        address: "Integration Test Address",
      },
    });
    customerId = customer.customerId;

    const center = await prisma.collectionCenter.create({
      data: {
        centerName: `Center A ${suffix}`,
        location: "Test City",
        contact: "111",
      },
    });
    centerId = center.centerId;

    const otherCenter = await prisma.collectionCenter.create({
      data: {
        centerName: `Center B ${suffix}`,
        location: "Other City",
        contact: "222",
      },
    });
    otherCenterId = otherCenter.centerId;

    const collector = await prisma.collector.create({
      data: {
        name: `Collector A ${suffix}`,
        phone: "90001",
        centerId,
      },
    });
    collectorId = collector.collectorId;

    const wrongCollector = await prisma.collector.create({
      data: {
        name: `Collector B ${suffix}`,
        phone: "90002",
        centerId: otherCenterId,
      },
    });
    wrongCollectorId = wrongCollector.collectorId;

    const category = await prisma.wasteCategory.create({
      data: {
        categoryName: `Category ${suffix}`,
        description: "Integration category",
      },
    });
    categoryId = category.categoryId;

    const facility = await prisma.recyclingFacility.create({
      data: {
        facilityName: `Facility ${suffix}`,
        location: "Plant",
        contact: "333",
      },
    });
    facilityId = facility.facilityId;
  });

  afterAll(async () => {
    await prisma.disposalRecord.deleteMany({
      where: { recycling: { facilityId } },
    });
    await prisma.recyclingRecord.deleteMany({ where: { facilityId } });
    await prisma.requestItem.deleteMany({
      where: { request: { customerId } },
    });
    await prisma.collectionRequest.deleteMany({ where: { customerId } });
    await prisma.collector.deleteMany({
      where: { collectorId: { in: [collectorId, wrongCollectorId] } },
    });
    await prisma.collectionCenter.deleteMany({
      where: { centerId: { in: [centerId, otherCenterId] } },
    });
    await prisma.wasteCategory.deleteMany({ where: { categoryId } });
    await prisma.recyclingFacility.deleteMany({ where: { facilityId } });
    await prisma.customer.deleteMany({ where: { customerId } });
    await prisma.$disconnect();
  });

  it("creates a request with items (M:N via REQUEST_ITEM)", async () => {
    const request = await createRequest({
      customerId,
      items: [
        { categoryId, quantity: 2, weight: 1.5 },
        { categoryId, quantity: 1, weight: 0.8 },
      ],
    });
    requestId = request.requestId;
    itemId = request.items[0].itemId;
    expect(request.status).toBe(RequestStatus.PENDING);
    expect(request.items).toHaveLength(2);
  });

  it("rejects mismatched collector/center assignment", async () => {
    await expect(
      assignRequest(requestId, {
        centerId,
        collectorId: wrongCollectorId,
      }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it("assigns matching center and collector", async () => {
    const request = await assignRequest(requestId, {
      centerId,
      collectorId,
    });
    expect(request.status).toBe(RequestStatus.ASSIGNED);
    expect(request.centerId).toBe(centerId);
    expect(request.collectorId).toBe(collectorId);
  });

  it("creates recycling and enforces 1:0..1 disposal uniqueness", async () => {
    await prisma.collectionRequest.update({
      where: { requestId },
      data: { status: RequestStatus.COLLECTED },
    });

    const recycling = await createRecyclingRecord({
      itemId,
      facilityId,
      processingDate: new Date(),
      recoveredWeight: 1.1,
    });
    recordId = recycling.recordId;
    expect(Number(recycling.recoveredWeight)).toBeCloseTo(1.1);

    const disposal = await createDisposalRecord({
      recordId,
      disposalMethod: "Secure shredding",
      disposalDate: new Date(),
    });
    expect(disposal.recordId).toBe(recordId);

    await expect(
      createDisposalRecord({
        recordId,
        disposalMethod: "Duplicate",
        disposalDate: new Date(),
      }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it("computes dashboard and reports from SQL", async () => {
    const dashboard = await getDashboardStats();
    expect(dashboard.totals.customers).toBeGreaterThan(0);
    expect(dashboard.requestsByStatus.length).toBeGreaterThan(0);

    const reports = await getReports();
    expect(reports.quantityByCategory.length).toBeGreaterThan(0);
    expect(Array.isArray(reports.multiItemRequests)).toBe(true);
  });

  it("enforces unique email constraint", async () => {
    await expect(
      prisma.customer.create({
        data: {
          name: "Dup",
          email: `${suffix}@example.com`,
          phone: "1",
          address: "x",
        },
      }),
    ).rejects.toMatchObject({ code: "P2002" });
  });
});
