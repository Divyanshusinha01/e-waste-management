"use client";

import {
  DataTable,
  ErrorState,
  LoadingState,
  PageHeader,
  Panel,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { formatNumber } from "@/lib/utils";

type Reports = {
  requestsByCustomerStatus: Array<{
    customerName: string;
    status: string;
    requestCount: number;
  }>;
  quantityByCategory: Array<{ categoryName: string; totalQuantity: number }>;
  multiItemRequests: Array<{
    requestId: number;
    customerName: string;
    itemCount: number;
    status: string;
  }>;
  recoveredByFacility: Array<{ facilityName: string; recoveredWeight: number }>;
  highVolumeCategories: Array<{ categoryName: string; totalQuantity: number }>;
  customersWithPending: Array<{
    customerId: number;
    name: string;
    email: string;
    pendingCount: number;
  }>;
};

export default function ReportsPage() {
  const { data, loading, error } = useApiData<Reports>("/api/reports");

  if (loading) return <LoadingState label="Running SQL reports..." />;
  if (error) return <ErrorState message={error} />;
  if (!data) return <ErrorState message="No report data" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="SQL reports"
        description="Live reports using joins, aggregates, GROUP BY, HAVING, and subqueries."
      />

      <Panel>
        <h2 className="mb-3 font-display text-xl">Requests by customer and status</h2>
        <DataTable
          columns={[
            { key: "customer", header: "Customer" },
            { key: "status", header: "Status" },
            { key: "count", header: "Count" },
          ]}
          rows={data.requestsByCustomerStatus.map((row) => ({
            customer: row.customerName,
            status: row.status,
            count: row.requestCount,
          }))}
        />
      </Panel>

      <Panel>
        <h2 className="mb-3 font-display text-xl">Total quantity by waste category</h2>
        <DataTable
          columns={[
            { key: "category", header: "Category" },
            { key: "quantity", header: "Total quantity" },
          ]}
          rows={data.quantityByCategory.map((row) => ({
            category: row.categoryName,
            quantity: row.totalQuantity,
          }))}
        />
      </Panel>

      <Panel>
        <h2 className="mb-3 font-display text-xl">
          Requests with multiple items (HAVING COUNT &gt; 1)
        </h2>
        <DataTable
          columns={[
            { key: "id", header: "Request" },
            { key: "customer", header: "Customer" },
            { key: "items", header: "Item count" },
            { key: "status", header: "Status" },
          ]}
          rows={data.multiItemRequests.map((row) => ({
            id: `#${row.requestId}`,
            customer: row.customerName,
            items: row.itemCount,
            status: row.status,
          }))}
        />
      </Panel>

      <Panel>
        <h2 className="mb-3 font-display text-xl">Recovered weight by facility</h2>
        <DataTable
          columns={[
            { key: "facility", header: "Facility" },
            { key: "weight", header: "Recovered kg" },
          ]}
          rows={data.recoveredByFacility.map((row) => ({
            facility: row.facilityName,
            weight: formatNumber(row.recoveredWeight),
          }))}
        />
      </Panel>

      <Panel>
        <h2 className="mb-3 font-display text-xl">
          High-volume categories (HAVING SUM &gt;= 5)
        </h2>
        <DataTable
          columns={[
            { key: "category", header: "Category" },
            { key: "quantity", header: "Total quantity" },
          ]}
          rows={data.highVolumeCategories.map((row) => ({
            category: row.categoryName,
            quantity: row.totalQuantity,
          }))}
        />
      </Panel>

      <Panel>
        <h2 className="mb-3 font-display text-xl">
          Customers with pending requests (subquery)
        </h2>
        <DataTable
          columns={[
            { key: "name", header: "Customer" },
            { key: "email", header: "Email" },
            { key: "pending", header: "Pending" },
          ]}
          rows={data.customersWithPending.map((row) => ({
            name: row.name,
            email: row.email,
            pending: row.pendingCount,
          }))}
        />
      </Panel>
    </div>
  );
}
