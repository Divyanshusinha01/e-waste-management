import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function getDashboardStats() {
  const [
    customerCount,
    requestCount,
    itemAgg,
    recyclingAgg,
    disposalCount,
    requestsByStatus,
    quantityByCategory,
    recoveredByFacility,
  ] = await Promise.all([
    prisma.customer.count(),
    prisma.collectionRequest.count(),
    prisma.requestItem.aggregate({
      _sum: { quantity: true, weight: true },
    }),
    prisma.recyclingRecord.aggregate({
      _sum: { recoveredWeight: true },
      _count: true,
    }),
    prisma.disposalRecord.count(),
    prisma.collectionRequest.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.$queryRaw<
      Array<{ category_name: string; total_quantity: bigint; total_weight: Prisma.Decimal }>
    >`
      SELECT w.category_name,
             COALESCE(SUM(ri.quantity), 0) AS total_quantity,
             COALESCE(SUM(ri.weight), 0) AS total_weight
      FROM waste_category w
      LEFT JOIN request_item ri ON w.category_id = ri.category_id
      GROUP BY w.category_name
      ORDER BY total_quantity DESC
    `,
    prisma.$queryRaw<
      Array<{ facility_name: string; recovered_weight: Prisma.Decimal; record_count: bigint }>
    >`
      SELECT f.facility_name,
             COALESCE(SUM(rr.recovered_weight), 0) AS recovered_weight,
             COUNT(rr.record_id) AS record_count
      FROM recycling_facility f
      LEFT JOIN recycling_record rr ON f.facility_id = rr.facility_id
      GROUP BY f.facility_name
      ORDER BY recovered_weight DESC
    `,
  ]);

  return {
    totals: {
      customers: customerCount,
      requests: requestCount,
      quantityCollected: itemAgg._sum.quantity ?? 0,
      weightCollected: Number(itemAgg._sum.weight ?? 0),
      recyclingRecords: recyclingAgg._count,
      recoveredWeight: Number(recyclingAgg._sum.recoveredWeight ?? 0),
      disposals: disposalCount,
    },
    requestsByStatus: requestsByStatus.map((row) => ({
      status: row.status,
      count: row._count._all,
    })),
    quantityByCategory: quantityByCategory.map((row) => ({
      categoryName: row.category_name,
      totalQuantity: Number(row.total_quantity),
      totalWeight: Number(row.total_weight),
    })),
    recoveredByFacility: recoveredByFacility.map((row) => ({
      facilityName: row.facility_name,
      recoveredWeight: Number(row.recovered_weight),
      recordCount: Number(row.record_count),
    })),
  };
}

export async function getReports() {
  const [
    requestsByCustomerStatus,
    quantityByCategory,
    multiItemRequests,
    recoveredByFacility,
    highVolumeCategories,
    customersWithPending,
  ] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        customer_name: string;
        status: string;
        request_count: bigint;
      }>
    >`
      SELECT c.name AS customer_name,
             cr.status::text AS status,
             COUNT(cr.request_id) AS request_count
      FROM customer c
      INNER JOIN collection_request cr ON c.customer_id = cr.customer_id
      GROUP BY c.name, cr.status
      ORDER BY c.name, cr.status
    `,
    prisma.$queryRaw<
      Array<{ category_name: string; total_quantity: bigint }>
    >`
      SELECT w.category_name,
             SUM(ri.quantity) AS total_quantity
      FROM waste_category w
      JOIN request_item ri ON w.category_id = ri.category_id
      GROUP BY w.category_name
      ORDER BY total_quantity DESC
    `,
    prisma.$queryRaw<
      Array<{
        request_id: number;
        customer_name: string;
        item_count: bigint;
        status: string;
      }>
    >`
      SELECT cr.request_id,
             c.name AS customer_name,
             COUNT(ri.item_id) AS item_count,
             cr.status::text AS status
      FROM collection_request cr
      JOIN customer c ON cr.customer_id = c.customer_id
      JOIN request_item ri ON cr.request_id = ri.request_id
      GROUP BY cr.request_id, c.name, cr.status
      HAVING COUNT(ri.item_id) > 1
      ORDER BY item_count DESC
    `,
    prisma.$queryRaw<
      Array<{ facility_name: string; recovered_weight: Prisma.Decimal }>
    >`
      SELECT f.facility_name,
             SUM(rr.recovered_weight) AS recovered_weight
      FROM recycling_facility f
      JOIN recycling_record rr ON f.facility_id = rr.facility_id
      GROUP BY f.facility_name
      ORDER BY recovered_weight DESC
    `,
    prisma.$queryRaw<
      Array<{ category_name: string; total_quantity: bigint }>
    >`
      SELECT w.category_name,
             SUM(ri.quantity) AS total_quantity
      FROM waste_category w
      JOIN request_item ri ON w.category_id = ri.category_id
      GROUP BY w.category_name
      HAVING SUM(ri.quantity) >= 5
      ORDER BY total_quantity DESC
    `,
    prisma.$queryRaw<
      Array<{ customer_id: number; name: string; email: string; pending_count: bigint }>
    >`
      SELECT c.customer_id,
             c.name,
             c.email,
             (
               SELECT COUNT(*)
               FROM collection_request cr
               WHERE cr.customer_id = c.customer_id
                 AND cr.status = 'PENDING'
             ) AS pending_count
      FROM customer c
      WHERE EXISTS (
        SELECT 1
        FROM collection_request cr
        WHERE cr.customer_id = c.customer_id
          AND cr.status = 'PENDING'
      )
      ORDER BY pending_count DESC
    `,
  ]);

  return {
    requestsByCustomerStatus: requestsByCustomerStatus.map((r) => ({
      customerName: r.customer_name,
      status: r.status,
      requestCount: Number(r.request_count),
    })),
    quantityByCategory: quantityByCategory.map((r) => ({
      categoryName: r.category_name,
      totalQuantity: Number(r.total_quantity),
    })),
    multiItemRequests: multiItemRequests.map((r) => ({
      requestId: r.request_id,
      customerName: r.customer_name,
      itemCount: Number(r.item_count),
      status: r.status,
    })),
    recoveredByFacility: recoveredByFacility.map((r) => ({
      facilityName: r.facility_name,
      recoveredWeight: Number(r.recovered_weight),
    })),
    highVolumeCategories: highVolumeCategories.map((r) => ({
      categoryName: r.category_name,
      totalQuantity: Number(r.total_quantity),
    })),
    customersWithPending: customersWithPending.map((r) => ({
      customerId: r.customer_id,
      name: r.name,
      email: r.email,
      pendingCount: Number(r.pending_count),
    })),
  };
}
